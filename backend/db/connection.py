from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from core.config import get_env


DATABASE_URL = get_env("DATABASE_URL")

if not DATABASE_URL:
    raise Exception("No DATABASE URL")

#create main connection interface
engine = create_engine(DATABASE_URL,echo=True)

#create the db session
SessionLocal = sessionmaker(bind=engine,autoflush=False)


#parent base for all SQLAlchemy models
class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
