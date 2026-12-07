"""Comparer une régression immobilière simulée à une prédiction médiane."""
import numpy as np
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(42)
surface = rng.integers(20, 210, 1000)
distance = rng.uniform(1, 35, 1000)
prix = 55_000 + 2650 * surface + 80_000 / distance + rng.normal(0, 18_000, 1000)
x_train, x_test, y_train, y_test = train_test_split(
    np.column_stack([surface, distance]), prix, random_state=42
)
for modele in [DummyRegressor(strategy="median"), RandomForestRegressor(min_samples_leaf=5, random_state=42)]:
    prediction = modele.fit(x_train, y_train).predict(x_test)
    print(f"{type(modele).__name__} : erreur absolue moyenne {mean_absolute_error(y_test, prediction):,.0f} €")
