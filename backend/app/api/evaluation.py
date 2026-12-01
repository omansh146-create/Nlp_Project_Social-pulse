import json
from fastapi import APIRouter, HTTPException
from typing import Dict, Any

from app.database import get_db
from app.services.dataset_service import get_dataset_by_id

router = APIRouter(prefix="/api/evaluation", tags=["Model Evaluation"])

@router.get("/{dataset_id}")
def get_evaluation_results(dataset_id: str):
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found.")
        
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM evaluations WHERE dataset_id = ?", (dataset_id,))
        eval_row = cursor.fetchone()
        
    if not eval_row:
        return {
            "dataset_id": dataset_id,
            "has_evaluation": False,
            "message": "This dataset has not completed the evaluation pipeline stage yet."
        }
        
    has_gt = bool(eval_row["has_ground_truth"])
    metrics = json.loads(eval_row["metrics"]) if eval_row["metrics"] else None
    cm = json.loads(eval_row["confusion_matrix"]) if eval_row["confusion_matrix"] else None
    hygiene = json.loads(eval_row["data_hygiene"]) if eval_row["data_hygiene"] else {}
    topic_eval = json.loads(eval_row["topic_evaluation"]) if eval_row["topic_evaluation"] else {}
    
    return {
        "dataset_id": dataset_id,
        "dataset_name": ds["original_filename"],
        "has_ground_truth": has_gt,
        "created_at": eval_row["created_at"],
        "sentiment_metrics": metrics,
        "confusion_matrix": cm,
        "data_hygiene": hygiene,
        "topic_evaluation": topic_eval,
        "notes": "Supervised metrics (Accuracy, Precision, Recall, F1, Confusion Matrix) are calculated dynamically only when the dataset provides a ground-truth sentiment column."
    }
