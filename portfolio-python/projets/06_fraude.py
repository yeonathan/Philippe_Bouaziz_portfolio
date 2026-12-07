"""Évaluer un détecteur sur des transactions simulées et déséquilibrées."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(42)
y = rng.binomial(1, 0.02, 8000)
x = np.column_stack([rng.lognormal(3 + y, 1), rng.poisson(1 + 3 * y)])
x_train, x_test, y_train, y_test = train_test_split(x, y, stratify=y, random_state=42)
modele = make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced"))
scores = modele.fit(x_train, y_train).predict_proba(x_test)[:, 1]
print(f"Prévalence : {y_test.mean():.2%} | précision moyenne : {average_precision_score(y_test, scores):.3f}")
