"""Identifier les doublons, valeurs manquantes et montants invalides d'un CSV."""
import argparse
import csv
from decimal import Decimal, InvalidOperation
from io import StringIO

EXEMPLE = "id,montant\nA1,12.50\nA1,16\nB2,\nC3,-2\nD4,NaN\n"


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
    parser.add_argument("csv", nargs="?", help="Chemin vers un CSV UTF-8")
    args = parser.parse_args()
    if args.csv:
        with open(args.csv, encoding="utf-8-sig", newline="") as fichier:
            verifier(fichier)
    else:
        verifier(StringIO(EXEMPLE))
