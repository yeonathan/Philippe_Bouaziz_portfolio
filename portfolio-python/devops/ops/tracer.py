"""Illustrer les résultats capturés par les tests HTTP."""
import argparse
from io import BytesIO
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image

FOND = "#eff5f1"
ENCRE = "#193c33"


def enregistrer(fig, fichier):
    try:
        with BytesIO() as tampon:
            fig.savefig(tampon, format="png", dpi=108)
            tampon.seek(0)
            with Image.open(tampon) as img:
                img.convert("RGB").quantize(colors=96).save(fichier, optimize=True)
    finally:
        plt.close(fig)


def graphique(ligne, fichier):
    r = ligne["resultats"]
    fig, ax = plt.subplots(figsize=(7.6, 3.6), layout="constrained", facecolor=FOND)
    ax.set_facecolor(FOND)
    ax.spines[["top", "right"]].set_visible(False)
    y = range(len(r["serie"]))
    valeurs = [m["valeur"] for m in r["serie"]]
    barres = ax.barh(y, valeurs, color="#25806d")
    ax.bar_label(barres, padding=5, labels=[f"{v:g}".replace(".", ",") for v in valeurs])
    ax.set_yticks(list(y), [m["libelle"] for m in r["serie"]])
    ax.invert_yaxis()
    ax.set(xlabel=r["unite"], xlim=(0, max(1, max(valeurs) * 1.24)))
    ax.set_axisbelow(True)
    ax.grid(axis="x", alpha=.2)
    fig.suptitle(r["titre"], weight="bold", fontsize=17, color=ENCRE)
    ax.set_title("Valeurs renvoyées par l’API sur les données de démonstration", fontsize=9, pad=12)
    enregistrer(fig, fichier)


def couverture(projets, mode, fichier):
    fig, ax = plt.subplots(figsize=(8, 3.7), facecolor=FOND, layout="constrained")
    ax.set_facecolor(FOND)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 5.7)
    ax.set_axis_off()
    fig.suptitle("DevOps · Du CSV au service Python", weight="bold", fontsize=20, color=ENCRE)
    mots = {"qualite":"Contrôle CSV","ventes":"Ventes","stocks":"Stocks","scoring":"Scoring","derive":"Dérive"}
    for i, p in enumerate(projets):
        y = 4.4 - .78 * i
        ax.text(.3, y, mots[p["projet"]], size=12, color=ENCRE, weight="bold")
        ax.text(4.5, y, "/api/resultats", size=10, color="#355f54", family="monospace")
        ax.text(7.3, y, f"{p['routes_verifiees']} requêtes OK", size=11, color="#18715b")
        ax.axhline(y-.2, xmin=.02, xmax=.96, color="#c8dbd3", lw=1)
    origine = {"natif": "Python", "compose": "Docker Compose", "kube": "Kubernetes"}[mode]
    ax.text(.3, .12, f"Contrôles HTTP exécutés avec {origine}", color="#355f54", size=10)
    enregistrer(fig, fichier)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rapport", type=Path)
    args = parser.parse_args()
    rapport = json.loads(args.rapport.read_text())
    for app in rapport["projets"]:
        graphique(app, args.rapport.parent / f"{app['projet']}.png")
    couverture(rapport["projets"], rapport["mode"], args.rapport.parent / "devops.png")
