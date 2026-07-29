from typing import Optional, Dict, Any
from supabase import Client

def get_patient_clinical_context(supabase: Client, user_id: str) -> Dict[str, Any]:
    """
    Fetches the patient's physical profile, latest vitals, allergies, and chronic conditions
    from Supabase to inject into the LLM clinical context.
    """
    context = {
        "profile": {},
        "vitals": {},
        "allergies": [],
        "chronic_conditions": []
    }
    
    try:
        # 1. Fetch health_profile
        hp_res = supabase.table("health_profiles").select("*").eq("user_id", user_id).execute()
        if hp_res.data and len(hp_res.data) > 0:
            context["profile"] = hp_res.data[0]
            
        # 2. Fetch latest vital_logs
        vitals_res = supabase.table("vital_logs").select("*").eq("user_id", user_id).order("logged_at", desc=True).limit(1).execute()
        if vitals_res.data and len(vitals_res.data) > 0:
            context["vitals"] = vitals_res.data[0]
            
        # 3. Fetch active allergies
        allergies_res = supabase.table("allergies").select("allergen_name, allergen_type, severity").eq("user_id", user_id).execute()
        if allergies_res.data:
            context["allergies"] = allergies_res.data
            
        # 4. Fetch active chronic conditions
        chronic_res = supabase.table("chronic_conditions").select("condition_name, severity, status").eq("user_id", user_id).eq("status", "active").execute()
        if chronic_res.data:
            context["chronic_conditions"] = chronic_res.data
            
    except Exception as e:
        print(f"Warning: Failed to fetch full patient context for user {user_id}: {str(e)}")
        
    return context

def format_patient_context_str(context: Dict[str, Any]) -> str:
    """Formats the context dict into a clean string snippet for prompt injection."""
    parts = []
    
    profile = context.get("profile", {})
    if profile:
        age_str = f"BMI: {profile.get('bmi')}" if profile.get("bmi") else ""
        parts.append(f"Physical Baseline: Height {profile.get('height_cm', 'N/A')}cm, Weight {profile.get('weight_kg', 'N/A')}kg, Blood Group {profile.get('blood_group', 'N/A')}. {age_str}")
        parts.append(f"Lifestyle: Smoker={profile.get('smoker', False)}, Alcohol={profile.get('alcohol_consumption', 'never')}, Activity={profile.get('activity_level', 'sedentary')}.")
        
    vitals = context.get("vitals", {})
    if vitals:
        bp = f"{vitals.get('systolic_bp')}/{vitals.get('diastolic_bp')} mmHg" if vitals.get("systolic_bp") else "N/A"
        parts.append(f"Latest Vitals: BP {bp}, Heart Rate {vitals.get('heart_rate', 'N/A')} bpm, Glucose {vitals.get('blood_sugar_mg_dl', 'N/A')} mg/dL, Temp {vitals.get('temperature_c', 'N/A')}°C.")
        
    allergies = context.get("allergies", [])
    if allergies:
        alg_list = ", ".join([a.get("allergen_name") for a in allergies if a.get("allergen_name")])
        parts.append(f"Known Allergies: {alg_list}")
        
    chronic = context.get("chronic_conditions", [])
    if chronic:
        chr_list = ", ".join([c.get("condition_name") for c in chronic if c.get("condition_name")])
        parts.append(f"Pre-existing Chronic Conditions: {chr_list}")
        
    if not parts:
        return "Patient Profile: New patient with standard baseline."
        
    return "\n".join(parts)
