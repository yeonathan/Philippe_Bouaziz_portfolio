# Lungastra · NovoraliXα

[Démo française](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/lungastra/index.html?lang=fr) · [English demo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/lungastra/index.html?lang=en)

## Que change une obstruction ?

Comparez les scénarios à fréquence identique. Une résistance R élevée freine le débit. Une compliance C faible réduit le volume mobilisé pour une pression donnée. Le scénario combiné augmente aussi la fréquence. Le volume est mesuré au-dessus de l’équilibre passif. La ventilation minute est le produit du volume courant par la fréquence, sans correction de l’espace mort.

## Forward model / Modèle direct

Single passive compartment with an imposed pressure pulse, 300 samples per breath. The first 40% follows a squared sine with peak 10 cmH₂O. Pressure then remains zero. Presets illustrate mechanics, not diagnoses.

    P = R Q + V/C       Q = dV/dt        τ = RC
    k = exp(−Δt/τ)      V[i+1] = k V[i] + (1−k) C P[i]

R in cmH₂O·s/L. C is entered in mL/cmH₂O and converted to L/cmH₂O. The solver uses the exact update for piecewise constant midpoint pressure and a periodic initial condition. Flow is averaged over each step. The orange reference uses R = 6 and C = 80 mL/cmH₂O at the selected breathing rate. The drawing exaggerates changes in size.

## Retrouver les paramètres / Inverse experiment

La recherche exhaustive compare 28 résistances (3 à 30) et 21 compliances (20 à 120 par pas de 5). Le cas initial R = 12, C = 60 et 14 cycles/min donne sept couples équivalents lorsque le volume est divisé par son maximum. La forme dépend du produit RC. En litres, avec la pression et la fréquence connues et sans bruit, on retrouve le couple initial. Le bouton de reprise copie les réglages au moment du clic.

Grid search minimizes volume RMSE with optional seeded uniform noise added before normalization. Results within 1e−10 of the best score are counted as ties. This is a deterministic inverse model, without neural network training. One on-grid solution does not establish clinical identifiability. Both calculations share the same model. No oxygen exchange, airway collapse, patient calibration or clinical validation.

## Tests

Run node check.cjs for conservation of volume and parameter recovery on 45 noiseless synthetic cases. Run python -m http.server 8000 and open index.html for the interface. CSV exports the direct cycle in seconds, cmH₂O, L and L/s.
