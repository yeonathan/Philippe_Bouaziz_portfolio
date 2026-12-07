"""Apprendre à débruiter les chiffres manuscrits du jeu Digits."""
import numpy as np
from lire_csv import lire_nombres
from sklearn.metrics import mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPRegressor

rng = np.random.default_rng(42)
images = lire_nombres("chiffres.csv")[:, :-1] / 16.0
train, test = train_test_split(images, random_state=42)
train_bruite = np.clip(train + rng.normal(0, 0.30, train.shape), 0, 1)
test_bruite = np.clip(test + rng.normal(0, 0.30, test.shape), 0, 1)

modele = MLPRegressor(
    hidden_layer_sizes=(64, 40, 64),
    max_iter=500,
    tol=1e-5,
    early_stopping=False,
    random_state=42,
)
modele.fit(train_bruite, train)
reconstruction = np.clip(modele.predict(test_bruite), 0, 1)
print(f"Erreur quadratique sans débruitage : {mean_squared_error(test, test_bruite):.4f}")
print(f"Erreur quadratique après débruitage : {mean_squared_error(test, reconstruction):.4f}")
