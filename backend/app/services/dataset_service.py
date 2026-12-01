import uuid
import json
import os
import shutil
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Optional
from app.config import DATASETS_DIR
from app.database import get_db

def create_dataset_entry(
    original_filename: str,
    temp_file_path: Path,
    file_size: int,
    record_count: int,
    column_mapping: Dict[str, Optional[str]],
    metadata: Dict[str, Any]
) -> Dict[str, Any]:
    dataset_id = str(uuid.uuid4())
    stored_filename = f"{dataset_id}_{original_filename}"
    target_path = DATASETS_DIR / stored_filename
    
    shutil.copy2(temp_file_path, target_path)
    now_str = datetime.utcnow().isoformat()
    
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO datasets (id, filename, original_filename, file_size, upload_date, record_count, column_mapping, processing_status, metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            dataset_id,
            stored_filename,
            original_filename,
            file_size,
            now_str,
            record_count,
            json.dumps(column_mapping),
            "uploaded",
            json.dumps(metadata)
        ))
        
    return {
        "id": dataset_id,
        "filename": stored_filename,
        "original_filename": original_filename,
        "file_size": file_size,
        "upload_date": now_str,
        "record_count": record_count,
        "column_mapping": column_mapping,
        "processing_status": "uploaded",
        "metadata": metadata
    }

def get_all_datasets() -> List[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM datasets ORDER BY upload_date DESC")
        rows = cursor.fetchall()
        
    results = []
    for r in rows:
        results.append({
            "id": r["id"],
            "filename": r["filename"],
            "original_filename": r["original_filename"],
            "file_size": r["file_size"],
            "upload_date": r["upload_date"],
            "record_count": r["record_count"],
            "processing_status": r["processing_status"],
            "column_mapping": json.loads(r["column_mapping"]) if r["column_mapping"] else {},
            "metadata": json.loads(r["metadata"]) if r["metadata"] else {}
        })
    return results

def get_dataset_by_id(dataset_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
        r = cursor.fetchone()
        
    if not r:
        return None
        
    return {
        "id": r["id"],
        "filename": r["filename"],
        "original_filename": r["original_filename"],
        "file_size": r["file_size"],
        "upload_date": r["upload_date"],
        "record_count": r["record_count"],
        "processing_status": r["processing_status"],
        "column_mapping": json.loads(r["column_mapping"]) if r["column_mapping"] else {},
        "metadata": json.loads(r["metadata"]) if r["metadata"] else {}
    }

def delete_dataset(dataset_id: str) -> bool:
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        return False
        
    # Delete file from disk
    file_path = DATASETS_DIR / ds["filename"]
    if file_path.exists():
        try:
            os.remove(file_path)
        except Exception:
            pass
            
    # Cascade delete in database
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM pipeline_events WHERE dataset_id = ?", (dataset_id,))
        cursor.execute("DELETE FROM evaluations WHERE dataset_id = ?", (dataset_id,))
        cursor.execute("DELETE FROM topics WHERE dataset_id = ?", (dataset_id,))
        cursor.execute("DELETE FROM records WHERE dataset_id = ?", (dataset_id,))
        cursor.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
        
    return True
