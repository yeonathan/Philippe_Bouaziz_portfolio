"""Appliquer des règles de nettoyage aux exemples de l’article sur where()."""
import pandas as pd

from commun import RACINE, executer


def traiter():
    """Conserver les entrées brutes à côté des valeurs corrigées pour l’audit."""
    df = pd.read_csv(RACINE / "donnees" / "where_nettoyage.csv")
    masque = df["cas"].eq("mask")
    colonnes = df["cas"].eq("colonnes")
    remplissage = df["cas"].eq("fillna")
    df.loc[masque, "value_corrige"] = df.loc[masque, "value"].mask(df.loc[masque, "value"] < 0, 0)
    df.loc[remplissage, "value_corrige"] = df.loc[remplissage, "value"].where(
        df.loc[remplissage, "value"] >= 0
    ).fillna(0)
    brut = df.loc[colonnes, ["A", "B"]]
    df.loc[colonnes, ["A_corrige", "B_corrige"]] = brut.where(brut > 0).to_numpy()
    return {
        "lignes": len(df), "negatifs_remplaces_par_zero": int(df["value"].lt(0).sum()),
        "cellules_non_positives_masquees": int(brut.le(0).sum().sum()),
    }, df


if __name__ == "__main__":
    executer("09_nettoyage_conditionnel", traiter)
