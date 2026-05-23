from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class CompareRequest(BaseModel):
    file_a_name: str
    file_b_name: str
    content_a: str
    content_b: str


class ComparisonCreate(BaseModel):
    file_a_name: str
    file_b_name: str
    similarity_score: float
    diff_text: str


class ComparisonResponse(BaseModel):
    id: int
    file_a_name: str
    file_b_name: str
    similarity_score: float
    diff_text: str
    created_at: Optional[datetime]

    class Config:
        orm_mode = True
