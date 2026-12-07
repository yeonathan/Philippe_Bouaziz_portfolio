"""Produire une synthèse mensuelle à partir de transactions CSV fictives."""
import csv
from collections import defaultdict
from decimal import Decimal
from io import StringIO

donnees = """date,produit,quantite,prix
2025-01-04,Café,3,8.50
2025-01-12,Thé,2,6.20
2025-02-03,Café,4,8.50
2025-02-07,Thé,1,6.20
"""
totaux = defaultdict(Decimal)
for ligne in csv.DictReader(StringIO(donnees)):
    cle = ligne["date"][:7], ligne["produit"]
    totaux[cle] += int(ligne["quantite"]) * Decimal(ligne["prix"])
for (mois, produit), total in sorted(totaux.items()):
    print(f"{mois} | {produit} | {total:.2f} €")
