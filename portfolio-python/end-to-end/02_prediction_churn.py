"""Évaluer une probabilité de résiliation sur des clients tenus à l’écart."""
import pandas as pd
from sklearn.metrics import average_precision_score, brier_score_loss, roc_auc_score

from commun import VARIABLES, charger_telco, classification, executer, partition


def traiter():
    """Entraîner, évaluer puis exporter les scores et les étiquettes observées."""
    train, _, test = partition(charger_telco())
    score = classification(train).predict_proba(test[VARIABLES])[:, 1]
    y = test["churn"]
    tableau = pd.DataFrame({"client": test["customerID"], "churn_observe": y, "score": score})
    return {
        "clients_train": len(train), "clients_test": len(test),
        "roc_auc": roc_auc_score(y, score), "precision_moyenne": average_precision_score(y, score),
        "prevalence": float(y.mean()), "brier": brier_score_loss(y, score),
    }, tableau.sort_values("score", ascending=False)


if __name__ == "__main__":
    executer("02_prediction_churn", traiter)
