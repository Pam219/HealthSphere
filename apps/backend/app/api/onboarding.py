from fastapi import APIRouter, Depends, HTTPException, status
from app.dependencies.auth import get_current_user
from app.schemas.onboarding import OnboardingStatusResponse, OnboardingCompleteRequest
from app.config import settings
from supabase import create_client, Client

router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

def get_supabase_client(token: str) -> Client:
    """Initialize a Supabase client scoped with the user's JWT bearer token."""
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY,
        options={"headers": {"Authorization": f"Bearer {token}"}}
    )

@router.get("/status", response_model=OnboardingStatusResponse)
def check_onboarding_status(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    token = current_user["raw_token"]
    
    try:
        supabase = get_supabase_client(token)
        # Fetch health_profile record
        res = supabase.table("health_profiles").select("*").eq("user_id", user_id).execute()
        
        is_onboarded = False
        profile_data = None
        
        if res.data and len(res.data) > 0:
            hp = res.data[0]
            # Consider user onboarded if height or weight or blood_group != 'unknown' is configured
            if hp.get("height_cm") or hp.get("weight_kg") or (hp.get("blood_group") and hp.get("blood_group") != "unknown"):
                is_onboarded = True
            profile_data = hp
            
        return OnboardingStatusResponse(
            is_onboarded=is_onboarded,
            user_id=user_id,
            profile=profile_data
        )
    except Exception as e:
        # If connection or lookup fails during dev, return status gracefully
        return OnboardingStatusResponse(
            is_onboarded=False,
            user_id=user_id,
            profile=None
        )

@router.post("/complete")
def complete_onboarding(
    payload: OnboardingCompleteRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user["user_id"]
    token = current_user["raw_token"]
    supabase = get_supabase_client(token)

    try:
        # 1. Update Profile full_name if provided
        if payload.full_name:
            supabase.table("profiles").update({"full_name": payload.full_name}).eq("id", user_id).execute()

        # 2. Calculate BMI if height and weight exist
        bmi = None
        h_cm = payload.health_profile.height_cm
        w_kg = payload.health_profile.weight_kg
        if h_cm and w_kg and h_cm > 0:
            h_m = h_cm / 100.0
            bmi = round(w_kg / (h_m * h_m), 1)

        health_data = {
            "user_id": user_id,
            "blood_group": payload.health_profile.blood_group or "unknown",
            "height_cm": payload.health_profile.height_cm,
            "weight_kg": payload.health_profile.weight_kg,
            "bmi": bmi,
            "activity_level": payload.health_profile.activity_level or "sedentary",
            "diet_type": payload.health_profile.diet_type or "omnivore",
            "smoker": payload.health_profile.smoker,
            "alcohol_consumption": payload.health_profile.alcohol_consumption or "never",
            "medical_notes": payload.health_profile.medical_notes,
        }

        # Upsert health_profile
        supabase.table("health_profiles").upsert(health_data, on_conflict="user_id").execute()

        # 3. Add Emergency Contact if provided
        if payload.emergency_contact:
            ec_data = {
                "user_id": user_id,
                "contact_name": payload.emergency_contact.contact_name,
                "relationship": payload.emergency_contact.relationship,
                "phone_number": payload.emergency_contact.phone_number,
                "alternate_phone": payload.emergency_contact.alternate_phone,
                "is_primary": payload.emergency_contact.is_primary,
            }
            supabase.table("emergency_contacts").insert(ec_data).execute()

        # 4. Insert Allergies if provided
        if payload.allergies:
            allergy_records = [
                {
                    "user_id": user_id,
                    "allergen_name": item.allergen_name,
                    "allergen_type": item.allergen_type or "other",
                    "severity": item.severity or "mild",
                }
                for item in payload.allergies
            ]
            supabase.table("allergies").insert(allergy_records).execute()

        # 5. Insert Chronic Conditions if provided
        if payload.chronic_conditions:
            cond_records = [
                {
                    "user_id": user_id,
                    "condition_name": item.condition_name,
                    "severity": item.severity or "moderate",
                    "status": item.status or "active",
                }
                for item in payload.chronic_conditions
            ]
            supabase.table("chronic_conditions").insert(cond_records).execute()

        return {"status": "success", "message": "Onboarding completed successfully", "is_onboarded": True}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to complete onboarding: {str(e)}"
        )
