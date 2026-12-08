# Chocolat noir et notes de dégustation

Projet compagnon d’un nouvel épisode de la [série chocolat de Philippe Bouaziz sur Medium](https://medium.com/@yonathanbouazizboaz) sur le lien entre teneur en cacao et note de dégustation. L’analyse couvre 2 530 dégustations de 580 fabricants, avec une validation par fabricant.

- [Nouvel article prêt à publier sur Medium](ARTICLE_MEDIUM.md)
- Article Medium de Philippe Bouaziz · [Better, Faster, Stronger Python Exploratory Data Analysis (EDA)](https://medium.com/data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64)
- [Notebook Jupyter avec les résultats](chocolat.ipynb)
- [Graphique](resultats/chocolat.png) · [Indicateurs JSON](resultats/indicateurs.json) · [Agrégats CSV](resultats/notes_par_teneur.csv)
- [Dataset documenté par TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/a7a7ecdd3a1b87ad75903db4d0081b9199413385/data/2022/2022-01-18)

![Notes selon la teneur en cacao et comparaison des erreurs de prédiction](resultats/chocolat.png)

## Analyse exploratoire

Le [tableau de bord EDA](resultats/eda_chocolat.png) montre la distribution de la teneur en cacao, les notes des six origines les plus représentées hors assemblages, les moyennes annuelles avec leurs effectifs et les corrélations de Spearman.

![Histogramme des teneurs, boxplots des notes par origine, évolution annuelle et matrice de corrélation](resultats/eda_chocolat.png)

Sur 2 530 dégustations, l’audit relève **87 valeurs manquantes dans la colonne des ingrédients** et **aucun doublon exact**. La teneur médiane est de **70 %** et la note médiane de **3,25 sur 5**. La corrélation de Spearman entre teneur et note vaut **−0,11**. Les moyennes annuelles décrivent les dégustations disponibles chaque année, dont les volumes et la composition varient.

- [Bilan qualité](resultats/eda_bilan.json) · [Types et valeurs manquantes par colonne](resultats/eda_profil_colonnes.csv)
- [Statistiques par origine](resultats/eda_origines.csv) · [Statistiques par année](resultats/eda_annees.csv)
- [Corrélations de Spearman](resultats/eda_correlation_spearman.csv) · [Corrélations de Pearson](resultats/eda_correlation_pearson.csv)

## Reproduire

Depuis ce dossier, avec Python 3.11 ou 3.12.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python eda.py
python analyser.py
jupyter lab chocolat.ipynb
```

Le script télécharge le CSV de référence lors du premier lancement, vérifie son empreinte SHA-256 et le conserve dans `.cache/`. Il écrit le graphique, les agrégats et les indicateurs dans `resultats/`. Dans JupyterLab, sélectionne le noyau Python 3 et exécute toutes les cellules pour régénérer les résultats.
