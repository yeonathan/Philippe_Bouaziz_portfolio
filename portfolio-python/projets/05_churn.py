"""Estimer le risque de résiliation à partir d'un historique simulé."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(42)
anciennete = rng.integers(1, 72, 1200)
tickets = rng.poisson(2, 1200)
score = -1.4 - 0.05 * anciennete + 0.65 * tickets
y = rng.binomial(1, 1 / (1 + np.exp(-score)))
x_train, x_test, y_train, y_test = train_test_split(
    np.column_stack([anciennete, tickets]), y, stratify=y, random_state=42
)
modele = make_pipeline(StandardScaler(), LogisticRegression()).fit(x_train, y_train)
print(f"Taux de résiliation : {y_test.mean():.1%}")
print(f"Précision moyenne : {average_precision_score(y_test, modele.predict_proba(x_test)[:, 1]):.3f}")
