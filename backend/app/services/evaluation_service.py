from typing import List, Dict, Any, Optional
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix

def evaluate_sentiment_models(
    predictions: List[str],
    ground_truth: List[Optional[str]]
) -> Dict[str, Any]:
    """
    Evaluates predicted sentiment against ground-truth labels if present.
    Never invents metrics if ground truth is absent.
    """
    valid_pairs = []
    for p, g in zip(predictions, ground_truth):
        if g is not None and str(g).strip() != "" and str(g).lower() not in ["none", "nan", "null"]:
            norm_g = str(g).strip().capitalize()
            norm_p = str(p).strip().capitalize()
            # Standardize label names
            if norm_g in ["Positive", "Negative", "Neutral"]:
                valid_pairs.append((norm_p, norm_g))
                
    if not valid_pairs:
        return {
            "has_ground_truth": False,
            "message": "Ground-truth sentiment labels were not provided in this dataset. Supervised evaluation metrics (Accuracy, F1, Confusion Matrix) require validated true labels.",
            "metrics": None,
            "confusion_matrix": None
        }
        
    y_pred = [pair[0] for pair in valid_pairs]
    y_true = [pair[1] for pair in valid_pairs]
    labels = ["Positive", "Neutral", "Negative"]
    
    acc = accuracy_score(y_true, y_pred)
    prec_macro, rec_macro, f1_macro, _ = precision_recall_fscore_support(y_true, y_pred, labels=labels, average='macro', zero_division=0)
    prec_weighted, rec_weighted, f1_weighted, _ = precision_recall_fscore_support(y_true, y_pred, labels=labels, average='weighted', zero_division=0)
    
    # Class-wise precision, recall, f1
    prec_classes, rec_classes, f1_classes, support_classes = precision_recall_fscore_support(y_true, y_pred, labels=labels, zero_division=0)
    
    class_metrics = {}
    for i, label in enumerate(labels):
        class_metrics[label] = {
            "precision": round(float(prec_classes[i]), 4),
            "recall": round(float(rec_classes[i]), 4),
            "f1_score": round(float(f1_classes[i]), 4),
            "support": int(support_classes[i])
        }
        
    cm = confusion_matrix(y_true, y_pred, labels=labels).tolist()
    
    return {
        "has_ground_truth": True,
        "evaluated_records": len(valid_pairs),
        "metrics": {
            "accuracy": round(float(acc), 4),
            "macro_precision": round(float(prec_macro), 4),
            "macro_recall": round(float(rec_macro), 4),
            "macro_f1": round(float(f1_macro), 4),
            "weighted_f1": round(float(f1_weighted), 4),
            "class_metrics": class_metrics
        },
        "confusion_matrix": {
            "labels": labels,
            "matrix": cm
        }
    }

def compute_data_hygiene_metrics(
    raw_df_rows: int,
    cleaned_records: List[Dict[str, Any]],
    duplicate_count: int
) -> Dict[str, Any]:
    """
    Computes data quality and hygiene statistics.
    """
    total = len(cleaned_records)
    missing_text_count = raw_df_rows - total
    
    return {
        "raw_rows_uploaded": raw_df_rows,
        "valid_processed_records": total,
        "missing_or_blank_text_records": max(0, missing_text_count),
        "duplicate_records_detected": duplicate_count,
        "retention_rate_pct": round((total / raw_df_rows) * 100, 2) if raw_df_rows > 0 else 0.0
    }
