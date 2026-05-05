"""Seed initial demo data — runs once on startup if DB is empty."""
from sqlalchemy.orm import Session
from app.core.security import hash_password
from app.models.models import (
    User, UserRole, JobPosition, PositionStatus,
    Candidate, PipelineStatus, StandardKeyword
)


def seed_db(db: Session):
    if db.query(User).first():
        return  # already seeded

    users = [
        User(username="admin", email="admin@ats.local", full_name="Admin Hệ thống",
             password_hash=hash_password("admin123"), role=UserRole.ADMIN),
        User(username="hr_manager", email="manager@ats.local", full_name="Nguyễn Thị Lan",
             password_hash=hash_password("manager123"), role=UserRole.HR_MANAGER),
        User(username="recruiter1", email="recruiter1@ats.local", full_name="Trần Văn Nam",
             password_hash=hash_password("recruiter123"), role=UserRole.HR_RECRUITER),
        User(username="recruiter2", email="recruiter2@ats.local", full_name="Lê Thị Hoa",
             password_hash=hash_password("recruiter123"), role=UserRole.HR_RECRUITER),
        User(username="interviewer1", email="interviewer1@ats.local", full_name="Phạm Minh Tuấn",
             password_hash=hash_password("interviewer123"), role=UserRole.INTERVIEWER),
        User(username="interviewer2", email="interviewer2@ats.local", full_name="Đặng Thị Mai",
             password_hash=hash_password("interviewer123"), role=UserRole.INTERVIEWER),
        User(username="director", email="director@ats.local", full_name="Giám đốc Nhân sự",
             password_hash=hash_password("director123"), role=UserRole.SENIOR_MANAGEMENT),
        User(username="itadmin", email="it@ats.local", full_name="IT Admin",
             password_hash=hash_password("itadmin123"), role=UserRole.IT_ADMIN),
    ]
    db.add_all(users)
    db.commit()
    for u in users:
        db.refresh(u)

    positions = [
        JobPosition(title="Senior Frontend Developer", department="Engineering",
                    description="Xây dựng giao diện web hiện đại với React/TypeScript",
                    requirements="3+ năm React, TypeScript, REST API", headcount=2,
                    status=PositionStatus.OPEN, created_by_id=users[1].id),
        JobPosition(title="Backend Developer (Python)", department="Engineering",
                    description="Phát triển API với FastAPI, PostgreSQL",
                    requirements="2+ năm Python, FastAPI hoặc Django", headcount=3,
                    status=PositionStatus.OPEN, created_by_id=users[1].id),
        JobPosition(title="HR Business Partner", department="Human Resources",
                    description="Hỗ trợ các hoạt động nhân sự tổng thể",
                    requirements="3+ năm kinh nghiệm HRBP", headcount=1,
                    status=PositionStatus.OPEN, created_by_id=users[1].id),
        JobPosition(title="DevOps Engineer", department="Infrastructure",
                    description="Quản lý hạ tầng CI/CD, Kubernetes",
                    requirements="Docker, Kubernetes, AWS/Azure", headcount=1,
                    status=PositionStatus.CLOSED, created_by_id=users[1].id),
        JobPosition(title="Product Manager", department="Product",
                    description="Định hướng sản phẩm, làm việc với dev và design",
                    requirements="3+ năm PM, kinh nghiệm Agile", headcount=1,
                    status=PositionStatus.OPEN, created_by_id=users[1].id),
    ]
    db.add_all(positions)
    db.commit()
    for p in positions:
        db.refresh(p)

    candidates_data = [
        {"email": "nguyen.van.a@gmail.com", "full_name": "Nguyễn Văn A", "phone": "0912345678",
         "skills": ["React", "TypeScript", "Redux", "REST API"], "pipeline_status": PipelineStatus.INTERVIEW,
         "position_id": positions[0].id, "recruiter_id": users[2].id,
         "experience": [{"description": "3 năm Frontend tại Công ty ABC"}],
         "education": [{"description": "Đại học Bách Khoa Hà Nội - CNTT"}]},
        {"email": "tran.thi.b@gmail.com", "full_name": "Trần Thị B", "phone": "0987654321",
         "skills": ["Python", "FastAPI", "PostgreSQL", "Docker"], "pipeline_status": PipelineStatus.SCREENING,
         "position_id": positions[1].id, "recruiter_id": users[2].id,
         "experience": [{"description": "2 năm Backend Python tại Startup XYZ"}],
         "education": [{"description": "Đại học Khoa học Tự nhiên - CNTT"}]},
        {"email": "le.van.c@gmail.com", "full_name": "Lê Văn C", "phone": "0903456789",
         "skills": ["React", "Vue.js", "CSS", "Figma"], "pipeline_status": PipelineStatus.NEW,
         "position_id": positions[0].id, "recruiter_id": users[3].id,
         "experience": [{"description": "1 năm Frontend Fresher"}],
         "education": [{"description": "FPT University - Software Engineering"}]},
        {"email": "pham.thi.d@gmail.com", "full_name": "Phạm Thị D", "phone": "0976543210",
         "skills": ["Python", "Django", "MySQL", "Redis"], "pipeline_status": PipelineStatus.OFFER,
         "position_id": positions[1].id, "recruiter_id": users[2].id,
         "experience": [{"description": "4 năm Backend tại Enterprise Corp"}],
         "education": [{"description": "Đại học Công nghệ - Hà Nội"}]},
        {"email": "hoang.van.e@gmail.com", "full_name": "Hoàng Văn E", "phone": "0965432109",
         "skills": ["HR", "Recruitment", "HRBP", "Labor Law"], "pipeline_status": PipelineStatus.HIRED,
         "position_id": positions[2].id, "recruiter_id": users[3].id,
         "experience": [{"description": "5 năm HRBP tại Tập đoàn DEF"}],
         "education": [{"description": "Đại học Kinh tế Quốc dân - Quản trị Nhân lực"}]},
        {"email": "bui.thi.f@gmail.com", "full_name": "Bùi Thị F", "phone": "0954321098",
         "skills": ["Node.js", "React", "MongoDB", "GraphQL"], "pipeline_status": PipelineStatus.REJECTED,
         "position_id": positions[0].id, "recruiter_id": users[2].id,
         "experience": [{"description": "2 năm Fullstack JS"}],
         "education": [{"description": "RMIT Vietnam - IT"}]},
        {"email": "do.van.g@gmail.com", "full_name": "Đỗ Văn G", "phone": "0943210987",
         "skills": ["Docker", "Kubernetes", "Terraform", "AWS"], "pipeline_status": PipelineStatus.SCREENING,
         "position_id": positions[3].id, "recruiter_id": users[3].id,
         "experience": [{"description": "3 năm DevOps tại Cloud Corp"}],
         "education": [{"description": "Đại học Bách Khoa HCM - Điện tử Viễn thông"}]},
        {"email": "vo.thi.h@gmail.com", "full_name": "Võ Thị H", "phone": "0932109876",
         "skills": ["Product Management", "Agile", "Jira", "User Research"], "pipeline_status": PipelineStatus.INTERVIEW,
         "position_id": positions[4].id, "recruiter_id": users[2].id,
         "experience": [{"description": "4 năm PM tại SaaS Company"}],
         "education": [{"description": "Đại học Kinh tế HCM - Kinh doanh Quốc tế"}]},
    ]

    for data in candidates_data:
        c = Candidate(**data)
        db.add(c)
    db.commit()

    keywords = [
        StandardKeyword(keyword="React", category="Frontend"),
        StandardKeyword(keyword="TypeScript", category="Frontend"),
        StandardKeyword(keyword="Python", category="Backend"),
        StandardKeyword(keyword="FastAPI", category="Backend"),
        StandardKeyword(keyword="PostgreSQL", category="Database"),
        StandardKeyword(keyword="Docker", category="DevOps"),
        StandardKeyword(keyword="Kubernetes", category="DevOps"),
        StandardKeyword(keyword="AWS", category="Cloud"),
        StandardKeyword(keyword="HRBP", category="HR"),
        StandardKeyword(keyword="Agile/Scrum", category="Management"),
    ]
    db.add_all(keywords)
    db.commit()

    print("✅ Seed data created successfully")
