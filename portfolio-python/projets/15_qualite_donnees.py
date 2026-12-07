"""Identifier les doublons, valeurs manquantes et montants invalides d'un CSV."""
import argparse
import csv
from decimal import Decimal, InvalidOperation
from lire_csv import DOSSIER

def verifier(source):
    lignes = csv.DictReader(source)
    if not {"id", "montant"}.issubset(lignes.fieldnames or []):
        raise ValueError("En-têtes requis : id, montant")
    vus = set()
    for numero, ligne in enumerate(lignes, start=2):
        identifiant = (ligne["id"] or "").strip()
        if not identifiant:
            print(f"Ligne {numero} : identifiant absent")
        elif identifiant in vus:
            print(f"Ligne {numero} : identifiant dupliqué")
        vus.add(identifiant)
        try:
            montant = Decimal(ligne["montant"] or "")
            if not montant.is_finite() or montant < 0:
                raise InvalidOperation
        except InvalidOperation:
            print(f"Ligne {numero} : montant invalide")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", nargs="?", default=DOSSIER / "qualite.csv", help="Chemin vers un CSV UTF-8")
    args = parser.parse_args()
    with open(args.csv, encoding="utf-8-sig", newline="") as fichier:
        verifier(fichier)
