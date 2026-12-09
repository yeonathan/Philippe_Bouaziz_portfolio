"""Lecteur des CSV partagés par les applications."""
import csv
from pathlib import Path

RACINE = Path(__file__).resolve().parent
DONNEES = RACINE.parent / "donnees"


def lire(nom):
    with (DONNEES / nom).open(encoding="utf-8-sig", newline="") as fichier:
        return list(csv.DictReader(fichier))
