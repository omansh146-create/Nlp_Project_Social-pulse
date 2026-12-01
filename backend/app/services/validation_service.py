import re
import pandas as pd
from typing import Dict, Any, List, Optional, Tuple

def auto_detect_columns(df: pd.DataFrame) -> Dict[str, Optional[str]]:
    """
    Intelligently maps CSV column headers to Social Pulse conceptual roles:
    - text: content, tweet, review, comment, post, message, text
    - platform: platform, source, channel, site, app
    - age: age, user_age, customer_age
    - gender: gender, sex
    - location: location, city, state, country, region, geo
    - timestamp: timestamp, date, created_at, time, datetime
    - true_sentiment: true_sentiment, ground_truth, actual_sentiment, label, target
    """
    cols = list(df.columns)
    mapping: Dict[str, Optional[str]] = {
        "text": None,
        "platform": None,
        "age": None,
        "gender": None,
        "location": None,
        "timestamp": None,
        "true_sentiment": None
    }
    
    col_lower = {c: str(c).lower().strip() for c in cols}
    
    # Text column matchers
    for c, low in col_lower.items():
        if low in ["text", "content", "tweet", "review", "comment", "message", "post", "body"]:
            mapping["text"] = c
            break
    if not mapping["text"]:
        # Fallback: look for substring or the column with highest average string length
        for c, low in col_lower.items():
            if any(k in low for k in ["text", "tweet", "review", "msg"]):
                mapping["text"] = c
                break
        if not mapping["text"]:
            # Pick first string object column with length > 15
            for c in cols:
                if df[c].dtype == object and df[c].dropna().astype(str).str.len().mean() > 15:
                    mapping["text"] = c
                    break

    # Platform matchers
    for c, low in col_lower.items():
        if low in ["platform", "source", "channel", "site", "network", "media"]:
            mapping["platform"] = c
            break

    # Age matchers
    for c, low in col_lower.items():
        if low in ["age", "user_age", "customer_age", "years"]:
            mapping["age"] = c
            break

    # Gender matchers
    for c, low in col_lower.items():
        if low in ["gender", "sex"]:
            mapping["gender"] = c
            break

    # Location matchers
    for c, low in col_lower.items():
        if low in ["location", "city", "country", "state", "region", "geo"]:
            mapping["location"] = c
            break

    # Timestamp matchers
    for c, low in col_lower.items():
        if any(k in low for k in ["timestamp", "date", "created", "time"]):
            mapping["timestamp"] = c
            break

    # Ground truth sentiment matchers
    for c, low in col_lower.items():
        if any(k in low for k in ["true_sentiment", "actual_sentiment", "ground_truth", "sentiment_label", "label"]):
            mapping["true_sentiment"] = c
            break

    return mapping

def validate_and_inspect_csv(file_path: str) -> Dict[str, Any]:
    """
    Validates CSV structure and returns diagnostic metadata.
    """
    try:
        # Try UTF-8 first, fallback to latin-1
        try:
            df = pd.read_csv(file_path, encoding='utf-8')
        except UnicodeDecodeError:
            df = pd.read_csv(file_path, encoding='latin-1')
    except Exception as e:
        raise ValueError(f"Could not parse CSV file: {str(e)}")
        
    total_rows = len(df)
    columns = list(df.columns)
    
    if total_rows == 0:
        raise ValueError("Uploaded CSV file is empty (contains 0 records).")
        
    suggested_mapping = auto_detect_columns(df)
    
    # Missing values per column
    missing_counts = {col: int(df[col].isna().sum()) for col in columns}
    
    # Duplicate rows
    duplicate_count = int(df.duplicated().sum())
    
    # Preview top 5 rows
    preview = df.head(5).fillna("").to_dict(orient="records")
    
    # Generate human-friendly diagnostic summary
    detected_fields = []
    if suggested_mapping.get("text"):
        detected_fields.append(f"Text column ('{suggested_mapping['text']}')")
    if suggested_mapping.get("platform"):
        detected_fields.append(f"Platform ('{suggested_mapping['platform']}')")
    if suggested_mapping.get("age"):
        detected_fields.append(f"Age ('{suggested_mapping['age']}')")
    if suggested_mapping.get("gender"):
        detected_fields.append(f"Gender ('{suggested_mapping['gender']}')")
    if suggested_mapping.get("location"):
        detected_fields.append(f"Location ('{suggested_mapping['location']}')")
    if suggested_mapping.get("true_sentiment"):
        detected_fields.append(f"Ground Truth Sentiment ('{suggested_mapping['true_sentiment']}')")
        
    validation_message = f"Dataset validated with {total_rows:,} records and {len(columns)} columns. Identified: {', '.join(detected_fields) if detected_fields else 'No matching fields yet'}."
    
    return {
        "record_count": total_rows,
        "columns": columns,
        "suggested_mapping": suggested_mapping,
        "missing_counts": missing_counts,
        "duplicate_count": duplicate_count,
        "preview": preview,
        "validation_message": validation_message
    }
