import os
import uuid
import shutil
import logging
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.document import Document, DocumentChunk
from app.models.log import AuditLog
from app.schemas.document import DocumentResponse
from app.auth.dependencies import get_admin, get_current_user
from app.rag.document_processor import extract_text_from_file, chunk_text
from app.embeddings.provider import get_embedding
from app.rag.qdrant import qdrant_helper

router = APIRouter()
logger = logging.getLogger(__name__)

STORAGE_DIR = "/tmp/mag_ai_backend_storage"
os.makedirs(STORAGE_DIR, exist_ok=True)

@router.post("/upload", response_model=DocumentResponse)
def upload_document(
    file: UploadFile = File(...),
    category: str = Form("General"),
    folder: str = Form("General"),
    version: str = Form("1.0"),
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_admin)
) -> Any:
    """
    Upload a document (PDF, DOCX, XLSX, CSV, or TXT), parse it, chunk it, embed it, and index it into Qdrant.
    """
    filename = file.filename
    file_ext = filename.split(".")[-1].lower()
    if file_ext not in ["pdf", "doc", "docx", "xls", "xlsx", "csv", "txt"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Supported formats: PDF, DOCX, XLSX, CSV, TXT"
        )

    # 1. Save uploaded file to local disk
    doc_id = f"d_{uuid.uuid4().hex[:8]}"
    file_path = os.path.join(STORAGE_DIR, f"{doc_id}_{filename}")
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        logger.error(f"Failed to save file: {e}")
        raise HTTPException(status_code=500, detail="Failed to save file to server storage.")

    # Get file size
    size_bytes = os.path.getsize(file_path)
    size_str = f"{size_bytes / 1024:.1f} KB" if size_bytes < 1024*1024 else f"{size_bytes / (1024*1024):.2f} MB"

    # Create document record in database as processing
    db_doc = Document(
        id=doc_id,
        name=filename.split(".")[0],
        type=file_ext,
        category=category,
        version=version,
        status="processing",
        uploaded_by=current_user.name,
        size=size_str,
        chunks=0,
        folder=folder,
        file_path=file_path
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)

    # 2. Extract Text, Chunk, Embed, and Index
    try:
        text = extract_text_from_file(file_path, file_ext)
        chunks = chunk_text(text)
        
        if not chunks:
            db_doc.status = "draft"
            db.commit()
            return db_doc
            
        logger.info(f"Extracted {len(chunks)} chunks from document: {filename}")
        
        # We need to compute embeddings vector size (Gemini is 768, OpenAI is 1536)
        # We'll run a test embedding to get size dynamically!
        sample_vector = get_embedding("test")
        vector_size = len(sample_vector)
        
        # Ensure Qdrant collection is initialized
        qdrant_helper.init_collection(vector_size=vector_size)

        upsert_payloads = []
        db_chunks = []
        
        for idx, chunk_content in enumerate(chunks):
            chunk_id = f"chk_{uuid.uuid4().hex[:12]}"
            vector = get_embedding(chunk_content)
            
            # Prepare Qdrant upsert
            upsert_payloads.append({
                "id": chunk_id,
                "vector": vector,
                "payload": {
                    "document_id": db_doc.id,
                    "document_name": db_doc.name,
                    "chunk_index": idx,
                    "text": chunk_content
                }
            })
            
            # Prepare DB record
            db_chunks.append(
                DocumentChunk(
                    id=chunk_id,
                    document_id=db_doc.id,
                    chunk_index=idx,
                    content=chunk_content,
                    vector_id=chunk_id
                )
            )

        # Index in Qdrant
        qdrant_helper.upsert_chunks(upsert_payloads)
        
        # Write chunks to DB
        db.add_all(db_chunks)
        
        # Update document status to indexed
        db_doc.status = "indexed"
        db_doc.chunks = len(chunks)
        db.commit()
        db.refresh(db_doc)

        # Log action
        audit = AuditLog(
            user=current_user.name,
            action="Uploaded Knowledge Document",
            resource=db_doc.name,
            details=f"File: {filename}, Extension: {file_ext}, Chunks created: {len(chunks)}",
            category="document"
        )
        db.add(audit)
        db.commit()

        return db_doc

    except Exception as e:
        logger.error(f"Failed to process and index document: {e}")
        db_doc.status = "failed"
        db.commit()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process and index document: {str(e)}"
        )

@router.get("/", response_model=List[DocumentResponse])
def list_documents(
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    List all knowledge documents.
    """
    documents = db.query(Document).order_by(Document.uploaded_at.desc()).offset(skip).limit(limit).all()
    return documents

@router.delete("/{document_id}")
def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_admin)
) -> Any:
    """
    Delete a document from PostgreSQL and remove its vectors from Qdrant.
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    try:
        # Delete from Qdrant
        qdrant_helper.delete_document_chunks(document_id)
        
        # Delete local file if it exists
        if doc.file_path and os.path.exists(doc.file_path):
            os.remove(doc.file_path)

        # Delete database record (cascades to chunks)
        doc_name = doc.name
        db.delete(doc)
        
        # Log action
        audit = AuditLog(
            user=current_user.name,
            action="Deleted Knowledge Document",
            resource=doc_name,
            details=f"Document ID: {document_id}",
            category="document"
        )
        db.add(audit)
        db.commit()
        
        return {"message": "Document successfully deleted."}
    except Exception as e:
        logger.error(f"Error deleting document: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete document: {str(e)}")

@router.post("/reindex/{document_id}", response_model=DocumentResponse)
def reindex_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_admin)
) -> Any:
    """
    Reindex an existing document. Extracts text, recalculates chunks, and updates vector indexes.
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if not doc.file_path or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=400, detail="Document source file is missing from server storage.")

    try:
        # Clear existing vectors and chunks
        qdrant_helper.delete_document_chunks(document_id)
        db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).delete()
        
        doc.status = "processing"
        db.commit()

        # Reparse
        text = extract_text_from_file(doc.file_path, doc.type)
        chunks = chunk_text(text)
        
        if not chunks:
            doc.status = "draft"
            doc.chunks = 0
            db.commit()
            return doc

        sample_vector = get_embedding("test")
        vector_size = len(sample_vector)
        qdrant_helper.init_collection(vector_size=vector_size)

        upsert_payloads = []
        db_chunks = []
        
        for idx, chunk_content in enumerate(chunks):
            chunk_id = f"chk_{uuid.uuid4().hex[:12]}"
            vector = get_embedding(chunk_content)
            
            upsert_payloads.append({
                "id": chunk_id,
                "vector": vector,
                "payload": {
                    "document_id": doc.id,
                    "document_name": doc.name,
                    "chunk_index": idx,
                    "text": chunk_content
                }
            })
            
            db_chunks.append(
                DocumentChunk(
                    id=chunk_id,
                    document_id=doc.id,
                    chunk_index=idx,
                    content=chunk_content,
                    vector_id=chunk_id
                )
            )

        qdrant_helper.upsert_chunks(upsert_payloads)
        db.add_all(db_chunks)
        
        doc.status = "indexed"
        doc.chunks = len(chunks)
        
        audit = AuditLog(
            user=current_user.name,
            action="Reindexed Knowledge Document",
            resource=doc.name,
            details=f"Document ID: {document_id}, Chunks: {len(chunks)}",
            category="document"
        )
        db.add(audit)
        db.commit()
        db.refresh(doc)
        return doc

    except Exception as e:
        logger.error(f"Failed to reindex document: {e}")
        doc.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Failed to reindex document: {str(e)}")
