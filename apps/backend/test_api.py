import jwt
from fastapi.testclient import TestClient
from app.main import app
from app.config import settings

client = TestClient(app)

# Generate a mock JWT for testing
test_token = jwt.encode(
    {"sub": "test-user-id-123", "email": "test@healthsphere.ai"},
    settings.SUPABASE_JWT_SECRET,
    algorithm="HS256"
)

auth_headers = {"Authorization": f"Bearer {test_token}"}

print("==================================================")
print(" HEALTHSPHERE AI - DISEASE PREDICTION TEST SUITE")
print("==================================================")

# 1. Health Check
print("\n[TEST 1] GET /health")
res = client.get("/health")
print(f"Status Code: {res.status_code}")
print(f"Response: {res.json()}")
assert res.status_code == 200

# 2. Emergency Red-Flag Triage Test
print("\n[TEST 2] POST /api/v1/predict/assessment (Emergency Red Flag)")
emergency_payload = {
    "symptoms_text": "I have severe chest pain radiating to my left arm and shortness of breath",
    "selected_symptoms": [{"name": "Chest Pain", "severity": "severe", "duration_days": 1}],
    "additional_notes": "Onset 30 minutes ago"
}
res = client.post("/api/v1/predict/assessment", json=emergency_payload, headers=auth_headers)
print(f"Status Code: {res.status_code}")
data = res.json()
print(f"Emergency Flag: {data.get('emergency_flag')}")
print(f"Urgency Level: {data.get('urgency_level')}")
print(f"Primary Diagnosis: {data.get('primary_diagnoses')[0]['condition_name']}")
print(f"Recommended Specialist: {data.get('recommended_specialist')}")
assert data.get('emergency_flag') is True
assert data.get('urgency_level') == 'emergency'

# 3. Routine Diagnostic Assessment Test
print("\n[TEST 3] POST /api/v1/predict/assessment (Routine Migraine)")
routine_payload = {
    "symptoms_text": "I have a throbbing headache on one side of my head with light sensitivity and nausea",
    "selected_symptoms": [{"name": "Headache", "severity": "moderate", "duration_days": 2}],
    "additional_notes": None
}
res = client.post("/api/v1/predict/assessment", json=routine_payload, headers=auth_headers)
print(f"Status Code: {res.status_code}")
data = res.json()
print(f"Emergency Flag: {data.get('emergency_flag')}")
print(f"Urgency Level: {data.get('urgency_level')}")
print("Primary Diagnoses:")
for d in data.get('primary_diagnoses', []):
    print(f"  - {d['condition_name']} ({d['confidence_pct']}% match, ICD-10: {d.get('icd10_code')})")
print(f"Specialist: {data.get('recommended_specialist')}")
print(f"Patient Summary: {data.get('patient_summary')}")
assert data.get('emergency_flag') is False
assert len(data.get('primary_diagnoses', [])) > 0

# 4. History API Endpoint Test
print("\n[TEST 4] GET /api/v1/predict/history")
res = client.get("/api/v1/predict/history", headers=auth_headers)
print(f"Status Code: {res.status_code}")
history_data = res.json()
print(f"Historical Records Returned: {len(history_data)}")
assert res.status_code == 200

print("==================================================")
print(" ALL BACKEND API TESTS PASSED SUCCESSFULLY!")
print("==================================================")
