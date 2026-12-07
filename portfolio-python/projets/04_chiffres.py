"""Reconnaître des chiffres manuscrits avec un réseau profond sur le jeu Digits de l'UCI."""
from lire_csv import lire_nombres
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = lire_nombres("chiffres.csv")
x, y = donnees[:, :-1], donnees[:, -1].astype(int)
x_train, x_test, y_train, y_test = train_test_split(x, y, stratify=y, random_state=42)
modele = make_pipeline(StandardScaler(), MLPClassifier(
    hidden_layer_sizes=(128, 64, 32), max_iter=300, early_stopping=True, random_state=42
)).fit(x_train, y_train)
print(f"Exactitude : {modele.score(x_test, y_test):.1%}")
print("Matrice de confusion (lignes réelles, colonnes prédites)")
print(confusion_matrix(y_test, modele.predict(x_test)))
