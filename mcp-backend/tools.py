# Yara Alsakbani - tools.py 
# Exposes the Student Survey CRUD operations as AI-callable tools using FastMCP, 
    # allowing the AI agent to create, read, update, and delete survey records.

import os
from datetime import date
from typing import Optional
from dotenv import load_dotenv
from sqlmodel import SQLModel, Field, Session, select, create_engine
from fastmcp import FastMCP

load_dotenv()

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

# Inline models (so this service is self-contained)
class StudentSurvey(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    first_name: str
    last_name: str
    street_address: str
    city: str
    state: str
    zip_code: str
    telephone: str
    email: str
    date_of_survey: date
    liked_most: str
    interested_through: str
    recommendation_likelihood: str
    additional_comments: Optional[str] = None

# MCP App
mcp = FastMCP("Student Survey Tools")

@mcp.tool()
def list_surveys() -> list:
    """Return all student surveys in the database"""
    with Session(engine) as session:
        surveys = session.exec(select(StudentSurvey)).all()
        return [s.dict() for s in surveys]

@mcp.tool()
def get_survey_by_id(survey_id: int) -> dict:
    """Get a single survey by its numeric ID"""
    with Session(engine) as session:
        survey = session.get(StudentSurvey, survey_id)
        if not survey:
            return {"error": f"Survey with id {survey_id} not found"}
        return survey.dict()

@mcp.tool()
def search_surveys(first_name: Optional[str] = None, last_name: Optional[str] = None, liked_most: Optional[str] = None, recommendation_likelihood: Optional[str] = None) -> list:
    """
    Search surveys by optional filters: first_name, last_name, liked_most (substring),
    or recommendation_likelihood (Very Likely/Likely/Unlikely)
    """
    with Session(engine) as session:
        results = session.exec(select(StudentSurvey)).all()
        if first_name:
            results = [s for s in results if first_name.lower() in s.first_name.lower()]
        if last_name:
            results = [s for s in results if last_name.lower() in s.last_name.lower()]
        if liked_most:
            results = [s for s in results if liked_most.lower() in s.liked_most.lower()]
        if recommendation_likelihood:
            results = [s for s in results if recommendation_likelihood.lower() in s.recommendation_likelihood.lower()]
        return [s.dict() for s in results]

@mcp.tool()
def create_survey(
    first_name: str,
    last_name: str,
    street_address: str,
    city: str,
    state: str,
    zip_code: str,
    telephone: str,
    email: str,
    date_of_survey: str,  # YYYY-MM-DD
    liked_most: str,
    interested_through: str,
    recommendation_likelihood: str,
    additional_comments: Optional[str] = None
) -> dict:
    """
    Create a new student survey record. date_of_survey must be in YYYY-MM-DD format
    liked_most is a comma-separated string, like 'students,campus,sports'
    interested_through is one of: friends, television, internet, other
    recommendation_likelihood is one of: Very Likely, Likely, Unlikely
    """
    with Session(engine) as session:
        survey = StudentSurvey(
            first_name=first_name,
            last_name=last_name,
            street_address=street_address,
            city=city,
            state=state,
            zip_code=zip_code,
            telephone=telephone,
            email=email,
            date_of_survey=date.fromisoformat(date_of_survey),
            liked_most=liked_most,
            interested_through=interested_through,
            recommendation_likelihood=recommendation_likelihood,
            additional_comments=additional_comments
        )
        session.add(survey)
        session.commit()
        session.refresh(survey)
        return survey.dict()

@mcp.tool()
def update_survey(survey_id: int, updates: dict) -> dict:
    """
    Update an existing survey by ID. Pass only the fields to be changed in the
    updates dict. For example, {"recommendation_likelihood": "Likely"}
    """
    with Session(engine) as session:
        survey = session.get(StudentSurvey, survey_id)
        if not survey:
            return {"error": f"Survey with id {survey_id} not found"}
        for key, value in updates.items():
            if hasattr(survey, key) and value is not None:
                if key == "date_of_survey" and isinstance(value, str):
                    value = date.fromisoformat(value)
                setattr(survey, key, value)
        session.add(survey)
        session.commit()
        session.refresh(survey)
        return survey.dict()

@mcp.tool()
def delete_survey(survey_id: int) -> dict:
    """Delete a survey by its numeric ID. Returns confirmation message."""
    with Session(engine) as session:
        survey = session.get(StudentSurvey, survey_id)
        if not survey:
            return {"error": f"Survey with id {survey_id} not found"}
        session.delete(survey)
        session.commit()
        return {"message": f"Survey {survey_id} deleted successfully"}

if __name__ == "__main__":
    mcp.run(transport="sse", host="0.0.0.0", port=8001)