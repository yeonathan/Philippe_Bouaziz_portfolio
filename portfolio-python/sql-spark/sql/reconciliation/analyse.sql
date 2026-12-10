WITH refs AS (
    SELECT ref FROM journal
    UNION
    SELECT ref FROM banque
)
SELECT refs.ref, j.cents AS journal_centimes, b.cents AS banque_centimes,
       COALESCE(b.cents, 0) - COALESCE(j.cents, 0) AS ecart_centimes,
       CASE
           WHEN j.ref IS NULL THEN 'banque_seule'
           WHEN b.ref IS NULL THEN 'journal_seul'
           WHEN j.cents <> b.cents THEN 'ecart'
           ELSE 'rapproche'
       END AS statut
FROM refs
LEFT JOIN journal j ON j.ref = refs.ref
LEFT JOIN banque b ON b.ref = refs.ref
ORDER BY refs.ref
