select
    date_trunc('month', date_vente)::date as mois,
    count(*) as transactions,
    sum(centimes)::decimal(18, 2) / 100 as chiffre_affaires_eur
from {{ source('brut', 'ventes') }}
group by 1
