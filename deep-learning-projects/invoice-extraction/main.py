"""Extraction de champs depuis un texte OCR, une image ou un PDF."""
import argparse
import csv
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation
from pathlib import Path
import random
import re
import subprocess

FIELDS = ("fournisseur", "date", "total_ttc")
LABELS = (*FIELDS, "autre")
ALIASES = (
    ("Fournisseur", "Émetteur", "Vendeur", "Société"),
    ("Date", "Émise le", "Date de facture", "Facturé le"),
    ("Total TTC", "Montant à régler", "Net à payer", "Total dû"),
)


def split_line(line):
    key, separator, value = line.partition(":")
    return key.strip().casefold(), value.strip() if separator else ""


def sample_invoices(seed, count):
    rng = random.Random(seed)
    for _ in range(count):
        values = (
            f"{rng.choice(('Atelier', 'Studio', 'Maison', 'Comptoir'))} {rng.randrange(100, 999)}",
            str(date(2024, 1, 1) + timedelta(days=rng.randrange(1000))),
            f"{rng.randrange(20, 1500)}.{rng.randrange(100):02d}",
        )
        rows = [(f"{rng.choice(keys)}: {value}", i)
                for i, (keys, value) in enumerate(zip(ALIASES, values))]
        rows += [(f"{key}: {rng.randrange(10, 1000)}", 3)
                 for key in ("Référence", "TVA", "Total HT", "Quantité")]
        rng.shuffle(rows)
        yield rows, dict(zip(FIELDS, values))


def vector(key):
    # Comptage de bigrammes de caractères, stable entre processus.
    import zlib
    counts = [0.0] * 256
    padded = f"^{key}$"
    for i in range(len(padded) - 1):
        counts[zlib.crc32(padded[i:i + 2].encode()) % len(counts)] += 1
    return counts


def read_document(path):
    if path.suffix.lower() == ".txt":
        return path.read_text(encoding="utf-8")
    if path.suffix.lower() == ".pdf":
        return subprocess.run(["pdftotext", "-layout", str(path.resolve()), "-"],
                              check=True, capture_output=True, text=True).stdout
    return subprocess.run(["tesseract", str(path.resolve()), "stdout"],
                          check=True, capture_output=True, text=True).stdout


def valid(field, value):
    if field == "date":
        try:
            date.fromisoformat(value)
        except ValueError:
            return False
    if field == "total_ttc":
        try:
            amount = Decimal(re.sub(r"[\s€]", "", value).replace(",", "."))
            return amount.is_finite() and amount >= 0
        except InvalidOperation:
            return False
    return bool(value)


def extract(lines, predict, threshold):
    found = {}
    for line in lines:
        key, value = split_line(line)
        if not value:
            continue
        probabilities = predict(key)
        label = max(range(len(LABELS)), key=probabilities.__getitem__)
        confidence = probabilities[label]
        if label < len(FIELDS) and confidence > found.get(LABELS[label], ("", -1))[1]:
            found[LABELS[label]] = value, confidence
    return [
        {"champ": field, "valeur": value, "score": round(score, 4),
         "revue": score < threshold or not valid(field, value)}
        for field in FIELDS
        for value, score in [found.get(field, ("", 0.0))]
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("document", type=Path, nargs="?")
    parser.add_argument("--csv", type=Path)
    parser.add_argument("--threshold", type=float, default=0.85)
    args = parser.parse_args()
    if not 0 < args.threshold <= 1:
        parser.error("--threshold doit être compris entre 0 (exclu) et 1")

    import torch
    from torch import nn

    torch.manual_seed(42)
    torch.set_num_threads(1)
    train = [row for rows, _ in sample_invoices(1, 160) for row in rows]
    x = torch.tensor([vector(split_line(line)[0]) for line, _ in train])
    y = torch.tensor([label for _, label in train])
    model = nn.Sequential(nn.Linear(256, 64), nn.ReLU(), nn.Linear(64, len(LABELS)))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.02)
    for _ in range(70):
        optimizer.zero_grad()
        loss = nn.functional.cross_entropy(model(x), y)
        loss.backward()
        optimizer.step()
    model.eval()

    @torch.inference_mode()
    def predict(key):
        return model(torch.tensor(vector(key))).softmax(dim=0).tolist()

    rules = {keys[0].casefold(): i for i, keys in enumerate(ALIASES)}

    def baseline(key):
        label = rules.get(key, 3)
        return [float(i == label) for i in range(len(LABELS))]

    test = list(sample_invoices(2, 50))
    for name, method in (("Règles (libellés exacts)", baseline), ("PyTorch", predict)):
        correct = dict.fromkeys(FIELDS, 0)
        for rows, expected in test:
            for result in extract((line for line, _ in rows), method, args.threshold):
                field = result["champ"]
                correct[field] += result["valeur"] == expected[field]
        print(name, {field: f"{count / len(test):.1%}" for field, count in correct.items()})

    if args.document:
        rows = extract(read_document(args.document).splitlines(), predict, args.threshold)
    else:
        demo, _ = next(sample_invoices(3, 1))
        rows = extract((line for line, _ in demo), predict, args.threshold)
    for row in rows:
        print(row)
    if args.csv:
        with args.csv.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)


if __name__ == "__main__":
    main()
