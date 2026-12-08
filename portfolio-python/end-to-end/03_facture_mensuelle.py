"""Estimer la facture mensuelle à partir du panier de services."""
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import make_pipeline

from commun import SERVICES, charger_telco, executer, partition, pretraitement


def traiter():
    """Comparer un estimateur à un prix médian sans réinjecter les montants facturés."""
    train, _, test = partition(charger_telco())
    colonnes = SERVICES + ["Contract"]
    x_train, x_test = train[colonnes], test[colonnes]
    y_train, y_test = train["MonthlyCharges"], test["MonthlyCharges"]
    reference = DummyRegressor(strategy="median").fit(x_train, y_train).predict(x_test)
    modele = make_pipeline(pretraitement(x_train), HistGradientBoostingRegressor(random_state=42))
    prediction = modele.fit(x_train, y_train).predict(x_test)
    tableau = test[["customerID", "Contract", "MonthlyCharges"]].assign(
        montant_estime=prediction, ecart_absolu=abs(y_test - prediction),
    )
    return {
        "clients_test": len(test), "mae_reference": mean_absolute_error(y_test, reference),
        "mae_modele": mean_absolute_error(y_test, prediction),
    }, tableau


if __name__ == "__main__":
    executer("03_facture_mensuelle", traiter)
