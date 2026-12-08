"""Générer le graphique d’un projet à partir de ses exports CSV et JSON."""
import argparse
from io import BytesIO
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter
import numpy as np
import pandas as pd
from PIL import Image
from sklearn.metrics import precision_recall_curve

RACINE = Path(__file__).resolve().parent
VERT, BLEU, ORANGE = "#157459", "#355496", "#b55b1f"


def annotation_barres(ax, barres, fmt="%.0f %%"):
    ax.bar_label(barres, fmt=fmt, padding=4, color="#172d28")


def qualite(ax, df, info):
    ordre = df.sort_values("taux_resiliation")
    barres = ax.barh(ordre["Contract"], 100 * ordre["taux_resiliation"], color=VERT)
    annotation_barres(ax, barres, "%.1f %%")
    ax.set(xlabel="Part de clients résiliés", xlim=(0, 55))
    ax.xaxis.set_major_formatter(PercentFormatter(decimals=0))
    return "Résiliation par type de contrat", f"{info['clients']:,} clients · données IBM Telco".replace(",", " ")


def prediction(ax, df, info):
    precision, rappel, _ = precision_recall_curve(df["churn_observe"], df["score"])
    ax.step(rappel, precision, where="post", color=VERT, linewidth=2.1, label="Régression logistique")
    ax.axhline(info["prevalence"], linestyle="--", color=ORANGE, label="Prévalence du test")
    ax.set(xlabel="Rappel", ylabel="Précision", xlim=(0, 1), ylim=(0, 1.04))
    ax.legend(loc="upper right")
    return "Courbe précision-rappel du modèle de résiliation", f"Précision moyenne {info['precision_moyenne']:.3f} · ROC AUC {info['roc_auc']:.3f}"


def facture(ax, df, info):
    plafond = max(df["MonthlyCharges"].max(), df["montant_estime"].max()) + 4
    ax.scatter(df["MonthlyCharges"], df["montant_estime"], s=9, color=BLEU, alpha=.23)
    ax.plot([0, plafond], [0, plafond], linestyle="--", color=ORANGE, label="Prédiction exacte")
    ax.set(xlabel="Montant observé", ylabel="Montant estimé", xlim=(0, plafond), ylim=(0, plafond))
    ax.legend(loc="upper left")
    return "Factures mensuelles estimées et observées", f"Erreur absolue moyenne : modèle {info['mae_modele']:.2f} · référence médiane {info['mae_reference']:.2f}"


def segments(ax, df, info):
    taille = 200 + 400 * df["clients"] / df["clients"].max()
    ax.scatter(df["anciennete_mediane"], df["montant_median"], s=taille, color=VERT,
               alpha=.6, edgecolor=VERT)
    for ligne in df.itertuples(index=False):
        ax.annotate(f"G{ligne.segment} · {ligne.clients}", (ligne.anciennete_mediane, ligne.montant_median),
                    xytext=(0, -19), textcoords="offset points", ha="center", fontsize=9)
    ax.margins(x=.16, y=.25)
    ax.set(xlabel="Ancienneté médiane (mois)", ylabel="Montant mensuel médian")
    return "Profils des segments sur le jeu de test", f"{info['segments']} segments · taille des points proportionnelle au nombre de clients"


def retention(ax, df, info):
    seuil = info["test_seuil_optimise"]["seuil"]
    cout_test = info["test_seuil_optimise"]["cout_scenario"]
    cout_reference = info["test_seuil_050"]["cout_scenario"]
    ax.plot(df["seuil"], df["cout_scenario"], color=VERT, linewidth=2, label="Coût sur validation")
    ax.axvline(seuil, color=BLEU, linestyle="--", label=f"Seuil retenu ({seuil:.2f})")
    ax.axvline(.5, color=ORANGE, linestyle=":", label="Seuil de référence (0,50)")
    ax.set(xlabel="Seuil de contact", ylabel="Coût hypothétique")
    ax.legend(loc="upper left")
    return "Coût simulé selon le seuil de rétention", f"Coût sur test : {cout_test:,} au seuil retenu, {cout_reference:,} à 0,50".replace(",", " ")


def audit(ax, df, info):
    libelles = {"Female": "Femmes", "Male": "Hommes", "0": "Non seniors", "1": "Seniors"}
    y = np.arange(len(df))
    ax.barh(y - .17, 100 * df["tpr"], height=.32, color=VERT, label="Vrais positifs")
    ax.barh(y + .17, 100 * df["fpr"], height=.32, color=BLEU, label="Faux positifs")
    ax.set_yticks(y, [libelles.get(str(g), str(g)) for g in df["groupe"]])
    ax.invert_yaxis()
    ax.set(xlabel="Taux parmi les clients concernés", xlim=(0, 80))
    ax.xaxis.set_major_formatter(PercentFormatter(decimals=0))
    ax.legend(loc="upper right")
    return "Taux d’erreur et de détection par sous-groupe", f"Jeu de test · seuil appliqué {info['seuil']:.2f}"


def derive(ax, df, info):
    ordre = df.sort_values("distance")
    libelles = {"Contract": "Contrat", "PaymentMethod": "Paiement", "TechSupport": "Support", "InternetService": "Internet"}
    barres = ax.barh([libelles[v] for v in ordre["variable"]], 100 * ordre["distance"],
                     color=[ORANGE if alerte else VERT for alerte in ordre["alerte"]])
    annotation_barres(ax, barres, "%.1f %%")
    ax.axvline(100 * info["seuil"], color=BLEU, linestyle="--", label="Seuil d’alerte")
    ax.set(xlabel="Distance de variation totale", xlim=(0, 65))
    ax.xaxis.set_major_formatter(PercentFormatter(decimals=0))
    ax.legend(loc="lower right")
    return "Écarts de composition entre cohortes Telco", "Ancienneté ≤ 12 mois contre > 12 mois, dans le même instantané"


def scoring(ax, df, info):
    seuil = info["seuil"]
    ax.hist(df["score"], bins=np.linspace(seuil, 1, 11), color=VERT, edgecolor="white")
    ax.axvline(seuil, color=ORANGE, linestyle="--", label="Seuil minimal de sélection")
    ax.set(xlabel="Score de résiliation", ylabel="Clients exportés", xlim=(seuil - .02, 1))
    ax.legend(loc="upper right")
    return "Distribution des scores du lot CRM exporté", f"{info['clients_exportes']} clients retenus sur {info['clients_recus']} reçus · quota {info['quota']}"


def nettoyage(ax, df, info):
    extrait = df[df["cas"].isin(["mask", "fillna"])]
    x = np.arange(len(extrait))
    ax.bar(x - .18, extrait["value"], width=.35, color=BLEU, label="Valeur brute")
    ax.bar(x + .18, extrait["value_corrige"], width=.35, color=VERT, label="Valeur corrigée")
    ax.axhline(0, color="#52625b", linewidth=.8)
    ax.set_xticks(x, [f"{cas}\n{ligne}" for cas, ligne in zip(extrait["cas"], extrait["ligne"])])
    ax.set(xlabel="Exemple et numéro de ligne", ylabel="Valeur", ylim=(-18, 25))
    ax.legend(loc="upper right")
    return "Nettoyage des valeurs négatives avant et après", f"{info['negatifs_remplaces_par_zero']} valeurs remplacées par zéro · exemples mask et fillna"


def regles(ax, df, info):
    extrait = df.loc[df["cas"].eq("plancher")]
    x = np.arange(len(extrait))
    ax.bar(x - .18, extrait["score"], width=.35, color=BLEU, label="Score brut")
    ax.bar(x + .18, extrait["score_retenu"], width=.35, color=VERT, label="Score après règle")
    ax.axhline(60, color=ORANGE, linestyle="--", label="Plancher fixé à 60")
    ax.set_xticks(x, extrait["nom"])
    ax.set(ylabel="Score", ylim=(0, 90))
    ax.legend(loc="upper right")
    return "Effet du plancher sur les scores de l’article", "Le score de Bob passe de 55 à 60 dans ce scénario"


TRACEURS = [qualite, prediction, facture, segments, retention, audit, derive, scoring, nettoyage, regles]


def tracer(projet, entree, sortie):
    numero = int(projet.split("_", 1)[0])
    if not 1 <= numero <= len(TRACEURS):
        raise ValueError(f"Projet inconnu : {projet}")
    df = pd.read_csv(entree / "tableau.csv")
    info = json.loads((entree / "resultats.json").read_text())
    plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False,
                         "axes.edgecolor": "#a9b7af", "axes.labelcolor": "#263930",
                         "xtick.color": "#263930", "ytick.color": "#263930", "text.color": "#172d28",
                         "legend.frameon": False, "axes.axisbelow": True})
    fig, ax = plt.subplots(figsize=(9, 5.1), layout="constrained", facecolor="#f5f8f4")
    try:
        ax.set_facecolor("#f5f8f4")
        ax.grid(axis="both", alpha=.26, color="#a9b7af")
        titre, sous_titre = TRACEURS[numero - 1](ax, df, info)
        fig.suptitle(titre, fontsize=17, fontweight="bold")
        ax.set_title(sous_titre, fontsize=10, pad=12)
        sortie.parent.mkdir(parents=True, exist_ok=True)
        with BytesIO() as tampon:
            fig.savefig(tampon, format="png", dpi=115)
            tampon.seek(0)
            with Image.open(tampon) as image:
                image.convert("RGB").quantize(colors=128).save(sortie, optimize=True)
    finally:
        plt.close(fig)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("projet", help="Nom du script sans extension, par exemple 01_qualite_telco")
    parser.add_argument("--entree", type=Path)
    parser.add_argument("--sortie", type=Path)
    args = parser.parse_args()
    entree = args.entree or RACINE / "executions" / args.projet
    sortie = args.sortie or RACINE / "resultats" / args.projet / "graphique.png"
    tracer(args.projet, entree, sortie)
