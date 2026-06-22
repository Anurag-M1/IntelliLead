import uuid
import logging
from typing import List, Dict, Any, Optional
from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.http.exceptions import UnexpectedResponse
from app.config.settings import settings

logger = logging.getLogger(__name__)

class QdrantHelper:
    def __init__(self):
        self.collection_name = "company_documents"
        self.is_mock = False
        try:
            url = settings.QDRANT_URL
            if "localhost" in url or "127.0.0.1" in url or "qdrant" in url:
                self.client = QdrantClient(url=url)
                self.client.get_collections()
            else:
                raise Exception("Invalid Qdrant URL configuration")
        except Exception as e:
            logger.warning(f"Failed to connect to Qdrant at {settings.QDRANT_URL}, falling back to In-Memory mock vector storage: {e}")
            self.is_mock = True
            self.mock_db: List[Dict[str, Any]] = []

    def init_collection(self, vector_size: int = 1536) -> bool:
        """
        Initialize the Qdrant collection. Vector size defaults to 1536 (OpenAI embeddings).
        For Gemini, it will be 768.
        """
        if self.is_mock:
            logger.info(f"[Mock Qdrant] Initialized mock collection '{self.collection_name}' with vector size {vector_size}")
            return True

        try:
            collections_res = self.client.get_collections()
            existing = [c.name for c in collections_res.collections]
            if self.collection_name not in existing:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=models.VectorParams(
                        size=vector_size,
                        distance=models.Distance.COSINE
                    )
                )
                logger.info(f"Created Qdrant collection '{self.collection_name}'")
            return True
        except Exception as e:
            logger.error(f"Failed to initialize Qdrant collection: {e}")
            self.is_mock = True
            self.mock_db = []
            return False

    def delete_collection(self) -> bool:
        """
        Delete the Qdrant collection entirely.
        """
        if self.is_mock:
            logger.info(f"[Mock Qdrant] Deleting collection '{self.collection_name}'")
            self.mock_db = []
            return True

        try:
            self.client.delete_collection(collection_name=self.collection_name)
            logger.info(f"Deleted Qdrant collection '{self.collection_name}'")
            return True
        except Exception as e:
            logger.error(f"Failed to delete Qdrant collection: {e}")
            return False

    def upsert_chunks(self, chunks: List[Dict[str, Any]]) -> bool:
        """
        Upsert a list of document chunks.
        Each chunk is a dict:
        {
            "id": str,
            "vector": list[float],
            "payload": {
                "document_id": str,
                "text": str,
                "chunk_index": int,
                "document_name": str,
                ...
            }
        }
        """
        if self.is_mock:
            logger.info(f"[Mock Qdrant] Upserting {len(chunks)} chunks into in-memory store")
            for chunk in chunks:
                existing = next((x for x in self.mock_db if x["id"] == chunk["id"]), None)
                if existing:
                    existing["vector"] = chunk["vector"]
                    existing["payload"] = chunk["payload"]
                else:
                    self.mock_db.append({
                        "id": chunk["id"],
                        "vector": chunk["vector"],
                        "payload": chunk["payload"]
                    })
            return True

        try:
            points = []
            for chunk in chunks:
                points.append(
                    models.PointStruct(
                        id=chunk["id"],
                        vector=chunk["vector"],
                        payload=chunk["payload"]
                    )
                )
            self.client.upsert(
                collection_name=self.collection_name,
                points=points
            )
            return True
        except Exception as e:
            logger.error(f"Failed to upsert chunks to Qdrant: {e}")
            return False

    def search_chunks(
        self,
        query_vector: List[float],
        limit: int = 5,
        filter_metadata: Optional[Dict[str, Any]] = None,
        conversation_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for nearest vectors, supporting optional metadata filters and conversation boundaries.
        Returns a list of results:
        [{"id": str, "score": float, "payload": dict}]
        """
        if self.is_mock:
            logger.info(f"[Mock Qdrant] Searching nearest vectors. Conversation JID: {conversation_id}, Filters: {filter_metadata}")
            import math
            def cosine_similarity(v1, v2):
                if not v1 or not v2 or len(v1) != len(v2):
                    return 0.0
                dot_product = sum(a * b for a, b in zip(v1, v2))
                norm_a = math.sqrt(sum(a * a for a in v1))
                norm_b = math.sqrt(sum(b * b for b in v2))
                if norm_a == 0.0 or norm_b == 0.0:
                    return 0.0
                return dot_product / (norm_a * norm_b)

            results = []
            for item in self.mock_db:
                payload = item["payload"]
                
                # Prevent cross-conversation leakage
                is_user_uploaded = payload.get("is_user_uploaded", False)
                if is_user_uploaded:
                    if payload.get("conversation_id") != conversation_id:
                        continue # Skip leaked doc

                # Apply other filters
                match = True
                if filter_metadata:
                    for k, v in filter_metadata.items():
                        if payload.get(k) != v:
                            match = False
                            break
                if not match:
                    continue

                score = cosine_similarity(query_vector, item["vector"])
                results.append({
                    "id": item["id"],
                    "score": score,
                    "payload": payload
                })
            results.sort(key=lambda x: x["score"], reverse=True)
            return results[:limit]

        try:
            should_conditions = []
            
            # Condition 1: General docs (is_user_uploaded is not True, i.e., False or missing)
            should_conditions.append(
                models.FieldCondition(key="is_user_uploaded", match=models.MatchValue(value=False))
            )
            should_conditions.append(
                models.Filter(
                    must_not=[
                        models.FieldCondition(key="is_user_uploaded", match=models.MatchValue(value=True))
                    ]
                )
            )
            
            # Condition 2: Scoped user doc matching conversation_id
            if conversation_id:
                should_conditions.append(
                    models.Filter(
                        must=[
                            models.FieldCondition(key="is_user_uploaded", match=models.MatchValue(value=True)),
                            models.FieldCondition(key="conversation_id", match=models.MatchValue(value=conversation_id))
                        ]
                    )
                )
                
            query_filter = models.Filter(should=should_conditions)
            
            # Overlay other filter_metadata if any
            if filter_metadata:
                must_conditions = []
                for k, v in filter_metadata.items():
                    must_conditions.append(
                        models.FieldCondition(key=k, match=models.MatchValue(value=v))
                    )
                if must_conditions:
                    query_filter = models.Filter(
                        must=must_conditions,
                        should=should_conditions
                    )

            search_result = self.client.search(
                collection_name=self.collection_name,
                query_vector=query_vector,
                limit=limit,
                query_filter=query_filter
            )
            return [
                {
                    "id": hit.id,
                    "score": hit.score,
                    "payload": hit.payload
                }
                for hit in search_result
            ]
        except Exception as e:
            logger.error(f"Failed to search chunks in Qdrant: {e}")
            return []

    def delete_document_chunks(self, document_id: str) -> bool:
        """
        Delete all vector points belonging to a specific document.
        """
        if self.is_mock:
            logger.info(f"[Mock Qdrant] Deleting chunks for document: {document_id}")
            self.mock_db = [x for x in self.mock_db if x["payload"].get("document_id") != document_id]
            return True

        try:
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=models.Filter(
                    must=[
                        models.FieldCondition(
                            key="document_id",
                            match=models.MatchValue(value=document_id)
                        )
                    ]
                )
            )
            return True
        except Exception as e:
            logger.error(f"Failed to delete document chunks in Qdrant: {e}")
            return False

qdrant_helper = QdrantHelper()
qdrant_helper.init_collection()
