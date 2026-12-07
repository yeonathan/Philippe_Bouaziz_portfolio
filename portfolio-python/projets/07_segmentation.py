"""Segmenter des clients simulés selon fréquence et montant d'achat."""
import numpy as np
from lire_csv import lire_nombres
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

donnees = lire_nombres("segmentation.csv")
clients = donnees
echelle = StandardScaler().fit(clients)
x = echelle.transform(clients)
modele = KMeans(n_clusters=3, n_init=10, random_state=42).fit(x)
print(f"Silhouette : {silhouette_score(x, modele.labels_):.3f}")
for nombre, (frequence, montant) in zip(np.bincount(modele.labels_), echelle.inverse_transform(modele.cluster_centers_)):
    print(f"{nombre} clients | {frequence:.1f} achats | {montant:.0f} €")
