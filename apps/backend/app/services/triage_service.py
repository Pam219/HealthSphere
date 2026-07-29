import re
from typing import Tuple, List, Optional
from app.schemas.prediction import AssessmentRequest, AssessmentResponse, DiagnosisItem, FeatureImpact

# High-risk emergency keywords and symptom patterns
EMERGENCY_PATTERNS = [
    (r"\bchest pain\b", "Chest Pain"),
    (r"\bshortness of breath\b|\bdifficulty breathing\b|\bdyspnea\b", "Respiratory Distress"),
    (r"\bradiating (arm|jaw|back) pain\b|\bleft arm pain\b", "Possible Acute Coronary Syndrome"),
    (r"\bsudden weakness\b|\bface drooping\b|\bspeech slurred\b|\barm numbness\b", "Possible Stroke (FAST Signs)"),
    (r"\bsevere allergic reaction\b|\banaphylaxis\b|\bswollen tongue\b", "Anaphylaxis Alert"),
    (r"\bcoughing blood\b|\bvomiting blood\b", "Severe Internal Hemorrhage"),
    (r"\bsudden loss of vision\b", "Acute Ocular Emergency"),
]

def check_emergency_triage(request: AssessmentRequest) -> Tuple[bool, List[str]]:
    """
    Scans the freeform text and structured symptoms for immediate life-threatening emergency flags.
    Returns (is_emergency, list_of_detected_red_flags).
    """
    combined_text = ""
    if request.symptoms_text:
        combined_text += f" {request.symptoms_text}"
    if request.selected_symptoms:
        combined_text += " " + " ".join([s.name for s in request.selected_symptoms if s.name])
    if request.additional_notes:
        combined_text += f" {request.additional_notes}"
    
    text_lower = combined_text.lower()
    
    detected_flags = []
    for pattern, label in EMERGENCY_PATTERNS:
        if re.search(pattern, text_lower):
            detected_flags.append(label)
            
    # Also check if any selected symptom severity is "severe" with emergency names
    if request.selected_symptoms:
        for s in request.selected_symptoms:
            if s.severity == "severe" and s.name.lower() in ["chest pain", "shortness of breath", "severe dizziness", "fainting"]:
                if s.name not in detected_flags:
                    detected_flags.append(f"Severe {s.name.title()}")
                    
    is_emergency = len(detected_flags) > 0
    return is_emergency, detected_flags

def generate_emergency_response(flags: List[str]) -> AssessmentResponse:
    """Generates an immediate emergency short-circuit response payload."""
    flag_str = ", ".join(flags)
    return AssessmentResponse(
        emergency_flag=True,
        urgency_level="emergency",
        primary_diagnoses=[
            DiagnosisItem(
                condition_name="Acute Emergency Warning Flag",
                icd10_code="R07.9 / R06.0",
                confidence_pct=95.0,
                severity="critical",
                clinical_rationale=f"Reported symptoms include critical emergency red flags ({flag_str}) requiring immediate professional medical evaluation."
            )
        ],
        key_factors=[
            FeatureImpact(
                feature_name=flag,
                impact="positive",
                significance="High-priority emergency red flag triggering immediate hospital referral."
            ) for flag in flags
        ],
        recommended_specialist="Emergency Medicine / Call 911 (or local emergency number)",
        follow_up_questions=[],
        patient_summary=f"CRITICAL MEDICAL ALERT: You have reported symptoms ({flag_str}) that require urgent emergency medical attention. Please call emergency services (911/112) or seek transport to the nearest emergency room immediately. Do not drive yourself.",
        precautions=[
            "Call emergency medical services (911 / 112) immediately.",
            "Rest in a comfortable, safe position while waiting for help.",
            "If taking prescribed emergency medication (e.g. nitroglycerin or EpiPen), use as directed by your physician.",
            "Inform someone nearby of your condition immediately."
        ]
    )
