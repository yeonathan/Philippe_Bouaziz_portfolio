"""Auditer la qualité du CSV IBM et produire les KPI de résiliation."""
from commun import charger_telco, executer


def traiter():
    """Contrôler les clés, les montants manquants et les volumes par contrat."""
    df = charger_telco()
    tableau = df.groupby("Contract").agg(
        clients=("customerID", "size"), taux_resiliation=("churn", "mean"),
        facture_mensuelle_mediane=("MonthlyCharges", "median"),
    ).reset_index()
    metriques = {
        "clients": len(df),
        "resiliations": int(df["churn"].sum()),
        "TotalCharges_manquants": int(df["TotalCharges"].isna().sum()),
        "anciennete_nulle_parmi_manquants": int((df.loc[df["TotalCharges"].isna(), "tenure"] == 0).sum()),
    }
    return metriques, tableau


if __name__ == "__main__":
    executer("01_qualite_telco", traiter)
