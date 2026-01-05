from app.models.resume import ResumeCreate, Experience

def test_resume_create_model():
    resume_data = {
        "full_name": "Test User",
        "email": "test@example.com",
        "skills": ["Python", "FastAPI"],
        "experience": [
            {
                "title": "Developer",
                "company": "Test Co",
                "start_date": "2023-01",
                "description": "Testing"
            }
        ]
    }
    resume = ResumeCreate(**resume_data)
    assert resume.full_name == "Test User"
    assert len(resume.skills) == 2
    assert len(resume.experience) == 1
    assert resume.experience[0].title == "Developer"

def test_resume_create_model_defaults():
    resume_data = {
        "full_name": "Minimal User",
        "email": "minimal@example.com"
    }
    resume = ResumeCreate(**resume_data)
    assert resume.full_name == "Minimal User"
    assert resume.skills == []
    assert resume.experience == []
