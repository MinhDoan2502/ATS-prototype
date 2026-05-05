from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.core.config import settings
from app.database import engine, Base
from app.api.v1.router import api_router
from app.seed import seed_db

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ATS — Applicant Tracking System",
    version="1.0.0",
    description="Demo MVP — Internal HR System",
)

_origins = list({
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:3000",
    *settings.ALLOWED_ORIGINS,
})

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"https://.*\.up\.railway\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

# Seed initial data on startup
@app.on_event("startup")
def startup_event():
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ATS Backend"}
