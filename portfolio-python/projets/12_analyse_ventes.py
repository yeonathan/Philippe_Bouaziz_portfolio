"""Produire une synthèse mensuelle à partir de transactions CSV fictives."""
from collections import defaultdict
from decimal import Decimal
from lire_csv import lire_lignes

totaux = defaultdict(Decimal)
for ligne in lire_lignes("transactions.csv"):
    cle = ligne["date"][:7], ligne["produit"]
    totaux[cle] += int(ligne["quantite"]) * Decimal(ligne["prix"])
for (mois, produit), total in sorted(totaux.items()):
    print(f"{mois} | {produit} | {total:.2f} €")
