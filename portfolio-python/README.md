# Portfolio Python | 19 projets avec scripts

Cette sélection couvre l’analyse de données, l’analyse exploratoire (EDA), le machine learning, le deep learning et le reinforcement learning. Les références sont des jeux de données, défis et tutoriels qui documentent les cas d’usage. Les statistiques publiques de consultation par les recruteurs n’ont pas pu être établies. La numérotation sert à retrouver les scripts.

## Catalogue

La colonne « Medium » propose une lecture liée au thème du projet. Le lien vers le profil figure pour les projets où aucun article correspondant n’a été identifié.

### Data analyse

| Projet | Ce que montre le script | Référence | Medium |
|---|---|---|---|
| [12 · Analyse des ventes](projets/12_analyse_ventes.py) | Agrégation du chiffre d’affaires par mois et produit sur un CSV fictif | [Microsoft · AdventureWorks](https://learn.microsoft.com/en-us/sql/samples/adventureworks-install-configure) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [15 · Qualité des données CSV](projets/15_qualite_donnees.py) | Détection des doublons, identifiants manquants et montants invalides | [Great Expectations · Documentation](https://docs.greatexpectations.io/) | [Erreurs courantes en Python pour la data science](https://medium.com/dev-genius/10-most-commons-errors-in-python-codes-for-data-science-77b0e660afbe) |

### EDA · Analyse exploratoire

| Projet | Ce que montre le script | Référence | Medium |
|---|---|---|---|
| [16 · Dashboard EDA](projets/16_eda_dashboard.py) | [Ouvrir le tableau de bord interactif](dashboard/index.html) pour explorer Iris par espèce et mesure ou des ventes simulées par produit et mois | [UCI · Iris](https://archive.ics.uci.edu/dataset/53/iris) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |

Le tableau de bord s’ouvre directement dans un navigateur, y compris hors ligne après extraction du ZIP. Les filtres actualisent les indicateurs, le graphique et le tableau détaillé. Pour régénérer ses données, lancez `python projets/16_eda_dashboard.py`.

#### Notebook Jupyter · Exploration des ventes

- [Notebook avec les résultats enregistrés](notebooks/eda_ventes.ipynb)
- [CSV d’exemple · 36 ventes mensuelles simulées](notebooks/ventes_exemple.csv)
- [Voir les trois graphiques](notebooks/graphiques_ventes.png)

Pour réexécuter les cellules après avoir activé l’environnement Python, lancez les commandes suivantes puis ouvrez `eda_ventes.ipynb` et exécutez toutes les cellules.

```bash
python -m pip install jupyterlab pandas matplotlib
cd notebooks
jupyter lab
```

### Machine learning

| Projet | Ce que montre le script | Référence | Medium |
|---|---|---|---|
| [01 · Survie sur le Titanic](projets/01_titanic.py) | Classification binaire et ROC AUC sur des passagers simulés | [Kaggle · Titanic](https://www.kaggle.com/competitions/titanic) | [Sélection de variables en Python](https://medium.com/towards-data-science/best-bulletproof-python-feature-selection-methods-every-data-scientist-should-know-7c1027a833c6) |
| [02 · Prix de l’immobilier](projets/02_prix_immobilier.py) | Régression et comparaison à une référence médiane sur des prix simulés | [Kaggle · House Prices](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques) | [Sélection de variables en Python](https://medium.com/towards-data-science/best-bulletproof-python-feature-selection-methods-every-data-scientist-should-know-7c1027a833c6) |
| [03 · Classification Iris](projets/03_iris.py) | Prétraitement, k plus proches voisins et rapport par espèce sur des mesures réelles | [UCI · Iris](https://archive.ics.uci.edu/dataset/53/iris) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [05 · Résiliation client](projets/05_churn.py) | Estimation du risque et mesure de précision moyenne sur des clients simulés | [IBM · Telco Customer Churn](https://community.ibm.com/community/user/businessanalytics/blogs/steven-macko/2019/07/11/telco-customer-churn-1113) | [Sélection de variables en Python](https://medium.com/towards-data-science/best-bulletproof-python-feature-selection-methods-every-data-scientist-should-know-7c1027a833c6) |
| [06 · Détection de fraude](projets/06_fraude.py) | Traitement du déséquilibre et mesure de précision moyenne sur des transactions simulées | [Kaggle · Credit Card Fraud](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) | [Détection des valeurs atypiques](https://medium.com/towards-data-science/what-you-always-wanted-to-know-about-outliers-detection-but-never-dared-to-ask-f040d9ca64d9) |
| [07 · Segmentation client](projets/07_segmentation.py) | K-means, profils des groupes et score de silhouette sur des clients simulés | [UCI · Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [08 · Prévision des ventes](projets/08_ventes.py) | Découpage chronologique et comparaison à une prévision saisonnière sur des ventes simulées | [Kaggle · Store Sales](https://www.kaggle.com/competitions/store-sales-time-series-forecasting) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [09 · Recommandation de films](projets/09_recommandation.py) | Classement par similarité cosinus sur des genres et notes fictifs | [GroupLens · MovieLens](https://grouplens.org/datasets/movielens/) | [Personnalisation d’un programme sportif avec Spark](https://medium.com/@yonathanbouazizboaz/7e95a0c2298a) |
| [10 · Analyse de sentiments](projets/10_sentiments.py) | Vectorisation TF-IDF et classification de petits avis fictifs en français | [Stanford · IMDb](https://ai.stanford.edu/~amaas/data/sentiment/) | [MLOps · Déployer et opérer le machine learning](https://medium.datadriveninvestor.com/mlops-bridging-the-gap-between-machine-learning-and-operations-af0bb06569b) |

### Deep learning

| Projet | Ce que montre le script | Référence | Medium |
|---|---|---|---|
| [04 · Chiffres manuscrits](projets/04_chiffres.py) | Réseau à trois couches cachées et matrice de confusion sur le jeu réel Digits | [scikit-learn · Digits](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html) | [MLOps · Déployer et opérer le machine learning](https://medium.datadriveninvestor.com/mlops-bridging-the-gap-between-machine-learning-and-operations-af0bb06569b) |
| [11 · Débruitage d’images](projets/11_autoencodeur.py) | Autoencodeur à trois couches cachées évalué sur des chiffres réels bruités artificiellement | [scikit-learn · Digits](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html) | [Profil Medium](https://medium.com/@yonathanbouazizboaz) |

### Reinforcement learning

| Projet | Ce que montre le script | Référence | Medium |
|---|---|---|---|
| [13 · Bandit à plusieurs bras](projets/13_bandit.py) | Stratégie epsilon-greedy et regret cumulé sur des clics simulés | [Sutton et Barto · Reinforcement Learning](http://incompleteideas.net/book/the-book-2nd.html) | [Profil Medium](https://medium.com/@yonathanbouazizboaz) |
| [14 · Navigation FrozenLake](projets/14_q_learning.py) | Q-learning tabulaire comparé à une politique aléatoire sur une grille déterministe | [Gymnasium · FrozenLake](https://gymnasium.farama.org/environments/toy_text/frozen_lake/) | [Profil Medium](https://medium.com/@yonathanbouazizboaz) |

### Automatisation métier et suivi ML

| Projet | Ce que montre le script | CSV | Medium |
|---|---|---|---|
| [17 · Rapprochement de factures](projets/17_rapprochement.py) | Regrouper les paiements fractionnés et signaler les soldes, trop-perçus et paiements sans facture | [Factures](donnees/factures.csv) · [Paiements](donnees/paiements.csv) | [Profil Medium](https://medium.com/@yonathanbouazizboaz) |
| [18 · Réapprovisionnement des stocks](projets/18_reapprovisionnement.py) | Proposer une quantité à commander en tenant compte du délai, du stock de sécurité et des colis | [Inventaire](donnees/inventaire.csv) | [Better, Faster, Stronger Python EDA](https://medium.com/towards-data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [19 · Surveillance de dérive des données](projets/19_derive_ml.py) | Comparer la répartition des segments et déclencher une alerte selon un seuil configurable | [Segments par période](donnees/derive_ml.csv) | [MLOps](https://medium.datadriveninvestor.com/mlops-bridging-the-gap-between-machine-learning-and-operations-af0bb06569b) |

La quantité proposée suppose une demande quotidienne stable et l’arrivée des commandes en cours à temps. La mesure de dérive compare les entrées du modèle. Pour évaluer l’évolution de ses performances, il faut aussi des résultats observés.

## Exécutions avec les CSV d’exemple

Les 19 scripts lisent les [CSV fournis](donnees/). Le dashboard lit aussi le [CSV des ventes du notebook](notebooks/ventes_exemple.csv). Les [résultats d’exécution](RESULTATS_CSV.md) montrent la sortie de chaque script et indiquent le CSV utilisé. Le [notebook des 19 exécutions](notebooks/executions_csv.ipynb) contient les mêmes sorties et permet de relancer les scripts.

## Exécution

Depuis le dossier `portfolio-python`, avec Python 3.10 ou plus récent.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python projets/03_iris.py
```

Les scripts fonctionnent hors ligne une fois les dépendances installées. Les CSV Iris et Digits proviennent de scikit-learn. La classification et l’autoencodeur réutilisent le CSV Digits. Les autres projets utilisent des données fictives ou des environnements simulés.

```bash
python projets/12_analyse_ventes.py
python projets/04_chiffres.py
python projets/11_autoencodeur.py
python projets/13_bandit.py
python projets/14_q_learning.py
```

Pour contrôler vos données, passez à `15_qualite_donnees.py` le chemin d’un CSV UTF-8 avec les colonnes `id` et `montant`.
