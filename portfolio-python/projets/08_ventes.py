"""Prévoir des ventes simulées avec validation chronologique."""
import numpy as np
from lire_csv import lire_nombres
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

donnees = lire_nombres("ventes_journalieres.csv")
jour, ventes = donnees[donnees[:, 0].argsort()].T
x = np.column_stack([jour, np.sin(2 * np.pi * jour / 7), np.cos(2 * np.pi * jour / 7)])
coupure = int(len(ventes) * 0.8)
modele = LinearRegression().fit(x[:coupure], ventes[:coupure])
prediction = modele.predict(x[coupure:])
reference = np.resize(ventes[coupure - 7:coupure], len(ventes) - coupure)
print(f"MAE référence saisonnière : {mean_absolute_error(ventes[coupure:], reference):.2f}")
print(f"MAE modèle : {mean_absolute_error(ventes[coupure:], prediction):.2f}")
