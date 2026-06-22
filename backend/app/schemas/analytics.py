from typing import List, Dict, Any
from pydantic import BaseModel

class AnalyticsResponse(BaseModel):
    messages_count: int
    users_count: int
    tickets_count: int
    appointments_count: int
    ai_usage: List[Dict[str, Any]]
    daily_conversations: List[Dict[str, Any]]
    weekly_activity: List[Dict[str, Any]]
    monthly_growth: List[Dict[str, Any]]
    support_performance: List[Dict[str, Any]]
    conversation_volume: List[Dict[str, Any]]
    agent_performance: List[Dict[str, Any]]
