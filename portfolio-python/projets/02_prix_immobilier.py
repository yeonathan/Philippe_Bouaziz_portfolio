"""Comparer une régression immobilière simulée à une prédiction médiane."""
import numpy as np
from lire_csv import lire_nombres
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

donnees = lire_nombres("immobilier.csv")
surface, distance, prix = donnees.T
x_train, x_test, y_train, y_test = train_test_split(
    np.column_stack([surface, distance]), prix, random_state=42
)
for modele in [DummyRegressor(strategy="median"), RandomForestRegressor(min_samples_leaf=5, random_state=42)]:
    prediction = modele.fit(x_train, y_train).predict(x_test)
    print(f"{type(modele).__name__} : erreur absolue moyenne {mean_absolute_error(y_test, prediction):,.0f} €")
