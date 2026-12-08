# Résultats des 19 exécutions sur CSV

## 01 · Survie sur le Titanic

Données : [titanic.csv](donnees/titanic.csv)

```text
ROC AUC sur données simulées : 0.821
```

## 02 · Prix de l’immobilier

Données : [immobilier.csv](donnees/immobilier.csv)

```text
DummyRegressor : erreur absolue moyenne 131,904 €
RandomForestRegressor : erreur absolue moyenne 15,793 €
```

## 03 · Classification Iris

Données : [iris.csv](donnees/iris.csv)

```text
              precision    recall  f1-score   support

      setosa       1.00      1.00      1.00        12
  versicolor       0.81      1.00      0.90        13
   virginica       1.00      0.77      0.87        13

    accuracy                           0.92        38
   macro avg       0.94      0.92      0.92        38
weighted avg       0.94      0.92      0.92        38
```

## 04 · Chiffres manuscrits

Données : [chiffres.csv](donnees/chiffres.csv)

```text
Exactitude : 95.1%
Matrice de confusion (lignes réelles, colonnes prédites)
[[22  0  0  0  0  0  0  0  0  0]
 [ 0 21  1  0  0  0  0  0  1  0]
 [ 0  0 22  0  0  0  0  0  0  0]
 [ 0  0  0 22  0  0  0  0  1  0]
 [ 0  0  0  0 21  0  0  1  1  0]
 [ 0  0  0  0  0 22  1  0  0  0]
 [ 1  0  0  0  0  0 22  0  0  0]
 [ 0  0  1  0  0  0  0 21  0  0]
 [ 0  0  0  0  0  0  0  0 22  0]
 [ 0  0  0  0  0  1  0  1  1 19]]
```

## 05 · Résiliation client

Données : [churn.csv](donnees/churn.csv)

```text
Taux de résiliation : 17.5%
Précision moyenne : 0.498
```

## 06 · Détection de fraude

Données : [fraude.csv](donnees/fraude.csv)

```text
Prévalence : 2.50% | précision moyenne : 0.762
```

## 07 · Segmentation client

Données : [segmentation.csv](donnees/segmentation.csv)

```text
Silhouette : 0.778
80 clients | 7.1 achats | 159 €
80 clients | 14.0 achats | 381 €
80 clients | 2.0 achats | 39 €
```

## 08 · Prévision des ventes

Données : [ventes_journalieres.csv](donnees/ventes_journalieres.csv)

```text
MAE référence saisonnière : 9.30
MAE modèle : 3.61
```

## 09 · Recommandation de films

Données : [films.csv](donnees/films.csv)

```text
Signal Perdu : similarité 0.96
Vacances : similarité 0.34
Le Jardin : similarité 0.00
```

## 10 · Analyse de sentiments

Données : [avis.csv](donnees/avis.csv)

```text
positif | produit excellent et service rapide
négatif | livraison lente et produit inutilisable
```

## 11 · Débruitage d’images

Données : [chiffres.csv](donnees/chiffres.csv)

```text
Erreur quadratique sans débruitage : 0.0516
Erreur quadratique après débruitage : 0.0270
```

## 12 · Analyse des ventes

Données : [transactions.csv](donnees/transactions.csv)

```text
2025-01 | Café | 25.50 €
2025-01 | Thé | 12.40 €
2025-02 | Café | 34.00 €
2025-02 | Thé | 6.20 €
```

## 13 · Bandit à plusieurs bras

Données : [bandit.csv](donnees/bandit.csv)

```text
Uniforme | regret cumulé moyen sur 20 simulations : 170.4
Epsilon-greedy | regret cumulé moyen sur 20 simulations : 42.1
```

## 14 · Navigation FrozenLake

Données : [frozenlake.csv](donnees/frozenlake.csv)

```text
Politique aléatoire : 1.3% de réussite sur 1 000 épisodes
Politique apprise sur la grille fixe : réussite=True, étapes=6
```

## 15 · Qualité des données CSV

Données : [qualite.csv](donnees/qualite.csv)

```text
Ligne 3 : identifiant dupliqué
Ligne 4 : montant invalide
Ligne 5 : montant invalide
Ligne 6 : montant invalide
```

## 16 · Dashboard EDA

Données : [iris.csv](donnees/iris.csv) et [ventes_exemple.csv](notebooks/ventes_exemple.csv)

```text
Données du dashboard écrites dans dashboard/donnees.js
```

## 17 · Rapprochement de factures

Données : [factures.csv](donnees/factures.csv) et [paiements.csv](donnees/paiements.csv)

```text
F-001 | soldée | solde 0.00 €
F-002 | à encaisser | solde 50.00 €
F-003 | à encaisser | solde 890.00 €
F-004 | trop-perçu | solde -30.00 €
F-099 | paiement sans facture | 100.00 €
```

## 18 · Réapprovisionnement des stocks

Données : [inventaire.csv](donnees/inventaire.csv)

```text
CAFE | stock cible 52 | quantité à commander 24
THE | stock cible 45 | quantité à commander 0
CACAO | stock cible 32 | quantité à commander 6
FILTRE | stock cible 30 | quantité à commander 0
```

## 19 · Surveillance de dérive des données

Données : [derive_ml.csv](donnees/derive_ml.csv)

```text
actif | référence 55% | courante 40%
inactif | référence 20% | courante 20%
nouveau | référence 25% | courante 40%
Distance de variation totale : 15.0% | seuil : 10.0% | alerte de dérive
```

