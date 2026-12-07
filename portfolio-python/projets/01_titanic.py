"""Prédire la survie. Démonstration sur des passagers simulés."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(42)
age = rng.integers(5, 80, 800)
classe = rng.integers(1, 4, 800)
femme = rng.integers(0, 2, 800)
logit = 2.5 - 0.018 * age - 0.9 * classe + 1.4 * femme
survie = rng.binomial(1, 1 / (1 + np.exp(-logit)))
x_train, x_test, y_train, y_test = train_test_split(
    np.column_stack([age, classe, femme]), survie, stratify=survie, random_state=42
)
modele = LogisticRegression().fit(x_train, y_train)
print(f"ROC AUC sur données simulées : {roc_auc_score(y_test, modele.predict_proba(x_test)[:, 1]):.3f}")
