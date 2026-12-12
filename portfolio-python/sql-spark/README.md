# Projets SQL et Spark de bout en bout

Six jeux de données fictifs versionnés couvrent des cas de finance, d’analyse produit et d’exploitation. Chaque parcours charge les entrées, exécute la transformation, compare les résultats à un contrat explicite et exporte les indicateurs en JSON et CSV. Les parcours Spark écrivent aussi du Parquet, qui est relu et contrôlé.

## Exécuter depuis la racine du dépôt

SQL utilise SQLite via la bibliothèque standard de Python 3.10 ou plus récent. Spark utilise PySpark 4.1 et Java 17 ou 21.

```bash
python portfolio-python/sql-spark/executer.py sql
python -m pip install -r portfolio-python/sql-spark/requirements.txt
python portfolio-python/sql-spark/executer.py spark
```

Utilise `--projet api` pour cibler un parcours et `--sortie /chemin/vers/resultats` pour choisir le dossier d’export. Par défaut, les exports sont écrits sous `resultats-sql-spark/` dans le dossier courant.

[Consulter les exécutions et télécharger les exports de CI](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/workflows/portfolio-sql-spark.yml)

## Les six parcours

<a name="reconciliation"></a>

### SQL · Rapprochement bancaire

Rapprocher des écritures comptables et bancaires, puis isoler les écarts et les écritures orphelines.

T02 présente un écart de −300 centimes. T03 et T04 sont présents dans une seule source. Les références sont uniques dans chaque source.

[Essayer la démo SQLite](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/sql/?project=reconciliation) · [Données d’entrée](sql/reconciliation/entree.sql) · [Transformation](sql/reconciliation/analyse.sql) · [Résultat attendu](sql/reconciliation/attendu.json)

<a name="cohortes"></a>

### SQL · Rétention par cohorte

Mesurer la rétention à un mois par cohorte d’inscription, en comptant chaque client actif une seule fois.

Les cohortes de janvier et février ont chacune une rétention M+1 de 50 %. Deux événements pour le même client dans le mois ne comptent qu’une fois.

[Essayer la démo SQLite](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/sql/?project=cohortes) · [Données d’entrée](sql/cohortes/entree.sql) · [Transformation](sql/cohortes/analyse.sql) · [Résultat attendu](sql/cohortes/attendu.json)

<a name="factures"></a>

### SQL · Balance âgée des créances

Appliquer les paiements à date d’arrêté et répartir les soldes ouverts par tranche de retard.

L’arrêté du 31 mars 2025 conserve 330 € de créances ouvertes. Il écarte les créances intégralement réglées et ignore les paiements postérieurs.

[Essayer la démo SQLite](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/sql/?project=factures) · [Données d’entrée](sql/factures/entree.sql) · [Transformation](sql/factures/analyse.sql) · [Résultat attendu](sql/factures/attendu.json)

<a name="iot"></a>

### Spark · Télémétrie IoT par heure

Dédupliquer les événements, écarter les mesures hors plage et agréger les observations par capteur et par heure UTC.

S1 conserve deux mesures valides après déduplication et contrôle de plage, pour 22 °C en moyenne. Une date mal formée est écartée. La séquence la plus haute est supposée unique par événement.

[Essayer la démo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/spark/?project=iot) · [Données d’entrée](spark/iot/entree.jsonl) · [Transformation](spark/iot/analyse.sql) · [Résultat attendu](spark/iot/attendu.json) · [Schéma d’entrée](spark/iot/schema.txt)

<a name="api"></a>

### Spark · Observabilité d’API

Transformer des journaux HTTP en indicateurs de volume, de latence p95 et de taux d’erreurs serveur.

La route /commandes présente un p95 de 600 ms et 33,33 % de réponses 5xx. Une durée négative est exclue. Les réponses 4xx restent dans le volume mais ne comptent pas comme 5xx.

[Essayer la démo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/spark/?project=api) · [Données d’entrée](spark/api/entree.jsonl) · [Transformation](spark/api/analyse.sql) · [Résultat attendu](spark/api/attendu.json) · [Schéma d’entrée](spark/api/schema.txt)

<a name="livraisons"></a>

### Spark · Respect des délais de livraison

Reconstruire le premier événement de livraison et mesurer les retards ou expéditions encore ouvertes par transporteur.

A compte un colis à temps et un en retard. Le premier scan de livraison fait foi et les événements sans livraison alimentent le compteur des colis ouverts.

[Essayer la démo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/spark/?project=livraisons) · [Données d’entrée](spark/livraisons/entree.jsonl) · [Transformation](spark/livraisons/analyse.sql) · [Résultat attendu](spark/livraisons/attendu.json) · [Schéma d’entrée](spark/livraisons/schema.txt)
