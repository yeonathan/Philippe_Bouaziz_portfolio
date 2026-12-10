"""Exécute les parcours SQL et Spark sur les entrées versionnées."""
import argparse
import csv
import json
from pathlib import Path
import sqlite3

RACINE = Path(__file__).resolve().parent


def lire(chemin):
    return chemin.read_text(encoding="utf-8")


def sql(projet):
    with sqlite3.connect(":memory:") as connexion:
        connexion.execute("PRAGMA foreign_keys = ON")
        connexion.executescript(lire(projet / "entree.sql"))
        curseur = connexion.execute(lire(projet / "analyse.sql"))
        return [colonne[0] for colonne in curseur.description], curseur.fetchall()


def spark_session():
    from pyspark.sql import SparkSession

    session = (
        SparkSession.builder.master("local[2]")
        .appName("Portfolio SQL et Spark")
        .config("spark.sql.session.timeZone", "UTC")
        .config("spark.sql.shuffle.partitions", "2")
        .getOrCreate()
    )
    session.sparkContext.setLogLevel("WARN")
    return session


def spark(projet, session):
    donnees = session.read.schema(lire(projet / "schema.txt").strip()).json(str(projet / "entree.jsonl"))
    donnees.createOrReplaceTempView("entree")
    resultat = session.sql(lire(projet / "analyse.sql"))
    return resultat, resultat.columns, resultat.collect()


def valider(projet, colonnes, lignes):
    attendu = json.loads(lire(projet / "attendu.json"))
    resultat = {"colonnes": colonnes, "lignes": [list(ligne) for ligne in lignes]}
    if resultat != attendu:
        raise ValueError(f"{projet.name} : résultat inattendu {resultat!r}")
    return resultat


def exporter(chemin, resultat):
    chemin.mkdir(parents=True, exist_ok=True)
    (chemin / "resultat.json").write_text(
        json.dumps(resultat, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    with (chemin / "resultat.csv").open("w", encoding="utf-8", newline="") as fichier:
        ecrivain = csv.writer(fichier)
        ecrivain.writerow(resultat["colonnes"])
        ecrivain.writerows(resultat["lignes"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("moteur", choices=("sql", "spark"))
    parser.add_argument("--projet", help="Nom du dossier à exécuter. Par défaut, tous les projets du moteur.")
    parser.add_argument("--sortie", type=Path, default=Path("resultats-sql-spark"))
    arguments = parser.parse_args()
    repertoire = RACINE / arguments.moteur
    projets = {p.name: p for p in sorted(repertoire.iterdir()) if p.is_dir() and (p / "attendu.json").is_file()}
    if arguments.projet and arguments.projet not in projets:
        parser.error(f"Projet inconnu. Choisir parmi {', '.join(projets)}.")
    selection = [projets[arguments.projet]] if arguments.projet else projets.values()

    session = spark_session() if arguments.moteur == "spark" else None
    try:
        for projet in selection:
            destination = arguments.sortie.resolve() / arguments.moteur / projet.name
            if session is None:
                colonnes, lignes = sql(projet)
            else:
                donnees, colonnes, lignes = spark(projet, session)
            resultat = valider(projet, colonnes, lignes)
            if session is not None:
                donnees.write.mode("overwrite").parquet(str(destination / "parquet"))
                parquet = session.read.parquet(str(destination / "parquet"))
                # Parquet ne garantit pas l’ordre physique des lignes après écriture.
                valider(projet, parquet.columns, parquet.orderBy(*colonnes[:2]).collect())
            exporter(destination, resultat)
            print(f"{projet.name} : {len(lignes)} lignes validées")
    finally:
        if session is not None:
            session.stop()


if __name__ == "__main__":
    main()
