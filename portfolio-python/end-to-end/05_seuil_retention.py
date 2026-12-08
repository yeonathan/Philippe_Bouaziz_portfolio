"""Choisir un seuil d’intervention sous hypothèses de coûts explicites."""
import numpy as np
import pandas as pd

from commun import VARIABLES, charger_telco, classification, executer, partition

COUT_CONTACT = 10
COUT_NON_DETECTE = 100


def evaluer(y, score, seuil):
    contact = score >= seuil
    non_detectes = int(((y == 1) & ~contact).sum())
    contacts = int(contact.sum())
    return {
        "seuil": float(seuil), "contacts": contacts, "resiliations_non_detectees": non_detectes,
        "cout_scenario": contacts * COUT_CONTACT + non_detectes * COUT_NON_DETECTE,
    }


def traiter():
    """Sélectionner le seuil sur validation et le comparer à 0,50 sur le test."""
    train, validation, test = partition(charger_telco())
    modele = classification(train)
    score_validation = modele.predict_proba(validation[VARIABLES])[:, 1]
    scenarios = [evaluer(validation["churn"], score_validation, s) for s in np.linspace(0, 1, 101)]
    meilleur = min(scenarios, key=lambda x: (x["cout_scenario"], x["contacts"]))
    score_test = modele.predict_proba(test[VARIABLES])[:, 1]
    test_optimise = evaluer(test["churn"], score_test, meilleur["seuil"])
    test_reference = evaluer(test["churn"], score_test, 0.50)
    return {
        "cout_contact_hypothetique": COUT_CONTACT, "cout_non_detection_hypothetique": COUT_NON_DETECTE,
        "test_seuil_optimise": test_optimise, "test_seuil_050": test_reference,
    }, pd.DataFrame(scenarios)


if __name__ == "__main__":
    executer("05_seuil_retention", traiter)
