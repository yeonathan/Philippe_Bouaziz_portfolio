# Paris au soleil

Démo statique pour comparer deux trajets dans le secteur du canal Saint-Martin. Le projet utilise un extrait OpenStreetMap du 13 décembre 2026. Les données `quartier.json` sont distribuées sous [ODbL](https://www.openstreetmap.org/copyright). La carte et les calculs sont effectués dans le navigateur.

Le calcul estime la position du soleil pour l’heure civile de Paris. Des rayons testent les façades des emprises bâties à intervalles de dix mètres maximum le long des rues. Le trajet court minimise la distance. La seconde option minimise la distance plus trois fois la distance à l’ombre. Ce poids autorise un détour pour obtenir davantage de soleil. Le calcul prend un instantané à l’heure choisie.

Une hauteur OSM explicite est utilisée quand elle est disponible. Sinon, la hauteur est estimée d’après le nombre d’étages ou le type de bâtiment. Le jeu de données couvre un seul quartier. Le modèle ignore les arbres, la météo et les fermetures temporaires.

Pour régénérer les données depuis la racine du dépôt, téléchargez la [zone OSM utilisée](https://api.openstreetmap.org/api/0.6/map?bbox=2.3587,48.8685,2.3695,48.8755), puis lancez `python demos/soleil/export_osm.py /chemin/vers/extrait.osm`. Le script accepte l’XML OSM et le JSON Overpass avec géométries.

Le mode [Paris au frais](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/soleil/?mode=frais) réutilise la carte et minimise la distance plus trois fois la distance au soleil. Le tableau indique la proportion du trajet à l’ombre des bâtiments.
