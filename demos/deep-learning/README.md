# Démos Deep Learning

Chaque démo charge les paramètres du modèle depuis un fichier JSON et exécute l’inférence en JavaScript. GitHub Pages sert les fichiers de la branche `main`.

Les modèles Fashion-MNIST et IMDb sont entraînés pour la démo avec Keras et PyTorch. Le modèle IMDb utilise 3 000 mots et des plongements à 16 dimensions. Les modèles de tri et de prévision utilisent les données synthétiques des projets d’origine. Le débruitage réutilise directement le script du projet 11.

## Réexporter les modèles

Depuis la racine du dépôt, dans un environnement Python disposant de NumPy, scikit-learn, PyTorch et Keras avec le moteur PyTorch, lancez le script avec le projet à reconstruire.

```bash
python demos/deep-learning/export_models.py denoise
python demos/deep-learning/export_models.py support --source /chemin/vers/deep-learning-projects
python demos/deep-learning/export_models.py forecast --source /chemin/vers/deep-learning-projects
python demos/deep-learning/export_models.py fashion --data /chemin/vers/data
python demos/deep-learning/export_models.py imdb --data /chemin/vers/data
```

Le dossier source des démos métier se trouve sur la [branche `projets-deep-learning`](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/tree/projets-deep-learning/deep-learning-projects). Pour Fashion-MNIST, le dossier de données contient les quatre fichiers IDX compressés d’entraînement et de test. Pour IMDb, il contient `imdb.npz` et `imdb_word_index.json`. Les six fichiers sont distribués dans les archives publiques de [Keras Datasets](https://keras.io/api/datasets/). Utilisez uniquement l’archive IMDb officielle avec le script d’export.

Pour tester localement, servez la racine du dépôt avec `python -m http.server 8000`, puis ouvrez la rubrique Deep Learning du portfolio.
