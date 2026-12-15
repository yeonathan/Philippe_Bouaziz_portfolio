# Cardiastre

[Simulation en français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre/index.html?lang=fr) · [English simulation](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre/index.html?lang=en)

Cardiastre illustre la perfusion du ventricule gauche sur un cycle. Le cœur, la coupe longitudinale de l’artère et les sons synthétiques partagent la même horloge. Les particules sont schématiques. Le modèle ne reçoit aucune donnée de patient.

## Essai reproductible

1. Choisir **Plaque d’athérome**. Le modèle suppose une réduction du diamètre de 65 % et un rythme de 76 battements par minute. La surface ouverte vaut 12,25 % de la surface initiale.
2. Cocher le stent pour garder les autres réglages. La sténose résiduelle supposée vaut 10 %, soit 81 % de surface ouverte. Le tracé discontinu montre la situation sans intervention.
3. Décocher le stent et sélectionner l’effort. Le débit relatif est rapporté à une artère ouverte au même niveau d’activité. Une baisse du pourcentage ne signifie donc pas nécessairement une baisse du débit absolu.
4. Essayer les traitements. Seul le bêtabloquant modifie ici le rythme. Les statines et les antiagrégants sont expliqués, sans effet instantané fictif sur le calibre.
5. Exporter le CSV. Chaque ligne représente l’une des 240 phases d’un cycle. Les colonnes de débit sont en unités arbitraires. La moyenne de current_flow_au divisée par reference_mean_au donne le débit relatif affiché.

## Model and limitations

For fractional diameter stenosis s, the open area fraction is A = (1 − s)². A stylized periodic driving pressure P peaks in early diastole. Flow q is the positive root of P = [R + 0.003(A⁻² − 1)]q + 0.01(A⁻¹ − 1)²q². Exercise lowers the assumed downstream resistance R from 1 to 0.5 and adds 30 bpm. The simulated beta blocker reduces rate by 15%. The idealized stent leaves 10% residual diameter stenosis. The reference vessel has no stenosis at the selected activity and baseline rate.

These coefficients and waveforms are illustrative and uncalibrated. The model omits autoregulation, individual pressures, collateral flow, oxygen demand, clotting, complications and long-term outcomes. It cannot estimate clinical FFR, predict risk, select a medication or determine whether a procedure is appropriate. The synthetic sounds convey timing only.

Open index.html alongside heart.svg in a browser. No dependencies or network requests are needed for simulation.

## Sources médicales / Medical background

- [NHLBI — Atherosclerosis](https://www.nhlbi.nih.gov/health/atherosclerosis)
- [NHLBI — Stents](https://www.nhlbi.nih.gov/health/stents)
- [2024 ESC Guidelines for the management of chronic coronary syndromes](https://doi.org/10.1093/eurheartj/ehae177)

These references provide clinical context. They do not validate the quantitative simulation.
