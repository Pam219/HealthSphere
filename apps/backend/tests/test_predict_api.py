import pytest
from unittest.mock import patch, MagicMock

def test_predict_assessment_emergency(client, auth_headers):
    payload = {
        "symptoms_text": "Severe chest pain radiating to left arm and shortness of breath",
        "selected_symptoms": [{"name": "Chest Pain", "severity": "severe", "duration_days": 1}],
        "additional_notes": "Onset 30 minutes ago"
    }
    
    with patch("app.api.predict.get_supabase_client") as mock_get_db:
        mock_db = MagicMock()
        mock_db.table.return_value.insert.return_value.execute.return_value = MagicMock(data=[{"id": "test-uuid-1"}])
        mock_db.table.return_value.select.return_value.eq.return_value.execute.return_value = MagicMock(data=[])
        mock_get_db.return_value = mock_db
        
        response = client.post("/api/v1/predict/assessment", json=payload, headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["emergency_flag"] is True
        assert data["urgency_level"] == "emergency"
        assert data["primary_diagnoses"][0]["condition_name"] == "Acute Emergency Warning Flag"

def test_predict_assessment_routine(client, auth_headers):
    payload = {
        "symptoms_text": "I have a throbbing headache on one side of my head with light sensitivity and nausea",
        "selected_symptoms": [{"name": "Headache", "severity": "moderate", "duration_days": 2}],
        "additional_notes": "Resting helps"
    }
    
    with patch("app.api.predict.get_supabase_client") as mock_get_db:
        mock_db = MagicMock()
        mock_db.table.return_value.insert.return_value.execute.return_value = MagicMock(data=[{"id": "test-uuid-2"}])
        mock_db.table.return_value.select.return_value.eq.return_value.execute.return_value = MagicMock(data=[])
        mock_get_db.return_value = mock_db
        
        response = client.post("/api/v1/predict/assessment", json=payload, headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["emergency_flag"] is False
        assert len(data["primary_diagnoses"]) > 0
        top_diag = data["primary_diagnoses"][0]
        assert top_diag["condition_name"] in ["Migraine Headache", "Tension Type Headache", "Migraine"]

def test_predict_history(client, auth_headers):
    with patch("app.api.predict.get_supabase_client") as mock_get_db:
        mock_db = MagicMock()
        mock_db.table.return_value.select.return_value.eq.return_value.order.return_value.limit.return_value.execute.return_value = MagicMock(
            data=[
                {
                    "id": "history-item-101",
                    "predicted_disease": "Migraine Headache",
                    "confidence_score": 0.82,
                    "created_at": "2026-08-05T12:00:00Z",
                    "shap_values": {
                        "urgency": "routine",
                        "key_factors": [{"feature_name": "Throbbing Headache", "impact": "positive"}]
                    }
                }
            ]
        )
        mock_get_db.return_value = mock_db
        
        response = client.get("/api/v1/predict/history", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["predicted_disease"] == "Migraine Headache"
        assert data[0]["confidence_score"] == 82.0
