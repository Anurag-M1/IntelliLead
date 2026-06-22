from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.conversations import router as conversations_router
from app.api.v1.documents import router as documents_router
from app.api.v1.tickets import router as tickets_router
from app.api.v1.appointments import router as appointments_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.ai_settings import router as settings_router
from app.api.v1.whatsapp import router as whatsapp_router
from app.api.v1.security import router as security_router

api_router = APIRouter()
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(users_router, prefix="/users", tags=["users"])
api_router.include_router(conversations_router, prefix="/conversations", tags=["conversations"])
api_router.include_router(documents_router, prefix="/documents", tags=["documents"])
api_router.include_router(tickets_router, prefix="/tickets", tags=["tickets"])
api_router.include_router(appointments_router, prefix="/appointments", tags=["appointments"])
api_router.include_router(analytics_router, prefix="/analytics", tags=["analytics"])
api_router.include_router(settings_router, prefix="/ai-settings", tags=["ai-settings"])
api_router.include_router(whatsapp_router, prefix="/whatsapp", tags=["whatsapp"])
api_router.include_router(security_router, prefix="/security", tags=["security"])
