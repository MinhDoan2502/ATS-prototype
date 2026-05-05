from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.models import User, UserRole, JobPosition, PositionStatus, Candidate
from app.schemas.schemas import PositionCreate, PositionUpdate, PositionOut
from app.services import audit as audit_svc

router = APIRouter()

_can_manage = require_roles(UserRole.HR_MANAGER, UserRole.ADMIN)


@router.get("/", response_model=list[PositionOut])
def list_positions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    positions = db.query(JobPosition).order_by(JobPosition.created_at.desc()).all()
    result = []
    for p in positions:
        count = db.query(func.count(Candidate.id)).filter(
            Candidate.position_id == p.id, Candidate.is_deleted == False
        ).scalar()
        out = PositionOut.model_validate(p)
        out.candidate_count = count or 0
        result.append(out)
    return result


@router.post("/", response_model=PositionOut, status_code=201)
def create_position(body: PositionCreate, db: Session = Depends(get_db), current_user: User = Depends(_can_manage)):
    pos = JobPosition(**body.model_dump(), created_by_id=current_user.id)
    db.add(pos)
    db.commit()
    db.refresh(pos)
    audit_svc.log(db, "CREATE_POSITION", user_id=current_user.id, entity_type="position", entity_id=pos.id,
                  description=f"Tạo vị trí: {pos.title}")
    out = PositionOut.model_validate(pos)
    out.candidate_count = 0
    return out


@router.get("/{position_id}", response_model=PositionOut)
def get_position(position_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    pos = db.query(JobPosition).filter(JobPosition.id == position_id).first()
    if not pos:
        raise HTTPException(status_code=404, detail="Không tìm thấy vị trí tuyển dụng")
    count = db.query(func.count(Candidate.id)).filter(
        Candidate.position_id == pos.id, Candidate.is_deleted == False
    ).scalar()
    out = PositionOut.model_validate(pos)
    out.candidate_count = count or 0
    return out


@router.put("/{position_id}", response_model=PositionOut)
def update_position(position_id: int, body: PositionUpdate, db: Session = Depends(get_db),
                    current_user: User = Depends(_can_manage)):
    pos = db.query(JobPosition).filter(JobPosition.id == position_id).first()
    if not pos:
        raise HTTPException(status_code=404, detail="Không tìm thấy vị trí tuyển dụng")

    old_status = pos.status
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(pos, field, value)

    if body.status == PositionStatus.CLOSED and old_status != PositionStatus.CLOSED:
        pos.closed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(pos)
    audit_svc.log(db, "UPDATE_POSITION", user_id=current_user.id, entity_type="position", entity_id=pos.id,
                  description=f"Cập nhật vị trí: {pos.title}")

    count = db.query(func.count(Candidate.id)).filter(
        Candidate.position_id == pos.id, Candidate.is_deleted == False
    ).scalar()
    out = PositionOut.model_validate(pos)
    out.candidate_count = count or 0
    return out
