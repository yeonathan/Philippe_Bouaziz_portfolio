# Quatre projets avancés

| Projet | Décision documentée | Article de Philippe Bouaziz |
|---|---|---|
| [Data engineering](#pipeline) | Relancer deux lots de ventes sans doubler le chiffre d’affaires | [Spark ETL guide for data experts](https://medium.com/datadriveninvestor/spark-etl-guide-for-data-experts-1a71c50ca716) |
| [MLOps](#mlops) | Promouvoir un candidat qui dépasse le seuil, puis rétablir l’ancienne version après un incident simulé | [MLOps: Bridging the Gap Between Machine Learning and Operations](https://medium.datadriveninvestor.com/mlops-bridging-the-gap-between-machine-learning-and-operations-af0bb06569b) |
| [Expérimentation A/B](#ab) | Décider d’un déploiement à partir de la conversion et du revenu | [Better, Faster, Stronger Python Exploratory Data Analysis](https://medium.com/data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) |
| [Assistant sur mes articles Medium](#assistant) | Comparer les réponses extractives et les reformulations d’un petit modèle local | [Jumpstart your AI journey with LLMs](https://medium.datadriveninvestor.com/jumpstart-your-ai-journey-with-llms-2912f49b55b4) |

Les liens de la dernière colonne donnent le contexte méthodologique. Le pipeline et le test A/B utilisent des données fictives. Le cas MLOps reprend le CSV synthétique de résiliation du portfolio. Seul l’assistant utilise des passages reformulés d’articles comme données d’entrée.

## Installation

Depuis `portfolio-python/parcours-avances`, avec Python 3.11 ou 3.12.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Ouvre les notebooks avec `jupyter lab`, puis sélectionne **Run → Run All Cells**. Les scripts écrivent par défaut dans le dossier `executions/` de leur projet. Le paramètre `--sortie` permet d’isoler une exécution.

<a name="pipeline"></a>

## Data engineering · Pipeline de ventes

Deux lots CSV contiennent une transaction commune. Une ingestion transactionnelle par identifiant charge les nouvelles ventes dans DuckDB. dbt produit l’agrégat mensuel et exécute cinq tests de qualité. Le premier passage charge **cinq ventes pour 95,10 €**. Le rejeu ajoute **zéro ligne**. Un identifiant déjà chargé avec un contenu divergent fait échouer le lot entier.

[Script](pipeline/run.py) · [Notebook exécuté](pipeline/projet.ipynb) · [Modèle SQL dbt](pipeline/dbt/models/ventes_mensuelles.sql) · [Lots CSV](pipeline/donnees/) · [Agrégats CSV](pipeline/resultats/ventes_mensuelles.csv) · [Résultats JSON](pipeline/resultats/resultats.json)

![Cinq transactions nouvelles lors du premier passage et aucune lors de la relance](pipeline/resultats/graphique.png)

```bash
python pipeline/run.py
```

<a name="mlops"></a>

## MLOps · Promotion et retour arrière

Deux régressions logistiques sont évaluées sur les mêmes 200 clients fictifs. L’ajout de l’ancienneté aux tickets porte la précision moyenne de **0,300 à 0,498**. Le seuil de gain fixé à 0,01 autorise la promotion. Un incident simulé entraîne un retour arrière. Le registre local rétablit la version précédente et son score de **0,371447** pour le profil de démonstration.

[Script](mlops/run.py) · [Notebook exécuté](mlops/projet.ipynb) · [CSV](../donnees/churn.csv) · [Métriques et journal du registre](mlops/resultats/resultats.json)

![Comparaison des précisions moyennes du modèle de référence et du candidat](mlops/resultats/graphique.png)

```bash
python mlops/run.py
```

<a name="ab"></a>

## Expérimentation · Test A/B sur la conversion

Sur **12 000 sessions simulées**, B gagne **2,33 points de conversion**, avec un intervalle à 95 % de **1,18 à 3,48 points**. Le revenu par session augmente de **1,29 €**. La règle préétablie recommande de déployer B dans ce scénario. L’article Medium sert de référence pour l’exploration des données. Le protocole expérimental est propre à ce projet.

[Script](ab/run.py) · [Notebook exécuté](ab/projet.ipynb) · [Extrait des sessions CSV](ab/resultats/sessions_extrait.csv) · [Résultats et intervalles JSON](ab/resultats/resultats.json)

![Gain de conversion et intervalle de confiance face au seuil métier](ab/resultats/graphique.png)

```bash
python ab/run.py
```

<a name="assistant"></a>

## IA générative · Assistant sur mes articles

L’assistant récupère le passage le plus pertinent, renvoie l’URL de l’article et s’abstient si le passage est insuffisant. Les **12 questions annotées** couvrent trois publications du corpus. Les deux modes trouvent la bonne source pour les **8 questions couvertes** et s’abstiennent sur les **4 hors corpus**. Le mode extractif conserve **8 motifs attendus sur 8**, contre **4 sur 8** pour la reformulation avec SmolLM2-135M. Ce test lexical sur un petit corpus sert à comparer les sorties. Il ne valide pas leur exactitude générale.

[Script](assistant/run.py) · [Notebook exécuté](assistant/projet.ipynb) · [Corpus et URL des articles](assistant/corpus.json) · [Questions annotées](assistant/questions.json) · [Évaluation extractive](assistant/resultats/resultats.json) · [Évaluation générative](assistant/resultats/generatif.json)

![Comparaison des passages retrouvés, des motifs conservés et des abstentions](assistant/resultats/graphique.png)

```bash
python assistant/run.py
python assistant/run.py --question "Quel jeu IBM est utilisé pour la résiliation avec AutoGluon ?"
```

La génération a été évaluée avec [llama.cpp b13098](https://github.com/ggml-org/llama.cpp/releases/tag/b13098) et [SmolLM2-135M-Instruct Q4_0](https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF). Démarre ton serveur local, puis relance l’évaluation avec le même alias.

```bash
llama-server -m SmolLM2-135M-Instruct-Q4_0.gguf --alias smollm2-135m --host 127.0.0.1 --port 18381 -ngl 0 -t 2 -c 768 -np 1
python assistant/run.py --serveur http://127.0.0.1:18381 --modele smollm2-135m --sortie assistant/executions-generatif
```

Les passages du corpus citent aussi [7 Best Ways to Use the Where Function in Python](https://blog.devgenius.io/7-best-ways-to-use-the-where-function-in-python-a37c6511b944), [l’article sur l’EDA](https://medium.com/data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64) et [l’article AutoGluon sur la résiliation Telco](https://medium.com/@yonathanbouazizboaz/3fcb0b7f47d6).
