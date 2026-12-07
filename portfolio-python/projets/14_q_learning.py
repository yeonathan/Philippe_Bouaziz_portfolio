"""Apprendre à rejoindre le but sur une grille FrozenLake déterministe."""
import numpy as np
from lire_csv import lire_lignes

GRILLE = tuple("".join(ligne.values()) for ligne in lire_lignes("frozenlake.csv"))
ACTIONS = ((-1, 0), (0, 1), (1, 0), (0, -1))
TAILLE = len(GRILLE)
DEPART = "".join(GRILLE).index("S")
HORIZON = 50


def avancer(etat, action):
    ligne, colonne = divmod(etat, TAILLE)
    dl, dc = ACTIONS[action]
    ligne = min(max(ligne + dl, 0), TAILLE - 1)
    colonne = min(max(colonne + dc, 0), TAILLE - 1)
    case = GRILLE[ligne][colonne]
    return ligne * TAILLE + colonne, int(case == "G"), case in "HG"


def entrainer(rng):
    valeurs = np.zeros((TAILLE**2, len(ACTIONS)))
    for episode in range(2500):
        etat = DEPART
        epsilon = max(0.05, 1 - episode / 1500)
        for _ in range(HORIZON):
            action = rng.integers(len(ACTIONS)) if rng.random() < epsilon else np.argmax(valeurs[etat])
            suivant, recompense, termine = avancer(etat, action)
            cible = recompense if termine else recompense + 0.95 * valeurs[suivant].max()
            valeurs[etat, action] += 0.15 * (cible - valeurs[etat, action])
            etat = suivant
            if termine:
                break
    return valeurs


def jouer(politique):
    etat = DEPART
    for pas in range(1, HORIZON + 1):
        etat, recompense, termine = avancer(etat, politique(etat))
        if termine:
            return recompense, pas
    return 0, HORIZON


if __name__ == "__main__":
    valeurs = entrainer(np.random.default_rng(42))
    rng = np.random.default_rng(123)
    reference = [jouer(lambda _: rng.integers(len(ACTIONS)))[0] for _ in range(1000)]
    reussite, pas = jouer(lambda etat: np.argmax(valeurs[etat]))
    print(f"Politique aléatoire : {np.mean(reference):.1%} de réussite sur 1 000 épisodes")
    print(f"Politique apprise sur la grille fixe : réussite={bool(reussite)}, étapes={pas}")
