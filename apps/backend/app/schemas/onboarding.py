from typing import Optional, List
from pydantic import BaseModel, Field

class HealthProfileData(BaseModel):
    blood_group: Optional[str] = "unknown"
    height_cm: Optional[float] = Field(default=None, gt=0, lt=300)
    weight_kg: Optional[float] = Field(default=None, gt=0, lt=500)
    activity_level: Optional[str] = "sedentary"
    diet_type: Optional[str] = "omnivore"
    smoker: bool = False
    alcohol_consumption: Optional[str] = "never"
    medical_notes: Optional[str] = None

class EmergencyContactData(BaseModel):
    contact_name: str
    relationship: str
    phone_number: str
    alternate_phone: Optional[str] = None
    is_primary: bool = True

class AllergyItem(BaseModel):
    allergen_name: str
    allergen_type: Optional[str] = "other"
    severity: Optional[str] = "mild"

class ChronicConditionItem(BaseModel):
    condition_name: str
    severity: Optional[str] = "moderate"
    status: Optional[str] = "active"

class OnboardingCompleteRequest(BaseModel):
    full_name: Optional[str] = None
    health_profile: HealthProfileData
    emergency_contact: Optional[EmergencyContactData] = None
    allergies: Optional[List[AllergyItem]] = []
    chronic_conditions: Optional[List[ChronicConditionItem]] = []

class OnboardingStatusResponse(BaseModel):
    is_onboarded: bool
    user_id: str
    profile: Optional[dict] = None
