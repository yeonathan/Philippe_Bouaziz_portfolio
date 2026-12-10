WITH colis_aggreges AS (
    SELECT colis, transporteur, MIN(try_to_timestamp(echeance)) AS engagement,
           MIN(CASE WHEN evenement = 'livre' THEN try_to_timestamp(horodatage) END) AS livre_le
    FROM entree
    WHERE colis IS NOT NULL AND transporteur IS NOT NULL
    GROUP BY colis, transporteur
    HAVING COUNT(DISTINCT try_to_timestamp(echeance)) = 1
)
SELECT transporteur, COUNT(*) AS colis,
       SUM(CASE WHEN livre_le <= engagement THEN 1 ELSE 0 END) AS a_temps,
       SUM(CASE WHEN livre_le > engagement THEN 1 ELSE 0 END) AS en_retard,
       SUM(CASE WHEN livre_le IS NULL THEN 1 ELSE 0 END) AS ouverts
FROM colis_aggreges
GROUP BY transporteur
ORDER BY transporteur
