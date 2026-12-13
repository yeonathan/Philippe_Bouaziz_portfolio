# NEXUS V2 — Intelligence OS

Démo IA avancée / Advanced AI demo. Application de recherche documentaire avec citations, mémoire et orchestration de trois modules. Les données d'exemple sont entièrement fictives.

## Démo publique
Depuis la section Démonstrations du portfolio, ouvrir NEXUS. Le navigateur exécute une recherche lexicale sur des passages de 90 mots. Import TXT/MD, historique local (localStorage), export JSON et animation CSS 3D sont disponibles. Aucun serveur, compte ou clé API n'est nécessaire. Le mode public n'est pas un LLM et ne génère pas de nouvelles informations. Le bouton Reset efface la session locale. Ne pas utiliser de données sensibles sur un appareil partagé.

## Backend Python
Depuis ce dossier :

```bash
python -m venv .venv
# Activer l'environnement virtuel puis :
pip install -r requirements.txt
python server.py
```

Ouvrir http://127.0.0.1:8000. Le frontend détecte le backend local. Recherche lexicale Python, citations par identifiant, API FastAPI. Les trois modules Retriever, Analyst et Verifier sont des étapes d'un pipeline déterministe, pas trois agents LLM autonomes. Le mode génératif est optionnel : définir OPENAI_API_KEY et NEXUS_MODEL (nom d'un modèle compatible Chat Completions auquel vous avez accès) dans l'environnement du serveur, jamais dans le navigateur. Des extraits et questions sont alors transmis au fournisseur ; n'activer que pour les données que vous êtes autorisé à transmettre. La validation vérifie les identifiants cités, pas la véracité sémantique. Si le modèle est indisponible, l'application revient au mode extractif. Aucun secret n'est stocké dans le dépôt. Le serveur est destiné à un usage local, non exposé publiquement. NEXUS_SAVE_HISTORY=1 active l'enregistrement SQLite local des requêtes et résultats ; par défaut ce stockage serveur est désactivé.

## Tests
```bash
python -m unittest -v test_engine
node test_core.cjs
```

## Architecture
- HTML/CSS/JS : interface responsive et démo autonome.
- core.js : segmentation et classement des extraits, citations.
- engine.py : équivalent Python, génération facultative et SQLite.
- server.py : API locale.
- cover.svg : illustration de présentation (pas une capture d'écran).

## Démo portfolio (40 s)
Ouvrir le tableau de bord, sélectionner une question sur le budget, montrer les sources, importer un TXT fictif, interroger le nouveau document, montrer l'animation réseau et exporter le rapport JSON. Mentionner explicitement le mode extractif public et le LLM optionnel local.

## Correctif 2.1
La page index.html embarque le CSS et le JavaScript afin de fonctionner en un seul fichier sans dépendance réseau. Les fichiers source restent disponibles. Le lien explicite vers index.html inclut une version pour éviter les anciennes copies en cache.
