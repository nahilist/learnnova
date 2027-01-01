import ipaddress
import logging
import mimetypes
import socket
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from app.schemas.documents import DocumentProcessResponse, DocumentChunkItem, UrlProcessRequest
from app.schemas.study import FlashcardItem, QuizQuestionItem
from app.services.document_service import document_service
from app.services.ai_service import ai_service
from app.core.auth import get_verified_user_id

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/documents", tags=["Documents"])

AUDIO_EXTENSIONS = (".mp3", ".wav", ".webm", ".ogg", ".m4a", ".mp4")
MAX_REMOTE_BYTES = 10 * 1024 * 1024


def _validate_public_url(raw_url: str) -> str:
    parsed = urlparse(raw_url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc or not parsed.hostname:
        raise HTTPException(status_code=400, detail="Only public http:// or https:// URLs are supported.")

    hostname = parsed.hostname.lower()
    if hostname in {"localhost", "127.0.0.1", "::1", "0.0.0.0"}:
        raise HTTPException(status_code=400, detail="Localhost and private network URLs are not permitted.")

    try:
        infos = socket.getaddrinfo(hostname, None)
        for info in infos:
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
                raise HTTPException(status_code=400, detail="Private or internal IP targets are not permitted.")
    except HTTPException:
        raise
    except socket.gaierror:
        raise HTTPException(status_code=400, detail="Unable to resolve URL hostname.")

    return raw_url.strip()


def _synthesize_study_bundle(
    title: str,
    source_label: str,
    extracted_text: str,
    page_count: int,
    char_count: int,
    pages_data: list,
    user_id: str,
) -> DocumentProcessResponse:
    chunks = document_service.create_chunks(pages_data)
    chunk_items = [
        DocumentChunkItem(
            pageNumber=c["page_number"],
            chunkIndex=c["chunk_index"],
            content=c["content"],
        )
        for c in chunks
    ]

    if ai_service.is_configured():
        prompt = f"""
Analyze this study material titled '{title}'.

Text Content Excerpt:
{extracted_text[:12000]}

Respond ONLY in valid JSON:
{{
  "summary": "Concise, structured 2-3 paragraph academic synthesis of the document with key principles.",
  "keyTakeaways": [
    "High-yield takeaway 1",
    "High-yield takeaway 2",
    "High-yield takeaway 3"
  ],
  "flashcards": [
    {{ "front": "Core Concept / Question", "back": "Precise Definition / Answer" }},
    {{ "front": "Key Term / Mechanism", "back": "Detailed Explanation" }}
  ],
  "quizQuestions": [
    {{
      "question": "Engaging multiple choice question testing conceptual understanding?",
      "options": ["Accurate Option A", "Plausible Distractor B", "Plausible Distractor C", "Plausible Distractor D"],
      "correctIndex": 0,
      "explanation": "Why Option A is correct according to the material."
    }}
  ]
}}
"""
        try:
            data = ai_service.generate_json(prompt)
            flashcards = [
                FlashcardItem(id=i + 1, **f)
                for i, f in enumerate(data.get("flashcards", []))
                if "front" in f and "back" in f
            ]
            quiz_questions = [
                QuizQuestionItem(id=i + 1, **q)
                for i, q in enumerate(data.get("quizQuestions", []))
                if "question" in q and "options" in q
            ]

            return DocumentProcessResponse(
                title=title,
                pageCount=page_count,
                charCount=char_count,
                summary=data.get("summary", "Summary extracted by LearnNova AI."),
                keyTakeaways=data.get("keyTakeaways", []),
                flashcards=flashcards if flashcards else [
                    FlashcardItem(id=1, front=f"{title} Overview", back=extracted_text[:200])
                ],
                quizQuestions=quiz_questions if quiz_questions else [
                    QuizQuestionItem(
                        id=1,
                        question=f"What is the focus of {title}?",
                        options=[title, "Unrelated material", "Introduction", "General reading"],
                        correctIndex=0,
                        explanation=f"Based on the studied document {title}.",
                    )
                ],
                chunks=chunk_items,
            )
        except Exception as e:
            logger.error(f"AI synthesis error for user {user_id}: {e}")

    sample_text = extracted_text[:300].strip()
    return DocumentProcessResponse(
        title=title,
        pageCount=page_count,
        charCount=char_count,
        summary=f"Extracted {char_count} characters across {page_count} pages from '{source_label}'.\n\nOverview excerpt:\n{sample_text}...",
        keyTakeaways=[
            f"Parsed {page_count} pages with {len(chunks)} discrete study chunks.",
            f"Document Title: {title}",
            "Ready for source-grounded AI tutoring and active recall practice.",
        ],
        flashcards=[
            FlashcardItem(
                id=1,
                front=f"{title} (Core Topic)",
                back=chunks[0]["content"][:180] if chunks else f"Study material from {source_label}",
            ),
            FlashcardItem(
                id=2,
                front="Active Recall Practice",
                back="Testing memory retention against study materials provides proven long-term academic gains.",
            ),
        ],
        quizQuestions=[
            QuizQuestionItem(
                id=1,
                question=f"How many pages were processed from '{source_label}'?",
                options=[str(page_count), str(page_count + 3), str(max(1, page_count - 1)), "None"],
                correctIndex=0,
                explanation=f"The uploaded document contains {page_count} parsed pages.",
            )
        ],
        chunks=chunk_items,
    )


@router.post("/process-pdf", response_model=DocumentProcessResponse)
async def process_pdf_document(
    file: UploadFile = File(...),
    user_id: str = Depends(get_verified_user_id)
):
    filename = file.filename or "Document.pdf"
    lower_name = filename.lower()
    is_pdf = lower_name.endswith(".pdf")
    is_txt = lower_name.endswith(".txt") or lower_name.endswith(".md")
    is_docx = lower_name.endswith(".docx")
    is_pptx = lower_name.endswith(".pptx")
    is_audio = lower_name.endswith(AUDIO_EXTENSIONS)

    if not any([is_pdf, is_txt, is_docx, is_pptx, is_audio]):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Supported formats: PDF, DOCX, PPTX, TXT, MD, MP3, WAV, WEBM, OGG, M4A, MP4.",
        )

    try:
        content_bytes = await file.read()
        if is_pdf:
            extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_pdf(content_bytes)
        elif is_docx:
            extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_docx(content_bytes)
        elif is_pptx:
            extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_pptx(content_bytes)
        elif is_audio:
            mime_type = file.content_type or mimetypes.guess_type(filename)[0] or "audio/webm"
            transcript = ai_service.transcribe_audio(content_bytes, filename=filename, mime_type=mime_type)
            extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_raw(
                transcript.encode("utf-8"), filename
            )
        else:
            extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_raw(content_bytes, filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Error reading file for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse uploaded document.")

    title = filename.rsplit(".", 1)[0].replace("-", " ").replace("_", " ").title()
    return _synthesize_study_bundle(title, filename, extracted_text, page_count, char_count, pages_data, user_id)


@router.post("/process-audio", response_model=DocumentProcessResponse)
async def process_audio_recording(
    file: UploadFile = File(...),
    user_id: str = Depends(get_verified_user_id)
):
    filename = file.filename or "lecture-recording.webm"
    content_bytes = await file.read()
    if not content_bytes:
        raise HTTPException(status_code=400, detail="Recorded audio payload is empty.")

    mime_type = file.content_type or mimetypes.guess_type(filename)[0] or "audio/webm"
    try:
        transcript = ai_service.transcribe_audio(content_bytes, filename=filename, mime_type=mime_type)
        extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_raw(
            transcript.encode("utf-8"), filename
        )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Audio processing error for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to transcribe audio recording.")

    title = filename.rsplit(".", 1)[0].replace("-", " ").replace("_", " ").title()
    return _synthesize_study_bundle(title, filename, extracted_text, page_count, char_count, pages_data, user_id)


@router.post("/process-url", response_model=DocumentProcessResponse)
async def process_url_document(
    payload: UrlProcessRequest,
    user_id: str = Depends(get_verified_user_id)
):
    target_url = _validate_public_url(payload.url)
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; LearnNovaBot/1.0; +https://learnnova.ai)",
        "Accept": "text/html,application/pdf,text/plain;q=0.9,*/*;q=0.8",
    }

    try:
        async with httpx.AsyncClient(timeout=15.0, headers=headers, follow_redirects=True) as client:
            res = await client.get(target_url)
            if res.status_code >= 400:
                raise HTTPException(status_code=422, detail=f"Target URL returned HTTP {res.status_code}.")
            if len(res.content) > MAX_REMOTE_BYTES:
                raise HTTPException(status_code=413, detail="Remote resource exceeds 10 MB size limit.")

            content_type = (res.headers.get("content-type") or "").lower()
            if "application/pdf" in content_type or target_url.lower().endswith(".pdf"):
                extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_pdf(res.content)
                title = target_url.split("/")[-1].replace(".pdf", "").replace("-", " ").title() or "Remote PDF"
            elif "html" in content_type or "<html" in res.text[:500].lower():
                page_title, extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_html(
                    res.text
                )
                title = page_title or urlparse(target_url).netloc
            else:
                extracted_text, page_count, char_count, pages_data = document_service.extract_text_from_raw(
                    res.content, target_url
                )
                title = urlparse(target_url).netloc
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"URL processing error for {target_url} (user {user_id}): {e}")
        raise HTTPException(status_code=422, detail="Unable to fetch and parse the target URL.")

    return _synthesize_study_bundle(title[:180], target_url, extracted_text, page_count, char_count, pages_data, user_id)
