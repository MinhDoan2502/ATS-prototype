import os
import uuid
import asyncio
from pathlib import Path
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.deps import get_hr_or_above
from app.core.config import settings
from app.models.models import User, UserRole, Candidate, CVFile, ParseStatus
from app.schemas.schemas import CVFileOut, ParseConfirmRequest
from app.services.cv_parser import parse_cv
from app.services import audit as audit_svc

router = APIRouter()

ALLOWED_EXT = {".pdf", ".doc", ".docx"}
MAX_SIZE = settings.MAX_FILE_SIZE_MB * 1024 * 1024


def _save_file(file_bytes: bytes, original_name: str) -> str:
    ext = Path(original_name).suffix.lower()
    stored = f"{uuid.uuid4()}{ext}"
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    (upload_dir / stored).write_bytes(file_bytes)
    return stored


def _check_duplicate(db: Session, email: str) -> Candidate | None:
    if not email:
        return None
    return db.query(Candidate).filter(Candidate.email == email, Candidate.is_deleted == False).first()


@router.post("/upload", response_model=CVFileOut, status_code=201)
async def upload_cv(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    position_id: int | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_hr_or_above),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail=f"Chỉ chấp nhận file {', '.join(ALLOWED_EXT)}")

    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(status_code=400, detail=f"File vượt quá {settings.MAX_FILE_SIZE_MB}MB")

    stored_name = _save_file(content, file.filename or "cv.pdf")

    cv_file = CVFile(
        original_filename=file.filename,
        stored_filename=stored_name,
        file_size=len(content),
        mime_type=file.content_type,
        parse_status=ParseStatus.PROCESSING,
        upload_by_id=current_user.id,
        position_id=position_id,
    )
    db.add(cv_file)
    db.commit()
    db.refresh(cv_file)

    audit_svc.log(db, "UPLOAD_CV", user_id=current_user.id, entity_type="cv_file", entity_id=cv_file.id,
                  description=f"Upload file: {file.filename}")

    background_tasks.add_task(_parse_background, cv_file.id, content, file.filename or "cv.pdf")

    return cv_file


async def _parse_background(cv_file_id: int, content: bytes, filename: str):
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        cv_file = db.query(CVFile).filter(CVFile.id == cv_file_id).first()
        if not cv_file:
            return
        result = parse_cv(content, filename)
        cv_file.parsed_data = result
        cv_file.parse_status = ParseStatus.COMPLETED
        db.commit()
    except Exception as e:
        db = SessionLocal()
        cv_file = db.query(CVFile).filter(CVFile.id == cv_file_id).first()
        if cv_file:
            cv_file.parse_status = ParseStatus.FAILED
            cv_file.parsed_data = {"error": str(e)}
            db.commit()
    finally:
        db.close()


@router.post("/upload-bulk", status_code=201)
async def upload_bulk(
    background_tasks: BackgroundTasks,
    files: list[UploadFile] = File(...),
    position_id: int | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_hr_or_above),
):
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Tối đa 10 file mỗi lần upload")

    results = []
    for file in files:
        ext = Path(file.filename or "").suffix.lower()
        if ext not in ALLOWED_EXT:
            results.append({"filename": file.filename, "status": "error", "message": "Định dạng không hỗ trợ"})
            continue

        content = await file.read()
        if len(content) > MAX_SIZE:
            results.append({"filename": file.filename, "status": "error", "message": "File quá lớn"})
            continue

        stored_name = _save_file(content, file.filename or "cv.pdf")
        cv_file = CVFile(
            original_filename=file.filename,
            stored_filename=stored_name,
            file_size=len(content),
            mime_type=file.content_type,
            parse_status=ParseStatus.PROCESSING,
            upload_by_id=current_user.id,
            position_id=position_id,
        )
        db.add(cv_file)
        db.commit()
        db.refresh(cv_file)

        background_tasks.add_task(_parse_background, cv_file.id, content, file.filename or "cv.pdf")
        results.append({"filename": file.filename, "status": "success", "cv_file_id": cv_file.id})

    return {"results": results}


@router.get("/pending", response_model=list[CVFileOut])
def list_pending_cv(db: Session = Depends(get_db), _: User = Depends(get_hr_or_above)):
    return db.query(CVFile).filter(
        CVFile.candidate_id == None,
        CVFile.parse_status.in_([ParseStatus.COMPLETED, ParseStatus.FAILED])
    ).order_by(CVFile.created_at.desc()).all()


@router.get("/{cv_id}", response_model=CVFileOut)
def get_cv(cv_id: int, db: Session = Depends(get_db), _: User = Depends(get_hr_or_above)):
    cv = db.query(CVFile).filter(CVFile.id == cv_id).first()
    if not cv:
        raise HTTPException(status_code=404, detail="Không tìm thấy file CV")
    return cv


@router.post("/{cv_id}/confirm", response_model=dict)
def confirm_parse(cv_id: int, body: ParseConfirmRequest, db: Session = Depends(get_db),
                  current_user: User = Depends(get_hr_or_above)):
    cv_file = db.query(CVFile).filter(CVFile.id == cv_id).first()
    if not cv_file:
        raise HTTPException(status_code=404, detail="Không tìm thấy file CV")

    duplicate = _check_duplicate(db, body.email) if body.email else None
    if duplicate and cv_file.candidate_id != duplicate.id:
        return {
            "duplicate": True,
            "existing_candidate_id": duplicate.id,
            "existing_candidate_name": duplicate.full_name,
            "message": f"Đã tồn tại ứng viên với email {body.email}. Chọn hành động: keep_new, cancel, update_existing"
        }

    candidate = Candidate(
        email=body.email or f"unknown_{cv_id}@ats.local",
        full_name=body.full_name,
        phone=body.phone,
        address=body.address,
        date_of_birth=body.date_of_birth,
        education=body.education or [],
        experience=body.experience or [],
        skills=body.skills or [],
        languages=body.languages or [],
        position_id=body.position_id or cv_file.position_id,
        recruiter_id=current_user.id,
        pipeline_status="new",
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)

    cv_file.candidate_id = candidate.id
    cv_file.parse_status = ParseStatus.CONFIRMED
    cv_file.confirmed_by_id = current_user.id
    cv_file.confirmed_at = datetime.now(timezone.utc)
    db.commit()

    audit_svc.log(db, "CONFIRM_PARSE", user_id=current_user.id, entity_type="candidate", entity_id=candidate.id,
                  description=f"Xác nhận CV và tạo hồ sơ: {candidate.full_name}")

    return {"candidate_id": candidate.id, "message": "Tạo hồ sơ ứng viên thành công"}


@router.post("/{cv_id}/resolve-duplicate")
def resolve_duplicate(
    cv_id: int,
    action: str,  # keep_new | cancel | update_existing
    existing_candidate_id: int | None = None,
    body: ParseConfirmRequest | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_hr_or_above),
):
    cv_file = db.query(CVFile).filter(CVFile.id == cv_id).first()
    if not cv_file:
        raise HTTPException(status_code=404, detail="Không tìm thấy file CV")

    if action == "cancel":
        cv_file.parse_status = ParseStatus.FAILED
        db.commit()
        return {"message": "Đã hủy hồ sơ mới"}

    if action == "update_existing" and existing_candidate_id:
        candidate = db.query(Candidate).filter(Candidate.id == existing_candidate_id).first()
        if not candidate:
            raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ cũ")
        if body:
            if body.full_name:
                candidate.full_name = body.full_name
            if body.phone:
                candidate.phone = body.phone
            if body.skills:
                candidate.skills = body.skills
            if body.experience:
                candidate.experience = body.experience
        cv_file.candidate_id = candidate.id
        cv_file.parse_status = ParseStatus.CONFIRMED
        cv_file.confirmed_by_id = current_user.id
        cv_file.confirmed_at = datetime.now(timezone.utc)
        db.commit()
        return {"candidate_id": candidate.id, "message": "Đã cập nhật hồ sơ cũ"}

    return {"message": "Không xác định hành động"}
