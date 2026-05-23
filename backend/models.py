from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from sqlalchemy.sql import func
from .database import Base


class Comparison(Base):
    __tablename__ = "comparisons"

    id = Column(Integer, primary_key=True, index=True)
    file_a_name = Column(String(255), nullable=False)
    file_b_name = Column(String(255), nullable=False)
    similarity_score = Column(Float, nullable=False)
    diff_text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
