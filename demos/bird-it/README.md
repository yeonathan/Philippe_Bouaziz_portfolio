# bird-it · NovoraliXα

[English](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/bird-it/index.html?lang=en) · [Français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/bird-it/index.html?lang=fr)

## Flight experiment / Expérience de vol

Compare one minute of group flight in calm air and wind. Select autumn, set tailwind to zero, eastward wind to 6 m/s and correction to zero. The change in eastward displacement is 360 m. Increase correction to 100% and compare forward progress.

En automne, réglez le vent arrière à zéro, le vent vers l’est à 6 m/s et la correction à zéro. En une minute, le groupe dérive de 360 m supplémentaires vers l’est. Comparez avec une correction de 100 %. La vue aérienne illustre la géométrie du groupe. Le graphique indique le cap géographique du trajet collectif.

## Model / Modèle

For airspeed v, eastward wind w, tailwind u, correction fraction k and seasonal turn θ, the model uses

    α = θ − asin(k w / v)
    east velocity  = v sin(α) + w
    north velocity = direction × (v cos(α) + u)

Direction is +1 for spring/summer and −1 for autumn/winter. Turning amplitude is 0.065 radians in migratory seasons and 0.86 radians for local movements. Euler steps of 0.1 seconds generate 601 CSV samples including both endpoints. The graph shows the full path and current positions.

A tracking camera follows the group. Birds follow moving slots with individual oscillations in V, line and loose formations. Formation is prescribed. There is no collision avoidance, aerodynamic drafting, individual GPS tracking or species-specific prediction. Seasonal changes illustrate Northern Hemisphere behavior through four separate one-minute scenes. All visuals are generated locally in Canvas.

Run python -m http.server 8000 from this directory. No API key or external libraries required.
