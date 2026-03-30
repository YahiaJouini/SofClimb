from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import get_current_user
from app.database.database import get_session
from app.database.models.user import User
from app.schemas.profiles import ProfileOut, ProfileUpdate
from app.schemas.skills import EmployeeSkillCreate, EmployeeSkillUpdate, UserSkillOut
from app.services.profile import ProfileService
from app.services.skill import SkillService

router = APIRouter()


async def get_profile_service(db: AsyncSession = Depends(get_session)) -> ProfileService:
    return ProfileService(db)


async def get_skill_service(db: AsyncSession = Depends(get_session)) -> SkillService:
    return SkillService(db)


@router.get("/", response_model=ProfileOut)
async def get_my_profile(
    current_user: User = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
):
    profile = await service.get_profile_by_user_id(current_user.id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.patch("/", response_model=ProfileOut)
async def update_my_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    service: ProfileService = Depends(get_profile_service),
):
    profile = await service.update_profile(current_user.id, payload)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.get("/skills", response_model=list[UserSkillOut])
async def get_my_skills(
    current_user: User = Depends(get_current_user),
    service: SkillService = Depends(get_skill_service),
):
    rows = await service.get_user_skills(current_user.id)
    if rows is None:
        raise HTTPException(status_code=404, detail="Profile not found")

    return [
        UserSkillOut(
            skill_id=row.skill_id,
            skill_name=row.skill.name,
            category=row.skill.category.value,
            proficiency_level=row.proficiency_level,
        )
        for row in rows
    ]


@router.post("/skills", response_model=UserSkillOut)
async def add_my_skill(
    payload: EmployeeSkillCreate,
    current_user: User = Depends(get_current_user),
    profile_service: ProfileService = Depends(get_profile_service),
    skill_service: SkillService = Depends(get_skill_service),
):
    profile = await profile_service.get_profile_by_user_id(current_user.id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")

    try:
        row = await skill_service.add_user_skill(current_user.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if row is None:
        raise HTTPException(status_code=404, detail="Skill not found")

    return UserSkillOut(
        skill_id=row.skill_id,
        skill_name=row.skill.name,
        category=row.skill.category.value,
        proficiency_level=row.proficiency_level,
    )


@router.put("/skills/{skill_id}", response_model=UserSkillOut)
async def update_my_skill(
    skill_id: int,
    payload: EmployeeSkillUpdate,
    current_user: User = Depends(get_current_user),
    service: SkillService = Depends(get_skill_service),
):
    row = await service.update_proficiency(
        current_user.id, skill_id, payload.proficiency_level
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Skill relation not found")

    return UserSkillOut(
        skill_id=row.skill_id,
        skill_name=row.skill.name,
        category=row.skill.category.value,
        proficiency_level=row.proficiency_level,
    )


@router.delete("/skills/{skill_id}")
async def delete_my_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    service: SkillService = Depends(get_skill_service),
):
    deleted = await service.delete_user_skill(current_user.id, skill_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    if deleted is False:
        raise HTTPException(status_code=404, detail="Skill relation not found")
    return {"message": "Skill removed"}
