from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel, EmailStr, field_validator
from app.models.models import UserRole, PositionStatus, ParseStatus, PipelineStatus, InterviewResult


# ── Auth ──────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


# ── User ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    full_name: str
    password: str
    role: UserRole = UserRole.HR_RECRUITER

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Mật khẩu tối thiểu 8 ký tự")
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Mật khẩu phải chứa cả chữ và số")
        return v


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Job Position ──────────────────────────────────────────────────────────────
class PositionCreate(BaseModel):
    title: str
    department: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    headcount: int = 1


class PositionUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    headcount: Optional[int] = None
    status: Optional[PositionStatus] = None


class PositionOut(BaseModel):
    id: int
    title: str
    department: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    headcount: int
    status: PositionStatus
    created_at: datetime
    updated_at: datetime
    candidate_count: int = 0

    model_config = {"from_attributes": True}


# ── Candidate ─────────────────────────────────────────────────────────────────
class CandidateOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    education: list = []
    experience: list = []
    skills: list = []
    languages: list = []
    pipeline_status: PipelineStatus
    position_id: Optional[int] = None
    recruiter_id: Optional[int] = None
    tags: list = []
    is_deleted: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CandidateUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    education: Optional[list] = None
    experience: Optional[list] = None
    skills: Optional[list] = None
    languages: Optional[list] = None
    tags: Optional[list] = None
    position_id: Optional[int] = None


class PipelineUpdate(BaseModel):
    status: PipelineStatus
    note: Optional[str] = None


# ── CV File ───────────────────────────────────────────────────────────────────
class CVFileOut(BaseModel):
    id: int
    candidate_id: Optional[int] = None
    original_filename: str
    file_size: Optional[int] = None
    parse_status: ParseStatus
    parsed_data: Optional[dict] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ParseConfirmRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    date_of_birth: Optional[str] = None
    education: Optional[list] = None
    experience: Optional[list] = None
    skills: Optional[list] = None
    languages: Optional[list] = None
    position_id: Optional[int] = None


# ── Interview ─────────────────────────────────────────────────────────────────
class InterviewCreate(BaseModel):
    candidate_id: int
    interviewer_id: int
    scheduled_date: Optional[datetime] = None
    interview_type: str = "Phỏng vấn kỹ thuật"


class InterviewOut(BaseModel):
    id: int
    candidate_id: int
    interviewer_id: int
    scheduled_date: Optional[datetime] = None
    interview_type: str
    result: Optional[InterviewResult] = None
    is_submitted: bool
    created_at: datetime
    interviewer: Optional[UserOut] = None
    candidate: Optional["CandidateOut"] = None

    model_config = {"from_attributes": True}


class EvaluationCreate(BaseModel):
    score: Optional[float] = None
    technical_score: Optional[float] = None
    soft_skill_score: Optional[float] = None
    notes: Optional[str] = None
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    result: InterviewResult


# ── Note ──────────────────────────────────────────────────────────────────────
class NoteCreate(BaseModel):
    content: str


class NoteOut(BaseModel):
    id: int
    candidate_id: int
    content: str
    created_at: datetime
    created_by_user: Optional[UserOut] = None

    model_config = {"from_attributes": True}


# ── Audit ─────────────────────────────────────────────────────────────────────
class AuditLogOut(BaseModel):
    id: int
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[int] = None
    description: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime
    user: Optional[UserOut] = None

    model_config = {"from_attributes": True}


# ── System Config ─────────────────────────────────────────────────────────────
class ConfigUpdate(BaseModel):
    value: str


class ConfigOut(BaseModel):
    key: str
    value: Optional[str] = None
    description: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Keyword ───────────────────────────────────────────────────────────────────
class KeywordCreate(BaseModel):
    keyword: str
    category: Optional[str] = None


class KeywordOut(BaseModel):
    id: int
    keyword: str
    category: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ── HR Feedback ───────────────────────────────────────────────────────────────
class FeedbackCreate(BaseModel):
    feedback_text: str


class FeedbackOut(BaseModel):
    id: int
    candidate_id: int
    feedback_text: str
    created_at: datetime
    hr_manager: Optional[UserOut] = None

    model_config = {"from_attributes": True}
