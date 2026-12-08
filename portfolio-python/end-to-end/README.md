# 10 projets de bout en bout inspirés des articles Medium

Chaque projet part des données utilisées dans l’article, applique une préparation ou un modèle, puis exporte ses indicateurs et un tableau exploitable. Les notebooks ont leurs sorties enregistrées et appellent le script correspondant pour relancer le parcours.

## Catalogue

| Projet | Données | Livrables |
|---|---|---|
| [01 · Audit qualité et KPI Telco](#parcours-01) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/01_qualite_telco.ipynb) · [Résultats](resultats/01_qualite_telco/resultats.json) · [Graphique](resultats/01_qualite_telco/graphique.png) |
| [02 · Prédiction de résiliation](#parcours-02) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/02_prediction_churn.ipynb) · [Résultats](resultats/02_prediction_churn/resultats.json) · [Graphique](resultats/02_prediction_churn/graphique.png) |
| [03 · Estimation de facture mensuelle](#parcours-03) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/03_facture_mensuelle.ipynb) · [Résultats](resultats/03_facture_mensuelle/resultats.json) · [Graphique](resultats/03_facture_mensuelle/graphique.png) |
| [04 · Segmentation de clients](#parcours-04) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/04_segments_telco.ipynb) · [Résultats](resultats/04_segments_telco/resultats.json) · [Graphique](resultats/04_segments_telco/graphique.png) |
| [05 · Seuil de campagne de rétention](#parcours-05) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/05_seuil_retention.ipynb) · [Résultats](resultats/05_seuil_retention/resultats.json) · [Graphique](resultats/05_seuil_retention/graphique.png) |
| [06 · Audit des sous-groupes](#parcours-06) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/06_audit_sous_groupes.ipynb) · [Résultats](resultats/06_audit_sous_groupes/resultats.json) · [Graphique](resultats/06_audit_sous_groupes/graphique.png) |
| [07 · Surveillance de la composition des cohortes](#parcours-07) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/07_derive_cohortes.ipynb) · [Résultats](resultats/07_derive_cohortes/resultats.json) · [Graphique](resultats/07_derive_cohortes/graphique.png) |
| [08 · Scoring par lot pour le CRM](#parcours-08) | [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv) | [Notebook](notebooks/08_scoring_par_lot.ipynb) · [Résultats](resultats/08_scoring_par_lot/resultats.json) · [Graphique](resultats/08_scoring_par_lot/graphique.png) |
| [09 · Nettoyage conditionnel de valeurs](#parcours-09) | [Exemples 4–6 de l’article](donnees/where_nettoyage.csv) | [Notebook](notebooks/09_nettoyage_conditionnel.ipynb) · [Résultats](resultats/09_nettoyage_conditionnel/resultats.json) · [Graphique](resultats/09_nettoyage_conditionnel/graphique.png) |
| [10 · Moteur de règles sur des scores](#parcours-10) | [Exemples 1–3 et 7 de l’article](donnees/where_regles.csv) | [Notebook](notebooks/10_regles_scores.ipynb) · [Résultats](resultats/10_regles_scores/resultats.json) · [Graphique](resultats/10_regles_scores/graphique.png) |

## Installation et exécution

Dans `portfolio-python/end-to-end`, avec **Python 3.11 ou 3.12**.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Sous Windows PowerShell, active l’environnement avec `.venv/Scripts/Activate.ps1`. Lance un script ou ouvre son carnet avec les commandes de sa fiche. Dans JupyterLab, choisis le noyau Python 3 et sélectionne **Run → Run All Cells**. Chaque script écrit `resultats.json` et `tableau.csv` dans `executions/<projet>/`. Le paramètre `--sortie` permet de choisir un autre dossier.

Le premier lancement d’un projet Telco télécharge le [CSV IBM à une version Git précise](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv), vérifie son SHA-256 et le met en cache local. Les deux projets sur `where()` lisent les CSV livrés avec le code. Les projets Telco explorent des questions complémentaires sur le jeu retenu dans l’article AutoGluon. Les modèles de cette série sont des implémentations scikit-learn.

## Fiches d’exécution

<a name="parcours-01"></a>

### 01 · Audit qualité et KPI Telco

Valider les clés, convertir les montants et agréger les KPI par contrat. Utilise les effectifs et les valeurs manquantes pour décider quels contrôles intégrer à l’ingestion.

[Script](01_qualite_telco.py) · [Notebook exécuté](notebooks/01_qualite_telco.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/01_qualite_telco/resultats.json) · [Aperçu CSV](resultats/01_qualite_telco/apercu.csv)

![Graphique des résultats · Audit qualité et KPI Telco](resultats/01_qualite_telco/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 01_qualite_telco.py
python tracer.py 01_qualite_telco
jupyter lab notebooks/01_qualite_telco.ipynb
```

<a name="parcours-02"></a>

### 02 · Prédiction de résiliation

Préparer les variables, entraîner une régression logistique et comparer la précision moyenne à la prévalence sur un test indépendant. Les scores servent à ordonner des clients. Cet instantané historique ne valide pas une prévision à horizon fixe.

[Script](02_prediction_churn.py) · [Notebook exécuté](notebooks/02_prediction_churn.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/02_prediction_churn/resultats.json) · [Aperçu CSV](resultats/02_prediction_churn/apercu.csv)

![Graphique des résultats · Prédiction de résiliation](resultats/02_prediction_churn/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 02_prediction_churn.py
python tracer.py 02_prediction_churn
jupyter lab notebooks/02_prediction_churn.ipynb
```

<a name="parcours-03"></a>

### 03 · Estimation de facture mensuelle

Estimer le montant à partir des services seuls et comparer l’erreur absolue moyenne à la référence médiane. Réserve l’estimateur au contrôle d’écarts. Le tarif officiel doit rester la source de facturation.

[Script](03_facture_mensuelle.py) · [Notebook exécuté](notebooks/03_facture_mensuelle.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/03_facture_mensuelle/resultats.json) · [Aperçu CSV](resultats/03_facture_mensuelle/apercu.csv)

![Graphique des résultats · Estimation de facture mensuelle](resultats/03_facture_mensuelle/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 03_facture_mensuelle.py
python tracer.py 03_facture_mensuelle
jupyter lab notebooks/03_facture_mensuelle.ipynb
```

<a name="parcours-04"></a>

### 04 · Segmentation de clients

Sélectionner le nombre de groupes sur la validation puis décrire les profils et mesurer la silhouette sur le test. Le taux de résiliation sert à décrire les groupes après l’entraînement.

[Script](04_segments_telco.py) · [Notebook exécuté](notebooks/04_segments_telco.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/04_segments_telco/resultats.json) · [Aperçu CSV](resultats/04_segments_telco/apercu.csv)

![Graphique des résultats · Segmentation de clients](resultats/04_segments_telco/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 04_segments_telco.py
python tracer.py 04_segments_telco
jupyter lab notebooks/04_segments_telco.ipynb
```

<a name="parcours-05"></a>

### 05 · Seuil de campagne de rétention

Optimiser un seuil sur validation selon une fonction de coût explicite puis comparer ce seuil à 0,50 sur le test. Les coûts sont des hypothèses de simulation. Ce calcul ne mesure pas l’effet d’une campagne sur la résiliation.

[Script](05_seuil_retention.py) · [Notebook exécuté](notebooks/05_seuil_retention.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/05_seuil_retention/resultats.json) · [Aperçu CSV](resultats/05_seuil_retention/apercu.csv)

![Graphique des résultats · Seuil de campagne de rétention](resultats/05_seuil_retention/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 05_seuil_retention.py
python tracer.py 05_seuil_retention
jupyter lab notebooks/05_seuil_retention.ipynb
```

<a name="parcours-06"></a>

### 06 · Audit des sous-groupes

Comparer les vrais et faux positifs et l’AUC par genre déclaré et statut senior sur le test. Les variables démographiques servent à l’audit. Les écarts observés ne suffisent pas à conclure à l’équité du modèle.

[Script](06_audit_sous_groupes.py) · [Notebook exécuté](notebooks/06_audit_sous_groupes.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/06_audit_sous_groupes/resultats.json) · [Aperçu CSV](resultats/06_audit_sous_groupes/apercu.csv)

![Graphique des résultats · Audit des sous-groupes](resultats/06_audit_sous_groupes/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 06_audit_sous_groupes.py
python tracer.py 06_audit_sous_groupes
jupyter lab notebooks/06_audit_sous_groupes.ipynb
```

<a name="parcours-07"></a>

### 07 · Surveillance de la composition des cohortes

Comparer les catégories de service et de paiement entre deux groupes d’ancienneté avec une distance de variation totale. Les cohortes viennent du même instantané. Les alertes montrent des écarts de composition, sans mesure de dérive dans le temps.

[Script](07_derive_cohortes.py) · [Notebook exécuté](notebooks/07_derive_cohortes.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/07_derive_cohortes/resultats.json) · [Aperçu CSV](resultats/07_derive_cohortes/apercu.csv)

![Graphique des résultats · Surveillance de la composition des cohortes](resultats/07_derive_cohortes/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 07_derive_cohortes.py
python tracer.py 07_derive_cohortes
jupyter lab notebooks/07_derive_cohortes.ipynb
```

<a name="parcours-08"></a>

### 08 · Scoring par lot pour le CRM

Valider les champs, scorer un lot tenu à l’écart et exporter au plus 100 clients au-dessus du seuil. Le CSV local contient les identifiants nécessaires à l’intégration. L’aperçu publié les retire.

[Script](08_scoring_par_lot.py) · [Notebook exécuté](notebooks/08_scoring_par_lot.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/08_scoring_par_lot/resultats.json) · [Aperçu CSV](resultats/08_scoring_par_lot/apercu.csv)

![Graphique des résultats · Scoring par lot pour le CRM](resultats/08_scoring_par_lot/graphique.png)

Données · [IBM Telco Customer Churn](https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv)  
Article de Philippe Bouaziz · [A guide to making the best ML pipeline using AutoGluon 2022 new features](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6)

```bash
python 08_scoring_par_lot.py
python tracer.py 08_scoring_par_lot
jupyter lab notebooks/08_scoring_par_lot.ipynb
```

<a name="parcours-09"></a>

### 09 · Nettoyage conditionnel de valeurs

Appliquer mask, where et fillna aux trois tableaux de l’article, puis exporter les valeurs brutes et corrigées. Ces 13 lignes de démonstration servent à vérifier les règles avant leur application à des données métier.

[Script](09_nettoyage_conditionnel.py) · [Notebook exécuté](notebooks/09_nettoyage_conditionnel.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/09_nettoyage_conditionnel/resultats.json) · [Aperçu CSV](resultats/09_nettoyage_conditionnel/apercu.csv)

![Graphique des résultats · Nettoyage conditionnel de valeurs](resultats/09_nettoyage_conditionnel/graphique.png)

Données · [Exemples 4–6 de l’article](donnees/where_nettoyage.csv)  
Article de Philippe Bouaziz · [7 Best Ways to Use the Where Function in Python](https://blog.devgenius.io/7-best-ways-to-use-the-where-function-in-python-a37c6511b944)

```bash
python 09_nettoyage_conditionnel.py
python tracer.py 09_nettoyage_conditionnel
jupyter lab notebooks/09_nettoyage_conditionnel.ipynb
```

<a name="parcours-10"></a>

### 10 · Moteur de règles sur des scores

Appliquer les quatre scénarios de seuil, de plancher, d’éligibilité et de moyenne d’équipe, puis exporter une piste d’audit. Les règles reproduisent les exemples pédagogiques sur 16 lignes fictives. Elles ne constituent pas un modèle de sélection de personnes.

[Script](10_regles_scores.py) · [Notebook exécuté](notebooks/10_regles_scores.ipynb) · [Dépendances](requirements.txt) · [Indicateurs](resultats/10_regles_scores/resultats.json) · [Aperçu CSV](resultats/10_regles_scores/apercu.csv)

![Graphique des résultats · Moteur de règles sur des scores](resultats/10_regles_scores/graphique.png)

Données · [Exemples 1–3 et 7 de l’article](donnees/where_regles.csv)  
Article de Philippe Bouaziz · [7 Best Ways to Use the Where Function in Python](https://blog.devgenius.io/7-best-ways-to-use-the-where-function-in-python-a37c6511b944)

```bash
python 10_regles_scores.py
python tracer.py 10_regles_scores
jupyter lab notebooks/10_regles_scores.ipynb
```
