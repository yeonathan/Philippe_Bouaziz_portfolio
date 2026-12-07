"""Lecture des CSV fournis avec les projets."""
import csv
from pathlib import Path

DOSSIER = Path(__file__).resolve().parents[1] / "donnees"


def lire_lignes(nom):
    with (DOSSIER / nom).open(encoding="utf-8-sig", newline="") as fichier:
        return list(csv.DictReader(fichier))


def lire_nombres(nom):
    import numpy as np

    return np.loadtxt(DOSSIER / nom, delimiter=",", skiprows=1, ndmin=2)
