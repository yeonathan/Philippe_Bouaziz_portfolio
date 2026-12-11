"""Prévoir la demande du lendemain et signaler un risque de rupture."""
import argparse
import csv
from datetime import date, timedelta
from pathlib import Path
import random
import sqlite3
from statistics import mean

WINDOW = 14


def demand_series(path):
    if path is None:
        rng = random.Random(42)
        return [
            max(0, round(42 + i * 0.08 + (12 if i % 7 in (4, 5) else 0) + rng.gauss(0, 4)))
            for i in range(210)
        ]

    with path.open(encoding="utf-8", newline="") as stream:
        transactions = csv.DictReader(stream)
        if set(transactions.fieldnames or []) != {"date", "units"}:
            raise ValueError("Le CSV doit contenir les colonnes date,units.")
        rows = [(date.fromisoformat(row["date"]).isoformat(), int(row["units"]))
                for row in transactions]
    if any(units < 0 for _, units in rows):
        raise ValueError("Les quantités doivent être positives ou nulles.")
    with sqlite3.connect(":memory:") as connection:
        connection.execute("CREATE TABLE sales (day TEXT, units INTEGER)")
        connection.executemany("INSERT INTO sales VALUES (?, ?)", rows)
        totals = dict(connection.execute("SELECT day, SUM(units) FROM sales GROUP BY day"))
    if not totals:
        raise ValueError("Le CSV est vide.")
    start, end = date.fromisoformat(min(totals)), date.fromisoformat(max(totals))
    return [totals.get((start + timedelta(days=i)).isoformat(), 0)
            for i in range((end - start).days + 1)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sales", type=Path, help="CSV date,units pour un seul produit.")
    parser.add_argument("--stock", type=int, help="Stock disponible pour le lendemain.")
    args = parser.parse_args()
    if args.stock is not None and args.stock < 0:
        parser.error("--stock doit être positif ou nul.")
    try:
        values = demand_series(args.sales)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if len(values) < 70:
        parser.error("Au moins 70 jours d’historique sont nécessaires.")

    import torch
    from torch import nn

    torch.set_num_threads(1)
    split = int(len(values) * 0.8)

    def fit(history):
        torch.manual_seed(42)
        scale = max(1.0, mean(history))
        x = torch.tensor([history[i - WINDOW:i] for i in range(WINDOW, len(history))]) / scale
        y = torch.tensor(history[WINDOW:]) / scale
        model = nn.Sequential(nn.Linear(WINDOW, 32), nn.ReLU(), nn.Linear(32, 1))
        optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
        for _ in range(120):
            optimizer.zero_grad()
            loss = nn.functional.smooth_l1_loss(model(x).squeeze(1), y)
            loss.backward()
            optimizer.step()
        model.eval()

        @torch.inference_mode()
        def predict(recent):
            return max(0.0, model(torch.tensor(recent) / scale).item() * scale)

        return predict

    predict = fit(values[:split])
    errors_model, errors_baseline = [], []
    for i in range(split, len(values)):
        errors_model.append(abs(predict(values[i - WINDOW:i]) - values[i]))
        errors_baseline.append(abs(values[i - 7] - values[i]))
    print(f"MAE sur la période de test | saisonnier J-7 : {mean(errors_baseline):.2f}"
          f" | PyTorch : {mean(errors_model):.2f} unités")
    forecast = fit(values)(values[-WINDOW:])
    print(f"Demande prévue pour demain : {forecast:.1f} unités")
    if args.stock is not None:
        print(f"Risque de rupture : {'oui' if forecast > args.stock else 'non'}")


if __name__ == "__main__":
    main()
