import os
import json
from typing import TypedDict, List, Optional
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, END
from app.config import settings
from app.schemas.prediction import (
    AssessmentRequest,
    AssessmentResponse,
    DiagnosisItem,
    FeatureImpact
)
from app.services.triage_service import check_emergency_triage, generate_emergency_response

# Define LangGraph State
class AssessmentState(TypedDict):
    request: AssessmentRequest
    patient_context_str: str
    is_emergency: bool
    emergency_flags: List[str]
    final_response: Optional[AssessmentResponse]

def triage_node(state: AssessmentState) -> AssessmentState:
    """Node 1: Evaluates emergency red flags."""
    req = state["request"]
    is_emergency, flags = check_emergency_triage(req)
    
    if is_emergency:
        resp = generate_emergency_response(flags)
        return {
            **state,
            "is_emergency": True,
            "emergency_flags": flags,
            "final_response": resp
        }
    
    return {
        **state,
        "is_emergency": False,
        "emergency_flags": []
    }

def route_triage(state: AssessmentState) -> str:
    """Conditional Edge: Short-circuit if emergency red flag detected."""
    if state.get("is_emergency"):
        return "end"
    return "diagnosis"

def diagnosis_node(state: AssessmentState) -> AssessmentState:
    """Node 2: LangChain Clinical Differential Diagnosis reasoning node."""
    req = state["request"]
    context_str = state.get("patient_context_str", "")
    
    # Formulate combined symptom query
    symptoms_list = []
    if req.symptoms_text:
        symptoms_list.append(f"Freeform Symptoms: {req.symptoms_text}")
    if req.selected_symptoms:
        selected_str = ", ".join([f"{s.name} (Severity: {s.severity}, Duration: {s.duration_days} days)" for s in req.selected_symptoms if s.name])
        symptoms_list.append(f"Selected Symptoms: {selected_str}")
    if req.additional_notes:
        symptoms_list.append(f"Additional Notes: {req.additional_notes}")
        
    symptoms_input = "\n".join(symptoms_list) if symptoms_list else "General fatigue and feeling unwell."
    
    prompt = f"""You are an elite Clinical Diagnostic AI Assistant powering HealthSphere AI.
Analyze the user's reported symptoms alongside their medical history context, and generate a comprehensive differential diagnosis and clinical triage assessment.

### Patient Profile & Clinical Context:
{context_str}

### User Reported Symptoms:
{symptoms_input}

### Directives:
1. Provide 2 to 4 plausible Differential Diagnoses with confidence percentages (total max 100%), ICD-10 codes, clinical severity ('mild', 'moderate', 'severe', 'critical'), and clear clinical rationales.
2. Provide key symptom impact factors ('positive' or 'negative') explaining which symptoms contributed to the probability calculation.
3. Classify urgency level: 'urgent', 'routine', or 'self_care'.
4. Recommend the exact medical specialist (e.g., 'Cardiologist', 'Neurologist', 'General Practitioner', 'Gastroenterologist').
5. Provide 2-3 follow-up clarifying questions to refine the diagnosis.
6. Provide an empathetic, non-diagnostic educational patient summary.
7. Provide 3-4 actionable safety precautions and next steps.

You MUST respond strictly with a valid JSON object matching this schema:
{{
  "urgency_level": "urgent" | "routine" | "self_care",
  "primary_diagnoses": [
    {{
      "condition_name": "string",
      "icd10_code": "string",
      "confidence_pct": float,
      "severity": "mild" | "moderate" | "severe" | "critical",
      "clinical_rationale": "string"
    }}
  ],
  "key_factors": [
    {{
      "feature_name": "string",
      "impact": "positive" | "negative",
      "significance": "string"
    }}
  ],
  "recommended_specialist": "string",
  "follow_up_questions": ["string"],
  "patient_summary": "string",
  "precautions": ["string"]
}}
"""

    response_payload = None
    
    # Try calling LangChain LLM if API keys are configured
    gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
    openai_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
    
    if gemini_key:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=gemini_key,
                temperature=0.2
            )
            llm_with_structured = llm.with_structured_output(AssessmentResponse)
            response_payload = llm_with_structured.invoke([
                SystemMessage(content="You are a clinical decision support system. Return structured JSON."),
                HumanMessage(content=prompt)
            ])
        except Exception as e:
            print(f"Gemini API invocation attempt error: {str(e)}")
            
    if not response_payload and openai_key:
        try:
            from langchain_openai import ChatOpenAI
            llm = ChatOpenAI(
                model="gpt-4o-mini",
                api_key=openai_key,
                temperature=0.2
            )
            llm_with_structured = llm.with_structured_output(AssessmentResponse)
            response_payload = llm_with_structured.invoke([
                SystemMessage(content="You are a clinical decision support system. Return structured JSON."),
                HumanMessage(content=prompt)
            ])
        except Exception as e:
            print(f"OpenAI API invocation attempt error: {str(e)}")
            
    # Intelligent Clinical Fallback Engine (for development or missing keys)
    if not response_payload:
        response_payload = build_fallback_assessment(req, context_str)
        
    return {
        **state,
        "final_response": response_payload
    }

def build_fallback_assessment(req: AssessmentRequest, context_str: str) -> AssessmentResponse:
    """Generates an intelligent, deterministic clinical fallback assessment for dev environments."""
    input_text = (req.symptoms_text or "").lower()
    selected_names = [s.name.lower() for s in (req.selected_symptoms or [])]
    all_symptoms = " ".join([input_text] + selected_names)
    
    if "headache" in all_symptoms or "migraine" in all_symptoms:
        return AssessmentResponse(
            emergency_flag=False,
            urgency_level="routine",
            primary_diagnoses=[
                DiagnosisItem(
                    condition_name="Migraine Headache",
                    icd10_code="G43.909",
                    confidence_pct=72.0,
                    severity="moderate",
                    clinical_rationale="Reported headache with sensitivity patterns is characteristic of episodic migraine disorder."
                ),
                DiagnosisItem(
                    condition_name="Tension Type Headache",
                    icd10_code="G44.209",
                    confidence_pct=24.0,
                    severity="mild",
                    clinical_rationale="Bilateral pressure sensation aligns with stress-related tension headache."
                )
            ],
            key_factors=[
                FeatureImpact(feature_name="Headache", impact="positive", significance="Primary reported symptom driving diagnostic classification."),
                FeatureImpact(feature_name="Lack of Red Flags", impact="negative", significance="Absence of focal neurological deficits lowers acute stroke probability.")
            ],
            recommended_specialist="Neurologist / Primary Care Physician",
            follow_up_questions=[
                "Is the headache accompanied by nausea or light/sound sensitivity?",
                "Does physical activity aggravate the pain?",
                "How many days per month do these headaches occur?"
            ],
            patient_summary="Your symptoms align with a primary headache disorder such as Migraine or Tension Headache. These are manageable conditions with lifestyle modifications and target medications.",
            precautions=[
                "Rest in a quiet, dark room.",
                "Maintain adequate hydration with water.",
                "Keep a symptom diary to identify trigger factors.",
                "Schedule a routine consult with a primary care physician."
            ]
        )
        
    if "fever" in all_symptoms or "cough" in all_symptoms or "chills" in all_symptoms:
        return AssessmentResponse(
            emergency_flag=False,
            urgency_level="routine",
            primary_diagnoses=[
                DiagnosisItem(
                    condition_name="Acute Viral Upper Respiratory Infection",
                    icd10_code="J06.9",
                    confidence_pct=78.0,
                    severity="moderate",
                    clinical_rationale="Combination of fever, cough, and systemic fatigue strongly indicates a common viral respiratory infection."
                ),
                DiagnosisItem(
                    condition_name="Influenza (Flu)",
                    icd10_code="J11.1",
                    confidence_pct=18.0,
                    severity="moderate",
                    clinical_rationale="Rapid onset fever and body aches correlate with seasonal influenza."
                )
            ],
            key_factors=[
                FeatureImpact(feature_name="Fever & Cough", impact="positive", significance="Classic presentation for viral airway inflammation.")
            ],
            recommended_specialist="General Practitioner / Pulmonologist",
            follow_up_questions=[
                "What is your current peak body temperature?",
                "Are you experiencing any chest tightness when breathing deeply?"
            ],
            patient_summary="Your symptom pattern is typical of a common viral upper respiratory tract infection. Most cases resolve with rest, fluid hydration, and supportive care.",
            precautions=[
                "Get plenty of restful sleep.",
                "Drink warm fluids and stay hydrated.",
                "Monitor your body temperature regularly.",
                "Consult a physician if fever exceeds 38.5°C (101.3°F) for more than 3 days."
            ]
        )

    # Generic comprehensive fallback
    return AssessmentResponse(
        emergency_flag=False,
        urgency_level="routine",
        primary_diagnoses=[
            DiagnosisItem(
                condition_name="General Clinical Malaise & Symptom Pattern",
                icd10_code="R53.83",
                confidence_pct=65.0,
                severity="mild",
                clinical_rationale="Reported symptoms suggest non-specific physiological stress or mild inflammation."
            )
        ],
        key_factors=[
            FeatureImpact(feature_name="Symptom Cluster", impact="positive", significance="Identified reported symptoms match non-urgent clinical patterns.")
        ],
        recommended_specialist="General Practitioner",
        follow_up_questions=[
            "How long have you been experiencing these symptoms?",
            "Have you noticed any changes in appetite or sleep patterns?"
        ],
        patient_summary="Your reported symptoms have been logged into your HealthSphere profile. A general health evaluation is recommended for complete wellness tracking.",
        precautions=[
            "Monitor symptoms for any changes in severity.",
            "Maintain balanced nutrition and adequate sleep.",
            "Consult a general practitioner if symptoms persist beyond 5 days."
        ]
    )

# Build LangGraph Workflow
def build_clinical_graph():
    workflow = StateGraph(AssessmentState)
    
    # Add Nodes
    workflow.add_node("triage", triage_node)
    workflow.add_node("diagnosis", diagnosis_node)
    
    # Set Entry Point
    workflow.set_entry_point("triage")
    
    # Add Conditional Edges
    workflow.add_conditional_edges(
        "triage",
        route_triage,
        {
            "end": END,
            "diagnosis": "diagnosis"
        }
    )
    
    workflow.add_edge("diagnosis", END)
    
    return workflow.compile()

# Instantiated compiled graph agent
clinical_agent = build_clinical_graph()
