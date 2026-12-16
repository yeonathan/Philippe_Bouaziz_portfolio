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

## GPS observations · 2015

[H_GRONINGEN, GKA and INBO](https://doi.org/10.5281/zenodo.10053658) · [GBIF dataset](https://www.gbif.org/dataset/5124534e-2d9c-46b7-a857-e0012821526b) · CC0. Western marsh harriers (Circus aeruginosus) recorded by UvA-BiTS trackers. The map uses two distinct individuals, Roelof (365 days) and William (340 days). Simultaneous migration is not evidence of shared flock membership. The 60-second animated flock is an independent simulation.

For each available UTC day in 2015, keep the GPS event closest to noon and round coordinates to three decimals. The daily sample omits within-day movement. Distances sum great-circle segments only between consecutive calendar days. Paths between fixes are illustrative. No interpolation across missing days. Seasons jump to representative dates in the Northern Hemisphere. Background uses [Natural Earth](https://www.naturalearthdata.com/) public-domain land polygons at 1:110m, simplified for display.

Rebuild tracks.js with Python 3 using occurrence.txt from the [INBO Darwin Core archive](https://ipt.inbo.be/archive.do?r=h_groningen) and [Natural Earth GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson).

    python prepare.py occurrence.txt ne_110m_land.geojson

Les relevés historiques sont réels. Les traits relient les positions disponibles deux jours consécutifs. Le vent, les battements d’ailes et les formations du second onglet restent simulés.
