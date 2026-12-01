from fastapi import APIRouter, HTTPException, Query
from typing import Optional, Dict, Any

from app.services.analytics_service import query_conversations
from app.services.dataset_service import get_dataset_by_id
from app.database import get_db
import json

router = APIRouter(prefix="/api/conversations", tags=["Conversations Explorer"])

@router.get("/{dataset_id}")
def list_conversations(
    dataset_id: str,
    sentiment: Optional[str] = Query(None, description="Positive, Negative, Neutral, or all"),
    topic_id: Optional[int] = Query(None, description="Topic index or -1 for all"),
    platform: Optional[str] = Query(None, description="Platform name or all"),
    age_group: Optional[str] = Query(None, description="Age bracket or all"),
    gender: Optional[str] = Query(None, description="Gender category or all"),
    search: Optional[str] = Query(None, description="Keyword search in original or cleaned text"),
    sort_by: str = Query("id", description="id, confidence, sentiment"),
    sort_order: str = Query("asc", description="asc or desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found.")
        
    return query_conversations(
        dataset_id=dataset_id,
        sentiment=sentiment,
        topic_id=topic_id,
        platform=platform,
        age_group=age_group,
        gender=gender,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size
    )

@router.get("/{dataset_id}/{record_id}")
def get_record_detail(dataset_id: str, record_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM records WHERE dataset_id = ? AND id = ?", (dataset_id, record_id))
        r = cursor.fetchone()
        
    if not r:
        raise HTTPException(status_code=404, detail="Record not found.")
        
    return {
        "id": r["id"],
        "dataset_id": r["dataset_id"],
        "row_index": r["row_index"],
        "original_text": r["original_text"],
        "cleaned_text": r["cleaned_text"],
        "tokens": json.loads(r["tokens"]) if r["tokens"] else [],
        "sentiment": r["sentiment"],
        "confidence_score": r["confidence_score"],
        "sentiment_model": r["sentiment_model"],
        "topic_id": r["topic_id"],
        "platform": r["platform"],
        "age": r["age"],
        "age_group": r["age_group"],
        "gender": r["gender"],
        "location": r["location"],
        "timestamp": r["timestamp"],
        "true_sentiment": r["true_sentiment"]
    }
