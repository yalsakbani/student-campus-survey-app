# Yara Alsakbani - agent.py
# LangGraph-powered AI agent for my Student Survey system that interprets natural language requests,
    # decides which survey operations to perform, and returns conversational responses.
# Exposes a FastAPI endpoint for the React frontend to call.

import os
import json
from datetime import date
from typing import Optional, TypedDict
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_anthropic import ChatAnthropic
from langgraph.graph import StateGraph, END
from sqlmodel import SQLModel, Field, Session, select, create_engine

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")

# Database
engine = create_engine(DATABASE_URL)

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

# LLM 
llm = ChatAnthropic(model="claude-sonnet-4-5", api_key=ANTHROPIC_API_KEY)

# Tool functions (called directly, no HTTP) 
def tool_list_surveys() -> list:
    with Session(engine) as session:
        surveys = session.exec(select(StudentSurvey)).all()
        return [s.model_dump() for s in surveys]

def tool_get_survey_by_id(survey_id: int) -> dict:
    with Session(engine) as session:
        survey = session.get(StudentSurvey, survey_id)
        if not survey:
            return {"error": f"Survey {survey_id} not found"}
        return survey.model_dump()

def tool_search_surveys(first_name=None, last_name=None, liked_most=None, recommendation_likelihood=None) -> list:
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
        return [s.model_dump() for s in results]

def tool_create_survey(first_name, last_name, street_address, city, state, zip_code,
                       telephone, email, date_of_survey, liked_most, interested_through,
                       recommendation_likelihood, additional_comments=None) -> dict:
    with Session(engine) as session:
        survey = StudentSurvey(
            first_name=first_name, last_name=last_name, street_address=street_address,
            city=city, state=state, zip_code=zip_code, telephone=telephone, email=email,
            date_of_survey=date.fromisoformat(date_of_survey),
            liked_most=liked_most, interested_through=interested_through,
            recommendation_likelihood=recommendation_likelihood,
            additional_comments=additional_comments
        )
        session.add(survey)
        session.commit()
        session.refresh(survey)
        return survey.model_dump()

def tool_update_survey(survey_id: int, updates: dict) -> dict:
    with Session(engine) as session:
        survey = session.get(StudentSurvey, survey_id)
        if not survey:
            return {"error": f"Survey {survey_id} not found"}
        for key, value in updates.items():
            if hasattr(survey, key) and value is not None:
                if key == "date_of_survey" and isinstance(value, str):
                    value = date.fromisoformat(value)
                setattr(survey, key, value)
        session.add(survey)
        session.commit()
        session.refresh(survey)
        return survey.model_dump()

def tool_delete_survey(survey_id: int = None, id: int = None) -> dict:
    actual_id = survey_id or id
    if not actual_id:
        return {"error": "No survey ID provided"}
    with Session(engine) as session:
        survey = session.get(StudentSurvey, actual_id)
        if not survey:
            return {"error": f"Survey {actual_id} not found"}
        session.delete(survey)
        session.commit()
        return {"message": f"Survey {actual_id} deleted successfully"}

def call_tool(tool_name: str, arguments: dict):
    try:
        if tool_name == "list_surveys":
            return tool_list_surveys()
        elif tool_name == "get_survey_by_id":
            return tool_get_survey_by_id(**arguments)
        elif tool_name == "search_surveys":
            return tool_search_surveys(**arguments)
        elif tool_name == "create_survey":
            return tool_create_survey(**arguments)
        elif tool_name == "update_survey":
            return tool_update_survey(**arguments)
        elif tool_name == "delete_survey":
            return tool_delete_survey(**arguments)
        else:
            return {"error": f"Unknown tool: {tool_name}"}
    except Exception as e:
        return {"error": str(e)}

# Agent State
class AgentState(TypedDict):
    user_message: str
    conversation_history: list
    intent: Optional[str]
    draft_survey: Optional[dict]
    target_survey_id: Optional[int]
    pending_confirmation: Optional[str]
    response: Optional[str]
    _parsed: Optional[dict]

# System prompt
SYSTEM_PROMPT = """You are an AI assistant for a Student Survey system at a university.
You help users create, read, update, and delete student campus survey records.

Survey fields:
- first_name, last_name
- street_address, city, state, zip_code
- telephone, email
- date_of_survey (YYYY-MM-DD)
- liked_most (comma-separated: students, campus, atmosphere, dorms, sports, other)
- interested_through (friends, television, internet, other)
- recommendation_likelihood (Very Likely, Likely, Unlikely)
- additional_comments (optional)

You MUST respond with a JSON object only. No prose, no markdown, just raw JSON.

JSON structure:
{
  "intent": "create|read|update|delete|confirm|cancel|unclear",
  "tool_to_call": "list_surveys|get_survey_by_id|search_surveys|create_survey|update_survey|delete_survey|null",
  "tool_arguments": {},
  "draft_survey": {},
  "missing_fields": [],
  "needs_confirmation": false,
  "confirmation_type": "create|update|delete|null",
  "response_to_user": "your natural language response here"
}

Rules:
- For READ requests like "show all surveys" or "list surveys": set tool_to_call to "list_surveys" with tool_arguments {}
- For searches like "find John Doe": set tool_to_call to "search_surveys" with appropriate arguments
- For DELETE: search first if no ID given, show record, set needs_confirmation to true. When user confirms, call delete_survey with {"survey_id": <the id as integer>}
- For CREATE: extract fields, ask for missing ones, set needs_confirmation to true before creating
- For UPDATE: find record first, set needs_confirmation to true before updating
- If user confirms a pending action (says yes/confirm/ok/proceed): execute the actual tool call
- needs_confirmation means you are ABOUT TO do a write/delete but want user approval first
- If needs_confirmation is false and tool_to_call is set, the tool WILL be called immediately"""

async def understand_intent(state: AgentState) -> AgentState:
    history_text = "\n".join([f"{m['role']}: {m['content']}" for m in state["conversation_history"][:-1]])

    prompt = f"""{SYSTEM_PROMPT}

Conversation history:
{history_text}

Current user message: {state['user_message']}
Current draft survey (if any): {json.dumps(state.get('draft_survey') or {})}
Pending confirmation (if any): {state.get('pending_confirmation') or 'none'}

Respond with JSON only:"""

    response = await llm.ainvoke([{"role": "user", "content": prompt}])

    try:
        text = response.content.strip()
        if "```" in text:
            parts = text.split("```")
            for part in parts:
                part = part.strip()
                if part.startswith("json"):
                    part = part[4:].strip()
                if part.startswith("{"):
                    text = part
                    break
        parsed = json.loads(text)
    except Exception:
        parsed = {
            "intent": "unclear",
            "tool_to_call": None,
            "tool_arguments": {},
            "draft_survey": None,
            "missing_fields": None,
            "needs_confirmation": False,
            "confirmation_type": None,
            "response_to_user": response.content
        }

    return {
        **state,
        "intent": parsed.get("intent"),
        "draft_survey": parsed.get("draft_survey") or state.get("draft_survey"),
        "response": parsed.get("response_to_user"),
        "_parsed": parsed
    }

async def execute_tools(state: AgentState) -> AgentState:
    parsed = state.get("_parsed") or {}
    tool_name = parsed.get("tool_to_call")
    tool_args = parsed.get("tool_arguments") or {}
    needs_confirmation = parsed.get("needs_confirmation", False)

    if needs_confirmation:
        return {
            **state,
            "pending_confirmation": parsed.get("confirmation_type"),
            "response": parsed.get("response_to_user")
        }

    if tool_name and tool_name != "null":
        result = call_tool(tool_name, tool_args)

        format_prompt = f"""The tool '{tool_name}' returned: {json.dumps(result, default=str)}

The user asked: {state['user_message']}

Write a friendly, conversational response:
- List of surveys: show each one with id, full name, date, liked_most, recommendation
- Single survey: show all details nicely
- Success message: confirm what was done
- Error: explain clearly
Keep it concise."""

        format_response = await llm.ainvoke([{"role": "user", "content": format_prompt}])

        target_id = None
        if isinstance(result, dict) and "id" in result:
            target_id = result["id"]
        elif isinstance(result, list) and len(result) == 1 and "id" in result[0]:
            target_id = result[0]["id"]

        return {
            **state,
            "target_survey_id": target_id or state.get("target_survey_id"),
            "response": format_response.content,
            "pending_confirmation": None,
            "draft_survey": None if tool_name == "create_survey" else state.get("draft_survey")
        }

    return state

def should_execute_tools(state: AgentState) -> str:
    parsed = state.get("_parsed") or {}
    tool_name = parsed.get("tool_to_call")
    if tool_name and tool_name != "null":
        return "execute"
    return "end"

# Build the graph
workflow = StateGraph(AgentState)
workflow.add_node("understand", understand_intent)
workflow.add_node("execute", execute_tools)
workflow.set_entry_point("understand")
workflow.add_conditional_edges("understand", should_execute_tools, {
    "execute": "execute",
    "end": END
})
workflow.add_edge("execute", END)
graph = workflow.compile()

# FastAPI wrapper
app = FastAPI(title="Survey Agent")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    message: str
    conversation_history: list = []
    draft_survey: Optional[dict] = None
    pending_confirmation: Optional[str] = None
    target_survey_id: Optional[int] = None

@app.post("/agent/query")
async def query_agent(request: QueryRequest):
    history_with_current = request.conversation_history + [{"role": "user", "content": request.message}]

    state = {
        "user_message": request.message,
        "conversation_history": history_with_current,
        "intent": None,
        "draft_survey": request.draft_survey,
        "target_survey_id": request.target_survey_id,
        "pending_confirmation": request.pending_confirmation,
        "response": None,
        "_parsed": {}
    }

    result = await graph.ainvoke(state)
    response_text = result.get("response", "I'm sorry, I didn't understand that.")
    updated_history = history_with_current + [{"role": "assistant", "content": response_text}]

    return {
        "response": response_text,
        "intent": result.get("intent"),
        "draft_survey": result.get("draft_survey"),
        "pending_confirmation": result.get("pending_confirmation"),
        "target_survey_id": result.get("target_survey_id"),
        "conversation_history": updated_history
    }

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)