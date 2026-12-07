"""Prévoir des ventes simulées avec validation chronologique."""
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

rng = np.random.default_rng(42)
jour = np.arange(140)
x = np.column_stack([jour, np.sin(2 * np.pi * jour / 7), np.cos(2 * np.pi * jour / 7)])
ventes = 90 + 0.45 * jour + 16 * x[:, 1] + rng.normal(0, 4, len(jour))
coupure = 112
modele = LinearRegression().fit(x[:coupure], ventes[:coupure])
prediction = modele.predict(x[coupure:])
reference = np.tile(ventes[coupure - 7:coupure], 4)
print(f"MAE référence saisonnière : {mean_absolute_error(ventes[coupure:], reference):.2f}")
print(f"MAE modèle : {mean_absolute_error(ventes[coupure:], prediction):.2f}")
