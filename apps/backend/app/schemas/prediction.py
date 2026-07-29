from typing import Optional, List, Literal
from pydantic import BaseModel, Field
from datetime import datetime

class SymptomInput(BaseModel):
    name: str = Field(..., description="Standardized or natural language name of the symptom")
    severity: Optional[Literal["mild", "moderate", "severe"]] = "moderate"
    duration_days: Optional[int] = Field(default=1, ge=1, le=365)

class AssessmentRequest(BaseModel):
    symptoms_text: Optional[str] = Field(default=None, description="Freeform user symptom text")
    selected_symptoms: Optional[List[SymptomInput]] = Field(default=[], description="Structured symptom selection chips")
    additional_notes: Optional[str] = Field(default=None, description="Additional context or notes")

class DiagnosisItem(BaseModel):
    condition_name: str = Field(..., description="Name of the predicted medical condition")
    icd10_code: Optional[str] = Field(default=None, description="ICD-10 medical code if available")
    confidence_pct: float = Field(..., ge=0.0, le=100.0, description="Estimated diagnostic probability percentage")
    severity: Literal["mild", "moderate", "severe", "critical"] = Field(..., description="Clinical severity classification")
    clinical_rationale: str = Field(..., description="Explanation of why this condition matches the symptoms")

class FeatureImpact(BaseModel):
    feature_name: str = Field(..., description="Symptom or clinical parameter name")
    impact: Literal["positive", "negative"] = Field(..., description="Whether this symptom increased or decreased probability")
    significance: str = Field(..., description="Clinical explanation of how this feature affected the assessment")

class AssessmentResponse(BaseModel):
    id: Optional[str] = None
    emergency_flag: bool = Field(default=False, description="True if life-threatening emergency red flags were detected")
    urgency_level: Literal["emergency", "urgent", "routine", "self_care"] = Field(..., description="Triage urgency rating")
    primary_diagnoses: List[DiagnosisItem] = Field(..., description="List of top predicted conditions")
    key_factors: List[FeatureImpact] = Field(..., description="Symptom importance & clinical breakdown")
    recommended_specialist: str = Field(..., description="Suggested medical specialist to consult")
    follow_up_questions: List[str] = Field(default=[], description="Suggested clarifying questions to narrow down diagnosis")
    patient_summary: str = Field(..., description="Empathetic, easy-to-understand educational summary for the user")
    precautions: List[str] = Field(default=[], description="Actionable safety precautions and self-care steps")
    created_at: Optional[datetime] = None

class PredictionHistoryItem(BaseModel):
    id: str
    predicted_disease: str
    confidence_score: float
    urgency_level: str
    symptoms: List[str]
    created_at: str
