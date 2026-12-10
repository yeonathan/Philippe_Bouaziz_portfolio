WITH versions AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY sequence DESC) AS rang,
           try_to_timestamp(horodatage) AS mesure
    FROM entree
    WHERE event_id IS NOT NULL AND capteur IS NOT NULL AND sequence IS NOT NULL
)
SELECT capteur, date_format(date_trunc('hour', mesure), 'yyyy-MM-dd HH:mm') AS heure_utc,
       COUNT(*) AS mesures, ROUND(AVG(temperature), 2) AS temperature_moyenne
FROM versions
WHERE rang = 1 AND mesure IS NOT NULL AND temperature BETWEEN -40 AND 85
GROUP BY capteur, date_trunc('hour', mesure)
ORDER BY capteur, heure_utc
