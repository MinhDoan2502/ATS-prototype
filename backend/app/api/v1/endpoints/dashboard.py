from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.core.deps import require_roles
from app.models.models import (
    User, UserRole, Candidate, JobPosition, Interview,
    PipelineStatus, PositionStatus, PipelineHistory, CVFile
)

router = APIRouter()

_can_view = require_roles(UserRole.HR_MANAGER, UserRole.ADMIN, UserRole.SENIOR_MANAGEMENT)


@router.get("/overview")
def get_overview(db: Session = Depends(get_db), _: User = Depends(_can_view)):
    total_candidates = db.query(func.count(Candidate.id)).filter(Candidate.is_deleted == False).scalar()
    total_positions = db.query(func.count(JobPosition.id)).scalar()
    open_positions = db.query(func.count(JobPosition.id)).filter(JobPosition.status == PositionStatus.OPEN).scalar()
    total_hired = db.query(func.count(Candidate.id)).filter(
        Candidate.pipeline_status == PipelineStatus.HIRED, Candidate.is_deleted == False
    ).scalar()
    total_rejected = db.query(func.count(Candidate.id)).filter(
        Candidate.pipeline_status == PipelineStatus.REJECTED, Candidate.is_deleted == False
    ).scalar()
    in_progress = db.query(func.count(Candidate.id)).filter(
        Candidate.pipeline_status.in_([PipelineStatus.SCREENING, PipelineStatus.INTERVIEW, PipelineStatus.OFFER]),
        Candidate.is_deleted == False
    ).scalar()
    pending_interviews = db.query(func.count(Interview.id)).filter(Interview.is_submitted == False).scalar()

    by_status = db.query(Candidate.pipeline_status, func.count(Candidate.id)).filter(
        Candidate.is_deleted == False
    ).group_by(Candidate.pipeline_status).all()

    by_position = db.query(
        JobPosition.title, func.count(Candidate.id)
    ).join(Candidate, Candidate.position_id == JobPosition.id, isouter=True).filter(
        Candidate.is_deleted == False
    ).group_by(JobPosition.id, JobPosition.title).limit(10).all()

    return {
        "total_candidates": total_candidates,
        "total_positions": total_positions,
        "open_positions": open_positions,
        "total_hired": total_hired,
        "total_rejected": total_rejected,
        "in_progress": in_progress,
        "pending_interviews": pending_interviews,
        "by_status": [{"status": s, "count": c} for s, c in by_status],
        "by_position": [{"position": p, "count": c} for p, c in by_position],
    }


@router.get("/timeline")
def get_timeline(
    days: int = Query(30, ge=7, le=180),
    db: Session = Depends(get_db),
    _: User = Depends(_can_view),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)

    hired_by_day = db.query(
        func.date(PipelineHistory.created_at).label("day"),
        func.count(PipelineHistory.id).label("count")
    ).filter(
        PipelineHistory.to_status == PipelineStatus.HIRED,
        PipelineHistory.created_at >= since
    ).group_by(func.date(PipelineHistory.created_at)).all()

    new_by_day = db.query(
        func.date(Candidate.created_at).label("day"),
        func.count(Candidate.id).label("count")
    ).filter(Candidate.created_at >= since, Candidate.is_deleted == False).group_by(
        func.date(Candidate.created_at)
    ).all()

    return {
        "hired_by_day": [{"date": str(r.day), "count": r.count} for r in hired_by_day],
        "new_candidates_by_day": [{"date": str(r.day), "count": r.count} for r in new_by_day],
    }


@router.get("/kpi")
def get_kpi(db: Session = Depends(get_db), _: User = Depends(_can_view)):
    total = db.query(func.count(Candidate.id)).filter(Candidate.is_deleted == False).scalar() or 1
    hired = db.query(func.count(Candidate.id)).filter(
        Candidate.pipeline_status == PipelineStatus.HIRED, Candidate.is_deleted == False
    ).scalar() or 0

    interview_pass = db.query(func.count(Interview.id)).filter(Interview.result == "pass").scalar() or 0
    interview_total = db.query(func.count(Interview.id)).filter(Interview.is_submitted == True).scalar() or 1

    cv_uploads = db.query(func.count(CVFile.id)).scalar() or 1

    return {
        "hire_rate": round(hired / total * 100, 1),
        "interview_pass_rate": round(interview_pass / interview_total * 100, 1),
        "cv_to_interview_rate": round(
            (db.query(func.count(Candidate.id)).filter(
                Candidate.pipeline_status.in_([PipelineStatus.INTERVIEW, PipelineStatus.OFFER, PipelineStatus.HIRED]),
                Candidate.is_deleted == False
            ).scalar() or 0) / total * 100, 1
        ),
        "total_candidates": total,
        "total_hired": hired,
        "total_cv_uploads": cv_uploads,
    }
