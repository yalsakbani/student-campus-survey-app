# Yara Alsakbani - main.py
# FastAPI REST API for the Student Survey application. Provides CRUD endpoints for managing survey data.

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List

from database import create_db_and_tables, get_session
from models import StudentSurvey, StudentSurveyCreate, StudentSurveyRead, StudentSurveyUpdate

app = FastAPI(title="Student Survey API", version="1.0.0")

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# Health check
@app.get("/health")
def health():
    return {"status": "ok"}

# CREATE
@app.post("/surveys/", response_model=StudentSurveyRead, status_code=201)
def create_survey(survey: StudentSurveyCreate, session: Session = Depends(get_session)):
    db_survey = StudentSurvey.from_orm(survey)
    session.add(db_survey)
    session.commit()
    session.refresh(db_survey)
    return db_survey

# READ ALL
@app.get("/surveys/", response_model=List[StudentSurveyRead])
def get_surveys(session: Session = Depends(get_session)):
    surveys = session.exec(select(StudentSurvey)).all()
    return surveys

# READ ONE
@app.get("/surveys/{survey_id}", response_model=StudentSurveyRead)
def get_survey(survey_id: int, session: Session = Depends(get_session)):
    survey = session.get(StudentSurvey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    return survey

# UPDATE
@app.put("/surveys/{survey_id}", response_model=StudentSurveyRead)
def update_survey(survey_id: int, survey_update: StudentSurveyUpdate, session: Session = Depends(get_session)):
    survey = session.get(StudentSurvey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    survey_data = survey_update.dict(exclude_unset=True)
    for key, value in survey_data.items():
        setattr(survey, key, value)
    session.add(survey)
    session.commit()
    session.refresh(survey)
    return survey

# DELETE 
@app.delete("/surveys/{survey_id}", status_code=204)
def delete_survey(survey_id: int, session: Session = Depends(get_session)):
    survey = session.get(StudentSurvey, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    session.delete(survey)
    session.commit()
    return None
