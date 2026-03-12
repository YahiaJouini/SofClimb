from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from db.connection import get_db
from db import models, schemas

app = FastAPI()


@app.post("/users", response_model=schemas.UserRead)
def create_user(data: schemas.UserCreate, db: Session = Depends(get_db)):
    user = models.User(**data.model_dump())
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@app.get("/users",response_model=list[schemas.UserRead])
def get_users(db:Session=Depends(get_db)):
    stmt = select(models.User)
    #extract orm objects from the resutls
    users= db.execute(stmt).scalars().all()
    return users
