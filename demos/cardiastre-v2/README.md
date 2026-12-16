# Cardiastre V2

[Français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/index.html?lang=fr) · [English](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v2/index.html?lang=en)

## Expérience

Choisissez une réduction du diamètre de 65 % au repos. Examinez le débit, puis la pression et la vitesse à une phase fixe du cycle. Activez le stent sans changer les autres paramètres. La simulation limite alors le rétrécissement résiduel à 10 % par hypothèse. Répétez à l’effort. Le débit relatif est rapporté à une artère saine au même niveau d’activité.

Le réseau estime deux coefficients de perte à partir des équations. Cette décomposition permet de réutiliser le même ajustement pour les 240 phases du cycle. Le calcul de référence permet de mesurer l’erreur numérique. Les paramètres et les scénarios de traitement sont illustratifs. Aucune donnée patient ni validation clinique. Ce modèle ne prédit pas le bénéfice réel d’un traitement.

## Experiment

Set diameter narrowing to 65% at rest. Inspect flow, then pressure and velocity at a fixed cardiac phase. Enable the stent while keeping other settings constant. The simulation assumes at most 10% residual narrowing. Repeat during exercise. Relative flow uses a healthy artery at the same activity level as its reference.

The network estimates two loss coefficients from the equations. This lets one fit serve all 240 cardiac phases. A separate numerical calculation measures approximation error. Treatment scenarios and parameters are illustrative. No patient data or clinical validation. The model cannot predict individual treatment outcomes.

## Modèle 1D / 1D model

Dimensionless, quasi-steady flow / Écoulement quasi stationnaire en unités adimensionnelles. A = section relative / relative area, Q = débit / flow, P = pression / pressure, u = vitesse / velocity.

```
F(0) = G(0) = 0
F' = 0.035 + 0.03 (A⁻² − 1)
G' = 0.1 (A⁻¹ − 1)²
P(x,t) = P(0,t) − F(x) Q(t) − G(x) Q(t)²
P(1,t) = R Q(t)      u(x,t) = Q(t) / A(x)
```

- PINN à couche cachée fixe, sorties ajustées par moindres carrés sur 256 points. Référence par intégration au point milieu sur 2 048 cellules et dichotomie.
- Fixed hidden layer PINN with least-squares readouts at 256 points. Reference via midpoint integration over 2,048 cells and bisection.

## Vérification / Verification

Run `node check.cjs` from this folder. 2,184 cases = 91 stenoses × 4 heart rates × 2 activity levels × 3 network sizes. Pressure checked at 129 positions for phases 0, 120 and 190. Output columns / colonnes de sortie: neurons, maximum flow error, corresponding stenosis (%), maximum absolute pressure difference divided by inlet pressure, minimum pressure.

## Sources

- [Raissi, Perdikaris & Karniadakis (2019), Physics-informed neural networks](https://doi.org/10.1016/j.jcp.2018.10.045)
- NHLBI — [Atherosclerosis](https://www.nhlbi.nih.gov/health/atherosclerosis) · [Stents](https://www.nhlbi.nih.gov/health/stents)
