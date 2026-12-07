"""Recommander des films à partir des genres et de notes fictives."""
import numpy as np
from lire_csv import lire_lignes
from sklearn.metrics.pairwise import cosine_similarity

lignes = lire_lignes("films.csv")
titres = [ligne["titre"] for ligne in lignes]
genres = np.array([[int(ligne[genre]) for genre in ("sf", "aventure", "comedie")] for ligne in lignes])
notes = np.array([int(ligne["note"]) for ligne in lignes])
profil = notes @ genres
scores = cosine_similarity(profil.reshape(1, -1), genres)[0]
for index in sorted(np.flatnonzero(notes == 0), key=lambda i: scores[i], reverse=True):
    print(f"{titres[index]} : similarité {scores[index]:.2f}")
