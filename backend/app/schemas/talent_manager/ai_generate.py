from pydantic import BaseModel, Field

from app.schemas.talent_manager.skill import TMSkillOut, SkillCreate


class AIGenerateRequest(BaseModel):
    category_id: int = Field(...)
    count: int = Field(..., ge=1, le=50)
    description: str | None = Field(None, max_length=500)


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
    created: list[TMSkillOut]
    failed: list[BulkSkillError]
