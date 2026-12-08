# Chocolat noir : le pourcentage de cacao prédit-il la note ?

*J’ai analysé 2 530 notes de dégustation pour voir ce qu’un seul chiffre sur l’emballage permet de prédire.*

Dans ma série sur le chocolat, je poursuis l’exploration des notes de dégustation en partant d’un chiffre que l’on voit avant même d’ouvrir la tablette : le pourcentage de cacao. [Philippe Bouaziz sur Medium](https://medium.com/@yonathanbouazizboaz)

Deux tablettes affichent 70 % de cacao. Dans le jeu de données que j’ai étudié, l’une reçoit 1 sur 5, l’autre 4 sur 5. Les deux appartiennent pourtant au groupe de teneur le plus fréquent. C’est ce contraste qui m’a donné envie de tester jusqu’où le pourcentage de cacao pouvait servir à prédire une note.

Pour retrouver mon approche de l’analyse exploratoire en Python, lis aussi [Better, Faster, Stronger Python Exploratory Data Analysis (EDA)](https://medium.com/data-science/better-faster-stronger-python-exploratory-data-analysis-eda-e2a733890a64).

## Ce que j’ai mesuré

Je suis parti de *Flavors of Cacao*, un jeu de 2 530 dégustations de 580 fabricants, de 2006 à 2021. Chaque ligne indique notamment le fabricant, l’origine déclarée des fèves, la teneur en cacao et la note de dégustation. J’ai converti les pourcentages en nombres et vérifié que les notes, les teneurs et les noms des fabricants étaient exploitables. Toutes les lignes ont passé ces contrôles. [Documentation du dataset](https://github.com/rfordatascience/tidytuesday/tree/a7a7ecdd3a1b87ad75903db4d0081b9199413385/data/2022/2022-01-18)

## Ce que révèle l’analyse exploratoire

L’audit repère 87 valeurs manquantes dans les ingrédients, sans doublon exact. La note médiane est de 3,25 sur 5. Le tableau de bord compare la distribution de la teneur, les notes par origine et les moyennes annuelles. La corrélation de rang de Spearman entre teneur et note est de −0,11, ce qui rejoint le constat d’une association faible.

![Distribution du cacao, notes par origine, moyennes annuelles et corrélations](resultats/eda_chocolat.png)

## À 70 % de cacao, les notes couvrent trois points

Le groupe des 70 % compte 1 046 dégustations, soit 41 % de l’échantillon. Ses notes vont de 1 à 4 sur 5. Sur l’ensemble du jeu, la corrélation de Pearson entre teneur et note est de **−0,147**. La relation linéaire est faible et légèrement négative dans cet échantillon. Le nuage de points montre une dispersion importante à teneur identique.

![À gauche, les notes de dégustation varient pour une même teneur en cacao. À droite, l’erreur de la référence médiane et du modèle cacao seul est presque identique.](resultats/chocolat.png)

## Le modèle fait-il mieux qu’une note médiane ?

Pour mettre l’intuition à l’épreuve, j’ai comparé deux méthodes. La première prédit la note médiane calculée sur les données d’entraînement. La seconde utilise un modèle d’arbres capable de capter une relation non linéaire, avec la teneur en cacao comme seule variable. J’ai réparti les fabricants en cinq groupes. À chaque tour, j’ai entraîné les modèles sur quatre groupes et mesuré leur erreur sur le cinquième. Ainsi, un fabricant testé ne figurait pas dans l’entraînement de ce tour.

| Méthode | Erreur absolue moyenne |
|---|---:|
| Référence médiane | 0,3503 point |
| Modèle fondé sur la teneur en cacao | 0,3486 point |

Le gain est de **0,0017 point sur 5**, soit environ **0,5 %** de l’erreur de référence. Dans ce protocole, le chiffre imprimé sur l’emballage apporte très peu d’information pour prédire la note d’un fabricant absent de l’entraînement.

## Ce que j’en retiens

Pour choisir une tablette, le pourcentage reste une information sur sa composition. Dans ces dégustations, il renseigne peu sur la note qu’elle recevra. L’échantillon regroupe des tablettes évaluées dans le cadre de *Flavors of Cacao*. Il ne représente pas tous les chocolats du commerce et ne mesure pas l’effet causal d’une recette ou d’un ingrédient.

Le notebook, le code et les résultats permettent de refaire l’analyse et de comparer d’autres variables disponibles, comme l’origine déclarée des fèves. [Projet reproductible sur GitHub](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/tree/main/portfolio-python/chocolat)
