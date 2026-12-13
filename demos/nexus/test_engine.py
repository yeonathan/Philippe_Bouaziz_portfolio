import os
import sqlite3
import tempfile
import unittest
from unittest.mock import patch
from engine import answer, retrieve, remember

DOCS=[{"id":"A","name":"Budget","text":"Le budget Atlas est de 120 000 CHF."},{"id":"B","name":"Risques","text":"Le risque principal est le retard fournisseur."}]
class NexusTests(unittest.TestCase):
    def test_rank(self):
        self.assertEqual(retrieve(DOCS,"budget Atlas")[0]["id"],"A:1")
    def test_no_source(self):
        self.assertEqual(retrieve(DOCS,"astronomie"),[])
    @patch.dict(os.environ, {"OPENAI_API_KEY":"","NEXUS_MODEL":""})
    def test_offline(self):
        self.assertEqual(answer(DOCS,"budget")["mode"],"EXTRACTIVE / PYTHON")
    def test_memory(self):
        with tempfile.TemporaryDirectory() as d:
            path=d+"/history.db"
            remember("budget",{"answer":"test"},path)
            with sqlite3.connect(path) as db:
                self.assertEqual(db.execute("SELECT question FROM history").fetchone()[0],"budget")
if __name__=="__main__":
    unittest.main()
