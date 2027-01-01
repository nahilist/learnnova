import io
import re
import zipfile
import logging
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from typing import List, Dict, Any, Tuple
from pypdf import PdfReader

logger = logging.getLogger(__name__)

MAX_ALLOWED_PAGES = 100
MAX_EXTRACTED_CHARS = 250_000


class DocumentService:
    @staticmethod
    def extract_text_from_pdf(file_bytes: bytes) -> Tuple[str, int, int, List[Dict[str, Any]]]:
        """
        Extracts plain text and structured page chunks from raw PDF file bytes.
        Returns: (full_text, page_count, character_count, pages_data)
        """
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
        except Exception as e:
            logger.error(f"Corrupt or unreadable PDF: {e}")
            raise ValueError("The uploaded file is not a valid or readable PDF document.")

        if reader.is_encrypted:
            raise ValueError("This PDF is password-protected or encrypted. Please remove the password before uploading.")

        page_count = len(reader.pages)
        if page_count == 0:
            raise ValueError("The PDF document is completely empty.")

        if page_count > MAX_ALLOWED_PAGES:
            raise ValueError(f"Document exceeds the {MAX_ALLOWED_PAGES}-page limit ({page_count} pages found).")

        pages_data: List[Dict[str, Any]] = []
        full_text_parts: List[str] = []
        total_chars = 0

        for i, page in enumerate(reader.pages):
            page_num = i + 1
            try:
                page_text = page.extract_text() or ""
            except Exception as e:
                logger.warning(f"Failed extracting text on page {page_num}: {e}")
                page_text = ""

            clean_text = page_text.strip()
            total_chars += len(clean_text)

            if clean_text:
                full_text_parts.append(f"--- Page {page_num} ---\n{clean_text}")
                pages_data.append({
                    "page_number": page_num,
                    "text": clean_text
                })

        full_text = "\n\n".join(full_text_parts)

        # Detect scanned PDFs (pages exist but virtually zero machine-readable text)
        if total_chars < 50:
            raise ValueError(
                "No machine-readable text was detected in this PDF. It appears to consist of scanned images or rasterized pages, which requires OCR processing."
            )

        return full_text, page_count, total_chars, pages_data

    @staticmethod
    def extract_text_from_raw(text_bytes: bytes, filename: str) -> Tuple[str, int, int, List[Dict[str, Any]]]:
        """
        Extracts text from UTF-8/plain text or markdown files.
        """
        try:
            text = text_bytes.decode("utf-8", errors="replace").strip()
        except Exception as e:
            raise ValueError(f"Could not read text file: {e}")

        if not text:
            raise ValueError("The uploaded text file is empty.")

        # Estimate pages based on ~2000 characters per standard page
        char_count = len(text)
        est_pages = max(1, (char_count + 1999) // 2000)

        # Split into paragraph blocks
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        return DocumentService._paginate_paragraphs(text, char_count, paragraphs)

    @staticmethod
    def _paginate_paragraphs(
        full_text: str, char_count: int, paragraphs: List[str]
    ) -> Tuple[str, int, int, List[Dict[str, Any]]]:
        pages_data: List[Dict[str, Any]] = []
        current_page = 1
        current_page_text: List[str] = []
        current_len = 0

        for para in paragraphs:
            current_page_text.append(para)
            current_len += len(para)
            if current_len >= 2000:
                pages_data.append({
                    "page_number": current_page,
                    "text": "\n\n".join(current_page_text),
                })
                current_page += 1
                current_page_text = []
                current_len = 0

        if current_page_text:
            pages_data.append({
                "page_number": current_page,
                "text": "\n\n".join(current_page_text),
            })

        return full_text, max(1, len(pages_data)), char_count, pages_data

    @staticmethod
    def extract_text_from_docx(file_bytes: bytes) -> Tuple[str, int, int, List[Dict[str, Any]]]:
        """Extracts paragraph text from a .docx OOXML archive without external deps."""
        try:
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as zf:
                if "word/document.xml" not in zf.namelist():
                    raise ValueError("Invalid DOCX archive: missing word/document.xml.")
                xml_bytes = zf.read("word/document.xml")
        except zipfile.BadZipFile:
            raise ValueError("The uploaded file is not a valid DOCX document.")

        root = ET.fromstring(xml_bytes)
        paragraphs: List[str] = []
        for p_elem in root.iter():
            if p_elem.tag.endswith("}p"):
                texts = [t.text for t in p_elem.iter() if t.tag.endswith("}t") and t.text]
                joined = "".join(texts).strip()
                if joined:
                    paragraphs.append(joined)

        if not paragraphs:
            raise ValueError("No readable text found inside the DOCX file.")

        full_text = "\n\n".join(paragraphs)
        return DocumentService._paginate_paragraphs(full_text, len(full_text), paragraphs)

    @staticmethod
    def extract_text_from_pptx(file_bytes: bytes) -> Tuple[str, int, int, List[Dict[str, Any]]]:
        """Extracts per-slide text from a .pptx OOXML archive, mapping each slide to a page."""
        try:
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as zf:
                slide_names = [
                    name
                    for name in zf.namelist()
                    if re.match(r"^ppt/slides/slide\d+\.xml$", name)
                ]
                if not slide_names:
                    raise ValueError("Invalid PPTX archive: no slides found.")

                slide_names.sort(key=lambda n: int(re.search(r"slide(\d+)\.xml$", n).group(1)))
                pages_data: List[Dict[str, Any]] = []
                full_parts: List[str] = []
                total_chars = 0

                for idx, slide_name in enumerate(slide_names, start=1):
                    root = ET.fromstring(zf.read(slide_name))
                    lines = [
                        t.text.strip()
                        for t in root.iter()
                        if t.tag.endswith("}t") and t.text and t.text.strip()
                    ]
                    slide_text = "\n".join(lines).strip()
                    if slide_text:
                        total_chars += len(slide_text)
                        full_parts.append(f"--- Slide {idx} ---\n{slide_text}")
                        pages_data.append({"page_number": idx, "text": slide_text})
        except zipfile.BadZipFile:
            raise ValueError("The uploaded file is not a valid PPTX presentation.")

        if not pages_data:
            raise ValueError("No readable text found inside the PPTX slides.")

        return "\n\n".join(full_parts), len(slide_names), total_chars, pages_data

    @staticmethod
    def extract_text_from_html(html_text: str) -> Tuple[str, str, int, int, List[Dict[str, Any]]]:
        """Extracts title and readable body text from an HTML page."""
        class _ArticleParser(HTMLParser):
            def __init__(self) -> None:
                super().__init__()
                self.skip_depth = 0
                self.in_title = False
                self.title_parts: List[str] = []
                self.blocks: List[str] = []
                self.current: List[str] = []

            def handle_starttag(self, tag: str, attrs: list) -> None:
                tag = tag.lower()
                if tag in {"script", "style", "noscript", "svg"}:
                    self.skip_depth += 1
                elif tag == "title":
                    self.in_title = True
                elif tag in {"p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre", "article", "section", "div"}:
                    self._flush()

            def handle_endtag(self, tag: str) -> None:
                tag = tag.lower()
                if tag in {"script", "style", "noscript", "svg"} and self.skip_depth > 0:
                    self.skip_depth -= 1
                elif tag == "title":
                    self.in_title = False
                elif tag in {"p", "h1", "h2", "h3", "h4", "li", "blockquote", "pre"}:
                    self._flush()

            def handle_data(self, data: str) -> None:
                if self.skip_depth > 0:
                    return
                if self.in_title:
                    self.title_parts.append(data)
                    return
                cleaned = re.sub(r"\s+", " ", data).strip()
                if cleaned:
                    self.current.append(cleaned)

            def _flush(self) -> None:
                if self.current:
                    joined = " ".join(self.current).strip()
                    if len(joined) > 15:
                        self.blocks.append(joined)
                    self.current = []

        parser = _ArticleParser()
        parser.feed(html_text)
        parser._flush()

        page_title = re.sub(r"\s+", " ", "".join(parser.title_parts)).strip()
        if not parser.blocks:
            raise ValueError("Could not extract readable text from this webpage.")

        full_text = "\n\n".join(parser.blocks)
        text_out, page_count, char_count, pages_data = DocumentService._paginate_paragraphs(
            full_text, len(full_text), parser.blocks
        )
        return page_title, text_out, page_count, char_count, pages_data

    @staticmethod
    def create_chunks(pages_data: List[Dict[str, Any]], target_chunk_chars: int = 800, overlap_chars: int = 150) -> List[Dict[str, Any]]:
        """
        Splits page text into discrete overlapping chunks annotated with exact page metadata.
        """
        chunks: List[Dict[str, Any]] = []
        chunk_idx = 0

        for page in pages_data:
            page_num = page["page_number"]
            text = page["text"]

            if len(text) <= target_chunk_chars:
                chunks.append({
                    "page_number": page_num,
                    "chunk_index": chunk_idx,
                    "content": text,
                    "token_count": len(text.split())
                })
                chunk_idx += 1
            else:
                # Sliding window chunking
                start = 0
                while start < len(text):
                    end = start + target_chunk_chars
                    chunk_slice = text[start:end]

                    # Break at closest sentence or word boundary if possible
                    if end < len(text):
                        last_period = chunk_slice.rfind(". ")
                        if last_period > target_chunk_chars // 2:
                            end = start + last_period + 1
                            chunk_slice = text[start:end]

                    clean_slice = chunk_slice.strip()
                    if clean_slice:
                        chunks.append({
                            "page_number": page_num,
                            "chunk_index": chunk_idx,
                            "content": clean_slice,
                            "token_count": len(clean_slice.split())
                        })
                        chunk_idx += 1

                    start = end - overlap_chars
                    if start >= len(text) - overlap_chars:
                        break

        return chunks

    @staticmethod
    def retrieve_relevant_chunks(query: str, chunks: List[Dict[str, Any]], top_k: int = 4) -> List[Dict[str, Any]]:
        """
        Scores and retrieves the top-k most relevant chunks for a question.
        Uses BM25-style term-frequency with bonus for exact phrase matching.
        """
        if not chunks:
            return []

        words = [w.lower() for w in re.findall(r"\w+", query) if len(w) > 2]
        if not words:
            return chunks[:top_k]

        scored_chunks = []
        lower_query = query.lower()

        for chunk in chunks:
            content = chunk.get("content", "")
            lower_content = content.lower()
            score = 0.0

            # 1. Exact phrase bonus
            if lower_query in lower_content:
                score += 5.0

            # 2. Term frequency matching
            for word in words:
                count = lower_content.count(word)
                if count > 0:
                    score += 1.0 + (count * 0.2)

            if score > 0:
                scored_chunks.append((score, chunk))

        # Sort descending by score
        scored_chunks.sort(key=lambda x: x[0], reverse=True)

        if scored_chunks:
            return [item[1] for item in scored_chunks[:top_k]]
        
        # Fallback to first few chunks if no lexical matches
        return chunks[:top_k]


document_service = DocumentService()
