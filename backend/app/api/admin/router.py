from fastapi import APIRouter
from . import users


admin_router = APIRouter()

# merge admin routers with prefixes
admin_router.include_router(users.router, prefix="/users", tags=["Admin: Users"])
