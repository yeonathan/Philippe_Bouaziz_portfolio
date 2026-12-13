# NEHUS SILVER V3 — Enterprise AI Copilot

![NEHUS SILVER V3 — visuel de présentation](cover.svg)

**[Lancer la démo interactive](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/nexus-v3/index.html?v=3.2) · [Projets IA avancée 2026](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/#ia-avancee-2026)**

*Reveal the unseen. — Révéler l’invisible.*

## Présentation

NEHUS SILVER V3 est une plateforme de démonstration d'intelligence documentaire et d'aide à la décision en entreprise. Elle permet de transformer des textes en une base de connaissances consultable, de retrouver des informations avec leurs sources, de comparer des documents et de produire un rapport de risques. Le cas Atlas est entièrement fictif.

Le nom NEHUS SILVER s'inspire du serpent d'airain de Moïse (Nombres 21:8–9), avec une réinterprétation argentée. Le projet conserve les mêmes fonctions de démonstration que NEXUS V3 ; le changement concerne l'identité visuelle et le nom. Les anciens chemins et variables de configuration sont conservés pour assurer la compatibilité.

## Six exemples de textes intégrés

| Document | Contenu |
|---|---|
| D1 — Plan de lancement | Budget, calendrier et responsabilités |
| D2 — Registre des risques | Risques fournisseurs, sécurité et dépassements budgétaires |
| D3 — Rapport financier | Dépenses engagées et prévisions financières |
| D4 — Compte rendu fournisseur | Retard de livraison et report proposé du lancement |
| D5 — Politique de sécurité | Audit, conformité et protection des données |
| D6 — Indicateurs support client | Satisfaction, délais de réponse et objectifs |

## Exemples de résultats

| Indicateur | Résultat |
|---|---|
| Dépassement budgétaire | +6 000 CHF : 126 000 CHF contre 120 000 CHF approuvés |
| Report proposé | 14 jours, validation du comité en attente |
| Satisfaction client | 89 % contre un objectif de 95 % |
| Délai de réponse | 4 h contre un objectif de 2 h |

## Cas d’usage supplémentaires

[Catalogue de cinq cas d’usage](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/nexus-v3/cas-usages/index.html) · [Fichiers et corrigés](cas-usages/README.md).

Finance, achats, RH, cybersécurité et support client : 15 documents fictifs (TXT, MD, CSV), cinq dossiers complets TXT et 15 questions avec résultats attendus. L’import multiple est disponible. Les indicateurs de risques Atlas ne sont pas recalculés sur les nouveaux dossiers ; les réponses du mode public restent extractives.

Le catalogue est disponible en [anglais](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/nexus-v3/cas-usages/index-en.html) : documents traduits, questions et corrigés.

## Fonctionnalités

- Six textes fictifs bilingues, questions prédéfinies et citations cliquables.
- Comparaison documentaire, tableau des risques et rapport Markdown.
- Import de textes, mémoire locale et animation 3D CSS.
- Backend Python FastAPI, historique SQLite et LLM génératif optionnels.
- Recherche sémantique par embeddings et conversion PDF, Word et Excel via Python, en option.

## Compétences démontrées

AI Engineering, NLP, recherche documentaire, architecture RAG optionnelle, développement backend Python, visualisation de données et UI/UX.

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
