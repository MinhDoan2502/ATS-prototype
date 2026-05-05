"""
CV parsing service — extracts structured data from PDF/DOCX files.
Uses pdfplumber for PDF and python-docx for DOCX, then applies
regex patterns to extract common fields.
"""
import re
import io
import logging
from pathlib import Path

logger = logging.getLogger(__name__)


def _extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            return "\n".join(page.extract_text() or "" for page in pdf.pages)
    except Exception as e:
        logger.warning(f"PDF extraction failed: {e}")
        return ""


def _extract_text_from_docx(file_bytes: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        return "\n".join(p.text for p in doc.paragraphs)
    except Exception as e:
        logger.warning(f"DOCX extraction failed: {e}")
        return ""


def _extract_emails(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", text)


def _extract_phones(text: str) -> list[str]:
    phones = re.findall(r"(?:\+84|0)[\s\-]?[3-9]\d[\s\-]?\d{3}[\s\-]?\d{4}", text)
    return [re.sub(r"[\s\-]", "", p) for p in phones]


def _extract_name(text: str) -> str | None:
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    for line in lines[:10]:
        if 2 <= len(line.split()) <= 5 and line[0].isupper() and not any(c.isdigit() for c in line):
            if not re.search(r"(email|phone|address|curriculum|resume|cv|xin|kính)", line, re.I):
                return line
    return None


def _extract_skills(text: str) -> list[str]:
    skill_section = re.search(
        r"(?:kỹ năng|skills?|technical skills?)[:\s]*\n(.*?)(?:\n\n|\Z)",
        text, re.I | re.S
    )
    if not skill_section:
        return []
    raw = skill_section.group(1)
    skills = re.split(r"[,\n•\-–]", raw)
    return [s.strip() for s in skills if 2 <= len(s.strip()) <= 60][:20]


def _extract_education(text: str) -> list[dict]:
    edu_section = re.search(
        r"(?:học vấn|education|trình độ)[:\s]*\n(.*?)(?:\n\n|\Z)",
        text, re.I | re.S
    )
    if not edu_section:
        return []
    lines = [l.strip() for l in edu_section.group(1).split("\n") if l.strip()]
    result = []
    for line in lines[:5]:
        result.append({"description": line})
    return result


def _extract_experience(text: str) -> list[dict]:
    exp_section = re.search(
        r"(?:kinh nghiệm|experience|work history)[:\s]*\n(.*?)(?:\n\n|\Z)",
        text, re.I | re.S
    )
    if not exp_section:
        return []
    lines = [l.strip() for l in exp_section.group(1).split("\n") if l.strip()]
    result = []
    for line in lines[:6]:
        result.append({"description": line})
    return result


def parse_cv(file_bytes: bytes, filename: str) -> dict:
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        text = _extract_text_from_pdf(file_bytes)
    elif ext in (".doc", ".docx"):
        text = _extract_text_from_docx(file_bytes)
    else:
        text = ""

    if not text.strip():
        return {"raw_text": "", "error": "Không thể đọc nội dung file"}

    emails = _extract_emails(text)
    phones = _extract_phones(text)

    return {
        "raw_text": text[:3000],
        "full_name": _extract_name(text),
        "email": emails[0] if emails else None,
        "phone": phones[0] if phones else None,
        "skills": _extract_skills(text),
        "education": _extract_education(text),
        "experience": _extract_experience(text),
        "languages": [],
        "address": None,
        "date_of_birth": None,
    }
