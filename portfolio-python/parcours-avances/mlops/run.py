"""Enregistrer un modèle, comparer un candidat et éprouver le rollback."""
import argparse
import csv
import hashlib
import json
from math import exp
from pathlib import Path
from tempfile import NamedTemporaryFile

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split

RACINE = Path(__file__).resolve().parent


def activer(registre, version):
    if not (registre / f"{version}.json").is_file():
        raise ValueError("Version absente du registre.")
    with NamedTemporaryFile(dir=registre, delete=False, mode="w") as fichier:
        json.dump({"version": version}, fichier)
        temporaire = Path(fichier.name)
    try:
        temporaire.replace(registre / "active.json")
    finally:
        temporaire.unlink(missing_ok=True)
    return json.loads((registre / "active.json").read_text())["version"]


def enregistrer(registre, version, modele, variables):
    contenu = json.dumps({"variables": variables, "coef": modele.coef_[0].tolist(),
                          "interception": float(modele.intercept_[0])}, sort_keys=True)
    identifiant = f"{version}-{hashlib.sha256(contenu.encode()).hexdigest()[:12]}"
    chemin = registre / f"{identifiant}.json"
    try:
        with chemin.open("x", encoding="utf-8") as fichier:
            fichier.write(contenu + "\n")
    except FileExistsError:
        if chemin.read_text().strip() != contenu:
            raise RuntimeError(f"Version modifiée : {identifiant}")
    return identifiant


def score_actif(registre, observations):
    version = json.loads((registre / "active.json").read_text())["version"]
    modele = json.loads((registre / f"{version}.json").read_text())
    logit = modele["interception"] + sum(
        observations[nom] * coef for nom, coef in zip(modele["variables"], modele["coef"], strict=True)
    )
    return {"action": "score", "active": version, "score": round(1 / (1 + exp(-logit)), 6)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "executions")
    args = parser.parse_args()
    registre = args.sortie / "registre"
    registre.mkdir(parents=True, exist_ok=True)
    noms = ["tickets", "anciennete_mois"]
    with (RACINE.parents[1] / "donnees/churn.csv").open(encoding="utf-8") as fichier:
        donnees = list(csv.DictReader(fichier))
    x = [[int(l[nom]) for nom in noms] for l in donnees]
    y = [int(l["resiliation"]) for l in donnees]
    train, test, y_train, y_test = train_test_split(x, y, random_state=42, test_size=.25, stratify=y)
    scores, versions = {}, {}
    for nom, n in [("reference", 1), ("candidat", 2)]:
        entree = [l[:n] for l in train]
        epreuve = [l[:n] for l in test]
        modele = LogisticRegression(random_state=42).fit(entree, y_train)
        versions[nom] = enregistrer(registre, nom, modele, noms[:n])
        scores[nom] = float(average_precision_score(y_test, modele.predict_proba(epreuve)[:, 1]))
    seuil = .01
    journal = [{"action": "initialiser", "active": activer(registre, versions["reference"])}]
    profil = {"tickets": 4, "anciennete_mois": 12}
    avant = score_actif(registre, profil)
    journal.append(avant)
    promotion = scores["candidat"] - scores["reference"] >= seuil
    if promotion:
        journal.append({"action": "promouvoir", "active": activer(registre, versions["candidat"])})
        journal.append(score_actif(registre, profil))
        journal.append({"action": "rollback après incident simulé", "active": activer(registre, versions["reference"])})
        apres = score_actif(registre, profil)
        if apres != avant:
            raise RuntimeError("Le retour à la version précédente n’a pas restauré le score.")
        journal.append(apres)
    rapport = {"precision_moyenne": scores, "seuil_gain": seuil, "promu": promotion,
               "journal": journal, "taille_test": len(test)}
    (args.sortie / "resultats.json").write_text(json.dumps(rapport, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(rapport, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
