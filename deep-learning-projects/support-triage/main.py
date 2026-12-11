"""Prédire l’équipe et l’urgence d’un ticket de support."""
import argparse
import re

TEAMS = ("accès", "facturation", "technique")
TRAIN_TOPICS = (
    ("mot de passe oublié", "compte verrouillé", "connexion impossible", "code de connexion invalide"),
    ("facture manquante", "paiement en double", "montant facturé incorrect", "remboursement du paiement"),
    ("application lente", "erreur serveur", "écran blanc dans l’application", "application en panne"),
)
TEST_TOPICS = (
    ("mot de passe refusé", "connexion au compte bloquée"),
    ("paiement facturé deux fois", "facture avec un mauvais montant"),
    ("serveur en panne", "application qui affiche une erreur"),
)
TRAIN_STATUS = (
    ("demande sans urgence", "peut attendre", "contournement disponible"),
    ("incident critique", "production bloquée", "urgent pour tous les clients"),
)
TEST_STATUS = (
    ("sans urgence pour le moment", "une solution de contournement existe"),
    ("urgent en production", "incident critique pour les clients"),
)


def examples(topics, statuses):
    return [
        (f"{topic}. {status}.", team, urgent)
        for team, phrases in enumerate(topics)
        for topic in phrases
        for urgent, descriptions in enumerate(statuses)
        for status in descriptions
    ]


def tokenize(text):
    return re.findall(r"[^\W\d_]+", text.casefold())


def features(text, vocabulary):
    present = set(tokenize(text))
    return [float(token in present) for token in vocabulary]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--text", help="Texte du ticket à classer.")
    parser.add_argument("--serve", action="store_true", help="Lancer l’API locale sur le port 9000.")
    args = parser.parse_args()

    import torch
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import f1_score, recall_score
    from torch import nn

    torch.manual_seed(42)
    torch.set_num_threads(1)
    train = examples(TRAIN_TOPICS, TRAIN_STATUS)
    test = examples(TEST_TOPICS, TEST_STATUS)
    vocabulary = sorted({token for message, _, _ in train for token in tokenize(message)})
    x = torch.tensor([features(message, vocabulary) for message, _, _ in train])
    y_team = torch.tensor([team for _, team, _ in train])
    y_urgent = torch.tensor([urgent for _, _, urgent in train])
    model = nn.Sequential(nn.Linear(len(vocabulary), 48), nn.ReLU(), nn.Linear(48, 5))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.02)
    for _ in range(100):
        optimizer.zero_grad()
        scores = model(x)
        loss = (nn.functional.cross_entropy(scores[:, :3], y_team)
                + nn.functional.cross_entropy(scores[:, 3:], y_urgent))
        loss.backward()
        optimizer.step()

    @torch.inference_mode()
    def predict(messages):
        scores = model(torch.tensor([features(message, vocabulary) for message in messages]))
        return scores[:, :3].argmax(1).tolist(), scores[:, 3:].argmax(1).tolist()

    train_messages, _, _ = zip(*train)
    test_messages, team_labels, urgency_labels = zip(*test)
    tfidf = TfidfVectorizer(tokenizer=tokenize, token_pattern=None)
    baseline_x = tfidf.fit_transform(train_messages)
    baseline_test = tfidf.transform(test_messages)
    baseline_team = LogisticRegression().fit(baseline_x, y_team.numpy()).predict(baseline_test)
    baseline_urgent = LogisticRegression().fit(baseline_x, y_urgent.numpy()).predict(baseline_test)

    for name, teams, urgent in (
        ("TF-IDF + régression logistique", baseline_team, baseline_urgent),
        ("PyTorch", *predict(test_messages)),
    ):
        print(f"{name} | F1 macro équipe : {f1_score(team_labels, teams, average='macro'):.3f}"
              f" | rappel des urgences : {recall_score(urgency_labels, urgent):.3f}")

    def classify(message):
        if not set(tokenize(message)).intersection(vocabulary):
            return {"equipe": None, "urgent": None, "revue": True}
        team, urgent = predict([message])
        return {"equipe": TEAMS[team[0]], "urgent": bool(urgent[0]), "revue": False}

    if args.text:
        print(classify(args.text))
    if args.serve:
        from fastapi import FastAPI
        from pydantic import BaseModel, Field
        import uvicorn

        app = FastAPI(title="Tri des tickets")

        class Ticket(BaseModel):
            texte: str = Field(min_length=1, max_length=5000)

        @app.post("/tickets/prediction")
        def prediction(ticket: Ticket):
            return classify(ticket.texte)

        uvicorn.run(app, host="127.0.0.1", port=9000)


if __name__ == "__main__":
    main()
