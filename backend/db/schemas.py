from pydantic import BaseModel,EmailStr

class UserCreate(BaseModel):
    name:str
    email:EmailStr

class UserRead(BaseModel):
    name:str
    model_config = {"from_attributes":True}