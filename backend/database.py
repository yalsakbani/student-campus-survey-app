# Yara Alsakbani - database.py
# Sets up the SQLModel database engine and session for the Student Survey application.

import os
from sqlmodel import create_engine, Session, SQLModel

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "mysql+pymysql://admin:password@localhost:3306/surveydb"
)

engine = create_engine(DATABASE_URL, echo=True)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
