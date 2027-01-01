import io
import time
import hmac
import hashlib
import zipfile
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings
from app.core.auth import DEV_DEFAULT_SECRET
from app.services.document_service import document_service
from app.api.documents import _validate_public_url

client = TestClient(app)


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "version" in data


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["docs"] == "/docs"


def test_chat_fallback():
    response = client.post("/api/chat/ask", json={"message": "Hello"})
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert "citations" in data
    assert "grounded" in data


def test_flashcards_generation():
    response = client.post(
        "/api/study/flashcards",
        json={"content": "Mitochondria is the powerhouse of the cell.", "count": 2},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["flashcards"]) > 0


def test_quiz_generation():
    response = client.post(
        "/api/study/quiz",
        json={"content": "DNA is composed of four nucleotide bases: A, T, C, and G.", "count": 1},
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["questions"]) > 0


def test_quiz_server_grading():
    # 1. Generate quiz
    gen_res = client.post(
        "/api/study/quiz",
        json={"content": "Photosynthesis converts carbon dioxide and water into glucose and oxygen.", "count": 1, "documentId": "test-doc-1"},
    )
    assert gen_res.status_code == 200
    q = gen_res.json()["questions"][0]

    # 2. Submit correct answer
    submit_res = client.post(
        "/api/study/quiz/submit",
        json={
            "documentId": "test-doc-1",
            "answers": {str(q["id"]): q["correctIndex"]},
            "questions": [q],
        },
    )
    assert submit_res.status_code == 200
    result = submit_res.json()
    assert result["score"] == 1
    assert result["percentage"] == 100.0
    assert result["passed"] is True
    assert result["results"][0]["isCorrect"] is True

    # 3. Submit wrong answer
    wrong_ans = (q["correctIndex"] + 1) % 4
    submit_wrong = client.post(
        "/api/study/quiz/submit",
        json={
            "documentId": "test-doc-1",
            "answers": {str(q["id"]): wrong_ans},
            "questions": [q],
        },
    )
    assert submit_wrong.status_code == 200
    assert submit_wrong.json()["score"] == 0
    assert submit_wrong.json()["results"][0]["isCorrect"] is False


def test_document_chunks_and_scoped_retrieval():
    pages = [
        {"page_number": 1, "text": "Ribosomes synthesize proteins by translating messenger RNA sequences into amino acid polypeptide chains."},
        {"page_number": 2, "text": "The Krebs cycle occurs in the mitochondrial matrix and generates electron carriers NADH and FADH2."},
    ]
    chunks = document_service.create_chunks(pages, target_chunk_chars=500)
    assert len(chunks) == 2
    assert chunks[0]["page_number"] == 1
    assert chunks[1]["page_number"] == 2

    retrieved = document_service.retrieve_relevant_chunks("ribosomes and protein synthesis", chunks, top_k=1)
    assert len(retrieved) == 1
    assert retrieved[0]["page_number"] == 1


def test_hmac_authentication_verification():
    user_id = "test-student-123"
    timestamp = int(time.time())
    secret = settings.BACKEND_SECRET.encode("utf-8")
    payload = f"{user_id}:{timestamp}".encode("utf-8")
    signature = hmac.new(secret, payload, hashlib.sha256).hexdigest()

    headers = {
        "X-User-Id": user_id,
        "X-Timestamp": str(timestamp),
        "X-Signature": signature,
    }

    res = client.post("/api/chat/ask", json={"message": "What is mitochondria?"}, headers=headers)
    assert res.status_code == 200

    # Bad signature
    bad_headers = {
        "X-User-Id": user_id,
        "X-Timestamp": str(timestamp),
        "X-Signature": "invalid-hex-signature-12345",
    }
    bad_res = client.post("/api/chat/ask", json={"message": "test"}, headers=bad_headers)
    assert bad_res.status_code == 401


def test_production_rejects_extension_origin_bypass_and_dev_secret(monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "BACKEND_SECRET", "prod-secret-value-at-least-32-chars")

    # Spoofed chrome-extension origin must NOT bypass HMAC auth
    bypass_res = client.post(
        "/api/chat/ask",
        json={"message": "Bypass attempt"},
        headers={"Origin": "chrome-extension://abcdefghijklmnop", "X-User-Id": "victim-user"},
    )
    assert bypass_res.status_code == 401

    # Signing with public dev secret must fail in production
    timestamp = int(time.time())
    payload = f"victim-user:{timestamp}".encode("utf-8")
    dev_sig = hmac.new(DEV_DEFAULT_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    dev_sig_res = client.post(
        "/api/chat/ask",
        json={"message": "Dev secret attempt"},
        headers={
            "X-User-Id": "victim-user",
            "X-Timestamp": str(timestamp),
            "X-Signature": dev_sig,
        },
    )
    assert dev_sig_res.status_code == 401


def test_docx_and_pptx_extraction():
    docx_buf = io.BytesIO()
    with zipfile.ZipFile(docx_buf, "w") as zf:
        zf.writestr(
            "word/document.xml",
            '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            "<w:body><w:p><w:r><w:t>Mitochondrial ATP synthase produces ATP.</w:t></w:r></w:p></w:body></w:document>",
        )
    text, pages, chars, _ = document_service.extract_text_from_docx(docx_buf.getvalue())
    assert "ATP synthase" in text
    assert pages == 1
    assert chars > 10

    pptx_buf = io.BytesIO()
    with zipfile.ZipFile(pptx_buf, "w") as zf:
        zf.writestr(
            "ppt/slides/slide1.xml",
            '<?xml version="1.0"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
            'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody>'
            "<a:p><a:r><a:t>Slide 1: Cellular Respiration</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>",
        )
    slide_text, slide_count, _, slide_pages = document_service.extract_text_from_pptx(pptx_buf.getvalue())
    assert "Cellular Respiration" in slide_text
    assert slide_count == 1
    assert slide_pages[0]["page_number"] == 1


def test_ssrf_blocks_private_urls():
    with pytest.raises(HTTPException) as exc:
        _validate_public_url("http://127.0.0.1:8000/api/health")
    assert exc.value.status_code == 400

    with pytest.raises(HTTPException) as exc2:
        _validate_public_url("http://169.254.169.254/latest/meta-data/")
    assert exc2.value.status_code == 400
