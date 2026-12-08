"""Rapprocher des factures avec des paiements, y compris fractionnés."""
import argparse
from collections import defaultdict
from decimal import Decimal

from lire_csv import lire_lignes


def rapprocher(factures, paiements):
    montants = {}
    for ligne in factures:
        reference = ligne["reference"]
        if reference in montants:
            raise ValueError(f"Référence de facture dupliquée : {reference}")
        montants[reference] = Decimal(ligne["montant"])

    recus = defaultdict(Decimal)
    for ligne in paiements:
        recus[ligne["reference"]] += Decimal(ligne["montant"])

    for reference, attendu in sorted(montants.items()):
        paye = recus.pop(reference, Decimal(0))
        solde = attendu - paye
        if solde == 0:
            statut = "soldée"
        elif solde < 0:
            statut = "trop-perçu"
        else:
            statut = "à encaisser"
        print(f"{reference} | {statut} | solde {solde:.2f} €")

    for reference, montant in sorted(recus.items()):
        print(f"{reference} | paiement sans facture | {montant:.2f} €")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--factures", default="factures.csv")
    parser.add_argument("--paiements", default="paiements.csv")
    args = parser.parse_args()
    rapprocher(lire_lignes(args.factures), lire_lignes(args.paiements))
