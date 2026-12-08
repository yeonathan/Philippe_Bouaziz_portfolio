"""Comparer les erreurs du score de churn selon deux axes démographiques."""
import pandas as pd
from sklearn.metrics import confusion_matrix, roc_auc_score

from commun import VARIABLES, charger_telco, classification, executer, partition


def traiter():
    """Mesurer TPR, FPR et AUC par sous-groupe sur le jeu de test."""
    train, _, test = partition(charger_telco())
    test = test.assign(score=classification(train).predict_proba(test[VARIABLES])[:, 1])
    lignes = []
    for axe in ("gender", "SeniorCitizen"):
        for groupe, df in test.groupby(axe):
            y = df["churn"]
            vn, fp, fn, vp = confusion_matrix(y, df["score"] >= 0.50, labels=[0, 1]).ravel()
            lignes.append({
                "axe": axe, "groupe": str(groupe), "clients": len(df), "positifs": int(y.sum()),
                "tpr": vp / (vp + fn), "fpr": fp / (fp + vn),
                "roc_auc": roc_auc_score(y, df["score"]),
            })
    tableau = pd.DataFrame(lignes)
    return {
        "clients_test": len(test), "seuil": 0.50,
        "ecart_tpr_max_par_axe": {
            axe: float(df["tpr"].max() - df["tpr"].min()) for axe, df in tableau.groupby("axe")
        },
    }, tableau


if __name__ == "__main__":
    executer("06_audit_sous_groupes", traiter)
