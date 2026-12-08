"""Calculer les quantités à commander pour couvrir délai et stock de sécurité."""
import argparse

from lire_csv import lire_lignes


def calculer_commandes(lignes):
    for ligne in lignes:
        stock = int(ligne["stock"])
        en_commande = int(ligne["en_commande"])
        demande = int(ligne["demande_jour"])
        delai = int(ligne["delai_jours"])
        securite = int(ligne["stock_securite"])
        colis = int(ligne["multiple_colis"])
        if min(stock, en_commande, demande, delai, securite) < 0 or colis <= 0:
            raise ValueError(f"Paramètre d’inventaire invalide pour {ligne['sku']}")
        objectif = demande * delai + securite
        manque = max(0, objectif - stock - en_commande)
        quantite = ((manque + colis - 1) // colis) * colis
        print(f"{ligne['sku']} | stock cible {objectif} | quantité à commander {quantite}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", default="inventaire.csv")
    args = parser.parse_args()
    calculer_commandes(lire_lignes(args.csv))
