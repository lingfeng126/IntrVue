import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.resume import ResumeService
from unittest.mock import AsyncMock, patch

client = TestClient(app)

@pytest.fixture
def mock_resume_service():
    with patch("app.routers.resume.ResumeService") as mock:
        yield mock

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to AI Interview Simulator API"}

def test_create_resume(mock_resume_service):
    resume_data = {
        "full_name": "Integration Test",
        "email": "int@example.com",
        "skills": ["Integration"],
        "experience": []
    }
    
    # Mock the return value of create_resume
    mock_resume_service.create_resume = AsyncMock()
    mock_resume_service.create_resume.return_value = {
        **resume_data,
        "id": "test-id",
        "created_at": "2023-01-01T00:00:00",
        "updated_at": "2023-01-01T00:00:00"
    }

    response = client.post("/api/v1/resumes/", json=resume_data)
    assert response.status_code == 201
    data = response.json()
    assert data["full_name"] == "Integration Test"
    assert "id" in data

def test_get_resumes(mock_resume_service):
    mock_resume_service.get_all_resumes = AsyncMock()
    mock_resume_service.get_all_resumes.return_value = []
    
    response = client.get("/api/v1/resumes/")
    assert response.status_code == 200
    assert response.json() == []

def test_get_resume_not_found(mock_resume_service):
    mock_resume_service.get_resume = AsyncMock()
    mock_resume_service.get_resume.return_value = None
    
    response = client.get("/api/v1/resumes/non-existent")
    assert response.status_code == 404
