import pytest
from app.schemas.chat import ChatMessage, ChatRequest
from app.services.chat_agent import generate_chat_response, generate_fallback_chat_reply

def test_fallback_diet_reply():
    reply_text, followups = generate_fallback_chat_reply("Please plan a healthy 7-day diet for me")
    assert "Nutrition Guidance" in reply_text
    assert "| Meal |" in reply_text
    assert len(followups) > 0

def test_fallback_exercise_reply():
    reply_text, followups = generate_fallback_chat_reply("What exercises should I try for beginner fitness?")
    assert "Low-Impact Routine" in reply_text
    assert "Warm-up" in reply_text
    assert len(followups) > 0

def test_fallback_medication_reply():
    reply_text, followups = generate_fallback_chat_reply("Tell me about Metformin medication side effects")
    assert "Medication Guidance" in reply_text
    assert "Consistency" in reply_text

def test_fallback_emergency_reply():
    reply_text, followups = generate_fallback_chat_reply("I have severe crushing chest pain")
    assert "CRITICAL MEDICAL ALERT" in reply_text
    assert "911" in reply_text

def test_chat_api_endpoint(client, auth_headers):
    payload = {
        "messages": [
            {"role": "user", "content": "Plan a low-sodium diet for me"}
        ]
    }
    response = client.post("/api/v1/chat/message", json=payload, headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert data["reply"]["role"] == "assistant"
    assert len(data["suggested_followups"]) > 0
