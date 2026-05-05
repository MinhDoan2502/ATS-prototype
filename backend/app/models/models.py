import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, DateTime,
    ForeignKey, Enum, JSON, Float, BigInteger
)
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class UserRole(str, enum.Enum):
    HR_RECRUITER = "hr_recruiter"
    HR_MANAGER = "hr_manager"
    INTERVIEWER = "interviewer"
    ADMIN = "admin"
    SENIOR_MANAGEMENT = "senior_management"
    IT_ADMIN = "it_admin"


class PositionStatus(str, enum.Enum):
    OPEN = "open"
    CLOSED = "closed"


class ParseStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CONFIRMED = "confirmed"


class PipelineStatus(str, enum.Enum):
    NEW = "new"
    SCREENING = "screening"
    INTERVIEW = "interview"
    OFFER = "offer"
    HIRED = "hired"
    REJECTED = "rejected"


class InterviewResult(str, enum.Enum):
    PASS = "pass"
    FAIL = "fail"
    REVIEW = "review"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(200), unique=True, nullable=False)
    full_name = Column(String(200), nullable=False)
    password_hash = Column(String(200), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.HR_RECRUITER)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    last_login = Column(DateTime(timezone=True), nullable=True)

    assigned_positions = relationship("PositionAssignment", back_populates="user")
    audit_logs = relationship("AuditLog", back_populates="user", foreign_keys="AuditLog.user_id")
    interviews_assigned = relationship("Interview", back_populates="interviewer", foreign_keys="Interview.interviewer_id")
    notes = relationship("CandidateNote", back_populates="created_by_user")


class JobPosition(Base):
    __tablename__ = "job_positions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    department = Column(String(100))
    description = Column(Text)
    requirements = Column(Text)
    headcount = Column(Integer, default=1)
    status = Column(Enum(PositionStatus), default=PositionStatus.OPEN, nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    closed_at = Column(DateTime(timezone=True), nullable=True)

    candidates = relationship("Candidate", back_populates="position")
    assignments = relationship("PositionAssignment", back_populates="position")


class PositionAssignment(Base):
    __tablename__ = "position_assignments"

    id = Column(Integer, primary_key=True)
    position_id = Column(Integer, ForeignKey("job_positions.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_at = Column(DateTime(timezone=True), default=utcnow)

    position = relationship("JobPosition", back_populates="assignments")
    user = relationship("User", back_populates="assigned_positions")


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(200), nullable=False, index=True)
    full_name = Column(String(200))
    phone = Column(String(50))
    address = Column(String(300))
    date_of_birth = Column(String(20))
    education = Column(JSON, default=list)
    experience = Column(JSON, default=list)
    skills = Column(JSON, default=list)
    languages = Column(JSON, default=list)
    pipeline_status = Column(Enum(PipelineStatus), default=PipelineStatus.NEW, nullable=False)
    position_id = Column(Integer, ForeignKey("job_positions.id"), nullable=True)
    recruiter_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    tags = Column(JSON, default=list)
    is_deleted = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    position = relationship("JobPosition", back_populates="candidates")
    cv_files = relationship("CVFile", back_populates="candidate")
    status_history = relationship("PipelineHistory", back_populates="candidate", order_by="PipelineHistory.created_at")
    interviews = relationship("Interview", back_populates="candidate")
    notes = relationship("CandidateNote", back_populates="candidate")


class CVFile(Base):
    __tablename__ = "cv_files"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=True)
    original_filename = Column(String(300), nullable=False)
    stored_filename = Column(String(300), nullable=False)
    file_size = Column(BigInteger)
    mime_type = Column(String(100))
    parse_status = Column(Enum(ParseStatus), default=ParseStatus.PENDING, nullable=False)
    parsed_data = Column(JSON, nullable=True)
    upload_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    position_id = Column(Integer, ForeignKey("job_positions.id"), nullable=True)
    confirmed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    confirmed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("Candidate", back_populates="cv_files")


class PipelineHistory(Base):
    __tablename__ = "pipeline_history"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    from_status = Column(Enum(PipelineStatus), nullable=True)
    to_status = Column(Enum(PipelineStatus), nullable=False)
    changed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    note = Column(Text)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("Candidate", back_populates="status_history")
    changed_by = relationship("User", foreign_keys=[changed_by_id])


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    interviewer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    scheduled_date = Column(DateTime(timezone=True), nullable=True)
    interview_type = Column(String(100), default="Phỏng vấn kỹ thuật")
    result = Column(Enum(InterviewResult), nullable=True)
    is_submitted = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    candidate = relationship("Candidate", back_populates="interviews")
    interviewer = relationship("User", back_populates="interviews_assigned", foreign_keys=[interviewer_id])
    assigned_by = relationship("User", foreign_keys=[assigned_by_id])
    evaluations = relationship("InterviewEvaluation", back_populates="interview")


class InterviewEvaluation(Base):
    __tablename__ = "interview_evaluations"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("interviews.id"), nullable=False)
    score = Column(Float, nullable=True)
    technical_score = Column(Float, nullable=True)
    soft_skill_score = Column(Float, nullable=True)
    notes = Column(Text)
    strengths = Column(Text)
    weaknesses = Column(Text)
    result = Column(Enum(InterviewResult), nullable=False)
    submitted_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    submitted_at = Column(DateTime(timezone=True), default=utcnow)

    interview = relationship("Interview", back_populates="evaluations")


class HRFeedback(Base):
    __tablename__ = "hr_feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    hr_manager_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    feedback_text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class CandidateNote(Base):
    __tablename__ = "candidate_notes"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    candidate = relationship("Candidate", back_populates="notes")
    created_by_user = relationship("User", back_populates="notes")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(100))
    entity_id = Column(Integer)
    description = Column(Text)
    ip_address = Column(String(50))
    old_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="audit_logs", foreign_keys=[user_id])


class SystemConfig(Base):
    __tablename__ = "system_configs"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False)
    value = Column(Text)
    description = Column(String(300))
    updated_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class StandardKeyword(Base):
    __tablename__ = "standard_keywords"

    id = Column(Integer, primary_key=True, index=True)
    keyword = Column(String(200), nullable=False)
    category = Column(String(100))
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
