"""Évaluer un détecteur sur des transactions simulées et déséquilibrées."""
from lire_csv import lire_nombres
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = lire_nombres("fraude.csv")
x, y = donnees[:, :-1], donnees[:, -1].astype(int)
x_train, x_test, y_train, y_test = train_test_split(x, y, stratify=y, random_state=42)
modele = make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced"))
scores = modele.fit(x_train, y_train).predict_proba(x_test)[:, 1]
print(f"Prévalence : {y_test.mean():.2%} | précision moyenne : {average_precision_score(y_test, scores):.3f}")
