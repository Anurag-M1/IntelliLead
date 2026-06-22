import os
import csv
import logging
from typing import List
from pypdf import PdfReader
import docx
import openpyxl

logger = logging.getLogger(__name__)

def extract_text_from_file(file_path: str, file_type: str) -> str:
    """
    Extract raw text from PDF, DOCX, XLSX, CSV, and TXT files.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    file_type = file_type.lower()
    text = ""

    try:
        if file_type == "pdf":
            reader = PdfReader(file_path)
            pages_text = []
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    pages_text.append(page_text)
            text = "\n".join(pages_text)

        elif file_type in ["doc", "docx"]:
            doc = docx.Document(file_path)
            paragraphs = [p.text for p in doc.paragraphs if p.text]
            # Handle tables in word documents
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text.strip() for cell in row.cells if cell.text]
                    if row_text:
                        paragraphs.append(" | ".join(row_text))
            text = "\n".join(paragraphs)

        elif file_type in ["xls", "xlsx"]:
            wb = openpyxl.load_workbook(file_path, read_only=True, data_only=True)
            sheet_texts = []
            for name in wb.sheetnames:
                sheet = wb[name]
                sheet_texts.append(f"--- Sheet: {name} ---")
                for row in sheet.iter_rows(values_only=True):
                    # Filter out empty rows
                    row_values = [str(val).strip() for val in row if val is not None]
                    if row_values:
                        sheet_texts.append(" | ".join(row_values))
            text = "\n".join(sheet_texts)

        elif file_type == "csv":
            rows = []
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                reader = csv.reader(f)
                for row in reader:
                    row_values = [cell.strip() for cell in row if cell.strip()]
                    if row_values:
                        rows.append(" | ".join(row_values))
            text = "\n".join(rows)

        elif file_type == "txt":
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()

        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    except Exception as e:
        logger.error(f"Error extracting text from {file_path} ({file_type}): {e}")
        raise e

    return text

def chunk_text(text: str, chunk_size_words: int = 150, chunk_overlap_words: int = 30) -> List[str]:
    """
    Split text into overlapping chunks of words.
    Prevents splitting words or sentences down the middle.
    """
    if not text:
        return []

    words = text.split()
    chunks = []
    
    if len(words) <= chunk_size_words:
        return [" ".join(words)]

    i = 0
    while i < len(words):
        chunk_words = words[i : i + chunk_size_words]
        chunks.append(" ".join(chunk_words))
        
        # Advance by (chunk_size - overlap)
        i += (chunk_size_words - chunk_overlap_words)
        
        # If the next chunk is going to be extremely small (e.g. less than overlap), skip it
        if i >= len(words) or len(words) - i < chunk_overlap_words:
            break

    return chunks
