"""Prédire la survie. Démonstration sur des passagers simulés."""
import numpy as np
from lire_csv import lire_nombres
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

donnees = lire_nombres("titanic.csv")
age, classe, femme, survie = donnees.T
x_train, x_test, y_train, y_test = train_test_split(
    np.column_stack([age, classe, femme]), survie, stratify=survie, random_state=42
)
modele = LogisticRegression().fit(x_train, y_train)
print(f"ROC AUC sur données simulées : {roc_auc_score(y_test, modele.predict_proba(x_test)[:, 1]):.3f}")
