# Prévision des ventes et risque de rupture

SQLite agrège les transactions quotidiennes. Un réseau PyTorch prévoit la demande du lendemain à partir des 14 derniers jours. La MAE est comparée à une prévision saisonnière J-7 sur les 20 % de jours les plus récents, avec des observations historiques disponibles au moment de chaque prévision. Le modèle final est réentraîné sur tout l’historique pour prévoir le lendemain.

Depuis ce dossier, avec Python 3.11 ou 3.12 :

```sh
python -m pip install -r requirements.txt
python main.py --stock 45
python main.py --sales ventes.csv --stock 45
```

Sans CSV, la démonstration utilise 210 jours synthétiques. Un fichier doit contenir les colonnes `date,units`, au moins 70 jours calendaires et les ventes d’un seul produit. Les jours sans ligne sont traités comme des jours à zéro vente. Un risque est signalé si la prévision dépasse le stock disponible saisi. L’historique des ventes peut sous-estimer la demande pendant des ruptures passées.
