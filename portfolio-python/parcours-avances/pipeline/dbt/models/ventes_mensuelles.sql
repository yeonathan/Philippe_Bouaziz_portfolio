select
    date_trunc('month', date_vente)::date as mois,
    count(*) as transactions,
    (sum(centimes)::decimal(30,0) * 0.01)::decimal(32,2) as chiffre_affaires_eur
from {{ source('brut', 'ventes') }}
group by 1
