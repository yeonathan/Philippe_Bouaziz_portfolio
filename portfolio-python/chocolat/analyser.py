"""Analyser la relation entre teneur en cacao et notes de dégustation."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from urllib.request import urlopen

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from PIL import Image
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import GroupKFold, cross_val_predict
from sklearn.metrics import mean_absolute_error

RACINE = Path(__file__).resolve().parent
SOURCE = ("https://raw.githubusercontent.com/rfordatascience/tidytuesday/"
          "a7a7ecdd3a1b87ad75903db4d0081b9199413385/data/2022/2022-01-18/chocolate.csv")
EMPREINTE = "356e2639eccb6859407a1202c15e1e444cf5c22e0da128c889824cfcb647127d"


def charger_brut():
    fichier = RACINE / ".cache" / "chocolate.csv"
    if fichier.exists():
        contenu = fichier.read_bytes()
    else:
        with urlopen(SOURCE, timeout=30) as reponse:
            contenu = reponse.read()
    if sha256(contenu).hexdigest() != EMPREINTE:
        raise ValueError("Le CSV ne correspond pas à la version de référence.")
    if not fichier.exists():
        fichier.parent.mkdir(exist_ok=True)
        fichier.write_bytes(contenu)
    return pd.read_csv(BytesIO(contenu))


def preparer(donnees):
    donnees = donnees.copy()
    donnees["cacao"] = pd.to_numeric(donnees["cocoa_percent"].str.rstrip("%"), errors="coerce")
    valides = donnees["cacao"].between(0, 100) & donnees["rating"].between(1, 5)
    valides &= donnees["company_manufacturer"].notna()
    return donnees.loc[valides].copy(), int((~valides).sum())


def charger():
    return preparer(charger_brut())


def analyser(donnees):
    x, y = donnees[["cacao"]], donnees["rating"]
    groupes = donnees["company_manufacturer"]
    partition = GroupKFold(n_splits=5)
    erreurs = {}
    modeles = {
        "mediane": DummyRegressor(strategy="median"),
        "cacao_seul": HistGradientBoostingRegressor(max_iter=100, max_leaf_nodes=7, random_state=42),
    }
    for nom, modele in modeles.items():
        predictions = cross_val_predict(modele, x, y, groups=groupes, cv=partition)
        erreurs[nom] = float(mean_absolute_error(y, predictions))
    resume = donnees.groupby("cacao")["rating"].agg(effectif="size", note_moyenne="mean").reset_index()
    return erreurs, resume


def tracer(donnees, resume, erreurs, sortie):
    clair, fonce, accent = "#fcf7ef", "#332419", "#925108"
    fig, (gauche, droite) = plt.subplots(1, 2, figsize=(10.5, 4.6), layout="constrained",
                                        gridspec_kw={"width_ratios": [1.7, 1]}, facecolor=clair)
    for ax in (gauche, droite):
        ax.set_facecolor(clair)
        ax.spines[["top", "right"]].set_visible(False)
        ax.grid(axis="y", alpha=.22)
        ax.set_axisbelow(True)
    gauche.scatter(donnees["cacao"], donnees["rating"], alpha=.12, s=15, color=accent, label="Dégustations")
    frequents = resume.loc[resume["effectif"] >= 20]
    gauche.scatter(frequents["cacao"], frequents["note_moyenne"], s=30, marker="D", color="#27695e",
                   label="Moyenne (≥ 20 notes)")
    gauche.set(xlabel="Teneur en cacao (%)", ylabel="Note sur 5", title="Même teneur, notes différentes")
    gauche.legend(frameon=False, loc="lower left")
    barres = droite.bar(["Référence\nmédiane", "Cacao\nseul"], list(erreurs.values()), color=["#7c6759", "#27695e"])
    droite.bar_label(barres, fmt="%.3f", padding=5)
    droite.set(title="Prédiction sur des fabricants inédits", ylabel="Erreur absolue moyenne (points)",
               ylim=(0, max(erreurs.values()) * 1.25))
    fig.suptitle("Chocolat noir : le pourcentage de cacao dit-il tout ?", fontsize=17, fontweight="bold", color=fonce)
    with BytesIO() as tampon:
        fig.savefig(tampon, format="png", dpi=115)
        tampon.seek(0)
        with Image.open(tampon) as image:
            image.convert("RGB").quantize(colors=128).save(sortie, optimize=True)
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "resultats")
    args = parser.parse_args()
    donnees, exclues = charger()
    erreurs, resume = analyser(donnees)
    notes_70 = donnees.loc[donnees["cacao"].eq(70), "rating"]
    chiffres = {
        "degustations": len(donnees), "lignes_exclues": exclues,
        "fabricants": donnees["company_manufacturer"].nunique(),
        "annees": [int(donnees["review_date"].min()), int(donnees["review_date"].max())],
        "pearson_cacao_note": donnees["cacao"].corr(donnees["rating"]),
        "tablettes_a_70_pct": len(notes_70),
        "notes_a_70_pct": [float(notes_70.min()), float(notes_70.max())],
        "mae_validation_par_fabricant": erreurs,
    }
    args.sortie.mkdir(parents=True, exist_ok=True)
    resume.to_csv(args.sortie / "notes_par_teneur.csv", index=False, float_format="%.4f")
    rapport = json.dumps(chiffres, indent=2, ensure_ascii=False, allow_nan=False)
    (args.sortie / "indicateurs.json").write_text(rapport + "\n", encoding="utf-8")
    tracer(donnees, resume, erreurs, args.sortie / "chocolat.png")
    print(rapport)


if __name__ == "__main__":
    main()
