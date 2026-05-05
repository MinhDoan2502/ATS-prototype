from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.core.deps import require_roles
from app.models.models import User, UserRole, AuditLog, Candidate
from app.schemas.schemas import AuditLogOut

router = APIRouter()

_can_view = require_roles(UserRole.ADMIN, UserRole.IT_ADMIN)


@router.get("/", response_model=list[AuditLogOut])
def list_audit_logs(
    entity_type: str | None = Query(None),
    action: str | None = Query(None),
    user_id: int | None = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    _: User = Depends(_can_view),
):
    query = db.query(AuditLog).options(joinedload(AuditLog.user))
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    if action:
        query = query.filter(AuditLog.action == action)
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)
    return query.order_by(AuditLog.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/deleted-candidates")
def list_deleted_candidates(db: Session = Depends(get_db), _: User = Depends(_can_view)):
    return db.query(Candidate).filter(Candidate.is_deleted == True).order_by(
        Candidate.updated_at.desc()
    ).all()


@router.post("/restore/{candidate_id}")
def restore_candidate(candidate_id: int, db: Session = Depends(get_db), current_user: User = Depends(_can_view)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id, Candidate.is_deleted == True).first()
    if not c:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ đã ẩn")
    c.is_deleted = False
    db.commit()
    from app.services import audit as audit_svc
    audit_svc.log(db, "RESTORE_CANDIDATE", user_id=current_user.id, entity_type="candidate", entity_id=candidate_id,
                  description=f"Khôi phục hồ sơ: {c.full_name}")
    return {"message": "Đã khôi phục hồ sơ"}
