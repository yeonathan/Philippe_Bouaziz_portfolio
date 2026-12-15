# ASTRA Ocean V4 — Propagation du chant des baleines

[Ouvrir la démo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/astra-v4/index.html) · [Consulter le code](./index.html) · [Revenir au portfolio](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/#astra-ocean)

Comment distinguer une répétition dans un chant d’un écho produit par le milieu ? ASTRA Ocean permet de comparer le signal enregistré à une simulation de sa propagation. L’analyse des motifs utilise toujours le signal original pour éviter de compter les échos ajoutés comme de nouvelles vocalisations.

## [Tableau de bord de reconstruction](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/astra-v4/index.html#reconstruction)

Sur l’extrait NOAA de 10,5 à 15,5 s ou les cinq premières secondes d’un fichier importé, le tableau compare la référence, le signal reçu, la reconstruction et le résidu (référence moins reconstruction). Les pistes partagent le même curseur. Les mesures sont exportables en JSON.

Le simulateur conserve la queue des échos pour inverser le canal. Le lecteur et les mesures se limitent à la durée de la référence. Le bruit blanc uniforme ajouté est reproductible. Son SNR est défini par rapport au signal propagé. Dans le tableau, le SNR mesure au contraire l’erreur totale par rapport à la référence, y compris la perte de niveau et les échos.

| Méthode | Principe et limite |
| --- | --- |
| Wiener | Inversion fréquentielle régularisée du canal simulé connu. Augmenter la régularisation limite l’amplification du bruit mais atténue aussi le signal. |
| Autoencodeur | Réseau 9–5–9 à poids partagés sur des fenêtres glissantes, avec moyenne des estimations superposées. Il apprend à réduire le bruit sur 50 000 fenêtres synthétiques de sinusoïdes et d’harmoniques. Il n’a pas appris à inverser les échos. |
| Hybride | Wiener suivi du même débruiteur. La physique intervient dans le filtre. Le réseau est entraîné séparément. |

Pour reproduire l’entraînement, exécutez [train_reconstruction.py](./train_reconstruction.py) avec NumPy et scikit-learn. Le script évalue 5 000 fenêtres synthétiques supplémentaires et affiche les poids. Le navigateur utilise des poids intégrés.

Les résultats concernent un canal connu. La similarité spectrale est un cosinus des amplitudes des spectrogrammes. La stabilité des pics compare les fréquences dominantes à une case près sur les tranches dépassant 8 % du pic global. Même des scores parfaits indiqueraient seulement la récupération de l’enregistrement de départ. La propagation réelle avant l’enregistrement reste inconnue.

## Essai en une minute

1. Sélectionnez **Deep**. Sous **Replay the same 5 seconds**, écoutez **Original**, puis **Simulated**. Les deux boutons rejouent le passage de 10,5 à 15,5 secondes de l’extrait fourni.
2. Passez de **Hard rock** à **No bottom echo** en conservant les autres réglages. Comparez les deux spectrogrammes et écoutez la disparition de la réflexion sur le fond.
3. Faites varier uniquement la température. Observez le temps de trajet affiché en millisecondes. Le lecteur aligne les arrivées directes pour faciliter la comparaison, ce qui peut rendre la différence à l’oreille discrète.
4. Dans **Original song**, cliquez sur deux occurrences d’une même lettre. Écoutez ce qui les rapproche et ce qui les distingue.

## Pourquoi ces modèles ?

### Propagation acoustique

| Modèle | Pourquoi ce choix ? | Limite |
| --- | --- | --- |
| Équation de Mackenzie (1981) | Elle calcule rapidement la célérité du son à partir de la température, de la salinité et de la profondeur. Chaque réglage a un effet physique interprétable. | La simulation retient une seule célérité pour tous les trajets et ignore la réfraction entre couches d’eau. |
| Méthode des sources images | La géométrie permet de calculer séparément les trajets direct, réfléchi en surface et réfléchi sur le fond. On peut ainsi relier un écho à son retard. | Le fond est plat à 1 200 m et le récepteur se trouve à 100 m de profondeur. Les réflexions multiples sont ignorées. |
| Absorption d’Ainslie et McColm (1998) et étalement cylindrique | Deux bandes représentées par 250 Hz et 2 kHz suffisent pour illustrer les pertes selon la fréquence et la distance dans le navigateur. | Le pH est fixé à 8. Les coefficients du fond sont illustratifs et le niveau est relatif à 250 m. |

Le retard d’un écho vaut **(longueur du trajet réfléchi − longueur du trajet direct) / célérité**. Avec le préréglage Deep, le modèle donne environ 100 ms pour la surface et 265 ms pour le fond après l’arrivée directe. Le signal NOAA contient déjà les effets de son milieu d’origine. La démo ajoute des réflexions à cet enregistrement.

### Structure du chant

- **Segmentation acoustique.** Le programme mesure l’énergie par tranches de 50 ms, regroupe les tranches proches et recherche les changements persistants de fréquence dominante d’au moins 80 Hz. Ces règles permettent de réécouter chaque découpage. Des bruits peuvent être retenus et des appels faibles omis.
- **K-means.** Les extraits ne disposent pas d’annotations linguistiques. Le regroupement non supervisé compare la répartition de l’énergie dans 15 bandes fréquentielles, sans exiger de vocabulaire prédéfini. Le plafond de quatre groupes facilite la lecture. Les lettres A à D désignent des ressemblances acoustiques. Chaque ajout d’un extrait relance le regroupement sur l’ensemble des clips et peut modifier les lettres.
- **Transitions et entropie de Shannon.** La matrice indique quel groupe suit le précédent. L’entropie décrit la diversité des fréquences d’apparition. Ainsi, ABAB et AABB ont la même entropie de 1 bit, avec des transitions différentes. Ces deux mesures ne suffisent pas à établir le sens d’un chant.
- **Corrélation de Pearson.** À partir de cinq extraits importés contenant chacun au moins deux unités, la démo compare le taux de répétition immédiate à la température et à la profondeur, séparément. Cet indicateur exploratoire décrit une association linéaire. Cinq extraits ne suffisent pas à valider une hypothèse biologique.

### Pourquoi conserver le classifieur V2 ?

La [régression logistique de V2](../astra-v2/train.ipynb) apprend à distinguer trois classes annotées de WhaleSounds à partir de caractéristiques spectrales. Ce modèle léger fournit une référence supervisée facile à exécuter dans le navigateur. V4 explore une autre question, celle des motifs récurrents dans de nouveaux enregistrements. Le score de V2 ne mesure donc pas la qualité des groupes de V4.

## Données et reproductibilité

L’extrait de baleine à bosse provient de [NOAA Fisheries](https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals). Il couvre les secondes 5,5 à 29,5 avec de courts fondus. Aucune température ni profondeur mesurée ne lui est attribuée.

Pour comparer des observations, importez des extraits indépendants avec la température de l’eau et la profondeur de la baleine mesurées au même moment. La profondeur de l’hydrophone est une variable distincte. Contrôlez autant que possible la saison, le site, l’individu et le bruit ambiant.

Le navigateur traite localement les 60 premières secondes de chaque fichier, limité à 30 Mo. **Export analysis** enregistre les paramètres simulés et les observations dans un fichier JSON. Pour exécuter la démo localement, conservez [le fichier audio partagé](../astra-v2/song.js) à son emplacement, lancez `python -m http.server 8000` à la racine du dépôt et ouvrez [la page locale](http://localhost:8000/demos/astra-v4/index.html).
