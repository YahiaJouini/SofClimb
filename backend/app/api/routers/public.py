from fastapi import APIRouter

from . import skill 
public_router = APIRouter()

public_router.include_router(skill.router, prefix="/skills", tags=["Public Skills"])