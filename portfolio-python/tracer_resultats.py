"""Transformer les sorties des 19 fiches en graphiques de portfolio."""
import argparse
from collections import Counter
from importlib import import_module
from io import BytesIO
import json
from pathlib import Path
import re
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image

BASE = Path(__file__).resolve().parent
FOND = "#f1f5f3"
ENCRE = "#17382f"
COULEURS = ["#217865", "#4674a5", "#b46a37", "#74568d"]


def barres(ax, libelles, valeurs, unite="", limite=None):
    y = np.arange(len(libelles))
    barres = ax.barh(y, valeurs, color=[COULEURS[i % len(COULEURS)] for i in y])
    ax.set_yticks(y, libelles)
    ax.invert_yaxis()
    ax.set_xlim(*(limite or (0, max(valeurs) * 1.22)))
    ax.bar_label(barres, labels=[f"{v:g}".replace(".", ",") for v in valeurs], padding=4)
    ax.set_xlabel(unite)
    ax.grid(axis="x", alpha=.22)


def dessiner(n, ax, sortie):
    if n == 1:
        score = float(re.search(r"0\.\d+", sortie)[0])
        barres(ax, ["Référence aléatoire", "Régression logistique"], [.5, score], "ROC AUC", (0, 1.05))
        return "Titanic · prédire la survie", "Données simulées · performance sur le test"
    if n == 2:
        valeurs = [int(v.replace(",", "")) for v in re.findall(r"([\d,]+) €", sortie)]
        barres(ax, ["Référence médiane", "Forêt aléatoire"], valeurs, "Erreur absolue moyenne (€)")
        return "Estimation du prix immobilier", "Données simulées · une erreur plus faible est préférable"
    if n == 3:
        classes = re.findall(r"^\s*(setosa|versicolor|virginica)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)", sortie, re.M)
        barres(ax, [x[0] for x in classes], [float(x[3]) for x in classes], "F1 par espèce", (0, 1.18))
        return "Classifier les iris", "Rapport sur les espèces du jeu de test"
    if n == 4:
        lignes = [re.findall(r"\d+", l) for l in sortie.splitlines() if l.lstrip().startswith("[")]
        matrice = np.asarray(lignes, dtype=int)
        ax.imshow(matrice, cmap="GnBu")
        ax.set(xticks=range(10), yticks=range(10), xlabel="Chiffre prédit", ylabel="Chiffre réel")
        for (y, x), valeur in np.ndenumerate(matrice):
            if valeur:
                ax.text(x, y, valeur, ha="center", va="center", fontsize=7,
                        color="white" if valeur >= 15 else ENCRE)
        return "Reconnaissance des chiffres manuscrits", sortie.splitlines()[0]
    if n in (5, 6):
        taux, precision = re.search(r"([\d.]+)%[\s\S]*?: ([\d.]+)", sortie).groups()
        barres(ax, ["Prévalence", "Modèle"], [round(float(taux) / 100, 4), float(precision)],
               "Précision moyenne", (0, 1.04))
        return ("Prédire la résiliation" if n == 5 else "Détecter les transactions frauduleuses",
                "Données simulées · la prévalence sert de référence")
    if n == 7:
        points = [(float(x), float(y)) for x, y in re.findall(r"([\d.]+) achats \| (\d+) €", sortie)]
        x, y = zip(*points)
        ax.scatter(x, y, s=145, c=COULEURS[:len(x)], zorder=3)
        for i, p in enumerate(points, 1):
            ax.annotate(f"Segment {i}", p, xytext=(9, -10), textcoords="offset points", color=ENCRE)
        ax.margins(.24)
        ax.set(xlabel="Achats moyens", ylabel="Montant moyen (€)")
        ax.grid(alpha=.22)
        return "Segmentation des clients", "Centres des groupes simulés · " + sortie.splitlines()[0]
    if n == 8:
        valeurs = [float(v) for v in re.findall(r": ([\d.]+)", sortie)]
        barres(ax, ["Référence saisonnière", "Modèle de prévision"], valeurs, "Erreur absolue moyenne")
        return "Prévision des ventes", "Évaluation chronologique sur les ventes simulées"
    if n == 9:
        paires = re.findall(r"^(.+?) : similarité ([\d.]+)", sortie, re.M)
        barres(ax, [l for l, _ in paires], [float(v) for _, v in paires], "Similarité cosinus", (0, 1.15))
        return "Recommandation de films", "Classement sur le profil et les genres fictifs"
    if n == 10:
        for i, ligne in enumerate(sortie.splitlines()):
            classe, avis = ligne.split(" | ", 1)
            ax.text(.02, .79 - i * .49, classe.upper(), fontsize=9, fontweight="bold",
                    color=COULEURS[i], transform=ax.transAxes)
            ax.text(.02, .62 - i * .49, avis.capitalize(), fontsize=11, transform=ax.transAxes)
        ax.set_axis_off()
        return "Analyse de sentiments", "Deux avis fictifs et leurs classes prédites"
    if n == 11:
        valeurs = [float(v) for v in re.findall(r": ([\d.]+)", sortie)]
        barres(ax, ["Image bruitée", "Après autoencodeur"], valeurs, "Erreur quadratique moyenne")
        return "Débruiter des chiffres manuscrits", "Comparaison avec les images de test originales"
    if n == 12:
        lignes = re.findall(r"(\d{4}-\d{2}) \| ([^|]+) \| ([\d.]+) €", sortie)
        barres(ax, [f"{m} · {p}" for m, p, _ in lignes], [float(v) for _, _, v in lignes], "Chiffre d’affaires (€)")
        return "Analyse des ventes", "Agrégation des transactions fictives par mois et produit"
    if n == 13:
        noms = ["Choix uniforme", "Epsilon-greedy"]
        valeurs = [float(v) for v in re.findall(r": ([\d.]+)", sortie)]
        barres(ax, noms, valeurs, "Regret cumulé moyen")
        return "Bandit à plusieurs bras", "Comparaison des stratégies sur 20 simulations"
    if n == 14:
        taux = float(re.search(r"([\d.]+)%", sortie)[1])
        pas = int(re.search(r"étapes=(\d+)", sortie)[1])
        assert "réussite=True" in sortie
        sys.path.insert(0, str(BASE / "projets"))
        try:
            jeu = import_module("14_q_learning")
        finally:
            sys.path.pop(0)
        valeurs = jeu.entrainer(np.random.default_rng(42))
        etat = jeu.DEPART
        trajet = [divmod(etat, jeu.TAILLE)]
        for _ in range(pas):
            etat, recompense, termine = jeu.avancer(etat, int(np.argmax(valeurs[etat])))
            trajet.append(divmod(etat, jeu.TAILLE))
        assert termine and recompense == 1
        fond = {"S": "#c2e4d4", "F": "#e1eff5", "H": "#426477", "G": "#f0cb86"}
        for y, ligne in enumerate(jeu.GRILLE):
            for x, case in enumerate(ligne):
                ax.add_patch(plt.Rectangle((x, y), 1, 1, facecolor=fond[case], edgecolor="white", lw=2))
        ys, xs = zip(*trajet)
        ax.plot(np.array(xs) + .5, np.array(ys) + .5, color="#15766a", lw=3, marker="o", markersize=4)
        ax.set(xlim=(0, jeu.TAILLE), ylim=(jeu.TAILLE, 0), aspect="equal")
        ax.set_axis_off()
        return "FrozenLake · chemin de la politique apprise", (
            f"Objectif atteint en {pas} étapes · politique aléatoire : {taux:g} % de réussite"
        ).replace(".", ",")
    if n == 15:
        compte = Counter(l.split(": ", 1)[1] for l in sortie.splitlines())
        barres(ax, [k.capitalize() for k in compte], list(compte.values()), "Anomalies détectées")
        return "Contrôler la qualité d’un CSV", "Anomalies intentionnelles du fichier de démonstration"
    if n == 16:
        contenu = (BASE / "dashboard/donnees.js").read_text().strip().removeprefix("const donnees = ").removesuffix(";")
        iris = json.loads(contenu)["iris"]
        for i, espece in enumerate(("setosa", "versicolor", "virginica")):
            fleurs = [e["dimensions"] for e in iris if e["groupe"] == espece]
            ax.scatter([e[2] for e in fleurs], [e[3] for e in fleurs], label=espece, s=15, alpha=.7, color=COULEURS[i])
        ax.legend(frameon=False, fontsize=8)
        ax.set(xlabel="Longueur du pétale (cm)", ylabel="Largeur du pétale (cm)")
        ax.grid(alpha=.22)
        return "Dashboard EDA · données Iris", f"{len(iris)} observations · vue des dimensions par espèce"
    if n == 17:
        paires = re.findall(r"^(F-\d+).*?solde (-?[\d.]+) €", sortie, re.M)
        y = np.arange(len(paires))
        soldes = [float(v) for _, v in paires]
        ax.barh(y, soldes, color=[COULEURS[0] if v >= 0 else COULEURS[2] for v in soldes])
        ax.set_yticks(y, [t for t, _ in paires])
        ax.invert_yaxis()
        ax.axvline(0, color=ENCRE, linewidth=.8)
        ax.set_xlabel("Solde des factures (€)")
        ax.grid(axis="x", alpha=.22)
        return "Rapprochement des factures", "Solde négatif : trop-perçu · paiement orphelin : 100 €"
    if n == 18:
        paires = re.findall(r"^(\w+).*?commander (\d+)", sortie, re.M)
        barres(ax, [k for k, _ in paires], [int(v) for _, v in paires], "Unités à commander")
        return "Réapprovisionner les stocks", "Quantité proposée en tenant compte de la taille des colis"
    if n == 19:
        distance, seuil = map(float, re.findall(r"([\d.]+)%", sortie.splitlines()[-1]))
        barres(ax, ["Seuil", "Dérive mesurée"], [seuil, distance], "Distance de variation totale (%)")
        return "Détecter une dérive des données", "La distribution observée déclenche une alerte"
    raise ValueError(n)


def enregistrer(numero):
    dossier = BASE / "fiches" / f"{numero:02}"
    sortie = (dossier / "resultats.txt").read_text()
    fig, ax = plt.subplots(figsize=(7.2, 3.65), layout="constrained", facecolor=FOND)
    ax.set_facecolor(FOND)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_axisbelow(True)
    ax.tick_params(labelsize=9)
    try:
        titre, sous_titre = dessiner(numero, ax, sortie)
        fig.suptitle(titre, fontsize=17, fontweight="bold", color=ENCRE)
        ax.set_title(sous_titre, fontsize=9, color="#46615b", pad=10)
        with BytesIO() as tampon:
            fig.savefig(tampon, format="png", dpi=110)
            tampon.seek(0)
            with Image.open(tampon) as image:
                image.convert("RGB").quantize(colors=96).save(dossier / "graphique.png", optimize=True)
    finally:
        plt.close(fig)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("numero", nargs="?", type=int, choices=range(1, 20))
    args = parser.parse_args()
    for numero in ([args.numero] if args.numero else range(1, 20)):
        enregistrer(numero)
