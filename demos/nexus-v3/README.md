# NEXUS V3 — Enterprise AI Copilot

Application de démonstration d'intelligence documentaire, avec six textes fictifs bilingues consultables. Cas Atlas : budget, risques, fournisseur, sécurité, lancement et support.

## Démo publique
- Questions proposées et recherche extractive sur les textes avec citations cliquables.
- Import TXT / MD / CSV, historique local et export JSON.
- Tableau de risques Atlas : budget calculé (126 000 CHF vs 120 000 CHF), retard proposé de 14 jours, validation de sécurité, écart du support.
- Comparaison côte à côte de deux documents ; conclusions prédéfinies pour les paires Atlas D1/D3 et D1/D4. Les autres paires affichent les textes sans prétendre détecter les contradictions.
- Export Markdown des indicateurs et des sources. Animation CSS 3D décorative.
- Aucune clé API. Pas de LLM, pas de recherche sémantique dans le navigateur. Le pipeline est déterministe, pas trois agents autonomes. Données fictives, ne pas importer de données sensibles sur un appareil partagé. Reset efface la session locale.

## Démo Python locale
```bash
pip install -r requirements.txt
python server.py
```
Ouvrir http://127.0.0.1:8000. Le frontend détecte le serveur local. NEXUS_SAVE_HISTORY=1 active l'historique SQLite. Pour un LLM optionnel, définir OPENAI_API_KEY et NEXUS_MODEL dans l'environnement du serveur (modèle Chat Completions compatible auquel vous avez accès). Les extraits et questions sont transmis au fournisseur lorsque cette option est activée. Les identifiants de citations sont contrôlés, pas leur véracité sémantique.

Option : pip install -r requirements-optional.txt ; NEXUS_EMBEDDINGS=1 active les embeddings multilingues SentenceTransformers côté Python (téléchargement initial du modèle nécessaire). La recherche lexicale reste un repli. Convertir PDF textuel, DOCX ou XLSX en texte avant import : python convert_document.py mon-fichier.pdf mon-fichier.txt. Pas d'OCR ni de mise en page complexe. Ces fonctions optionnelles ne sont pas disponibles sur GitHub Pages.

## Tests
node test_core.cjs

## Scénario portfolio
Ouvrir le texte D3, demander le budget prévu, suivre une citation, comparer D1 et D4, consulter les quatre points de vigilance et exporter le rapport Markdown.
