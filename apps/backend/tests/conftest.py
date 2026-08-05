import pytest
import jwt
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient
from app.main import app
from app.config import settings
from app.schemas.prediction import AssessmentRequest, SymptomInput

@pytest.fixture
def mock_jwt_token():
    """Generate a valid test JWT token for authentication tests."""
    return jwt.encode(
        {"sub": "test-user-123", "email": "patient@healthsphere.ai"},
        settings.SUPABASE_JWT_SECRET,
        algorithm="HS256"
    )

@pytest.fixture
def auth_headers(mock_jwt_token):
    """Authorization header containing mock JWT."""
    return {"Authorization": f"Bearer {mock_jwt_token}"}

@pytest.fixture
def client():
    """FastAPI TestClient instance."""
    return TestClient(app)

@pytest.fixture
def mock_supabase():
    """Mock Supabase Client preventing PGRST301 JWT errors."""
    mock_client = MagicMock()
    
    # Setup mock table response chain
    mock_table = MagicMock()
    mock_select = MagicMock()
    mock_eq = MagicMock()
    mock_order = MagicMock()
    mock_limit = MagicMock()
    mock_insert = MagicMock()
    
    # Set default data responses
    mock_limit.execute.return_value = MagicMock(data=[
        {
            "id": "pred-uuid-001",
            "predicted_disease": "Migraine Headache",
            "confidence_score": 0.85,
            "created_at": "2026-08-05T20:00:00Z",
            "shap_values": {
                "urgency": "routine",
                "key_factors": [{"feature_name": "Throbbing Headache", "impact": "positive"}],
                "icd10": "G43.909"
            }
        }
    ])
    
    mock_insert.execute.return_value = MagicMock(data=[
        {"id": "new-pred-uuid-999"}
    ])
    
    mock_table.select.return_value = mock_select
    mock_select.eq.return_value = mock_eq
    mock_eq.order.return_value = mock_order
    mock_order.limit.return_value = mock_limit
    mock_table.insert.return_value = mock_insert
    
    mock_client.table.return_value = mock_table
    return mock_client

@pytest.fixture
def sample_emergency_request():
    return AssessmentRequest(
        symptoms_text="Severe chest pain radiating down left arm with acute breathlessness",
        selected_symptoms=[
            SymptomInput(name="Chest Pain", severity="severe", duration_days=1)
        ],
        additional_notes="Sudden onset while resting"
    )

@pytest.fixture
def sample_routine_request():
    return AssessmentRequest(
        symptoms_text="Throbbing headache on left side with light sensitivity and nausea",
        selected_symptoms=[
            SymptomInput(name="Headache", severity="moderate", duration_days=2)
        ],
        additional_notes="Resting in dark room helps"
    )
