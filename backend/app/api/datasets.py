import os
import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from typing import List, Dict, Any, Optional

from app.config import DATASETS_DIR, MAX_UPLOAD_SIZE_BYTES, ALLOWED_EXTENSIONS
from app.services.validation_service import validate_and_inspect_csv
from app.services.dataset_service import create_dataset_entry, get_all_datasets, get_dataset_by_id, delete_dataset
from app.models.schemas import DatasetSummary

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])

@router.post("/upload")
async def upload_csv_dataset(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing file name.")
        
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Invalid file format '{ext}'. Only CSV files are supported.")
        
    # Read content to check file size
    contents = await file.read()
    file_size = len(contents)
    if file_size > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(status_code=400, detail=f"File exceeds maximum allowed size of 20MB ({file_size} bytes).")
        
    # Write to a temporary buffer file for validation
    temp_dir = DATASETS_DIR / "temp"
    temp_dir.mkdir(exist_ok=True)
    temp_path = temp_dir / f"temp_{file.filename}"
    
    with open(temp_path, "wb") as f:
        f.write(contents)
        
    try:
        inspection = validate_and_inspect_csv(str(temp_path))
    except Exception as e:
        if temp_path.exists():
            os.remove(temp_path)
        raise HTTPException(status_code=400, detail=f"CSV Validation Error: {str(e)}")
        
    # Create persistent entry
    try:
        created = create_dataset_entry(
            original_filename=file.filename,
            temp_file_path=temp_path,
            file_size=file_size,
            record_count=inspection["record_count"],
            column_mapping=inspection["suggested_mapping"],
            metadata={
                "columns": inspection["columns"],
                "missing_counts": inspection["missing_counts"],
                "duplicate_count": inspection["duplicate_count"],
                "validation_message": inspection["validation_message"]
            }
        )
    finally:
        if temp_path.exists():
            os.remove(temp_path)
            
    return {
        **created,
        "detected_columns": inspection["columns"],
        "suggested_mapping": inspection["suggested_mapping"],
        "preview": inspection["preview"],
        "missing_counts": inspection["missing_counts"],
        "duplicate_count": inspection["duplicate_count"],
        "validation_message": inspection["validation_message"]
    }

@router.get("", response_model=List[DatasetSummary])
def list_datasets():
    return get_all_datasets()

@router.get("/{dataset_id}")
def get_dataset(dataset_id: str):
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return ds

@router.delete("/{dataset_id}")
def remove_dataset(dataset_id: str):
    success = delete_dataset(dataset_id)
    if not success:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return {"message": "Dataset and all associated records deleted successfully.", "dataset_id": dataset_id}
