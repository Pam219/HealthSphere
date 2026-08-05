from fastapi import APIRouter, Depends, HTTPException, status
from app.dependencies.auth import get_current_user
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_agent import generate_chat_response
from app.services.patient_context_service import get_patient_clinical_context, format_patient_context_str
from app.config import settings
from supabase import create_client, Client

router = APIRouter(prefix="/chat", tags=["AI Health Companion"])

def get_supabase_client(token: str) -> Client:
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    if token:
        client.postgrest.auth(token)
    return client

@router.post("/message", response_model=ChatResponse)
def send_chat_message(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Receives chat conversation history, fetches user clinical profile context,
    and returns assistant reply.
    """
    user_id = current_user.get("user_id")
    token = current_user.get("raw_token")
    
    patient_context_str = ""
    if user_id and token:
        try:
            supabase = get_supabase_client(token)
            context_dict = get_patient_clinical_context(supabase, user_id)
            patient_context_str = format_patient_context_str(context_dict)
        except Exception as e:
            print(f"Non-fatal warning fetching patient context in chat router: {e}")
            
    response = generate_chat_response(request.messages, patient_context_str=patient_context_str)
    return response
