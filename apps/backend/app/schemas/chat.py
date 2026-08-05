from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class ChatMessage(BaseModel):
    role: str = Field(..., description="Role of message sender: 'user', 'assistant', or 'system'")
    content: str = Field(..., description="Text content of the message")
    timestamp: Optional[str] = Field(default_factory=lambda: datetime.utcnow().isoformat())

class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., description="Chronological list of conversation messages")
    user_id: Optional[str] = Field(None, description="Optional user ID for context loading")

class ChatResponse(BaseModel):
    reply: ChatMessage = Field(..., description="The assistant's generated response message")
    suggested_followups: List[str] = Field(default_factory=list, description="Suggested quick follow-up prompt options")
