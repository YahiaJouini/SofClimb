from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str


class UserOut(UserBase):
    id: str

    # This is the "Magic" line for SQLAlchemy integration
    model_config = ConfigDict(from_attributes=True)
