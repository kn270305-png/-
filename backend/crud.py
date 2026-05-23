from sqlalchemy.orm import Session
from . import models, schemas


def create_comparison(db: Session, comparison: schemas.ComparisonCreate) -> models.Comparison:
    new_record = models.Comparison(
        file_a_name=comparison.file_a_name,
        file_b_name=comparison.file_b_name,
        similarity_score=comparison.similarity_score,
        diff_text=comparison.diff_text,
    )
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record


def get_comparisons(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Comparison).offset(skip).limit(limit).all()
