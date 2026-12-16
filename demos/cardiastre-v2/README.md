# Cardiastre V2 — Modélisation du débit coronaire par PINN 1D

[Simulation en français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/index.html?lang=fr) · [English demo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/index.html?lang=en) · [Graphiques et données](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/index.html?lang=fr#evidence) · [English summary](#english-summary)

**Question de recherche.** Comment une réduction du diamètre coronaire modifie-t-elle le débit, la pression et la vitesse au cours du battement ? Avec quelle fidélité un réseau contraint par les équations reproduit-il la solution numérique du même problème ?

Cardiastre représente un segment coronaire rigide en une dimension. Le réseau estime deux coefficients de perte de pression. Le modèle en déduit le débit et les profils spatiaux. Sur la grille testée, avec 64 neurones, l’écart maximal de pression atteint **0,03889 % de la pression d’entrée**. Cette valeur mesure l’accord entre deux calculs partageant les mêmes hypothèses. La précision chez des patients reste inconnue.

> **Usage pédagogique.** Les simulations ne permettent ni de diagnostiquer une ischémie, ni d’estimer un risque individuel d’infarctus, ni de choisir un traitement.

## 1. Expérience guidée

1. Choisir 65 % de réduction du **diamètre**, 76 battements/min au repos, sans médicament. Il reste 12,25 % de la section initiale au centre.
2. Comparer les deux tracés. En haut figure le scénario sans intervention, en bas le scénario sélectionné. Les axes partagent la même échelle de débit et la même phase relative du cycle. Les durées en millisecondes peuvent différer. Ces courbes représentent le débit simulé, distinct du signal électrique ECG.
3. Activer le stent virtuel. Le modèle plafonne la réduction résiduelle à 10 %. C’est une hypothèse géométrique. Il ne simule ni le déploiement mécanique ni la resténose.
4. Comparer les profils au même instant, puis passer à l’effort. Le panneau d’hyperémie permet de modifier séparément la résistance des petits vaisseaux.

| Scénario par défaut | Débit moyen rapporté à une artère saine à la même activité |
|---|---:|
| Repos, sténose de 65 % | 64,8 % |
| Repos, sténose résiduelle de 10 % | 99,5 % |
| Effort, sténose de 65 % | 45,5 % |

Le dénominateur change avec l’activité. Passer de 64,8 % à 45,5 % indique un déficit relatif plus marqué à l’effort. Le débit absolu peut néanmoins augmenter. Le « jumeau virtuel » compare deux scénarios synthétiques. Sa personnalisation demanderait des mesures synchronisées de géométrie, de pression et de débit chez une même personne.

## 2. Modèle physique et conditions aux limites

Les quantités spatiales, les pressions, les débits et les vitesses sont **adimensionnels**. Les constantes sont illustratives, sans étalonnage en mmHg ou en mL/s. Le code de référence est [pinn.js](pinn.js).

### Géométrie et continuité

La position normalisée est $x\in[0,1]$ et $s\in[0,0.9]$ la fraction du diamètre obstruée. La géométrie est symétrique.

```math
A(x)=\begin{cases}
[1-s\cos^2(15\pi(x-1/2)/8)]^2 & |x-1/2|<4/15,\\
1 & \text{ailleurs}.
\end{cases}
```

Pour un fluide incompressible et une paroi rigide sans branche, $\partial_x Q=0$. La vitesse moyenne dans la section vaut $u(x,t)=Q(t)/A(x)$. À débit donné, le sang accélère au centre. Entre deux scénarios, une résistance plus élevée peut simultanément réduire le débit global.

### Cycle cardiaque

Les 240 phases sont $t=i/240$ pour $i=0,\ldots,239$. À la fréquence $h$ en battements/min, la fraction systolique vaut $b=\min(0.68,0.21+0.0022h)$. Avec $d=(t-b)/(1-b)$, le signal moteur imposé est

```math
P_0(t)=\begin{cases}
0.2+0.13\sin^2(\pi t/b) & t<b,\\
0.2+1.6(1-e^{-22d})e^{-1.45d}(1-d^7) & t\ge b.
\end{cases}
```

Ce signal synthétique privilégie le débit diastolique. Il ne reproduit pas une mesure de pression aortique. L’effort ajoute 30 battements/min et réduit la résistance aval $R$ de 1 à 0,5. L’hyperémie simulée explore $R$ de 0,2 à 0,6 à fréquence de repos. Le scénario bêtabloquant réduit la fréquence de 15 % avec arrondi. Les scénarios statine et antiagrégant restent informatifs, sans modification immédiate du diamètre.

### Pertes de pression et résolution

Le premier terme décrit une perte linéaire en débit, sensible au rétrécissement. Le second approxime les pertes non linéaires liées au changement de section.

```math
F'(x)=0.035+0.03(A^{-2}-1),\qquad G'(x)=0.1(A^{-1}-1)^2,\qquad F(0)=G(0)=0.
```

```math
P(x,t)=P_0(t)-F(x)Q(t)-G(x)Q(t)^2,\qquad P(1,t)=R Q(t).
```

En posant $H=R+F(1)$, la racine positive s’écrit sous une forme stable, y compris si $G(1)=0$.

```math
Q(t)=\frac{2P_0(t)}{H+\sqrt{H^2+4G(1)P_0(t)}}.
```

**Contrôle analytique.** Sans sténose, $F(x)=0.035x$, $G(x)=0$ et $Q=P_0/(R+0.035)$. La vitesse est uniforme. Le modèle est quasi stationnaire à chaque phase. Il néglige l’inertie temporelle, la compliance, la propagation des ondes, les collatérales et la récupération locale de pression. Il ne résout pas les équations complètes de Navier–Stokes.

## 3. Pourquoi un PINN 1D ?

La physique fournit une cible calculable sans dossiers médicaux. Le réseau apprend les fonctions spatiales $F$ et $G$ pour une géométrie donnée. Le navigateur réutilise cet ajustement aux 240 phases. Il recalcule les coefficients si la géométrie ou la largeur du réseau change, sauf si le résultat est déjà en mémoire.

Cette variante de réseau informé par la physique utilise une couche cachée fixe de $N=32,48,64$ neurones et une composante linéaire. Pour $j=0,\ldots,N-1$, $c_j=(j+1/2)/N$ et $k=0.95N$,

```math
\phi_j(x)=\tanh(k(x-c_j))+\tanh(kc_j),\qquad
\psi(x)=(x,\phi_0(x),\ldots,\phi_{N-1}(x)).
```

Toutes les fonctions s’annulent à l’entrée. Les deux sorties $(\widehat F,\widehat G)=\psi W$ respectent donc exactement la condition initiale. Aux 256 points $x_i=(i+1/2)/256$, la matrice $D$ contient les dérivées analytiques de $\psi$ et $Y$ les deux seconds membres physiques.

```math
\widehat W=\arg\min_W\left(\|DW-Y\|_F^2+10^{-8}\|W\|_F^2\right).
```

Le code résout les équations normales par élimination avec pivot partiel. Seuls les poids de sortie sont ajustés. Contrairement à un PINN profond entraîné par rétropropagation, cette variante se ramène à deux régressions linéaires régularisées. Le solveur classique reste un point de comparaison indispensable. Aucun avantage de vitesse du réseau n’est présumé.

## 4. Vérification numérique

[check.cjs](check.cjs) croise 91 sténoses de 0 à 90 %, quatre fréquences (43, 76, 106, 170), deux résistances et trois largeurs, soit **2 184 configurations**. La référence intègre les pertes par la méthode du point milieu sur 2 048 cellules, puis détermine le débit par 42 itérations de dichotomie.

Le débit est comparé sur les 240 phases. La pression est vérifiée à 129 positions aux indices 0, 120 et 190. Les valeurs du tableau sont les maxima observés pour chaque largeur.

```math
E_P=100\max_{x,t}\frac{|\widehat P(x,t)-P_{\rm ref}(x,t)|}{P_0(t)},\qquad
E_Q=\frac{\|\widehat Q-Q_{\rm ref}\|_2}{\|Q_{\rm ref}\|_2}.
```

| Neurones | Écart maximal de pression, en % | Erreur relative de débit, fraction |
|---:|---:|---:|
| 32 | 1,39228 | 2,41 × 10⁻⁷ |
| 48 | 0,22758 | 8,62 × 10⁻⁸ |
| 64 | 0,03889 | 1,54 × 10⁻⁷ |

64 neurones minimisent ici l’écart de pression, 48 celui du débit. Le débit dépend des coefficients à la sortie, alors que le profil de pression dépend aussi des estimations locales. Le graphique interactif utilise un sous-ensemble de scénarios précisé sous les barres. Les valeurs ne constituent pas une borne d’erreur pour toutes les géométries.

## 5. Comparaison avec MATLAB, Simulink et Simscape

**Les mêmes équations peuvent être programmées dans MATLAB.** La précision dépend du modèle, de la discrétisation, du conditionnement et des tolérances. Les travaux suivants permettent de comparer les méthodes et les critères de validation. Ils ne constituent pas une mesure de vitesse entre logiciels.

| Étude et référence | Ce qui est effectivement exécuté | Rapport avec Cardiastre |
|---|---|---|
| [Ceserani et al., Scientific Reports, 2023](https://doi.org/10.1038/s41598-023-44568-8), « Lumped-parameter model as a non-invasive tool to assess coronary blood flow in AAOCA patients » | Modèle à paramètres concentrés sous **Simulink v2021a**. Signaux traités sous MATLAB. Imagerie et données invasives utilisées pour personnaliser la circulation au repos et en hyperémie. | Comparaison la plus proche pour le débit sous deux conditions. L’anomalie d’origine coronaire étudiée diffère de la plaque idéalisée de Cardiastre. Voir *Model definition* et figure 2. |
| [Garber et al., Scientific Reports, 2023](https://doi.org/10.1038/s41598-023-31987-w), « Impact of TAVR on coronary artery hemodynamics » | Équations différentielles du circuit résolues dans **Simscape**, fonctions MATLAB et Simulink pour le réglage. Étude avant et après remplacement valvulaire aortique chez 19 patients. | Même logique de comparaison avant/après. Le réseau comporte plusieurs branches et l’intervention est valvulaire. Voir le tableau 4 pour la comparaison des débits entre modèles. |
| [Siogkas et al., Frontiers in Cardiovascular Medicine, 2021](https://doi.org/10.3389/fcvm.2021.714471), « SmartFFR » | Un script **MATLAB** interpole par spline en 100 points la courbe du rapport de pression en fonction du débit. L’indice repose sur l’aire sous cette courbe. | Exemple de post-traitement de résultats hémodynamiques. Le rapport de pression de Cardiastre ne reproduit pas SmartFFR. |
| [MathWorks, Solve PDE Using Physics-Informed Neural Network](https://www.mathworks.com/help/deeplearning/ug/solve-partial-differential-equations-with-lbfgs-method-and-deep-learning.html) | PINN MATLAB pour l’équation de Burgers avec optimisation L-BFGS. | Exemple d’implémentation du principe des résidus physiques. La cible et l’optimisation diffèrent du réseau à couche fixe de Cardiastre. |

### Comment interpréter les chiffres publiés ?

En hyperémie, Ceserani et al. rapportent pour la coronaire droite un biais de débit de **+0,31 mL/s** et des limites d’accord de **−0,83 à +1,45 mL/s**. Pour la gauche, le biais vaut **+0,25 mL/s** avec des limites de **−0,71 à +1,22 mL/s**. Ces écarts portent sur des mesures in vivo utilisées dans une étude personnalisée. L’erreur de 0,03889 % de Cardiastre porte sur une pression simulée comparée à un calcul de référence. Les unités, la grandeur et la référence diffèrent. On ne peut pas classer les méthodes à partir de ces chiffres.

### Protocole proposé pour un essai à conditions égales

1. Reproduire les fonctions de [pinn.js](pinn.js) dans MATLAB en double précision, y compris les conditions aux limites, les 256 points et la régularisation. Vérifier le cas analytique sans plaque.
2. Partager les mêmes entrées et les 2 184 configurations. Comparer les tableaux exportés de pression, vitesse et débit à phase et position identiques. Mesurer aussi la convergence en doublant le maillage de référence.
3. Sur la même machine, consigner processeur, mémoire, versions du navigateur et de MATLAB. Séparer ajustement initial, évaluation d’un cycle et affichage. Après échauffement, effectuer 30 répétitions par scénario, sans cache pour l’ajustement.
4. Rapporter médiane, 95ᵉ percentile, mémoire maximale, erreurs et échecs numériques. Comparer CPU à CPU et publier séparément tout essai GPU.

**État actuel.** Aucun chronométrage comparatif MATLAB–JavaScript n’a été réalisé. Le navigateur exécute localement le moteur JavaScript en double précision, sans licence MATLAB, serveur IA ni calcul GPU explicite. La mention « Astra 6.3, mode faible » dans l’interface concerne l’assistance au développement déclarée par l’auteur. Elle ne désigne ni un solveur ni un paramètre de précision.

## 6. Expérience distincte sur des ECG réels

[benchmark.py](benchmark.py) utilise les annotations PhysioNet pour prévoir le prochain intervalle entre battements. Le réseau de pression ne reçoit aucune de ces données. Deux bases, six enregistrements chacune, 1 800 intervalles par enregistrement. Les 1 260 premiers fournissent 1 252 fenêtres d’apprentissage de huit retards. Les 540 suivants sont prédits un à un à partir du passé observé, soit **6 480 prédictions par méthode**. La régression Ridge utilise une pénalité de 10 000 sur les entrées en ms.

| Base PhysioNet | Dernier intervalle | Médiane des huit derniers | Ridge |
|---|---:|---:|---:|
| [MIT-BIH Arrhythmia](https://physionet.org/content/mitdb/1.0.0/) | 32,09 / 54,31 | **28,75 / 42,73** | 29,39 / 43,46 |
| [MIT-BIH Normal Sinus Rhythm](https://physionet.org/content/nsrdb/1.0.0/) | **26,82** / 80,41 | 33,47 / 74,79 | 36,34 / **71,22** |

Chaque cellule donne la MAE puis la RMSE en ms, moyennées sur les six enregistrements. La RMSE pénalise davantage les grandes erreurs. Le test évalue la suite de chaque série, sans mesurer la généralisation à de nouveaux patients. Les identifiants et scores individuels figurent dans [results.json](results.json).

## 7. Reproduire les expériences

Depuis le dossier de la démo, exécuter les commandes suivantes. Le script Python télécharge les annotations publiques manquantes. La démo fonctionne indépendamment du script.

```bash
node check.cjs
python -m pip install numpy wfdb==4.2.0
python benchmark.py > results-local.json
python -m http.server 8000
```

Ouvrir [la démo locale](http://localhost:8000/index.html?lang=fr). Les deux exports CSV permettent de vérifier séparément les séries temporelles et les profils spatiaux. Le graphique ECG utilise les scores intégrés dans [index.html](index.html). Régénérer le fichier JSON seul ne modifie pas cette page.

## 8. Fondements et limites cliniques

- [Raissi, Perdikaris et Karniadakis, Journal of Computational Physics, 2019](https://doi.org/10.1016/j.jcp.2018.10.045). Principe des réseaux informés par les équations physiques. Les coefficients numériques de Cardiastre sont propres à cette démonstration.
- [Kissas et al., Computer Methods in Applied Mechanics and Engineering, 2020](https://doi.org/10.1016/j.cma.2019.112623). Estimation de pression à partir de données d’IRM de flux et d’un modèle artériel 1D informé par la physique. Une piste pour intégrer des observations réelles.
- [Coronary Angiography With Pressure Wire and Fractional Flow Reserve, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6514382/) et [recommandations ESC 2024](https://doi.org/10.1093/eurheartj/ehae177). La FFR clinique compare les pressions distale et aortique en hyperémie maximale. Dans Cardiastre, la résistance est imposée et la pression d’entrée synthétique. Aucun seuil clinique de FFR ne doit être appliqué aux résultats.

Pour évaluer un futur jumeau personnalisé, il faudrait séparer les patients servant au calibrage de ceux servant à la validation, mesurer le biais et les limites d’accord, puis tester la robustesse aux incertitudes de géométrie et de résistance.

## English summary

Cardiastre is a browser-based educational model of coronary flow. Choose 65% diameter narrowing at rest, compare the untreated and virtual-stent traces, then switch to exercise. Both traces share a phase axis and flow scale. The simulation assumes at most 10% residual narrowing after stenting.

The fixed-feature 1D PINN fits two cumulative pressure-loss coefficients at 256 collocation points. A quasi-steady flow equation yields pressure and velocity. Across 2,184 synthetic cases, the 64-unit network had the smallest maximum pressure discrepancy (0.03889% of inlet pressure), while 48 units yielded the lowest worst-case relative flow error. These are numerical checks against a midpoint solver, not patient validation.

Section 5 compares published Simulink, Simscape and MATLAB workflows. A matched runtime test remains outstanding. Section 6 evaluates beat timing on PhysioNet annotations separately. Neither experiment supports clinical decisions. See section 7 for reproduction commands.
