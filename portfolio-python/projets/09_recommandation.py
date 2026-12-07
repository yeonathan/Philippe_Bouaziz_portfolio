"""Recommander des films à partir des genres et de notes fictives."""
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

titres = ["Orbite", "Éclipse", "Le Jardin", "Signal Perdu", "Vacances"]
genres = np.array([[1, 1, 0], [1, 0, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1]])
notes = np.array([5, 4, 0, 0, 0])
profil = notes @ genres
scores = cosine_similarity(profil.reshape(1, -1), genres)[0]
for index in sorted(np.flatnonzero(notes == 0), key=lambda i: scores[i], reverse=True):
    print(f"{titres[index]} : similarité {scores[index]:.2f}")
