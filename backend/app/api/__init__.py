from fastapi import APIRouter
from app.api.admin.router import admin_router
from app.api.routers.router import v1_router

api_router = APIRouter()


# merge all apis here under one api router
api_router.include_router(admin_router, prefix="/admin")
api_router.include_router(v1_router)
