import asyncio
import httpx
import sys
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

# Add parent directory to path so we can import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models.resume import ResumeCreate, Resume
from datetime import datetime, timezone

load_dotenv()

async def get_database():
    MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
    client = AsyncIOMotorClient(MONGO_URL)
    return client.get_database("sim_itv")

async def import_default_resume():
    url = "https://resume.lingf96.site/resume.json"
    print(f"Fetching resume from {url}...")
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code != 200:
            print(f"Failed to fetch resume: {response.status_code}")
            return
        
        json_data = response.json()
    
    # Handle multilingual resume - prefer 'en'
    resume_data = json_data
    if json_data.get('en'):
        resume_data = json_data['en']
    
    print(f"Parsing resume for {resume_data.get('name')}...")
    
    # Map to ResumeCreate model
    experience = []
    if resume_data.get('experience'):
        for exp in resume_data['experience']:
            experience.append({
                "title": exp.get('role', ''),
                "company": exp.get('company', ''),
                "start_date": exp.get('startDate', ''),
                "end_date": exp.get('endDate', ''),
                "description": exp.get('description', '')
            })
            
    education = []
    if resume_data.get('education'):
        for edu in resume_data['education']:
            education.append({
                "degree": edu.get('degree', ''),
                "institution": edu.get('institution', ''),
                "graduation_year": edu.get('year', '')
            })
            
    projects = []
    if resume_data.get('projects'):
        for proj in resume_data['projects']:
            projects.append({
                "name": proj.get('title', ''),
                "description": proj.get('description', ''),
                "technologies": proj.get('technologies', [])
            })
            
    skill_categories = []
    flat_skills = []
    if resume_data.get('skills'):
        skills_data = resume_data['skills']
        if isinstance(skills_data, list) and skills_data and isinstance(skills_data[0], dict):
            for cat in skills_data:
                category_skills = cat.get('skills', [])
                skill_categories.append({
                    "name": cat.get('name', ''),
                    "skills": category_skills
                })
                flat_skills.extend(category_skills)
        else:
            flat_skills = skills_data
            
    resume_create = ResumeCreate(
        full_name=resume_data.get('name', ''),
        email=resume_data.get('contact', {}).get('email', ''),
        phone=resume_data.get('contact', {}).get('phone', ''),
        summary=resume_data.get('about', ''),
        skills=list(set(flat_skills)),
        skill_categories=skill_categories,
        experience=experience,
        education=education,
        projects=projects
    )
    
    # Save to database
    db = await get_database()
    collection = db.resumes
    
    # Check if resume already exists (by email)
    existing = await collection.find_one({"email": resume_create.email})
    if existing:
        print(f"Resume for {resume_create.email} already exists. Updating...")
        # Create update dict but preserve ID and created_at
        update_data = resume_create.model_dump()
        update_data['updated_at'] = datetime.now(timezone.utc)
        
        await collection.update_one(
            {"_id": existing["_id"]},
            {"$set": update_data}
        )
        print("Resume updated successfully.")
    else:
        print("Creating new resume...")
        resume_doc = Resume(**resume_create.model_dump())
        await collection.insert_one(resume_doc.model_dump(by_alias=True))
        print("Resume created successfully.")

if __name__ == "__main__":
    asyncio.run(import_default_resume())
