# Classifier des vêtements avec TensorFlow et Keras

Entraînez un réseau convolutif pour distinguer les dix catégories de Fashion-MNIST. Les pixels sont normalisés et une partie du jeu d’entraînement sert de validation. Le script affiche ensuite l’exactitude sur le jeu de test officiel.

Depuis ce dossier, avec Python 3.11 dans un environnement virtuel :

```bash
python -m pip install -r requirements.txt
python train.py --epochs 5
```

Pour un premier essai, utilisez `--epochs 1`.
