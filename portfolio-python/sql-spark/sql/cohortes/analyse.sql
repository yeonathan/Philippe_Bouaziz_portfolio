WITH mesures AS (
    SELECT strftime('%Y-%m', c.inscription) AS cohorte,
           COUNT(DISTINCT c.id) AS inscrits,
           COUNT(DISTINCT a.client_id) AS actifs_m1
    FROM clients c
    LEFT JOIN activite a ON a.client_id = c.id
        AND a.jour >= date(c.inscription, 'start of month', '+1 month')
        AND a.jour < date(c.inscription, 'start of month', '+2 months')
    GROUP BY 1
)
SELECT cohorte, inscrits, actifs_m1,
       ROUND(100.0 * actifs_m1 / inscrits, 1) AS retention_pct
FROM mesures
ORDER BY cohorte
