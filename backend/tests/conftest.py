import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database.session import get_db
from sqlalchemy.pool import NullPool
from app.models import Base
from app.models.user import User
from app.auth.security import get_password_hash

# Use a file-based SQLite database for testing so it is shared across connections
SQLALCHEMY_DATABASE_URL = "sqlite:///test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False},
    poolclass=NullPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db():
    # Create all tables in the SQLite database
    Base.metadata.create_all(bind=engine)
    db_session = TestingSessionLocal()
    
    # Create a default test user
    test_user = User(
        id="u_test_admin",
        name="Test Admin",
        email="test_admin@company.com",
        phone="+27823456789",
        role="super_admin",
        status="active",
        hashed_password=get_password_hash("TestPassword123!")
    )
    db_session.add(test_user)
    db_session.commit()
    db_session.refresh(test_user)
    
    yield db_session
    
    # Close session and drop tables
    db_session.close()
    Base.metadata.drop_all(bind=engine)
    
    # Delete file
    if os.path.exists("test.db"):
        try:
            os.remove("test.db")
        except Exception:
            pass

@pytest.fixture(scope="function")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass
            
    # Apply dependency override
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    # Clear overrides
    app.dependency_overrides.clear()
