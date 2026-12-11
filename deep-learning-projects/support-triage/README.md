# Tri automatique des tickets de support

Un réseau PyTorch attribue une équipe (accès, facturation ou technique) et prédit si le ticket est urgent. Le script compare la F1 macro par équipe et le rappel des tickets urgents à une référence TF-IDF avec régression logistique.

Depuis ce dossier, avec Python 3.11 ou 3.12 :

```sh
python -m pip install -r requirements.txt
python main.py --text "Le serveur est en panne, incident critique pour les clients."
python main.py --serve
```

L’API locale expose `POST /tickets/prediction` et sa documentation à l’adresse `http://127.0.0.1:9000/docs`.

```sh
curl -X POST http://127.0.0.1:9000/tickets/prediction \
  -H 'Content-Type: application/json' \
  -d '{"texte":"Paiement facturé deux fois. La demande peut attendre."}'
```

Le test utilise des formulations synthétiques réservées à l’évaluation. Une revue manuelle est demandée si aucun mot du ticket n’est connu. La qualité en production reste à mesurer sur des tickets réels anonymisés.
