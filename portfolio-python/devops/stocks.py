"""Calcul des quantités par SKU à approvisionner."""
from .commun import lire


def analyser():
    propositions = []
    for ligne in lire("inventaire.csv"):
        stock = int(ligne["stock"]) + int(ligne["en_commande"])
        cible = int(ligne["demande_jour"]) * int(ligne["delai_jours"]) + int(ligne["stock_securite"])
        colis = int(ligne["multiple_colis"])
        manque = max(0, cible - stock)
        propositions.append({"libelle": ligne["sku"], "valeur": ((manque + colis - 1) // colis) * colis})
    return {"indicateurs": {"references": len(propositions),
                            "unites_a_commander": sum(l["valeur"] for l in propositions)},
            "serie": propositions, "unite": "unités"}
