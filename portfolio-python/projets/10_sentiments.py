"""Illustrer la classification de sentiments sur des avis fictifs en français."""
from lire_csv import lire_lignes
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

lignes = lire_lignes("avis.csv")
entrainement = [ligne for ligne in lignes if ligne["sentiment"]]
modele = make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(
    [ligne["avis"] for ligne in entrainement], [ligne["sentiment"] for ligne in entrainement]
)
for ligne in lignes:
    if not ligne["sentiment"]:
        phrase = ligne["avis"]
        print(f"{modele.predict([phrase])[0]} | {phrase}")
