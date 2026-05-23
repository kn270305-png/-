from io import BytesIO

from docx import Document
from fastapi import FastAPI, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, models, schemas
from .compare_service import compare_contents
from .database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="File Comparison AI Service",
    description="Compare two files, store results in SQLite, and expose a React-ready API.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def read_docx_bytes(data: bytes) -> str:
    try:
        document = Document(BytesIO(data))
        return '\n'.join(paragraph.text for paragraph in document.paragraphs)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось прочитать DOCX: {e}")


async def read_upload_file_content(upload_file: UploadFile) -> str:
    content = await upload_file.read()
    filename = (upload_file.filename or '').lower()

    if filename.endswith('.docx'):
        return read_docx_bytes(content)
    if filename.endswith('.txt') or filename.endswith('.md') or filename.endswith('.json') or filename.endswith('.js') or filename.endswith('.html') or filename.endswith('.css') or filename.endswith('.csv'):
        try:
            return content.decode('utf-8')
        except UnicodeDecodeError:
            return content.decode('latin-1', errors='ignore')

    raise HTTPException(status_code=415, detail=f"Тип файла не поддерживается: {upload_file.filename}")


@app.post("/compare", response_model=schemas.ComparisonResponse)
async def compare_files(
    request: Request,
    file_a: UploadFile | None = File(None),
    file_b: UploadFile | None = File(None),
    file_a_name: str | None = Form(None),
    file_b_name: str | None = Form(None),
    content_a: str = Form(''),
    content_b: str = Form(''),
    db: Session = Depends(get_db),
):
    content_type = request.headers.get('content-type', '')
    if content_type.startswith('application/json'):
        body = await request.json()
        file_a_name = body.get('file_a_name') or file_a_name or 'fileA'
        file_b_name = body.get('file_b_name') or file_b_name or 'fileB'
        content_a = body.get('content_a', content_a)
        content_b = body.get('content_b', content_b)

    if file_a is not None:
        content_a = await read_upload_file_content(file_a)
        file_a_name = file_a.filename or file_a_name or 'fileA'

    if file_b is not None:
        content_b = await read_upload_file_content(file_b)
        file_b_name = file_b.filename or file_b_name or 'fileB'

    if not content_a.strip() or not content_b.strip():
        raise HTTPException(status_code=400, detail='Не передано содержимое файла A или файла B')

    similarity_score, diff_text = compare_contents(content_a, content_b)
    comparison_payload = schemas.ComparisonCreate(
        file_a_name=file_a_name or 'fileA',
        file_b_name=file_b_name or 'fileB',
        similarity_score=similarity_score,
        diff_text=diff_text,
    )
    result = crud.create_comparison(db, comparison_payload)
    return result


@app.get("/comparisons", response_model=list[schemas.ComparisonResponse])
def list_comparisons(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return crud.get_comparisons(db, skip=skip, limit=limit)
