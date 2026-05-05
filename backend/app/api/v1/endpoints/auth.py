from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.security import verify_password, create_access_token
from app.core.deps import get_current_user
from app.models.models import User
from app.schemas.schemas import LoginRequest, TokenResponse, UserOut
from app.services import audit as audit_svc

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == body.username).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Tài khoản hoặc mật khẩu không chính xác")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Tài khoản không còn hoạt động. Vui lòng liên hệ Quản trị viên")

    user.last_login = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    audit_svc.log(db, "LOGIN", user_id=user.id, entity_type="user", entity_id=user.id,
                  description=f"Đăng nhập thành công", ip_address=request.client.host if request.client else None)

    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/logout")
def logout(request: Request, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    audit_svc.log(db, "LOGOUT", user_id=current_user.id, entity_type="user", entity_id=current_user.id,
                  description="Đăng xuất", ip_address=request.client.host if request.client else None)
    return {"message": "Đăng xuất thành công"}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
