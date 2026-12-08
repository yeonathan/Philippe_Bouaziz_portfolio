"""Chargement traçable, prétraitement sans fuite et export des résultats."""
import argparse
import hashlib
import json
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

RACINE = Path(__file__).resolve().parent
SOURCE = (
    "https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/"
    "d5371f5d83a446ad5673cbcca3b814b926491f8a/data/Telco-Customer-Churn.csv"
)
SHA256 = "16320c9c1ec72448db59aa0a26a0b95401046bef5d02fd3aeb906448e3055e91"
SERVICES = [
    "PhoneService", "MultipleLines", "InternetService", "OnlineSecurity",
    "OnlineBackup", "DeviceProtection", "TechSupport", "StreamingTV", "StreamingMovies",
]
VARIABLES = SERVICES + ["Contract", "PaymentMethod", "PaperlessBilling", "tenure", "MonthlyCharges"]


def charger_telco():
    cache = RACINE / ".cache" / "telco.csv"
    if not cache.exists():
        with urlopen(SOURCE, timeout=30) as reponse:
            contenu = reponse.read()
        if hashlib.sha256(contenu).hexdigest() != SHA256:
            raise ValueError("Le téléchargement IBM ne correspond pas au SHA-256 attendu.")
        cache.parent.mkdir(exist_ok=True)
        with NamedTemporaryFile(dir=cache.parent, delete=False) as fichier:
            fichier.write(contenu)
            temporaire = Path(fichier.name)
        try:
            temporaire.replace(cache)
        finally:
            temporaire.unlink(missing_ok=True)
    if hashlib.sha256(cache.read_bytes()).hexdigest() != SHA256:
        raise ValueError(f"Le CSV dans {cache} ne correspond pas au SHA-256 attendu.")
    df = pd.read_csv(cache)
    if df["customerID"].isna().any() or not df["customerID"].is_unique:
        raise ValueError("Le CSV doit contenir des identifiants clients uniques.")
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
    df["churn"] = df["Churn"].map({"Yes": 1, "No": 0})
    if df["churn"].isna().any():
        raise ValueError("Une étiquette Churn est invalide.")
    return df


def pretraitement(x):
    numeriques = x.select_dtypes(include="number").columns.tolist()
    categoriels = x.columns.difference(numeriques).tolist()
    return ColumnTransformer([
        ("numeriques", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeriques),
        ("categories", make_pipeline(SimpleImputer(strategy="most_frequent"),
                                     OneHotEncoder(handle_unknown="ignore", sparse_output=False)), categoriels),
    ])


def classification(train):
    x = train[VARIABLES]
    modele = make_pipeline(pretraitement(x), LogisticRegression(max_iter=1000, random_state=42))
    return modele.fit(x, train["churn"])


def partition(df):
    train, reste = train_test_split(df, test_size=0.40, random_state=42, stratify=df["churn"])
    validation, test = train_test_split(reste, test_size=0.50, random_state=42, stratify=reste["churn"])
    return train, validation, test


def executer(nom, traiter):
    analyseur = argparse.ArgumentParser(description=traiter.__doc__)
    analyseur.add_argument("--sortie", type=Path, default=RACINE / "executions" / nom)
    args = analyseur.parse_args()
    metriques, tableau = traiter()
    args.sortie.mkdir(parents=True, exist_ok=True)
    rapport = json.dumps(metriques, ensure_ascii=False, indent=2, allow_nan=False)
    (args.sortie / "resultats.json").write_text(rapport + "\n", encoding="utf-8")
    tableau.to_csv(args.sortie / "tableau.csv", index=False, float_format="%.6f")
    print(rapport)
    print(f"Lignes exportées : {len(tableau)}")
