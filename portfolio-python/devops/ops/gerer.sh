#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."

image="${DEVOPS_IMAGE:-portfolio-devops:local}"
nom_cluster=portfolio-devops
espace=portfolio-devops
compose=(docker compose -f devops/compose.yml)
python="${PYTHON:-python3}"

contexte() {
  : "${KUBE_CONTEXT:?Définir KUBE_CONTEXT pour sélectionner la cible Kubernetes.}"
  kube=(kubectl --context "$KUBE_CONTEXT")
}

deployer() {
  contexte
  "$python" -m devops.ops.manifests --image "$image" | "${kube[@]}" apply -f -
  projets=$("$python" -c 'from devops.app import PROJETS; print(" ".join(PROJETS))')
  for projet in $projets; do
    "${kube[@]}" -n "$espace" rollout status "deployment/$projet" --timeout=180s
  done
}

case "${1:-aide}" in
  build)
    docker build -f devops/Dockerfile -t "$image" .
    ;;
  publier-image)
    : "${DEVOPS_IMAGE:?Définir DEVOPS_IMAGE avec une image de registre et un tag.}"
    docker push "$image"
    ;;
  compose)
    docker build -f devops/Dockerfile -t "$image" .
    "${compose[@]}" up -d --no-build --wait --wait-timeout 60
    "$python" -m devops.ops.smoke compose "${@:2}"
    ;;
  arreter-compose)
    "${compose[@]}" down
    ;;
  natif)
    "$python" -m devops.ops.smoke natif "${@:2}"
    ;;
  cluster-local)
    if ! kind get clusters | grep -Fxq "$nom_cluster"; then
      kind create cluster --name "$nom_cluster" --wait 120s
    fi
    docker build -f devops/Dockerfile -t "$image" .
    empreinte=$(docker image inspect --format '{{.Id}}' "$image")
    tag="portfolio-devops:local-${empreinte:7:12}"
    docker tag "$image" "$tag"
    kind load docker-image "$tag" --name "$nom_cluster"
    image="$tag"
    KUBE_CONTEXT="kind-$nom_cluster"
    deployer
    ;;
  deployer)
    deployer
    ;;
  verifier-kube)
    contexte
    "$python" -m devops.ops.smoke kube --contexte "$KUBE_CONTEXT" "${@:2}"
    ;;
  batch)
    contexte
    job="audit-derive-$(date +%s)"
    "${kube[@]}" -n "$espace" create job "$job" --from=cronjob/audit-derive
    "${kube[@]}" -n "$espace" wait --for=condition=Complete "job/$job" --timeout=120s
    "${kube[@]}" -n "$espace" logs "job/$job"
    ;;
  aide|--help)
    printf '%s\n' 'build | publier-image | compose | arreter-compose | natif | cluster-local | deployer | verifier-kube | batch'
    ;;
  *)
    printf 'Commande inconnue : %s\n' "$1" >&2
    exit 2
    ;;
esac
