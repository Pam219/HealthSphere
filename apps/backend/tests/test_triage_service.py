import pytest
from app.schemas.prediction import AssessmentRequest, SymptomInput
from app.services.triage_service import check_emergency_triage, generate_emergency_response

def test_chest_pain_emergency_flag():
    req = AssessmentRequest(
        symptoms_text="I have intense chest pain and pressure",
        selected_symptoms=[SymptomInput(name="Chest Pain", severity="severe", duration_days=1)]
    )
    is_emergency, flags = check_emergency_triage(req)
    assert is_emergency is True
    assert "Chest Pain" in flags

def test_stroke_fast_signs():
    req = AssessmentRequest(
        symptoms_text="My grandmother has face drooping and speech slurred since 10 mins ago"
    )
    is_emergency, flags = check_emergency_triage(req)
    assert is_emergency is True
    assert any("Stroke" in f for f in flags)

def test_anaphylaxis_flag():
    req = AssessmentRequest(
        symptoms_text="Ate peanuts and now have swollen tongue and severe allergic reaction"
    )
    is_emergency, flags = check_emergency_triage(req)
    assert is_emergency is True
    assert "Anaphylaxis Alert" in flags

def test_routine_symptom_non_emergency():
    req = AssessmentRequest(
        symptoms_text="Mild runny nose and sore throat for 3 days",
        selected_symptoms=[SymptomInput(name="Runny Nose", severity="mild", duration_days=3)]
    )
    is_emergency, flags = check_emergency_triage(req)
    assert is_emergency is False
    assert len(flags) == 0

def test_generate_emergency_response_payload():
    flags = ["Chest Pain", "Possible Acute Coronary Syndrome"]
    resp = generate_emergency_response(flags)
    assert resp.emergency_flag is True
    assert resp.urgency_level == "emergency"
    assert resp.recommended_specialist.startswith("Emergency Medicine")
    assert len(resp.precautions) > 0
    assert "911" in resp.patient_summary
