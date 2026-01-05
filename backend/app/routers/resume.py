from fastapi import APIRouter, HTTPException, status
from typing import List
from app.models.resume import Resume, ResumeCreate
from app.services.resume import ResumeService

router = APIRouter(
    prefix="/resumes",
    tags=["resumes"]
)

@router.post("/", response_model=Resume, status_code=status.HTTP_201_CREATED)
async def create_resume(resume: ResumeCreate):
    return await ResumeService.create_resume(resume)

@router.get("/", response_model=List[Resume])
async def get_resumes():
    return await ResumeService.get_all_resumes()

@router.get("/{resume_id}", response_model=Resume)
async def get_resume(resume_id: str):
    resume = await ResumeService.get_resume(resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_resume(resume_id: str):
    success = await ResumeService.delete_resume(resume_id)
    if not success:
        raise HTTPException(status_code=404, detail="Resume not found")
