"""Transformer les exemples de scores de l’article en un rapport de décisions."""
import numpy as np
import pandas as pd

from commun import RACINE, executer


def traiter():
    """Exporter scores bruts, transformations et résultats des conditions."""
    df = pd.read_csv(RACINE / "donnees" / "where_regles.csv")
    masque = df["cas"].eq("masque")
    plancher = df["cas"].eq("plancher")
    qualification = df["cas"].eq("qualification")
    equipes = df["cas"].eq("equipe")
    df.loc[masque, "score_retenu"] = df.loc[masque, "score"].where(df.loc[masque, "score"] > 50)
    df.loc[plancher, "score_retenu"] = df.loc[plancher, "score"].where(df.loc[plancher, "score"] > 60, 60)
    eligibles = df.loc[qualification, "age"].gt(18) & df.loc[qualification, "score"].gt(70)
    df.loc[qualification, "decision"] = np.where(eligibles, "qualified", "not qualified")
    blocs = df.loc[equipes].groupby("equipe")["score"]
    df.loc[equipes, "score_retenu"] = blocs.transform(lambda x: x.where(x > x.mean()))
    return {
        "lignes": len(df), "scores_masques": int(df.loc[masque, "score_retenu"].isna().sum()),
        "qualifies": int(eligibles.sum()), "scores_superieurs_moyenne_equipe": int(
            df.loc[equipes, "score_retenu"].notna().sum()
        ),
    }, df


if __name__ == "__main__":
    executer("10_regles_scores", traiter)
