# Yara Alsakbani - models.py
# Defines the StudentSurvey data model used for database persistence and API validation.

from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import date

class StudentSurveyBase(SQLModel):
    first_name: str
    last_name: str
    street_address: str
    city: str
    state: str
    zip_code: str
    telephone: str
    email: str
    date_of_survey: date

    # What they liked most (comma-separated selections)
    liked_most: str  # e.g. "students,campus,sports"

    # How they heard about the university
    interested_through: str  # e.g. "friends" | "television" | "internet" | "other"

    # Likelihood of recommending
    recommendation_likelihood: str  # "Very Likely" | "Likely" | "Unlikely"

    # Optional additional comments
    additional_comments: Optional[str] = None

class StudentSurvey(StudentSurveyBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)

class StudentSurveyCreate(StudentSurveyBase):
    pass

class StudentSurveyRead(StudentSurveyBase):
    id: int

class StudentSurveyUpdate(SQLModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    street_address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    telephone: Optional[str] = None
    email: Optional[str] = None
    date_of_survey: Optional[date] = None
    liked_most: Optional[str] = None
    interested_through: Optional[str] = None
    recommendation_likelihood: Optional[str] = None
    additional_comments: Optional[str] = None
