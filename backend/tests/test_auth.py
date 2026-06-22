import pytest
from app.auth.security import verify_password

def test_user_registration(client):
    # Test registration
    payload = {
        "name": "John Doe",
        "email": "john.doe@company.com",
        "phone": "+27112223333",
        "password": "JohnPassword123!",
        "department": "Engineering"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "John Doe"
    assert data["email"] == "john.doe@company.com"
    assert data["role"] == "viewer"  # Default registration role
    assert "id" in data

def test_user_login(client):
    # 1. Register a user
    reg_payload = {
        "name": "Jane Smith",
        "email": "jane.smith@company.com",
        "phone": "+27445556666",
        "password": "JanePassword123!",
        "department": "Support"
    }
    client.post("/api/v1/auth/register", json=reg_payload)
    
    # 2. Login with registered user
    login_data = {
        "username": "jane.smith@company.com",
        "password": "JanePassword123!"
    }
    response = client.post("/api/v1/auth/login", data=login_data)
    assert response.status_code == 200
    token_data = response.json()
    assert "access_token" in token_data
    assert "refresh_token" in token_data
    assert token_data["token_type"] == "bearer"

def test_invalid_login(client):
    login_data = {
        "username": "nonexistent@company.com",
        "password": "WrongPassword!"
    }
    response = client.post("/api/v1/auth/login", data=login_data)
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"
