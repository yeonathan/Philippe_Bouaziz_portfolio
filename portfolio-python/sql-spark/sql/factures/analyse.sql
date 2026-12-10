WITH arrete AS (SELECT '2025-03-31' AS jour),
soldes AS (
    SELECT f.id,
           CAST(julianday(a.jour) - julianday(f.echeance) AS INTEGER) AS jours,
           f.cents - COALESCE(SUM(p.cents), 0) AS solde
    FROM factures f CROSS JOIN arrete a
    LEFT JOIN paiements p ON p.facture = f.id AND p.jour <= a.jour
    GROUP BY f.id
), classes AS (
    SELECT CASE WHEN jours <= 0 THEN 0
                WHEN jours <= 30 THEN 1
                WHEN jours <= 60 THEN 2
                ELSE 3 END AS rang,
           solde
    FROM soldes
    WHERE solde > 0
)
SELECT CASE rang WHEN 0 THEN 'non_echu' WHEN 1 THEN '1_30'
                 WHEN 2 THEN '31_60' ELSE '61_plus' END AS tranche,
       COUNT(*) AS factures, SUM(solde) AS solde_centimes
FROM classes
GROUP BY rang
ORDER BY rang
