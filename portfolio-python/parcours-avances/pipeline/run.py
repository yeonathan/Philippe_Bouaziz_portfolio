"""Charger deux lots en DuckDB, exécuter dbt et vérifier la relance."""
import argparse
import csv
from datetime import date
from decimal import Decimal
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

import duckdb

RACINE = Path(__file__).resolve().parent


def charger(db, chemin):
    nouvelles = 0
    db.execute("BEGIN")
    try:
        with chemin.open(encoding="utf-8", newline="") as fichier:
            for ligne in csv.DictReader(fichier):
                identifiant = ligne["id"].strip()
                jour = date.fromisoformat(ligne["date"])
                produit = ligne["produit"].strip()
                montant = Decimal(ligne["montant"])
                centimes = montant * 100
                if not identifiant or not produit or not montant.is_finite() or montant < 0 or centimes % 1:
                    raise ValueError(f"Vente invalide dans {chemin.name}")
                vente = (jour, produit, int(centimes))
                ancienne = db.execute(
                    "SELECT date_vente, produit, centimes FROM brut.ventes WHERE id = ?", [identifiant]
                ).fetchone()
                if ancienne is not None:
                    if ancienne != vente:
                        raise ValueError(f"Identifiant déjà présent avec un contenu différent : {identifiant}")
                    continue
                db.execute("INSERT INTO brut.ventes VALUES (?, ?, ?, ?)", [identifiant, *vente])
                nouvelles += 1
    except Exception:
        db.execute("ROLLBACK")
        raise
    db.execute("COMMIT")
    return nouvelles


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "executions")
    args = parser.parse_args()
    sortie = args.sortie.resolve()
    sortie.mkdir(parents=True, exist_ok=True)
    base = sortie / "ventes.duckdb"
    lots = sorted((RACINE / "donnees").glob("lot-*.csv"))
    with duckdb.connect(str(base)) as db:
        db.execute("CREATE SCHEMA IF NOT EXISTS brut")
        db.execute("CREATE TABLE IF NOT EXISTS brut.ventes (id VARCHAR PRIMARY KEY, date_vente DATE, produit VARCHAR, centimes BIGINT)")
        avant = db.execute("SELECT COUNT(*) FROM brut.ventes").fetchone()[0]
        ajouts = [charger(db, lot) for lot in lots]
        relance = [charger(db, lot) for lot in lots]
        apres = db.execute("SELECT COUNT(*) FROM brut.ventes").fetchone()[0]
    if sum(relance) != 0 or apres != avant + sum(ajouts):
        raise RuntimeError("Échec du contrôle d’idempotence.")
    dbt = Path(sys.executable).with_name("dbt")
    programme = str(dbt) if dbt.is_file() else shutil.which("dbt")
    if not programme:
        raise RuntimeError("Installer dbt-duckdb avant de lancer ce projet.")
    env = {**os.environ, "PORTFOLIO_DUCKDB": str(base), "DBT_SEND_ANONYMOUS_USAGE_STATS": "false"}
    projet = RACINE / "dbt"
    commande = [programme, "--no-use-colors", "build", "--project-dir", str(projet), "--profiles-dir", str(projet),
                "--target-path", str(sortie / "dbt-target"), "--log-path", str(sortie / "dbt-logs")]
    appel = subprocess.run(commande, env=env, text=True, capture_output=True)
    (sortie / "dbt.log").write_text(appel.stdout + appel.stderr)
    if appel.returncode:
        raise RuntimeError(appel.stdout + appel.stderr)
    with duckdb.connect(str(base), read_only=True) as db:
        lignes = db.execute("SELECT * FROM ventes_mensuelles ORDER BY mois").fetchall()
    with (sortie / "ventes_mensuelles.csv").open("w", newline="", encoding="utf-8") as fichier:
        w = csv.writer(fichier)
        w.writerow(["mois", "transactions", "chiffre_affaires_eur"])
        w.writerows(lignes)
    rapport = {
        "nouvelles_lignes_par_lot": ajouts, "relance_par_lot": relance, "transactions": apres,
        "chiffre_affaires_eur": round(sum(r[2] for r in lignes), 2), "dbt_build": "success",
    }
    (sortie / "resultats.json").write_text(json.dumps(rapport, indent=2) + "\n")
    print(json.dumps(rapport, indent=2))


if __name__ == "__main__":
    main()
