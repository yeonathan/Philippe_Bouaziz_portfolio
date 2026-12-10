SELECT route, COUNT(*) AS requetes,
       percentile_approx(duree_ms, 0.95, 10000) AS p95_ms,
       SUM(CASE WHEN statut >= 500 THEN 1 ELSE 0 END) AS erreurs_5xx,
       CAST(ROUND(100.0 * SUM(CASE WHEN statut >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS DOUBLE) AS taux_5xx_pct
FROM entree
WHERE route IS NOT NULL AND statut BETWEEN 100 AND 599 AND duree_ms >= 0
GROUP BY route
ORDER BY route
