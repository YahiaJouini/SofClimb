from pydantic import BaseModel, Field

from app.schemas.hr.skill import HRSkillOut, SkillCreate


class AIGenerateRequest(BaseModel):
    domain: str = Field(..., min_length=2, max_length=100)
    count: int = Field(..., ge=1, le=50)
    target_category_id: int | None = None


class GeneratedSkill(BaseModel):
    name: str
    category_id: int
    category_name: str
    justification: str


class AIGenerateResponse(BaseModel):
    generated: list[GeneratedSkill]
    discarded_count: int


class BulkSkillCreate(BaseModel):
    skills: list[SkillCreate] = Field(..., min_length=1)


class BulkSkillError(BaseModel):
    name: str
    reason: str


class BulkSkillCreateResponse(BaseModel):
    created: list[HRSkillOut]
    failed: list[BulkSkillError]
