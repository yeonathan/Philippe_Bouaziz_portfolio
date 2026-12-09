"""Entraîner et exporter le modèle de démonstration sans dépendance à l’inférence."""
import json

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split

from .commun import RACINE, lire


def main():
    lignes = lire("churn.csv")
    x = [[int(l["anciennete_mois"]), int(l["tickets"])] for l in lignes]
    y = [int(l["resiliation"]) for l in lignes]
    train, test, y_train, y_test = train_test_split(x, y, test_size=.25, random_state=42, stratify=y)
    modele = LogisticRegression(random_state=42).fit(train, y_train)
    resultat = {
        "version": "churn-synthetique-v1",
        "variables": ["anciennete_mois", "tickets"],
        "coefficients": modele.coef_[0].tolist(),
        "interception": float(modele.intercept_[0]),
        "precision_moyenne_test": float(average_precision_score(y_test, modele.predict_proba(test)[:, 1])),
        "train": len(train),
        "test": len(test),
    }
    (RACINE / "modele.json").write_text(json.dumps(resultat, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
