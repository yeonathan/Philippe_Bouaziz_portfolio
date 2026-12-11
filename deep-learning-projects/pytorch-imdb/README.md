# Analyser des avis de films avec PyTorch

Entraînez un modèle à prédire si un avis IMDb est positif ou négatif. Le vocabulaire est construit sur les seuls avis d’entraînement. Le modèle combine des plongements lexicaux, une moyenne par document et un perceptron multicouche. Le script affiche la perte d’entraînement et l’exactitude sur le jeu de test officiel.

Depuis ce dossier, avec Python 3.11 dans un environnement virtuel :

```bash
python -m pip install -r requirements.txt
python train.py --epochs 5
```

Pour un essai rapide, utilisez `--epochs 1 --limit 1000`. Cette option réduit chaque jeu à un échantillon aléatoire reproductible.
