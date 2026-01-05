from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import resume, interview

app = FastAPI(title="AI Interview Simulator API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/api/v1")
app.include_router(interview.router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "Welcome to AI Interview Simulator API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
