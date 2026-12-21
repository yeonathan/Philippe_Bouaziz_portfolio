from datetime import date
from decimal import Decimal
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import duckdb
from run import charger, rapprocher


class PipelineTest(unittest.TestCase):
    def setUp(self):
        self.db = duckdb.connect()
        self.addCleanup(self.db.close)
        self.db.execute("CREATE SCHEMA brut")
        self.db.execute("CREATE TABLE brut.ventes(id VARCHAR PRIMARY KEY, date_vente DATE, produit VARCHAR, centimes BIGINT)")
        self.row = "A,2025-01-01,Café,0.10\n"

    def load_csv(self, text, header="id,date,produit,montant\n"):
        with TemporaryDirectory() as folder:
            file = Path(folder) / "lot.csv"
            file.write_text(header + text, encoding="utf8")
            return charger(self.db, file)

    def test_replay(self):
        self.assertEqual(self.load_csv(self.row * 2), 1)
        self.assertEqual(self.load_csv(self.row), 0)

    def test_conflict_rolls_back_entire_batch(self):
        self.load_csv(self.row)
        with self.assertRaisesRegex(ValueError, "ligne 3"):
            self.load_csv("B,2025-01-02,Thé,2\n" + self.row.replace("0.10", "5"))
        self.assertEqual(self.db.execute("SELECT id, centimes FROM brut.ventes").fetchall(), [("A", 10)])

    def test_bad_input(self):
        for row in ["", "A,2025-01-01,Café", "A,2025-01-01,,2", "A,2025-02-30,X,2",
                    "A,2025-01-01,X,1,20", "A,2025-01-01,X,NaN", "A,2025-01-01,X,-1",
                    "A,2025-01-01,X,0.001"]:
            with self.subTest(row=row), self.assertRaises(ValueError):
                self.load_csv(row)
        with self.assertRaises(ValueError):
            self.load_csv(self.row, "id,date,produit,prix\n")

    def test_monthly_reconciliation(self):
        self.load_csv(self.row)
        month = date(2025, 1, 1)
        rapprocher(self.db, [(month, 1, Decimal("0.10"))])
        for invalid in [(month, 1, Decimal("0.11")), (month, 2, Decimal("0.10")), ()]:
            with self.assertRaises(RuntimeError):
                rapprocher(self.db, [invalid] if invalid else [])


if __name__ == "__main__":
    unittest.main()
