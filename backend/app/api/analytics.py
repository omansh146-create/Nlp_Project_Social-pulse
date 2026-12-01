from fastapi import APIRouter, HTTPException
from typing import Dict, Any, Optional

from app.services.analytics_service import get_dataset_dashboard_metrics
from app.services.dataset_service import get_dataset_by_id

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/{dataset_id}/dashboard")
def get_dashboard_summary(dataset_id: str):
    metrics = get_dataset_dashboard_metrics(dataset_id)
    if not metrics:
        raise HTTPException(status_code=404, detail="Dataset not found or has not been processed yet.")
    return metrics

@router.get("/{dataset_id}/sentiment")
def get_sentiment_analytics(dataset_id: str):
    metrics = get_dataset_dashboard_metrics(dataset_id)
    if not metrics:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return {
        "dataset_id": dataset_id,
        "sentiment_distribution": metrics["sentiment_distribution"],
        "platform_sentiment": metrics["platform_sentiment"],
        "avg_confidence": metrics["avg_confidence"],
        "counts": {
            "positive": metrics["positive_count"],
            "negative": metrics["negative_count"],
            "neutral": metrics["neutral_count"],
            "total": metrics["total_records"]
        }
    }

@router.get("/{dataset_id}/topics")
def get_topics_analytics(dataset_id: str):
    metrics = get_dataset_dashboard_metrics(dataset_id)
    if not metrics:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return {
        "dataset_id": dataset_id,
        "total_topics": metrics["total_topics"],
        "topics": metrics["topic_distribution"]
    }

@router.get("/{dataset_id}/demographics")
def get_demographics_analytics(dataset_id: str):
    metrics = get_dataset_dashboard_metrics(dataset_id)
    if not metrics:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return {
        "dataset_id": dataset_id,
        "demographics": metrics["demographic_summary"]
    }
