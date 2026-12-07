"""Classifier les espèces d'iris avec le jeu réel intégré à scikit-learn."""
from lire_csv import lire_nombres
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = lire_nombres("iris.csv")
x, y = donnees[:, :-1], donnees[:, -1].astype(int)
x_train, x_test, y_train, y_test = train_test_split(x, y, stratify=y, random_state=42)
modele = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5))
print(classification_report(y_test, modele.fit(x_train, y_train).predict(x_test), target_names=["setosa", "versicolor", "virginica"]))
