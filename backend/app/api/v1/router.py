from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, positions, candidates, cv, interviews, dashboard, audit, config

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(positions.router, prefix="/positions", tags=["Positions"])
api_router.include_router(candidates.router, prefix="/candidates", tags=["Candidates"])
api_router.include_router(cv.router, prefix="/cv", tags=["CV"])
api_router.include_router(interviews.router, prefix="/interviews", tags=["Interviews"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(audit.router, prefix="/audit", tags=["Audit"])
api_router.include_router(config.router, prefix="/config", tags=["Config"])
