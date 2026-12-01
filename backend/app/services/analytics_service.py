import json
from typing import Dict, Any, List, Optional
from app.database import get_db
from app.services.demographic_service import compute_demographic_analytics

def get_dataset_dashboard_metrics(dataset_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        
        # 1. Dataset info
        cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
        ds = cursor.fetchone()
        if not ds:
            return None
            
        cursor.execute("SELECT COUNT(*) as total_datasets FROM datasets")
        total_datasets = cursor.fetchone()["total_datasets"]
        
        # 2. Records aggregate
        cursor.execute("""
            SELECT 
                COUNT(*) as total_records,
                SUM(CASE WHEN sentiment = 'Positive' THEN 1 ELSE 0 END) as pos_count,
                SUM(CASE WHEN sentiment = 'Negative' THEN 1 ELSE 0 END) as neg_count,
                SUM(CASE WHEN sentiment = 'Neutral' THEN 1 ELSE 0 END) as neu_count,
                AVG(confidence_score) as avg_conf,
                COUNT(DISTINCT platform) as total_platforms
            FROM records WHERE dataset_id = ?
        """, (dataset_id,))
        agg = cursor.fetchone()
        
        total = agg["total_records"] or 0
        pos = agg["pos_count"] or 0
        neg = agg["neg_count"] or 0
        neu = agg["neu_count"] or 0
        avg_conf = round(agg["avg_conf"] or 0.0, 4)
        platforms_count = agg["total_platforms"] or 0
        
        pos_pct = round((pos / total) * 100, 1) if total > 0 else 0.0
        neg_pct = round((neg / total) * 100, 1) if total > 0 else 0.0
        neu_pct = round((neu / total) * 100, 1) if total > 0 else 0.0
        
        # 3. Topics
        cursor.execute("SELECT * FROM topics WHERE dataset_id = ? ORDER BY topic_number ASC", (dataset_id,))
        topic_rows = cursor.fetchall()
        topics_list = []
        for tr in topic_rows:
            topics_list.append({
                "topic_id": tr["topic_number"],
                "name": tr["name"],
                "keywords": json.loads(tr["keywords"]),
                "record_count": tr["record_count"],
                "percentage": tr["percentage"],
                "sentiment_distribution": json.loads(tr["sentiment_distribution"]) if tr["sentiment_distribution"] else {}
            })
            
        # 4. Platform sentiment breakdown
        cursor.execute("""
            SELECT 
                platform,
                COUNT(*) as total,
                SUM(CASE WHEN sentiment = 'Positive' THEN 1 ELSE 0 END) as pos,
                SUM(CASE WHEN sentiment = 'Negative' THEN 1 ELSE 0 END) as neg,
                SUM(CASE WHEN sentiment = 'Neutral' THEN 1 ELSE 0 END) as neu
            FROM records 
            WHERE dataset_id = ?
            GROUP BY platform
            ORDER BY total DESC
        """, (dataset_id,))
        plat_rows = cursor.fetchall()
        plat_list = [
            {
                "platform": pr["platform"],
                "total": pr["total"],
                "Positive": pr["pos"],
                "Negative": pr["neg"],
                "Neutral": pr["neu"]
            }
            for pr in plat_rows
        ]
        
        # 5. Fetch records for demographic summary
        cursor.execute("""
            SELECT sentiment, age_group, gender, location, platform 
            FROM records WHERE dataset_id = ?
        """, (dataset_id,))
        records = [dict(r) for r in cursor.fetchall()]
        demographic_summary = compute_demographic_analytics(records)
        
    return {
        "dataset_id": dataset_id,
        "dataset_name": ds["original_filename"],
        "processing_status": ds["processing_status"],
        "total_records": total,
        "positive_count": pos,
        "positive_pct": pos_pct,
        "negative_count": neg,
        "negative_pct": neg_pct,
        "neutral_count": neu,
        "neutral_pct": neu_pct,
        "total_topics": len(topics_list),
        "total_platforms": platforms_count,
        "total_datasets": total_datasets,
        "avg_confidence": avg_conf,
        "sentiment_distribution": [
            {"name": "Positive", "value": pos, "percentage": pos_pct, "color": "#10B981"},
            {"name": "Neutral", "value": neu, "percentage": neu_pct, "color": "#06B6D4"},
            {"name": "Negative", "value": neg, "percentage": neg_pct, "color": "#EF4444"}
        ],
        "topic_distribution": topics_list,
        "platform_sentiment": plat_list,
        "demographic_summary": demographic_summary
    }

def query_conversations(
    dataset_id: str,
    sentiment: Optional[str] = None,
    topic_id: Optional[int] = None,
    platform: Optional[str] = None,
    age_group: Optional[str] = None,
    gender: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = "id",
    sort_order: str = "asc",
    page: int = 1,
    page_size: int = 20
) -> Dict[str, Any]:
    query = "SELECT * FROM records WHERE dataset_id = ?"
    params: List[Any] = [dataset_id]
    
    if sentiment and sentiment != "all":
        query += " AND sentiment = ?"
        params.append(sentiment)
        
    if topic_id is not None and topic_id != -1:
        query += " AND topic_id = ?"
        params.append(topic_id)
        
    if platform and platform != "all":
        query += " AND platform = ?"
        params.append(platform)
        
    if age_group and age_group != "all":
        query += " AND age_group = ?"
        params.append(age_group)
        
    if gender and gender != "all":
        query += " AND gender = ?"
        params.append(gender)
        
    if search and search.strip():
        query += " AND (original_text LIKE ? OR cleaned_text LIKE ?)"
        s = f"%{search.strip()}%"
        params.extend([s, s])
        
    # Get total count matching filters
    count_query = f"SELECT COUNT(*) as count FROM ({query})"
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(count_query, params)
        total_count = cursor.fetchone()["count"]
        
        # Order and pagination
        valid_cols = {"id": "id", "confidence": "confidence_score", "sentiment": "sentiment"}
        col = valid_cols.get(sort_by, "id")
        direction = "DESC" if sort_order.lower() == "desc" else "ASC"
        
        offset = (page - 1) * page_size
        paginated_query = f"{query} ORDER BY {col} {direction} LIMIT ? OFFSET ?"
        params.extend([page_size, offset])
        
        cursor.execute(paginated_query, params)
        rows = cursor.fetchall()
        
        # Fetch topics for name lookup
        cursor.execute("SELECT topic_number, name FROM topics WHERE dataset_id = ?", (dataset_id,))
        topic_map = {t["topic_number"]: t["name"] for t in cursor.fetchall()}
        
    results = []
    for r in rows:
        results.append({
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
            "topic_name": topic_map.get(r["topic_id"], f"Topic {r['topic_id'] + 1}"),
            "platform": r["platform"],
            "age": r["age"],
            "age_group": r["age_group"],
            "gender": r["gender"],
            "location": r["location"],
            "timestamp": r["timestamp"],
            "true_sentiment": r["true_sentiment"]
        })
        
    return {
        "records": results,
        "total_records": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": (total_count + page_size - 1) // page_size if total_count > 0 else 1
    }
