from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = "postgresql+psycopg://root:root@localhost:5432/sofclimb"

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
