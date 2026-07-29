from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.dependencies.auth import get_current_user
from app.schemas.prediction import AssessmentRequest, AssessmentResponse, PredictionHistoryItem
from app.services.patient_context_service import get_patient_clinical_context, format_patient_context_str
from app.services.clinical_graph import clinical_agent
from app.config import settings
from supabase import create_client, Client

router = APIRouter(prefix="/predict", tags=["Disease Prediction"])

def get_supabase_client(token: str) -> Client:
    """Initialize a Supabase client scoped with the user's JWT bearer token."""
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    if token:
        client.postgrest.auth(token)
    return client

@router.post("/assessment", response_model=AssessmentResponse)
def run_disease_assessment(
    request: AssessmentRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["user_id"]
    token = current_user["raw_token"]
    
    try:
        supabase = get_supabase_client(token)
        
        # 1. Fetch Patient Clinical Context
        context_dict = get_patient_clinical_context(supabase, user_id)
        context_str = format_patient_context_str(context_dict)
        
        # 2. Invoke LangGraph Clinical Assessment Agent
        initial_state = {
            "request": request,
            "patient_context_str": context_str,
            "is_emergency": False,
            "emergency_flags": [],
            "final_response": None
        }
        
        graph_output = clinical_agent.invoke(initial_state)
        response: AssessmentResponse = graph_output["final_response"]
        
        # 3. Persist prediction to Supabase
        if response and response.primary_diagnoses:
            top_diagnosis = response.primary_diagnoses[0]
            
            # Map urgency level to Supabase prediction record
            db_record = {
                "user_id": user_id,
                "predicted_disease": top_diagnosis.condition_name,
                "confidence_score": round(top_diagnosis.confidence_pct / 100.0, 4),
                "model_version": "healthsphere-langgraph-v1.0",
                "shap_values": {
                    "icd10": top_diagnosis.icd10_code,
                    "urgency": response.urgency_level,
                    "key_factors": [f.model_dump() for f in response.key_factors],
                    "patient_summary": response.patient_summary,
                    "precautions": response.precautions,
                    "specialist": response.recommended_specialist,
                    "diagnoses": [d.model_dump() for d in response.primary_diagnoses]
                }
            }
            
            # Insert into disease_predictions table
            res = supabase.table("disease_predictions").insert(db_record).execute()
            if res.data and len(res.data) > 0:
                response.id = str(res.data[0].get("id"))
                
        return response
        
    except Exception as e:
        print(f"Error executing disease assessment: {str(e)}")
        # If DB insertion or auth error in dev, return generated response gracefully
        if 'response' in locals() and response:
            return response
            
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to execute disease prediction assessment: {str(e)}"
        )

@router.get("/history", response_model=List[PredictionHistoryItem])
def get_prediction_history(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    token = current_user["raw_token"]
    
    try:
        supabase = get_supabase_client(token)
        res = supabase.table("disease_predictions").select("*").eq("user_id", user_id).order("created_at", desc=True).limit(20).execute()
        
        history = []
        if res.data:
            for item in res.data:
                shap = item.get("shap_values") or {}
                urgency = shap.get("urgency", "routine")
                factors = shap.get("key_factors", [])
                symptom_names = [f.get("feature_name", "") for f in factors if f.get("feature_name")]
                
                history.append(
                    PredictionHistoryItem(
                        id=str(item.get("id")),
                        predicted_disease=item.get("predicted_disease", "Unknown"),
                        confidence_score=round(float(item.get("confidence_score", 0.0)) * 100, 1),
                        urgency_level=urgency,
                        symptoms=symptom_names if symptom_names else ["Logged Symptoms"],
                        created_at=str(item.get("created_at", ""))
                    )
                )
                
        return history
    except Exception as e:
        print(f"Error fetching prediction history: {str(e)}")
        return []
