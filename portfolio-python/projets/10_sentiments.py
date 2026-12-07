"""Illustrer la classification de sentiments sur des avis fictifs en français."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

avis = [
    "livraison rapide et produit excellent", "service agréable et efficace",
    "produit excellent et durable", "service rapide et agréable",
    "livraison lente et produit cassé", "service décevant et lent",
    "produit cassé et inutilisable", "livraison lente et service décevant",
]
modele = make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(avis, ["positif"] * 4 + ["négatif"] * 4)
for phrase in ["produit excellent et service rapide", "livraison lente et produit inutilisable"]:
    print(f"{modele.predict([phrase])[0]} | {phrase}")
