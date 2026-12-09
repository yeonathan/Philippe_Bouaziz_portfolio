"""Créer les illustrations à partir des rapports JSON publiés."""
from io import BytesIO
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image

RACINE = Path(__file__).resolve().parent
FOND, ENCRE, VERT, BLEU = "#eff5f1", "#16382f", "#197660", "#4667a0"


def format_(v):
    return f"{v:g}".replace(".", ",")


def image(nom, rapport):
    fig, ax = plt.subplots(figsize=(7.2, 3.5), layout="constrained", facecolor=FOND)
    ax.set_facecolor(FOND)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_axisbelow(True)
    ax.grid(axis="x", alpha=.22)
    if nom == "pipeline":
        nb = rapport["transactions"]
        ax.barh(["Premier chargement", "Relance"], [nb, sum(rapport["relance_par_lot"])], color=[VERT, BLEU])
        ax.set(xlabel="Nouvelles transactions", xlim=(0, 6), title="Ingestion incrémentale et relance")
        ax.text(nb+.1, 0, str(nb), va="center")
        ax.text(.1, 1, "0", va="center")
    elif nom == "mlops":
        valeurs = [rapport["precision_moyenne"][k] for k in ("reference", "candidat")]
        b = ax.barh(["Modèle en service", "Candidat"], valeurs, color=[BLEU, VERT])
        ax.bar_label(b, labels=[f"{x:.3f}".replace(".", ",") for x in valeurs], padding=5)
        ax.set(xlabel="Précision moyenne sur le test", xlim=(0, .63), title="Comparer le candidat avant promotion")
    elif nom == "ab":
        gain = rapport["conversion"]["gain"] * 100
        bas, haut = [v * 100 for v in rapport["conversion"]["ic95"]]
        seuil = rapport["seuil_gain_conversion"] * 100
        ax.errorbar(gain, .5, xerr=[[gain-bas], [haut-gain]], fmt="o", capsize=6, color=VERT, lw=2)
        ax.axvline(seuil, color=BLEU, linestyle="--", label=f"Seuil métier ({format_(seuil)} point)")
        ax.legend(frameon=False, loc="upper right")
        ax.set(xlim=(0, 4), ylim=(0, 1), yticks=[], xlabel="Gain de conversion (points de pourcentage)",
               title="Test A/B simulé · effet estimé et intervalle à 95 %")
    elif nom == "assistant":
        g = json.loads((RACINE / nom / "resultats/generatif.json").read_text())
        labels = ["Sources correctes", "Motifs conservés", "Abstentions correctes"]
        vals = [(r["sources_correctes"], r["motifs_presents"], r["abstentions_correctes"]) for r in (rapport, g)]
        y = range(3)
        ax.barh([i-.17 for i in y], vals[0], height=.3, label="Extractif", color=VERT)
        ax.barh([i+.17 for i in y], vals[1], height=.3, label="SmolLM2", color=BLEU)
        ax.set(yticks=list(y), yticklabels=labels, xlim=(0, 9.5), xlabel="Nombre de questions", title="Assistant Medium · évaluation sur 12 questions")
        ax.legend(frameon=False, loc="lower right")
    else:
        raise ValueError(nom)
    ax.title.set_color(ENCRE)
    ax.title.set_fontweight("bold")
    sortie = RACINE / nom / "resultats/graphique.png"
    try:
        with BytesIO() as t:
            fig.savefig(t, format="png", dpi=111)
            t.seek(0)
            with Image.open(t) as im:
                im.convert("RGB").quantize(colors=96).save(sortie, optimize=True)
    finally:
        plt.close(fig)


if __name__ == "__main__":
    for nom in ("pipeline", "mlops", "ab", "assistant"):
        data = json.loads((RACINE / nom / "resultats/resultats.json").read_text())
        image(nom, data)
