import re
import json
import logging
from typing import Tuple, Dict, Any
from app.ai.manager import get_provider

logger = logging.getLogger(__name__)

VALID_INTENTS = [
    "FAQ", "Policy Question", "Pricing Question", "Appointment Request",
    "Complaint", "Human Support", "Lead Inquiry", "Document Question", "Unknown"
]

class IntentService:
    @staticmethod
    def classify(query: str) -> Dict[str, Any]:
        """
        Classify the user query into one of the standard intents.
        Returns a dictionary: {"intent": str, "confidence": float}
        """
        query_lower = query.lower().strip()

        # 1. Rule-based checks (confidence = 1.0)
        handoff_patterns = [
            r"human", r"manager", r"agent", r"representative", r"support person",
            r"talk to a real", r"speak to someone", r"real person", r"live help",
            r"escalat", r"dispute", r"speak to officer", r"talk to manager", r"need human"
        ]
        for pattern in handoff_patterns:
            if re.search(pattern, query_lower):
                logger.info(f"Rule-based match triggered for intent: Human Support (pattern: {pattern})")
                return {"intent": "Human Support", "confidence": 1.0}

        appointment_patterns = [
            r"book", r"schedule", r"appointment", r"reserve", r"meeting slot", r"set up a meeting"
        ]
        for pattern in appointment_patterns:
            if re.search(pattern, query_lower):
                logger.info(f"Rule-based match triggered for intent: Appointment Request (pattern: {pattern})")
                return {"intent": "Appointment Request", "confidence": 1.0}

        complaint_patterns = [
            r"complaint", r"complain", r"dissatisfied", r"unacceptable", r"bad service", r"horrible service"
        ]
        for pattern in complaint_patterns:
            if re.search(pattern, query_lower):
                logger.info(f"Rule-based match triggered for intent: Complaint (pattern: {pattern})")
                return {"intent": "Complaint", "confidence": 1.0}

        # 2. LLM-based classification
        system_prompt = (
            "You are an expert intent classification assistant.\n"
            "Classify the user query into exactly one of the following category names:\n"
            "FAQ, Policy Question, Pricing Question, Appointment Request, Complaint, Human Support, Lead Inquiry, Document Question, Unknown.\n\n"
            "You must return ONLY a raw JSON block containing 'intent' and 'confidence' (a float between 0.0 and 1.0), and absolutely nothing else. Do not use markdown backticks.\n"
            "Example response:\n"
            '{"intent": "FAQ", "confidence": 0.95}'
        )

        try:
            ai_provider = get_provider()
            response = ai_provider.generate(
                prompt=f"User Query: \"{query}\"\nJSON:",
                system_prompt=system_prompt
            ).strip()

            # Clean JSON codeblock wrappers if model outputs them
            if response.startswith("```"):
                lines = response.splitlines()
                if len(lines) >= 3:
                    response = "\n".join(lines[1:-1]).strip()
                if response.startswith("json"):
                    response = response[4:].strip()

            data = json.loads(response)
            intent = data.get("intent", "Unknown")
            confidence = float(data.get("confidence", 0.5))

            # Match case-insensitively with valid intents
            matched_intent = "Unknown"
            for valid in VALID_INTENTS:
                if valid.lower() == intent.lower():
                    matched_intent = valid
                    break

            logger.info(f"LLM intent classification: {matched_intent} (Confidence: {confidence:.2f})")
            return {"intent": matched_intent, "confidence": confidence}

        except Exception as e:
            logger.error(f"Error classifying intent via LLM: {e}. Defaulting to Unknown.")
            
            # Simple offline fallback mapping
            fallback_intent = "Unknown"
            if "price" in query_lower or "cost" in query_lower or "quote" in query_lower:
                fallback_intent = "Pricing Question"
            elif "policy" in query_lower or "rule" in query_lower or "guideline" in query_lower:
                fallback_intent = "Policy Question"
            
            return {"intent": fallback_intent, "confidence": 0.5}
