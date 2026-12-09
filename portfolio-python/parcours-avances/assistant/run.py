"""Interroger un corpus Medium, citer le passage et mesurer le résultat."""
import argparse
import json
from pathlib import Path
import re
import unicodedata
from urllib.request import Request, urlopen

from sklearn.feature_extraction.text import TfidfVectorizer

RACINE = Path(__file__).resolve().parent
ABSTENTION = "Je n’ai pas trouvé de passage suffisant dans le corpus."
VIDES = set("a au avec ce cet cette d dans de des du en et il l la le les leur lui par pour que quel quelle quels qui s se sur un une y est fait faut".split())


def tokens(texte):
    simple = unicodedata.normalize("NFKD", texte.casefold())
    sans_accents = "".join(c for c in simple if not unicodedata.combining(c))
    return [t for t in re.findall(r"\b\w{2,}\b", sans_accents) if t not in VIDES]


class Assistant:
    def __init__(self):
        self.corpus = json.loads((RACINE / "corpus.json").read_text())
        self.indexeur = TfidfVectorizer(analyzer=tokens, token_pattern=None)
        self.index = self.indexeur.fit_transform(p["texte"] for p in self.corpus)

    def repondre(self, question, serveur=None, modele=None):
        requete = self.indexeur.transform([question])
        scores = (self.index @ requete.T).toarray()[:, 0]
        i = int(scores.argmax())
        passage = self.corpus[i]
        communs = set(tokens(question)) & set(tokens(passage["texte"]))
        if scores[i] < .24 or len(communs) < 2:
            return {"reponse": ABSTENTION, "source": None, "url": None, "mode": "abstention", "score": float(scores[i])}
        reponse = passage["texte"]
        if serveur:
            reponse = generer(serveur, modele, question, reponse)
        return {"reponse": reponse, "source": passage["id"], "article": passage["article"],
                "url": passage["url"], "mode": "generatif" if serveur else "extractif", "score": float(scores[i])}


def generer(serveur, modele, question, passage):
    messages = [
        {"role": "system", "content": "Answer in one short sentence in French. Use only facts in the provided excerpt. "
                                      "If the answer is not in the excerpt, reply 'Information insuffisante'."},
        {"role": "user", "content": f"Excerpt: {passage}\nQuestion: {question}\nAnswer in French:"},
    ]
    corps = json.dumps({"model": modele, "messages": messages, "temperature": 0, "max_tokens": 64}).encode()
    demande = Request(serveur.rstrip("/") + "/v1/chat/completions", data=corps,
                      headers={"Content-Type": "application/json"}, method="POST")
    with urlopen(demande, timeout=30) as flux:
        rapport = json.load(flux)
    return rapport["choices"][0]["message"]["content"].strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--question")
    parser.add_argument("--serveur", help="URL d’un serveur de génération compatible OpenAI, par exemple http://127.0.0.1:8081")
    parser.add_argument("--modele", default="local")
    parser.add_argument("--sortie", type=Path, default=RACINE / "executions")
    args = parser.parse_args()
    assistant = Assistant()
    if args.question:
        print(json.dumps(assistant.repondre(args.question, args.serveur, args.modele), ensure_ascii=False, indent=2))
        return
    questions = json.loads((RACINE / "questions.json").read_text())
    essais = []
    for q in questions:
        resultat = assistant.repondre(q["question"], args.serveur, args.modele)
        correct = resultat["source"] == q["source"]
        motif = q["motif"]
        essais.append({**q, "obtenu": resultat, "source_correcte": correct,
                       "motif_present": bool(correct and (motif is None or motif.casefold() in resultat["reponse"].casefold()))})
    connues = [e for e in essais if e["source"] is not None]
    inconnues = [e for e in essais if e["source"] is None]
    bilan = {"mode": "generatif" if args.serveur else "extractif", "modele": args.modele if args.serveur else None,
             "sources_correctes": sum(e["source_correcte"] for e in connues), "questions_couvertes": len(connues),
             "abstentions_correctes": sum(e["source_correcte"] for e in inconnues), "hors_corpus": len(inconnues),
             "motifs_presents": sum(e["motif_present"] for e in connues), "essais": essais}
    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "resultats.json").write_text(json.dumps(bilan, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: v for k, v in bilan.items() if k != "essais"}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
