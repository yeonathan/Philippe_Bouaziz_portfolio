"""Générer les objets Kubernetes pour les cinq projets."""
import argparse
import json
import re

from devops.app import PROJETS

ESPACE = "portfolio-devops"


def conteneur(projet, image):
    return {
        "name": "application", "image": image, "imagePullPolicy": "IfNotPresent",
        "env": [{"name": "PROJET", "value": projet}],
        "resources": {"requests": {"cpu": "25m", "memory": "32Mi"},
                      "limits": {"cpu": "250m", "memory": "128Mi"}},
        "securityContext": {"allowPrivilegeEscalation": False, "readOnlyRootFilesystem": True,
                            "capabilities": {"drop": ["ALL"]}},
    }


def pod(conteneur_):
    return {"automountServiceAccountToken": False,
            "securityContext": {"runAsNonRoot": True, "runAsUser": 10001, "runAsGroup": 10001,
                                "seccompProfile": {"type": "RuntimeDefault"}},
            "containers": [conteneur_]}


def probe(chemin):
    return {"httpGet": {"path": chemin, "port": "http"}, "periodSeconds": 5, "timeoutSeconds": 2}


def manifestes(image):
    objets = [{"apiVersion": "v1", "kind": "Namespace", "metadata": {"name": ESPACE}}]
    for projet in PROJETS:
        labels = {"app.kubernetes.io/name": projet, "app.kubernetes.io/part-of": ESPACE}
        meta = {"name": projet, "namespace": ESPACE, "labels": labels}
        app = conteneur(projet, image)
        app.update(ports=[{"name": "http", "containerPort": 8080}],
                   readinessProbe=probe("/readyz"), livenessProbe=probe("/healthz"))
        objets.extend([
            {"apiVersion": "apps/v1", "kind": "Deployment", "metadata": meta, "spec": {
                "replicas": 1, "selector": {"matchLabels": labels},
                "template": {"metadata": {"labels": labels}, "spec": pod(app)},
            }},
            {"apiVersion": "v1", "kind": "Service", "metadata": meta, "spec": {
                "type": "ClusterIP", "selector": labels, "ports": [{"port": 8080, "targetPort": "http"}],
            }},
        ])
    batch = conteneur("derive", image)
    batch["args"] = ["--export"]
    objets.append({
        "apiVersion": "batch/v1", "kind": "CronJob", "metadata": {"name": "audit-derive", "namespace": ESPACE},
        "spec": {"schedule": "0 * * * *", "concurrencyPolicy": "Forbid",
                 "successfulJobsHistoryLimit": 1, "failedJobsHistoryLimit": 1,
                 "jobTemplate": {"spec": {"backoffLimit": 1, "activeDeadlineSeconds": 120,
                                           "template": {"spec": {**pod(batch), "restartPolicy": "Never"}}}}},
    })
    return {"apiVersion": "v1", "kind": "List", "items": objets}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", default="portfolio-devops:local")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:/@-]+", args.image):
        parser.error("Référence d’image invalide.")
    print(json.dumps(manifestes(args.image), indent=2))
