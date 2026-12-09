"""Tester les routes et les résultats des cinq applications dans leur environnement."""
import argparse
from contextlib import contextmanager
from http.client import HTTPConnection
import json
from pathlib import Path
import re
import select
import subprocess
from threading import Thread
from time import monotonic, sleep

from devops.app import PROJETS, Serveur
from devops.ops.manifests import ESPACE

ATTENDUS = {
    "qualite": ("anomalies", 4),
    "ventes": ("total_eur", 78.1),
    "stocks": ("unites_a_commander", 30),
    "scoring": ("version_modele", "churn-synthetique-v1"),
    "derive": ("alerte", True),
}


def obtenir(port, chemin):
    connexion = HTTPConnection("127.0.0.1", port, timeout=5)
    try:
        connexion.request("GET", chemin)
        reponse = connexion.getresponse()
        return reponse.status, reponse.headers["Content-Type"], reponse.read().decode()
    finally:
        connexion.close()


@contextmanager
def natif(projet):
    with Serveur(("127.0.0.1", 0), projet) as serveur:
        fil = Thread(target=serveur.serve_forever, daemon=True)
        fil.start()
        try:
            yield serveur.server_port
        finally:
            serveur.shutdown()
            fil.join()


@contextmanager
def kubernetes(projet, contexte):
    cmd = ["kubectl", "--context", contexte, "-n", ESPACE, "port-forward", f"service/{projet}", ":8080"]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) as transfert:
        try:
            limite = monotonic() + 30
            while monotonic() < limite:
                if not select.select([transfert.stdout], [], [], max(0, limite - monotonic()))[0]:
                    break
                ligne = transfert.stdout.readline()
                if not ligne:
                    break
                port = re.search(r"Forwarding from 127.0.0.1:(\d+)", ligne)
                if port:
                    yield int(port[1])
                    return
            raise RuntimeError(f"Port Kubernetes non disponible pour {projet}")
        finally:
            transfert.terminate()
            transfert.wait(timeout=5)


def verifier(projet, port):
    for tentative in range(12):
        try:
            code, _, corps = obtenir(port, "/readyz")
            if code == 200:
                break
        except OSError:
            if tentative == 11:
                raise
        sleep(.5)
    assert code == 200 and json.loads(corps)["status"] == "ready", projet

    code, type_, corps = obtenir(port, "/")
    assert code == 200 and type_.startswith("text/html") and "<meter" in corps, projet
    code, _, corps = obtenir(port, "/healthz")
    assert code == 200 and json.loads(corps)["projet"] == projet
    code, type_, corps = obtenir(port, "/api/resultats")
    assert code == 200 and type_.startswith("application/json")
    contenu = json.loads(corps)
    cle, valeur = ATTENDUS[projet]
    assert contenu["indicateurs"][cle] == valeur, (projet, contenu)
    assert obtenir(port, "/indisponible")[0] == 404
    requetes = 5
    if projet == "scoring":
        code, _, corps = obtenir(port, "/api/resultats?anciennete=8&tickets=3")
        assert code == 200 and 0 < json.loads(corps)["indicateurs"]["score"] < 1
        assert obtenir(port, "/api/resultats?anciennete=-1")[0] == 400
        requetes += 2
    return {"projet": projet, "etat": "ok", "routes_verifiees": requetes, "resultats": contenu}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("natif", "compose", "kube"))
    parser.add_argument("--contexte")
    parser.add_argument("--sortie", type=Path)
    args = parser.parse_args()
    if args.mode == "kube" and not args.contexte:
        parser.error("Indiquer le contexte Kubernetes.")
    bilan = []
    for i, projet in enumerate(PROJETS, 1):
        if args.mode == "compose":
            item = verifier(projet, 8300 + i)
        else:
            acces = natif(projet) if args.mode == "natif" else kubernetes(projet, args.contexte)
            with acces as port:
                item = verifier(projet, port)
        bilan.append(item)
    rapport = json.dumps({"mode": args.mode, "projets": bilan}, ensure_ascii=False, indent=2)
    if args.sortie:
        args.sortie.parent.mkdir(parents=True, exist_ok=True)
        args.sortie.write_text(rapport + "\n", encoding="utf-8")
    print(rapport)


if __name__ == "__main__":
    main()
