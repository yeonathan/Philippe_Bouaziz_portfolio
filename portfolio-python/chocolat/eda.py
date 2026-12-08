"""Auditer et explorer les données de dégustation Flavors of Cacao."""
import argparse
from io import BytesIO
import json
from pathlib import Path

import pandas as pd
from PIL import Image

from analyser import RACINE, charger_brut, preparer
import matplotlib.pyplot as plt


def tracer(donnees, origines, annuel, correlation, chemin):
    fond, brun, vert, encre = "#fcf7ef", "#9a5c2b", "#28766a", "#332419"
    fig, axes = plt.subplots(2, 2, figsize=(11, 8), layout="constrained", facecolor=fond)
    for ax in axes.flat:
        ax.set_facecolor(fond)
        ax.spines[["top", "right"]].set_visible(False)
        ax.set_axisbelow(True)
    ax = axes[0, 0]
    ax.hist(donnees["cacao"], bins=range(40, 106, 5), color=brun, edgecolor=fond)
    ax.axvline(70, linestyle="--", color=vert, label="70 % de cacao")
    ax.legend(frameon=False)
    ax.set(title="Distribution de la teneur en cacao", xlabel="Cacao (%)", ylabel="Dégustations")

    ax = axes[0, 1]
    groupes = donnees.groupby("country_of_bean_origin")["rating"]
    noms = list(origines.sort_values("mediane").index)
    ax.boxplot([groupes.get_group(n).to_numpy() for n in noms], vert=False, patch_artist=True,
               boxprops={"facecolor":"#bedcd5","edgecolor":vert},
               medianprops={"color":encre,"linewidth":1.8}, flierprops={"markersize":3,"alpha":.45})
    etiquettes = {"Dominican Republic":"Rép. dominicaine", "Ecuador":"Équateur", "Peru":"Pérou"}
    ax.set_yticks(range(1, len(noms) + 1), [f"{etiquettes.get(n,n)} (n={origines.loc[n, 'effectif']})" for n in noms])
    ax.set(title="Notes pour les 6 origines les plus représentées", xlabel="Note sur 5", xlim=(.9, 4.2))

    ax = axes[1, 0]
    ax.plot(annuel.index, annuel["moyenne"], color=vert, linewidth=1.5)
    ax.scatter(annuel.index, annuel["moyenne"], s=12 + annuel["effectif"] * .32, color=vert)
    ax.set_xticks(annuel.index[::3])
    ax.set(title="Notes moyennes par année", xlabel="Année de dégustation", ylabel="Note moyenne sur 5")
    ax.text(.03, .94, "Taille du point = effectif", transform=ax.transAxes, fontsize=9, color=encre)

    ax = axes[1, 1]
    image = ax.imshow(correlation, vmin=-1, vmax=1, cmap="BrBG", aspect="auto")
    ax.set_xticks(range(3), correlation.columns)
    ax.set_yticks(range(3), correlation.index)
    for y in range(3):
        for x in range(3):
            r = correlation.iloc[y, x]
            ax.text(x, y, f"{r:.2f}".replace(".", ","), ha="center", va="center",
                    color="white" if abs(r) > .65 else encre)
    ax.set_title("Associations entre variables numériques")
    fig.colorbar(image, ax=ax, label="Corrélation de Spearman", shrink=.86)
    for ax in axes.flat[:3]:
        ax.grid(axis="y", color="#bda99a", alpha=.25)
    fig.suptitle("Flavors of Cacao · Analyse exploratoire", fontsize=19, fontweight="bold", color=encre)
    try:
        with BytesIO() as tampon:
            fig.savefig(tampon, format="png", dpi=115)
            tampon.seek(0)
            with Image.open(tampon) as png:
                png.convert("RGB").quantize(colors=128).save(chemin, optimize=True)
    finally:
        plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "resultats")
    args = parser.parse_args()
    brut = charger_brut()
    donnees, exclues = preparer(brut)
    pays = donnees.loc[~donnees["country_of_bean_origin"].isin(["Blend", "Unknown"])]
    origines = pays.groupby("country_of_bean_origin")["rating"].agg(effectif="size", moyenne="mean", mediane="median")
    origines = origines.nlargest(6, "effectif")
    annuel = donnees.groupby("review_date")["rating"].agg(effectif="size", moyenne="mean", mediane="median")
    numeriques = donnees[["cacao", "rating", "review_date"]].set_axis(["Cacao", "Note", "Année"], axis=1)
    spearman = numeriques.corr(method="spearman")
    pearson = numeriques.corr(method="pearson")
    profil = pd.DataFrame({"type_source": brut.dtypes.astype(str), "manquants": brut.isna().sum(),
                           "valeurs_distinctes": brut.nunique()})
    profil["type_eda"] = profil["type_source"]
    profil.loc["cocoa_percent", "type_eda"] = str(donnees["cacao"].dtype)
    bilan = {
        "lignes_source": len(brut), "colonnes_source": len(brut.columns), "lignes_retenues": len(donnees),
        "lignes_exclues": exclues, "doublons_exacts": int(brut.duplicated().sum()),
        "manquants_par_colonne": {k: int(v) for k, v in brut.isna().sum().items() if v},
        "cacao_median_pct": float(donnees["cacao"].median()), "note_mediane": float(donnees["rating"].median()),
        "association_cacao_note_spearman": round(float(spearman.loc["Cacao", "Note"]), 4),
        "association_cacao_note_pearson": round(float(pearson.loc["Cacao", "Note"]), 4),
    }
    args.sortie.mkdir(parents=True, exist_ok=True)
    exports = {"profil_colonnes": profil, "origines": origines, "annees": annuel,
               "correlation_spearman": spearman, "correlation_pearson": pearson}
    for nom, tableau in exports.items():
        tableau.to_csv(args.sortie / f"eda_{nom}.csv", float_format="%.4f")
    rapport = json.dumps(bilan, indent=2, ensure_ascii=False, allow_nan=False)
    (args.sortie / "eda_bilan.json").write_text(rapport + "\n", encoding="utf-8")
    tracer(donnees, origines, annuel, spearman, args.sortie / "eda_chocolat.png")
    print(rapport)


if __name__ == "__main__":
    main()
