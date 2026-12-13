"""Convert local PDF, DOCX or XLSX to TXT for the public demo. No external upload."""
import argparse
from pathlib import Path

def convert(path):
    path = Path(path)
    ext = path.suffix.lower()
    if ext == ".pdf":
        from pypdf import PdfReader
        return "\n\n".join(f"Page {i}:\n"+(p.extract_text() or "") for i,p in enumerate(PdfReader(path).pages,1))
    if ext == ".docx":
        from docx import Document
        return "\n".join(p.text for p in Document(path).paragraphs)
    if ext == ".xlsx":
        from openpyxl import load_workbook
        wb=load_workbook(path,read_only=True,data_only=True)
        try:
            return "\n\n".join(sheet.title+"\n"+"\n".join(" | ".join(str(v) if v is not None else "" for v in row) for row in sheet.iter_rows(values_only=True)) for sheet in wb)
        finally:
            wb.close()
    if ext in (".txt",".md",".csv"):
        return path.read_text(encoding="utf-8-sig")
    raise ValueError("Unsupported file format")
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("source")
    p.add_argument("output")
    args=p.parse_args()
    Path(args.output).write_text(convert(args.source),encoding="utf-8")
