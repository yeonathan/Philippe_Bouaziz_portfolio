# Extraction de champs de factures

Un classifieur PyTorch reconnaît le fournisseur, la date et le total TTC dans des lignes « libellé : valeur ». Il compare son taux d’extraction exacte par champ à une règle fondée sur les libellés exacts. Un export CSV indique les champs absents, mal formatés ou sous le seuil de confiance choisi.

Depuis ce dossier, avec Python 3.11 ou 3.12 :

```sh
python -m pip install -r requirements.txt
python main.py exemple.txt --csv extraction.csv
```

Les images sont lues via Tesseract. Les PDF avec texte sélectionnable sont lus via `pdftotext` (Poppler). Pour un PDF scanné, exportez d’abord les pages en images. La date attendue est au format ISO et le montant peut utiliser un point ou une virgule comme séparateur décimal.

Les factures d’entraînement et de test sont générées avec des graines distinctes, mais partagent les mêmes familles de libellés. Le score mesure la performance sur ces exemples, sans évaluer la qualité de l’OCR, les mises en page inédites ou des factures réelles.
