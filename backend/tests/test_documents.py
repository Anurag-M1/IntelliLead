import io
import pytest
from app.models.document import Document

def get_auth_headers(client):
    login_data = {
        "username": "test_admin@company.com",
        "password": "TestPassword123!"
    }
    res = client.post("/api/v1/auth/login", data=login_data)
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_list_documents(client):
    headers = get_auth_headers(client)
    response = client.get("/api/v1/documents/", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_upload_text_document(client, db):
    headers = get_auth_headers(client)
    
    # Create a mock text file
    file_content = b"This is a company standard policy document. The support hours are from 8 AM to 5 PM."
    file_bytes = io.BytesIO(file_content)
    
    files = {"file": ("policy.txt", file_bytes, "text/plain")}
    data = {
        "category": "Policies",
        "folder": "General Policies",
        "version": "2.1"
    }
    
    response = client.post("/api/v1/documents/upload", headers=headers, files=files, data=data)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["name"] == "policy"
    assert res_data["type"] == "txt"
    assert res_data["category"] == "Policies"
    assert res_data["status"] == "indexed"
    assert res_data["chunks"] > 0

    # Verify database persistence
    doc_record = db.query(Document).filter(Document.id == res_data["id"]).first()
    assert doc_record is not None
    assert doc_record.status == "indexed"
    assert doc_record.chunks == res_data["chunks"]

def test_delete_document(client, db):
    headers = get_auth_headers(client)
    
    # Upload first
    file_content = b"Mock document content."
    file_bytes = io.BytesIO(file_content)
    files = {"file": ("mock.txt", file_bytes, "text/plain")}
    res_upload = client.post("/api/v1/documents/upload", headers=headers, files=files)
    doc_id = res_upload.json()["id"]
    
    # Verify exist
    assert db.query(Document).filter(Document.id == doc_id).first() is not None
    
    # Delete it
    res_delete = client.delete(f"/api/v1/documents/{doc_id}", headers=headers)
    assert res_delete.status_code == 200
    response_json = res_delete.json()
    assert response_json["message"] == "Document successfully deleted."
    
    # Verify gone
    assert db.query(Document).filter(Document.id == doc_id).first() is None
