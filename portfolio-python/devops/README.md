# DevOps · cinq scripts Python déployés en applications

Une image Docker commune exécute cinq applications configurées séparément. Chaque application fournit un tableau de bord HTML, une API JSON et deux sondes HTTP. Kubernetes déploie les cinq services et programme l’audit de dérive avec un CronJob.

![Cinq applications et 27 requêtes HTTP vérifiées sous Docker Compose](resultats/devops.png)

| Projet | Cas d’usage | Démonstration Docker Compose |
|---|---|---|
| [01 · Contrôle CSV](#qualite) | Repérer les transactions à corriger avant ingestion | [Port 8301](http://127.0.0.1:8301) |
| [02 · Suivi des ventes](#ventes) | Exposer le chiffre d’affaires par mois | [Port 8302](http://127.0.0.1:8302) |
| [03 · Réapprovisionnement](#stocks) | Calculer les commandes par référence et par colis | [Port 8303](http://127.0.0.1:8303) |
| [04 · Scoring de résiliation](#scoring) | Servir un modèle versionné et contrôler ses entrées | [Port 8304](http://127.0.0.1:8304) |
| [05 · Surveillance de dérive](#derive) | Exposer un indicateur et exécuter un audit périodique | [Port 8305](http://127.0.0.1:8305) |

[Voir les preuves GitHub Actions, les journaux et les rapports de test](PREUVES_CI.md)

## Déploiement et automatisation

```mermaid
flowchart LR
    A["CSV et modèle versionné"] --> B["Scripts Python"]
    B --> C["Image Docker non-root"]
    C --> D["Docker Compose"]
    C --> E["Kubernetes"]
    E --> F["5 Deployments et Services"]
    E --> G["CronJob d’audit"]
    D --> H["Tests HTTP et rapport JSON"]
    F --> H
    G --> I["Rapport dans les logs du Job"]
```

Les commandes se lancent depuis `portfolio-python/`, avec Python 3.11 ou 3.12, Docker et le plugin Compose. La variante Kubernetes utilise aussi `kubectl` et Kind.

### Docker Compose

```bash
./devops/ops/gerer.sh compose
curl --fail http://127.0.0.1:8302/api/resultats
curl --fail 'http://127.0.0.1:8304/api/resultats?anciennete=8&tickets=3'
./devops/ops/gerer.sh arreter-compose
```

Le script construit l’image, démarre les cinq conteneurs et contrôle la disponibilité de chaque API. Les ports hôtes sont liés à `127.0.0.1`.

### Kubernetes local avec Kind

```bash
./devops/ops/gerer.sh cluster-local
export KUBE_CONTEXT=kind-portfolio-devops
./devops/ops/gerer.sh verifier-kube
./devops/ops/gerer.sh batch
kubectl --context "$KUBE_CONTEXT" -n portfolio-devops port-forward service/ventes 8302:8080
```

L’automatisation charge dans Kind une image étiquetée avec son empreinte, applique les manifestes et attend la fin des déploiements. Chaque conteneur s’exécute en utilisateur non-root, avec une racine en lecture seule. Les Services restent internes au cluster. Le CronJob lance l’audit de dérive chaque heure. La commande `batch` le teste immédiatement et affiche le rapport dans les logs. Pour supprimer le cluster de démonstration, utilise `kind delete cluster --name portfolio-devops`.

### Kubernetes sur un cluster existant

Adapte l’image à ton registre et sélectionne explicitement le contexte cible. Le cluster doit avoir accès à l’image.

```bash
export DEVOPS_IMAGE=registry.example.com/mon-espace/portfolio-devops:v1
export KUBE_CONTEXT=mon-contexte
./devops/ops/gerer.sh build
./devops/ops/gerer.sh publier-image
./devops/ops/gerer.sh deployer
./devops/ops/gerer.sh verifier-kube
```

### Fichiers et résultats de vérification

- [Dockerfile](Dockerfile) · [Docker Compose](compose.yml) · [Commandes d’automatisation](ops/gerer.sh)
- [Générateur des manifestes Kubernetes](ops/manifests.py) · [Vérifications HTTP](ops/smoke.py) · [Workflow GitHub Actions](../../.github/workflows/portfolio-devops.yml)
- [Rapport Docker Compose](resultats/compose.json) · [Rapport Python](resultats/natif.json) · [Audit batch exécuté dans Docker](resultats/batch.json) · [Validation des 12 objets Kubernetes](resultats/validation-kube.txt)

Pour générer un fichier Kubernetes, lance `python -m devops.ops.manifests --image "$DEVOPS_IMAGE" > manifestes.json`. Le workflow teste Python, Compose, Kubernetes et le Job de dérive dans un cluster de CI temporaire. Aucun cloud, registre ou secret n’est requis pour la démonstration locale. Les CSV sont des jeux de démonstration embarqués. Le serveur Python convient à cette démonstration locale ou derrière une passerelle interne.

## Fiches des cinq applications

<a name="qualite"></a>

### 01 · Contrôle CSV

Du fichier brut au rapport HTML et JSON. Le CSV d’exemple renvoie **quatre anomalies** : un doublon et trois montants invalides.

[Script](qualite.py) · [CSV](../donnees/qualite.csv) · [Graphique](resultats/qualite.png)

Pour lancer cette application seule : `python -m devops.app --projet qualite --hote 127.0.0.1 --port 8301`.

![Une référence dupliquée et trois montants invalides](resultats/qualite.png)

<a name="ventes"></a>

### 02 · Suivi des ventes

Les montants sont agrégés par mois avec une arithmétique décimale avant exposition par l’API. Le total de démonstration est de **78,10 €**.

[Script](ventes.py) · [CSV](../donnees/transactions.csv) · [Graphique](resultats/ventes.png)

Pour lancer cette application seule : `python -m devops.app --projet ventes --hote 127.0.0.1 --port 8302`.

![Chiffre d’affaires de janvier et février](resultats/ventes.png)

<a name="stocks"></a>

### 03 · Réapprovisionnement

Le script tient compte de la demande, du délai de livraison, du stock de sécurité, des commandes en cours et de la taille des colis. Il recommande **30 unités** au total sur le CSV d’exemple.

[Script](stocks.py) · [CSV](../donnees/inventaire.csv) · [Graphique](resultats/stocks.png)

Pour lancer cette application seule : `python -m devops.app --projet stocks --hote 127.0.0.1 --port 8303`.

![Quantités à commander par référence](resultats/stocks.png)

<a name="scoring"></a>

### 04 · Scoring de résiliation

Le script d’entraînement prépare un modèle logistique sur des observations synthétiques et exporte ses coefficients en JSON. Le conteneur de scoring utilise ces coefficients avec la bibliothèque standard. Les paramètres `anciennete` et `tickets` sont validés avant le calcul.

[Entraînement](entrainer.py) · [Service de scoring](scoring.py) · [Modèle](modele.json) · [CSV](../donnees/churn.csv) · [Graphique](resultats/scoring.png)

Pour réentraîner avant de reconstruire l’image, installe les [dépendances d’entraînement](requirements-entrainement.txt) et lance `python -m devops.entrainer` depuis `portfolio-python/`.

Pour lancer cette application seule : `python -m devops.app --projet scoring --hote 127.0.0.1 --port 8304`.

![Score de résiliation du profil de démonstration](resultats/scoring.png)

<a name="derive"></a>

### 05 · Surveillance de dérive

L’API et le CronJob utilisent le même calcul de variation totale. Le jeu de démonstration mesure **15 %** de distance pour un seuil de **10 %**, ce qui déclenche une alerte dans le JSON.

[Script](derive.py) · [CSV](../donnees/derive_ml.csv) · [Rapport batch](resultats/batch.json) · [Graphique](resultats/derive.png)

Pour lancer cette application seule : `python -m devops.app --projet derive --hote 127.0.0.1 --port 8305`.

![Écarts de fréquence par segment](resultats/derive.png)
