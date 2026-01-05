from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from app.models.resume import Resume, ResumeCreate, ResumeUpdate
from bson import ObjectId
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.get_database("sim_itv")
resume_collection = db.resumes

class ResumeService:
    @staticmethod
    async def create_resume(resume_data: ResumeCreate) -> Resume:
        resume = Resume(**resume_data.model_dump())
        await resume_collection.insert_one(resume.model_dump())
        return resume

    @staticmethod
    async def get_resume(resume_id: str) -> Optional[Resume]:
        resume_doc = await resume_collection.find_one({"id": resume_id})
        if resume_doc:
            return Resume(**resume_doc)
        return None

    @staticmethod
    async def get_all_resumes() -> List[Resume]:
        resumes = []
        async for resume_doc in resume_collection.find():
            resumes.append(Resume(**resume_doc))
        return resumes

    @staticmethod
    async def delete_resume(resume_id: str) -> bool:
        result = await resume_collection.delete_one({"id": resume_id})
        return result.deleted_count > 0
