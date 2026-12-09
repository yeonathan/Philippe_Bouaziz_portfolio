"""Servir les cinq applications sous la même image, avec une configuration par projet."""
import argparse
import html
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import logging
import os
from urllib.parse import parse_qs, urlsplit

from . import derive, qualite, scoring, stocks, ventes

PROJETS = {
    "qualite": ("Qualité des transactions", qualite.analyser),
    "ventes": ("Suivi mensuel des ventes", ventes.analyser),
    "stocks": ("Réapprovisionnement des stocks", stocks.analyser),
    "scoring": ("Scoring de résiliation", scoring.analyser),
    "derive": ("Surveillance de dérive", derive.analyser),
}
LOG = logging.getLogger(__name__)


def resultat(projet, query=None):
    titre, analyser = PROJETS[projet]
    params = parse_qs(query or "", strict_parsing=True, max_num_fields=2)
    if projet == "scoring":
        if params.keys() - {"anciennete", "tickets"} or any(len(v) != 1 for v in params.values()):
            raise ValueError("Paramètres de scoring invalides.")
        arguments = {k: int(v[0]) for k, v in params.items()}
    else:
        if params:
            raise ValueError("Cette application n’accepte pas de paramètre.")
        arguments = {}
    return {"projet": projet, "titre": titre, **analyser(**arguments)}


def tableau(reponse):
    titre = html.escape(reponse["titre"])
    unite = html.escape(reponse["unite"])
    max_ = max(1, *(ligne["valeur"] for ligne in reponse["serie"]))
    lignes = "".join(
        f'<li><span>{html.escape(ligne["libelle"])}</span>'
        f'<meter min="0" max="{max_}" value="{ligne["valeur"]}"></meter>'
        f'<strong>{ligne["valeur"]:g} {unite}</strong></li>'
        for ligne in reponse["serie"]
    )
    return f"""<!doctype html>
<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title><style>
body{{font:1rem system-ui;margin:0;color:#17382f;background:#eff4f0}}
main{{max-width:48rem;margin:auto;padding:2rem 1rem}}
ul{{padding:1rem;list-style:none;background:white;border-radius:.75rem}}
li{{display:grid;grid-template-columns:1fr 1fr auto;gap:.6rem;margin:.65rem 0;align-items:center}}
meter{{width:100%;height:1.4rem;accent-color:#147761}}
a{{color:#0b5e49}}
</style><main><h1>{titre}</h1><ul>{lignes}</ul>
<p><a href="/api/resultats">Résultats JSON</a></p></main></html>"""


def dispatcher(projet, url):
    route = urlsplit(url)
    if route.path == "/healthz":
        return 200, {"status": "ok", "projet": projet}
    if route.path not in ("/", "/api/resultats", "/readyz"):
        return 404, {"erreur": "Route introuvable"}
    if route.path == "/readyz":
        resultat(projet)
        return 200, {"status": "ready", "projet": projet}
    reponse = resultat(projet, route.query)
    return 200, tableau(reponse) if route.path == "/" else reponse


class Serveur(ThreadingHTTPServer):
    def __init__(self, adresse, projet):
        self.projet = projet
        super().__init__(adresse, Requete)


class Requete(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            statut, reponse = dispatcher(self.server.projet, self.path)
        except ValueError as erreur:
            statut, reponse = 400, {"erreur": str(erreur)}
        except Exception:
            LOG.exception("Échec du traitement")
            statut, reponse = 503, {"erreur": "Application indisponible"}
        contenu = reponse if isinstance(reponse, str) else json.dumps(reponse, ensure_ascii=False, allow_nan=False)
        type_ = "text/html" if isinstance(reponse, str) else "application/json"
        corps = contenu.encode("utf-8")
        self.send_response(statut)
        self.send_header("Content-Type", f"{type_}; charset=utf-8")
        self.send_header("Content-Length", str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--projet", choices=PROJETS, default=os.environ.get("PROJET", "qualite"))
    parser.add_argument("--hote", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--export", action="store_true", help="Écrire le rapport JSON sur stdout et quitter")
    args = parser.parse_args()
    if args.projet not in PROJETS:
        parser.error("Le projet configuré est inconnu.")
    if args.export:
        print(json.dumps(resultat(args.projet), indent=2, ensure_ascii=False, allow_nan=False))
        return
    logging.basicConfig(level=logging.INFO)
    with Serveur((args.hote, args.port), args.projet) as serveur:
        LOG.info("%s en écoute sur %s:%s", args.projet, *serveur.server_address)
        serveur.serve_forever()


if __name__ == "__main__":
    main()
