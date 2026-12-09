# Preuves GitHub Actions

[![État du workflow Portfolio DevOps sur main](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/workflows/portfolio-devops.yml/badge.svg?branch=main)](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/workflows/portfolio-devops.yml)

L’[exécution GitHub Actions nº 48261188998](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/runs/48261188998) a réussi le **9 décembre 2026** sur le commit [`41d468e`](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/commit/41d468ef5bdc0887103e4b82263fe00c27d19ae3). Le job [Portfolio DevOps / integration](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/runs/48261188998/job/148155224746) s’est terminé en **2 min 12 s**.

| Étape vérifiée | Résultat | Preuve |
|---|---|---|
| Scripts Python | 5 applications, 27 requêtes HTTP réussies | [Rapport natif](resultats/github-actions-48261188998/natif.json) |
| Docker Compose | 5 conteneurs, 27 requêtes HTTP réussies | [Rapport Compose](resultats/github-actions-48261188998/compose.json) |
| Kubernetes avec Kind | 5 services déployés et 27 requêtes HTTP réussies | [Rapport Kubernetes](resultats/github-actions-48261188998/kube.json) |
| Audit planifié | Job Kubernetes terminé et alerte de dérive déclenchée | [Journal du Job](resultats/github-actions-48261188998/derive.log) |

Les rapports sont des copies de l’artefact `resultats-devops` produit par cette exécution. Ils vérifient les sondes HTTP, les pages HTML, les résultats JSON et le rejet d’un paramètre invalide pour le scoring. L’audit de dérive a mesuré **15 %**, au-dessus du seuil configuré à **10 %**.

Le badge affiche l’état du workflow sur `main`. Les rapports ci-dessus documentent l’exécution du 9 décembre. [Lire le workflow](../../.github/workflows/portfolio-devops.yml) · [Voir l’historique des exécutions](https://github.com/yeonathan/Philippe_Bouaziz_portfolio/actions/workflows/portfolio-devops.yml)
