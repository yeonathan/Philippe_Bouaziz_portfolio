"""Construire des segments clients et décrire leurs profils sur le test."""
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

from commun import charger_telco, executer, partition, pretraitement


def traiter():
    """Ajuster le regroupement sur train et profiler des clients tenus à l’écart."""
    train, validation, test = partition(charger_telco())
    colonnes = ["tenure", "MonthlyCharges", "Contract", "InternetService"]
    preparation = pretraitement(train[colonnes]).fit(train[colonnes])
    x_train = preparation.transform(train[colonnes])
    x_validation = preparation.transform(validation[colonnes])
    candidats = []
    for k in (2, 3, 4, 5):
        modele = KMeans(n_clusters=k, n_init=10, random_state=42).fit(x_train)
        candidats.append((silhouette_score(x_validation, modele.predict(x_validation)), modele))
    silhouette, modele = max(candidats, key=lambda candidat: candidat[0])
    x_test = preparation.transform(test[colonnes])
    etiquettes = modele.predict(x_test)
    tableau = test.assign(segment=etiquettes).groupby("segment").agg(
        clients=("customerID", "size"), anciennete_mediane=("tenure", "median"),
        montant_median=("MonthlyCharges", "median"), taux_resiliation=("churn", "mean"),
    ).reset_index()
    return {
        "segments": modele.n_clusters, "silhouette_validation": silhouette,
        "silhouette_test": silhouette_score(x_test, etiquettes), "clients_test": len(test),
    }, tableau


if __name__ == "__main__":
    executer("04_segments_telco", traiter)
