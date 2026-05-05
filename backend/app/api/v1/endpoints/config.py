from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.models import User, UserRole, SystemConfig, StandardKeyword
from app.schemas.schemas import ConfigUpdate, ConfigOut, KeywordCreate, KeywordOut

router = APIRouter()

_it_admin = require_roles(UserRole.IT_ADMIN, UserRole.ADMIN)
_hr_manager = require_roles(UserRole.HR_MANAGER, UserRole.ADMIN)

DEFAULT_CONFIGS = [
    ("session_timeout_minutes", "15", "Thời gian tự động đăng xuất (phút)"),
    ("max_upload_size_mb", "5", "Kích thước file tối đa (MB)"),
    ("max_bulk_upload", "10", "Số file tối đa mỗi lần upload hàng loạt"),
    ("cv_retention_months", "24", "Thời gian lưu trữ CV (tháng)"),
    ("backup_enabled", "true", "Bật tự động backup hàng ngày"),
    ("maintenance_mode", "false", "Chế độ bảo trì hệ thống"),
]


def ensure_defaults(db: Session):
    for key, value, desc in DEFAULT_CONFIGS:
        if not db.query(SystemConfig).filter(SystemConfig.key == key).first():
            db.add(SystemConfig(key=key, value=value, description=desc))
    db.commit()


@router.get("/", response_model=list[ConfigOut])
def list_configs(db: Session = Depends(get_db), _: User = Depends(_it_admin)):
    ensure_defaults(db)
    return db.query(SystemConfig).order_by(SystemConfig.key).all()


@router.put("/{key}", response_model=ConfigOut)
def update_config(key: str, body: ConfigUpdate, db: Session = Depends(get_db),
                  current_user: User = Depends(_it_admin)):
    cfg = db.query(SystemConfig).filter(SystemConfig.key == key).first()
    if not cfg:
        raise HTTPException(status_code=404, detail="Cấu hình không tồn tại")
    cfg.value = body.value
    cfg.updated_by_id = current_user.id
    db.commit()
    db.refresh(cfg)
    return cfg


@router.get("/keywords/", response_model=list[KeywordOut])
def list_keywords(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(StandardKeyword).order_by(StandardKeyword.keyword).all()


@router.post("/keywords/", response_model=KeywordOut, status_code=201)
def create_keyword(body: KeywordCreate, db: Session = Depends(get_db), current_user: User = Depends(_hr_manager)):
    kw = StandardKeyword(keyword=body.keyword, category=body.category, created_by_id=current_user.id)
    db.add(kw)
    db.commit()
    db.refresh(kw)
    return kw


@router.delete("/keywords/{keyword_id}", status_code=204)
def delete_keyword(keyword_id: int, db: Session = Depends(get_db), _: User = Depends(_hr_manager)):
    kw = db.query(StandardKeyword).filter(StandardKeyword.id == keyword_id).first()
    if not kw:
        raise HTTPException(status_code=404, detail="Không tìm thấy từ khóa")
    db.delete(kw)
    db.commit()
