# Chocolat noir et notes de dégustation

Projet compagnon d’un nouvel épisode de la [série chocolat de Philippe Bouaziz sur Medium](https://medium.com/@yonathanbouazizboaz) sur le lien entre teneur en cacao et note de dégustation. L’analyse couvre 2 530 dégustations de 580 fabricants, avec une validation par fabricant.

- [Nouvel article prêt à publier sur Medium](ARTICLE_MEDIUM.md)
- Article Medium de Philippe Bouaziz · [Better, Faster, Stronger Python Exploratory Data Analysis (EDA)](https://medium.com/data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64)
- [Notebook Jupyter avec les résultats](chocolat.ipynb)
- [Graphique](resultats/chocolat.png) · [Indicateurs JSON](resultats/indicateurs.json) · [Agrégats CSV](resultats/notes_par_teneur.csv)
- [Dataset documenté par TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/a7a7ecdd3a1b87ad75903db4d0081b9199413385/data/2022/2022-01-18)

![Notes selon la teneur en cacao et comparaison des erreurs de prédiction](resultats/chocolat.png)

## Reproduire

Depuis ce dossier, avec Python 3.11 ou 3.12.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python analyser.py
jupyter lab chocolat.ipynb
```

Le script télécharge le CSV de référence lors du premier lancement, vérifie son empreinte SHA-256 et le conserve dans `.cache/`. Il écrit le graphique, les agrégats et les indicateurs dans `resultats/`. Dans JupyterLab, sélectionne le noyau Python 3 et exécute toutes les cellules pour régénérer les résultats.
