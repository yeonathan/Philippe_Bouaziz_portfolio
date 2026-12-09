"""Simuler une expérience de conversion et prendre une décision documentée."""
import argparse
import csv
import json
from math import sqrt
from pathlib import Path
from random import Random
from statistics import mean, variance

RACINE = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sortie", type=Path, default=RACINE / "executions")
    args = parser.parse_args()
    args.sortie.mkdir(parents=True, exist_ok=True)
    rng = Random(42)
    bras = {groupe: {"conversion": [], "revenu": []} for groupe in ("A", "B")}
    with (args.sortie / "sessions.csv").open("w", newline="", encoding="utf-8") as fichier:
        w = csv.writer(fichier)
        w.writerow(["session", "groupe", "conversion", "revenu_eur"])
        for session in range(12000):
            groupe = rng.choice(("A", "B"))
            proba = .10 if groupe == "A" else .13
            conversion = int(rng.random() < proba)
            revenu = rng.randint(3000, 7500) / 100 if conversion else 0
            bras[groupe]["conversion"].append(conversion)
            bras[groupe]["revenu"].append(revenu)
            w.writerow([session + 1, groupe, conversion, f"{revenu:.2f}"])

    def difference(metrique):
        a, b = [bras[g][metrique] for g in ("A", "B")]
        delta = mean(b) - mean(a)
        erreur = 1.96 * sqrt(variance(a) / len(a) + variance(b) / len(b))
        return {"A": mean(a), "B": mean(b), "gain": delta, "ic95": [delta - erreur, delta + erreur]}

    conversion, revenu = difference("conversion"), difference("revenu")
    seuil = .005
    if conversion["ic95"][0] > seuil and revenu["ic95"][0] > 0:
        decision = "déployer"
    elif conversion["ic95"][1] <= seuil or revenu["ic95"][1] < 0:
        decision = "arrêter"
    else:
        decision = "prolonger"
    rapport = {"simule": True, "sessions": {g: len(x["conversion"]) for g, x in bras.items()},
               "conversion": conversion, "revenu_par_session_eur": revenu,
               "seuil_gain_conversion": seuil, "decision": decision}
    (args.sortie / "resultats.json").write_text(json.dumps(rapport, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(rapport, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
