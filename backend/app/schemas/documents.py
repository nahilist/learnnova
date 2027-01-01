from pydantic import BaseModel, Field
from typing import List, Optional
from app.schemas.study import FlashcardItem, QuizQuestionItem


class UrlProcessRequest(BaseModel):
    url: str = Field(min_length=8, description="Public webpage, arXiv, or PDF URL")


class DocumentChunkItem(BaseModel):
    pageNumber: int
    chunkIndex: int
    content: str


class DocumentProcessResponse(BaseModel):
    title: str
    pageCount: int
    charCount: int
    summary: str
    keyTakeaways: List[str]
    flashcards: List[FlashcardItem]
    quizQuestions: List[QuizQuestionItem]
    chunks: Optional[List[DocumentChunkItem]] = []
