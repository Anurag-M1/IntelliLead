import logging
import json
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.config.settings import settings
from app.embeddings.provider import get_embedding
from app.rag.qdrant import qdrant_helper
from app.services.intent import IntentService
from app.services.guardrails import GuardrailService
from app.services.prompt import PromptService
from app.ai.manager import get_provider

logger = logging.getLogger(__name__)

class RAGEngine:
    @staticmethod
    def query(
        user_query: str,
        db: Session,
        conversation_id: Optional[str] = None,
        system_prompt: str = None,
        chat_history: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Execute the complete corporate RAG workflow:
        1. Classify Intent (returns intent and confidence)
        2. Evaluate Guardrails
        3. Retrieve relevant chunks from Qdrant (filtered by conversation_id)
        4. Apply Confidence Score thresholds
        5. Generate response using contextual LLM prompt & DB-backed System Prompt
        """
        # Step 1: Intent Classification
        intent_res = IntentService.classify(user_query)
        intent = intent_res["intent"]
        intent_confidence = intent_res["confidence"]

        # Step 2: Guardrails Safety Checks
        if not GuardrailService.is_safe(user_query):
            logger.warning(f"RAG: Query blocked by guardrails: '{user_query}'")
            return {
                "answer": "I can only assist with company-related information.",
                "intent": intent,
                "intent_confidence": intent_confidence,
                "retrieval_confidence": 1.0,
                "answer_confidence": 1.0,
                "chunks_retrieved": [],
                "status": "rejected_guardrails"
            }

        # Step 3: Embed & Retrieve from Qdrant
        try:
            query_vector = get_embedding(user_query)
            hits = qdrant_helper.search_chunks(
                query_vector=query_vector,
                limit=4,
                conversation_id=conversation_id
            )
        except Exception as e:
            logger.error(f"RAG: Failed to query vector store: {e}")
            hits = []

        # Step 4: Confidence Threshold Check (Retrieval similarity)
        max_score = hits[0]["score"] if hits else 0.0
        logger.info(f"RAG: Query retrieval similarity max score is {max_score:.4f} (intent: {intent})")

        threshold = settings.CONFIDENCE_THRESHOLD
        if max_score < threshold:
            logger.warning(f"RAG: Confidence score {max_score:.4f} is below threshold {threshold:.4f}. Triggering fallback.")
            return {
                "answer": (
                    "I'm sorry, I could not find verified information in our company documents to answer your question. "
                    "Would you like me to connect you with a human support agent?"
                ),
                "intent": intent,
                "intent_confidence": intent_confidence,
                "retrieval_confidence": max_score,
                "answer_confidence": 0.0,
                "chunks_retrieved": hits,
                "status": "rejected_confidence"
            }

        # Step 5: Answer Generation using Context & database-backed Prompt
        context_blocks = []
        for i, hit in enumerate(hits):
            payload = hit.get("payload", {})
            doc_name = payload.get("document_name", "Unknown Document")
            chunk_text = payload.get("text", "")
            context_blocks.append(f"[Document {i+1}: {doc_name}]\n{chunk_text}")

        context_str = "\n\n".join(context_blocks)
        
        # Load prompt templates from PromptService DB or settings
        db_system_prompt = system_prompt or PromptService.get_prompt(db, "system_prompt")
        
        history_block = ""
        if chat_history:
            history_block = (
                f"Recent Conversation History:\n"
                f"=========================================\n"
                f"{chat_history}\n"
                f"=========================================\n\n"
            )

        prompt = (
            f"{history_block}"
            f"Context information from company documents:\n"
            f"=========================================\n"
            f"{context_str}\n"
            f"=========================================\n\n"
            f"User Question: {user_query}\n\n"
            f"Answer the User Question using only the verified facts provided in the context above. "
            f"Never make up or invent information. If the context does not contain the answer, politely state "
            f"that verified information could not be found.\n\n"
            f"At the very end of your response, output a single JSON block on a new line indicating your confidence of your answer based on context facts: "
            f'{{"answer_confidence": float, "hallucinated": bool}}'
        )

        try:
            ai_provider = get_provider()
            raw_response = ai_provider.generate(prompt=prompt, system_prompt=db_system_prompt)
            
            # Parse confidence and clean response
            answer = raw_response.strip()
            answer_confidence = 1.0
            hallucinated = False

            if "{" in answer and "}" in answer:
                try:
                    start_idx = answer.rfind("{")
                    end_idx = answer.rfind("}") + 1
                    json_part = answer[start_idx:end_idx]
                    data = json.loads(json_part)
                    answer_confidence = float(data.get("answer_confidence", 1.0))
                    hallucinated = bool(data.get("hallucinated", False))
                    answer = answer[:start_idx].strip()
                except Exception:
                    pass

            return {
                "answer": answer,
                "intent": intent,
                "intent_confidence": intent_confidence,
                "retrieval_confidence": max_score,
                "answer_confidence": answer_confidence,
                "hallucinated": hallucinated,
                "chunks_retrieved": hits,
                "status": "answered"
            }

        except Exception as e:
            logger.error(f"RAG: LLM response generation failed: {e}")
            return {
                "answer": "I apologize, but I encountered an error while processing your request. Please try again.",
                "intent": intent,
                "intent_confidence": intent_confidence,
                "retrieval_confidence": max_score,
                "answer_confidence": 0.0,
                "chunks_retrieved": hits,
                "status": "error"
            }
