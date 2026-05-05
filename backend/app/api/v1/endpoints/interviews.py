from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.models import User, UserRole, Interview, InterviewEvaluation, Candidate
from app.schemas.schemas import InterviewCreate, InterviewOut, EvaluationCreate
from app.services import audit as audit_svc

router = APIRouter()

_hr_manager = require_roles(UserRole.HR_MANAGER, UserRole.ADMIN)


@router.get("/", response_model=list[InterviewOut])
def list_interviews(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(Interview).options(
        joinedload(Interview.interviewer),
        joinedload(Interview.candidate),
    )
    if current_user.role == UserRole.INTERVIEWER:
        query = query.filter(Interview.interviewer_id == current_user.id)
    return query.order_by(Interview.created_at.desc()).all()


@router.post("/", response_model=InterviewOut, status_code=201)
def assign_interview(body: InterviewCreate, db: Session = Depends(get_db),
                     current_user: User = Depends(_hr_manager)):
    candidate = db.query(Candidate).filter(Candidate.id == body.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Không tìm thấy ứng viên")
    interviewer = db.query(User).filter(User.id == body.interviewer_id, User.role == UserRole.INTERVIEWER).first()
    if not interviewer:
        raise HTTPException(status_code=404, detail="Không tìm thấy interviewer")

    interview = Interview(
        candidate_id=body.candidate_id,
        interviewer_id=body.interviewer_id,
        assigned_by_id=current_user.id,
        scheduled_date=body.scheduled_date,
        interview_type=body.interview_type,
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)

    audit_svc.log(db, "ASSIGN_INTERVIEW", user_id=current_user.id, entity_type="interview", entity_id=interview.id,
                  description=f"Phân công {interviewer.full_name} phỏng vấn {candidate.full_name}")
    return interview


@router.get("/{interview_id}", response_model=InterviewOut)
def get_interview(interview_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    iv = db.query(Interview).options(
        joinedload(Interview.interviewer),
        joinedload(Interview.candidate),
    ).filter(Interview.id == interview_id).first()
    if not iv:
        raise HTTPException(status_code=404, detail="Không tìm thấy lịch phỏng vấn")
    if current_user.role == UserRole.INTERVIEWER and iv.interviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xem lịch này")
    return iv


@router.post("/{interview_id}/evaluate", status_code=201)
def submit_evaluation(interview_id: int, body: EvaluationCreate, db: Session = Depends(get_db),
                       current_user: User = Depends(get_current_user)):
    iv = db.query(Interview).filter(Interview.id == interview_id).first()
    if not iv:
        raise HTTPException(status_code=404, detail="Không tìm thấy lịch phỏng vấn")

    if current_user.role == UserRole.INTERVIEWER and iv.interviewer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền submit đánh giá này")

    if iv.is_submitted:
        raise HTTPException(status_code=400, detail="Đánh giá đã được submit")

    eval_obj = InterviewEvaluation(
        interview_id=interview_id,
        score=body.score,
        technical_score=body.technical_score,
        soft_skill_score=body.soft_skill_score,
        notes=body.notes,
        strengths=body.strengths,
        weaknesses=body.weaknesses,
        result=body.result,
        submitted_by_id=current_user.id,
    )
    db.add(eval_obj)

    iv.result = body.result
    iv.is_submitted = True
    db.commit()

    audit_svc.log(db, "SUBMIT_EVALUATION", user_id=current_user.id, entity_type="interview", entity_id=interview_id,
                  description=f"Kết quả: {body.result}")
    return {"message": "Đã submit đánh giá thành công"}


@router.get("/{interview_id}/evaluations")
def get_evaluations(interview_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(InterviewEvaluation).filter(InterviewEvaluation.interview_id == interview_id).all()
