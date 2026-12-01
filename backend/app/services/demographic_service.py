from typing import List, Dict, Any, Optional

def categorize_age(age_val: Any) -> str:
    """
    Standardizes numerical age into demographic brackets.
    Returns 'Unknown' if age is missing or cannot be parsed.
    """
    if age_val is None or str(age_val).strip() == "" or str(age_val).lower() in ["nan", "none", "unknown", "null"]:
        return "Unknown"
    
    try:
        age_num = float(age_val)
        if age_num < 18:
            return "Under 18"
        elif 18 <= age_num <= 24:
            return "18–24"
        elif 25 <= age_num <= 34:
            return "25–34"
        elif 35 <= age_num <= 44:
            return "35–44"
        elif 45 <= age_num <= 54:
            return "45–54"
        elif age_num >= 55:
            return "55+"
        else:
            return "Unknown"
    except (ValueError, TypeError):
        # In case the string itself is already a bracket like '18-24'
        val_str = str(age_val).strip()
        if any(b in val_str for b in ["18-24", "18–24", "25-34", "25–34", "35-44", "35–44", "45-54", "45–54", "55+", "Under 18"]):
            return val_str
        return "Unknown"

def clean_category(val: Any) -> str:
    if val is None or str(val).strip() == "" or str(val).lower() in ["nan", "none", "null", "undefined"]:
        return "Unknown"
    cleaned = str(val).strip()
    return cleaned.capitalize() if len(cleaned) > 1 else cleaned.upper()

def compute_demographic_analytics(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes cross-tabulations and distributions strictly from dataset fields.
    Does not hallucinate or predict demographics.
    """
    total = len(records)
    if total == 0:
        return {
            "age_summary": {},
            "gender_summary": {},
            "location_summary": {},
            "platform_summary": {},
            "missing_stats": {}
        }
        
    age_counts: Dict[str, Dict[str, int]] = {}
    gender_counts: Dict[str, Dict[str, int]] = {}
    loc_counts: Dict[str, Dict[str, int]] = {}
    plat_counts: Dict[str, Dict[str, int]] = {}
    
    missing_age = 0
    missing_gender = 0
    missing_loc = 0
    missing_plat = 0
    
    for r in records:
        sentiment = r.get("sentiment", "Neutral")
        
        # 1. Age
        age_grp = r.get("age_group", "Unknown")
        if age_grp == "Unknown":
            missing_age += 1
        if age_grp not in age_counts:
            age_counts[age_grp] = {"total": 0, "Positive": 0, "Negative": 0, "Neutral": 0}
        age_counts[age_grp]["total"] += 1
        age_counts[age_grp][sentiment] = age_counts[age_grp].get(sentiment, 0) + 1
        
        # 2. Gender
        gender = r.get("gender", "Unknown")
        if gender == "Unknown":
            missing_gender += 1
        if gender not in gender_counts:
            gender_counts[gender] = {"total": 0, "Positive": 0, "Negative": 0, "Neutral": 0}
        gender_counts[gender]["total"] += 1
        gender_counts[gender][sentiment] = gender_counts[gender].get(sentiment, 0) + 1
        
        # 3. Location
        loc = r.get("location", "Unknown")
        if loc == "Unknown":
            missing_loc += 1
        if loc not in loc_counts:
            loc_counts[loc] = {"total": 0, "Positive": 0, "Negative": 0, "Neutral": 0}
        loc_counts[loc]["total"] += 1
        loc_counts[loc][sentiment] = loc_counts[loc].get(sentiment, 0) + 1
        
        # 4. Platform
        plat = r.get("platform", "Unknown")
        if plat == "Unknown":
            missing_plat += 1
        if plat not in plat_counts:
            plat_counts[plat] = {"total": 0, "Positive": 0, "Negative": 0, "Neutral": 0}
        plat_counts[plat]["total"] += 1
        plat_counts[plat][sentiment] = plat_counts[plat].get(sentiment, 0) + 1

    # Format lists sorted for charting
    age_list = [
        {"group": k, **v, "percentage": round((v["total"] / total) * 100, 2)}
        for k, v in sorted(age_counts.items(), key=lambda x: x[1]["total"], reverse=True)
    ]
    
    gender_list = [
        {"category": k, **v, "percentage": round((v["total"] / total) * 100, 2)}
        for k, v in sorted(gender_counts.items(), key=lambda x: x[1]["total"], reverse=True)
    ]
    
    # Top 12 locations
    loc_list = [
        {"location": k, **v, "percentage": round((v["total"] / total) * 100, 2)}
        for k, v in sorted(loc_counts.items(), key=lambda x: x[1]["total"], reverse=True)[:12]
    ]
    
    platform_list = [
        {"platform": k, **v, "percentage": round((v["total"] / total) * 100, 2)}
        for k, v in sorted(plat_counts.items(), key=lambda x: x[1]["total"], reverse=True)
    ]

    return {
        "age_distribution": age_list,
        "gender_distribution": gender_list,
        "location_distribution": loc_list,
        "platform_distribution": platform_list,
        "missing_statistics": {
            "total_records": total,
            "missing_age": missing_age,
            "missing_age_pct": round((missing_age / total) * 100, 2),
            "missing_gender": missing_gender,
            "missing_gender_pct": round((missing_gender / total) * 100, 2),
            "missing_location": missing_loc,
            "missing_location_pct": round((missing_loc / total) * 100, 2),
            "missing_platform": missing_plat,
            "missing_platform_pct": round((missing_plat / total) * 100, 2)
        }
    }
