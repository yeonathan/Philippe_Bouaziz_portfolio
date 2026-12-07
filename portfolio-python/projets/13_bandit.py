"""Comparer deux politiques de bandit à plusieurs bras sur des clics simulés."""
import numpy as np
from lire_csv import lire_lignes


def simuler(probabilites, horizon, epsilon, graine):
    """Estimer le regret cumulé d'une politique epsilon-greedy."""
    rng = np.random.default_rng(graine)
    compteurs = np.zeros(len(probabilites), dtype=int)
    estimations = np.zeros(len(probabilites))
    regret = 0.0
    for etape in range(horizon):
        if etape < len(probabilites):
            bras = etape
        elif rng.random() < epsilon:
            bras = rng.integers(len(probabilites))
        else:
            bras = np.argmax(estimations)
        recompense = rng.random() < probabilites[bras]
        compteurs[bras] += 1
        estimations[bras] += (recompense - estimations[bras]) / compteurs[bras]
        regret += probabilites.max() - probabilites[bras]
    return regret


if __name__ == "__main__":
    taux_clic = np.array([float(ligne["probabilite"]) for ligne in lire_lignes("bandit.csv")])
    for nom, epsilon in [("Uniforme", 1.0), ("Epsilon-greedy", 0.1)]:
        regrets = [simuler(taux_clic, 2000, epsilon, graine) for graine in range(20)]
        print(f"{nom} | regret cumulé moyen sur 20 simulations : {np.mean(regrets):.1f}")
