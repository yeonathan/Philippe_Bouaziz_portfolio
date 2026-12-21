"""Charger deux lots en DuckDB, exécuter dbt et vérifier la relance."""
import argparse
import csv
from datetime import date
from decimal import Decimal
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

import duckdb

RACINE = Path(__file__).resolve().parent


def charger(db, chemin, audit=None):
    nouvelles = lues = doublons_eur = 0
    db.execute("BEGIN")
    try:
        with chemin.open(encoding="utf-8", newline="") as fichier:
            lecteur = csv.DictReader(fichier, strict=True)
            if lecteur.fieldnames != ["id", "date", "produit", "montant"]:
                raise ValueError(f"{chemin.name} · en-tête incorrect")
            for ligne in lecteur:
                lues += 1
                position = f"{chemin.name} · ligne {lecteur.line_num}"
                if None in ligne or not all(v and v.strip() for v in ligne.values()):
                    raise ValueError(f"{position} · champ manquant ou supplémentaire")
                identifiant = ligne["id"].strip()
                produit = ligne["produit"].strip()
                try:
                    jour = date.fromisoformat(ligne["date"])
                except ValueError as exc:
                    raise ValueError(f"{position} · date invalide") from exc
                montant = ligne["montant"].strip()
                if not re.fullmatch(r"[0-9]{1,16}(?:[.][0-9]{1,2})?", montant):
                    raise ValueError(f"{position} · montant invalide")
                vente = (jour, produit, int(Decimal(montant) * 100))
                ancienne = db.execute(
                    "SELECT date_vente, produit, centimes FROM brut.ventes WHERE id = ?", [identifiant]
                ).fetchone()
                if ancienne is not None:
                    if ancienne != vente:
                        raise ValueError(f"{position} · Identifiant déjà présent avec un contenu différent : {identifiant}")
                    doublons_eur += vente[2]
                    continue
                db.execute("INSERT INTO brut.ventes VALUES (?, ?, ?, ?)", [identifiant, *vente])
                nouvelles += 1
            if not lues:
                raise ValueError(f"{chemin.name} · lot vide")
    except Exception:
        db.execute("ROLLBACK")
        raise
    db.execute("COMMIT")
    if audit is not None:
        audit.append(dict(lot=chemin.name, lues=lues, ajoutees=nouvelles,
                          ignorees=lues-nouvelles, centimes_ignores=doublons_eur))
    return nouvelles


def rapprocher(db, lignes):
    brut = db.execute("""
        SELECT date_trunc('month', date_vente)::DATE, count(*), sum(centimes)
        FROM brut.ventes GROUP BY 1 ORDER BY 1
    """).fetchall()
    if brut != [(mois, nombre, montant * 100) for mois, nombre, montant in lignes]:
        raise RuntimeError("Écart entre les ventes brutes et les agrégats mensuels.")



def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "executions")
    args = parser.parse_args()
    sortie = args.sortie.resolve()
    sortie.mkdir(parents=True, exist_ok=True)
    base = sortie / "ventes.duckdb"
    lots = sorted((RACINE / "donnees").glob("lot-*.csv"))
    if not lots:
        raise ValueError("Aucun lot CSV")
    audit = []
    with duckdb.connect(str(base)) as db:
        db.execute("CREATE SCHEMA IF NOT EXISTS brut")
        db.execute("CREATE TABLE IF NOT EXISTS brut.ventes (id VARCHAR PRIMARY KEY, date_vente DATE, produit VARCHAR, centimes BIGINT)")
        avant = db.execute("SELECT COUNT(*) FROM brut.ventes").fetchone()[0]
        ajouts = [charger(db, lot, audit) for lot in lots]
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
        rapprocher(db, lignes)
    tests = json.loads((sortie / "dbt-target/run_results.json").read_text())["results"]
    controles = [t for t in tests if t["unique_id"].startswith("test.")]
    if len(controles) < 5 or any(t["status"] != "pass" for t in controles):
        raise RuntimeError("Contrôles dbt incomplets")
    with (sortie / "ventes_mensuelles.csv").open("w", newline="", encoding="utf-8") as fichier:
        w = csv.writer(fichier)
        w.writerow(["mois", "transactions", "chiffre_affaires_eur"])
        w.writerows(lignes)
    rapport = {
        "nouvelles_lignes_par_lot": ajouts, "relance_par_lot": relance, "transactions": apres,
        "chiffre_affaires_eur": float(sum(r[2] for r in lignes)), "dbt_build": "success",
    }
    bilan = dict(lots=audit, tests=len(controles), relance=sum(relance),
                 mois=[dict(mois=str(m), ventes=n, centimes=int(v*100)) for m,n,v in lignes])
    (sortie / "audit.json").write_text(json.dumps(bilan, indent=2) + "\n")
    (sortie / "resultats.json").write_text(json.dumps(rapport, indent=2) + "\n")
    print(json.dumps(rapport, indent=2))


if __name__ == "__main__":
    main()
