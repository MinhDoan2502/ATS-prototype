from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from app.database import get_db
from app.core.deps import get_current_user, get_hr_or_above
from app.models.models import User, UserRole, Candidate, CandidateNote, HRFeedback, PipelineHistory, PipelineStatus
from app.schemas.schemas import CandidateOut, CandidateUpdate, NoteCreate, NoteOut, FeedbackCreate, FeedbackOut, PipelineUpdate
from app.services import audit as audit_svc

router = APIRouter()


@router.get("/", response_model=list[CandidateOut])
def list_candidates(
    q: str | None = Query(None),
    status: PipelineStatus | None = Query(None),
    position_id: int | None = Query(None),
    tag: str | None = Query(None),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Candidate).filter(Candidate.is_deleted == False)

    if current_user.role == UserRole.HR_RECRUITER:
        query = query.filter(Candidate.recruiter_id == current_user.id)

    if q:
        query = query.filter(
            or_(
                Candidate.full_name.ilike(f"%{q}%"),
                Candidate.email.ilike(f"%{q}%"),
                Candidate.phone.ilike(f"%{q}%"),
            )
        )
    if status:
        query = query.filter(Candidate.pipeline_status == status)
    if position_id:
        query = query.filter(Candidate.position_id == position_id)

    candidates = query.order_by(Candidate.created_at.desc()).offset(skip).limit(limit).all()

    if tag:
        candidates = [c for c in candidates if tag in (c.tags or [])]

    return candidates


@router.get("/{candidate_id}", response_model=CandidateOut)
def get_candidate(candidate_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id, Candidate.is_deleted == False).first()
    if not c:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên")
    if current_user.role == UserRole.HR_RECRUITER and c.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xem hồ sơ này")
    return c


@router.put("/{candidate_id}", response_model=CandidateOut)
def update_candidate(candidate_id: int, body: CandidateUpdate, db: Session = Depends(get_db),
                     current_user: User = Depends(get_hr_or_above)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id, Candidate.is_deleted == False).first()
    if not c:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(c, field, value)
    db.commit()
    db.refresh(c)
    audit_svc.log(db, "UPDATE_CANDIDATE", user_id=current_user.id, entity_type="candidate", entity_id=c.id)
    return c


@router.delete("/{candidate_id}", status_code=204)
def soft_delete_candidate(candidate_id: int, db: Session = Depends(get_db),
                           current_user: User = Depends(get_hr_or_above)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên")
    c.is_deleted = True
    db.commit()
    audit_svc.log(db, "DELETE_CANDIDATE", user_id=current_user.id, entity_type="candidate", entity_id=candidate_id,
                  description=f"Ẩn ứng viên: {c.full_name}")


@router.post("/{candidate_id}/pipeline", response_model=CandidateOut)
def update_pipeline_status(candidate_id: int, body: PipelineUpdate, db: Session = Depends(get_db),
                            current_user: User = Depends(get_hr_or_above)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id, Candidate.is_deleted == False).first()
    if not c:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên")

    if current_user.role == UserRole.HR_RECRUITER and c.recruiter_id != current_user.id:
        raise HTTPException(status_code=403, detail="Không có quyền cập nhật pipeline")

    old_status = c.pipeline_status
    c.pipeline_status = body.status

    history = PipelineHistory(
        candidate_id=c.id,
        from_status=old_status,
        to_status=body.status,
        changed_by_id=current_user.id,
        note=body.note,
    )
    db.add(history)
    db.commit()
    db.refresh(c)

    audit_svc.log(db, "PIPELINE_UPDATE", user_id=current_user.id, entity_type="candidate", entity_id=c.id,
                  description=f"{old_status} → {body.status}", old_value={"status": old_status},
                  new_value={"status": body.status})
    return c


@router.get("/{candidate_id}/history")
def get_pipeline_history(candidate_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    history = db.query(PipelineHistory).filter(PipelineHistory.candidate_id == candidate_id).order_by(
        PipelineHistory.created_at.desc()
    ).all()
    return [
        {
            "id": h.id,
            "from_status": h.from_status,
            "to_status": h.to_status,
            "note": h.note,
            "created_at": h.created_at,
            "changed_by": h.changed_by.full_name if h.changed_by else None,
        }
        for h in history
    ]


@router.get("/{candidate_id}/notes", response_model=list[NoteOut])
def get_notes(candidate_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(CandidateNote).filter(CandidateNote.candidate_id == candidate_id).order_by(
        CandidateNote.created_at.desc()
    ).all()


@router.post("/{candidate_id}/notes", response_model=NoteOut, status_code=201)
def add_note(candidate_id: int, body: NoteCreate, db: Session = Depends(get_db),
             current_user: User = Depends(get_current_user)):
    note = CandidateNote(candidate_id=candidate_id, created_by_id=current_user.id, content=body.content)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.post("/{candidate_id}/feedback", response_model=FeedbackOut, status_code=201)
def add_hr_feedback(candidate_id: int, body: FeedbackCreate, db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):
    if current_user.role not in (UserRole.HR_MANAGER, UserRole.ADMIN):
        raise HTTPException(status_code=403, detail="Chỉ HR Manager mới có thể thêm feedback")
    fb = HRFeedback(candidate_id=candidate_id, hr_manager_id=current_user.id, feedback_text=body.feedback_text)
    db.add(fb)
    db.commit()
    db.refresh(fb)
    return fb
