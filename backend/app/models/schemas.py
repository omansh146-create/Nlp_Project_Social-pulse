from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class ColumnMapping(BaseModel):
    text: str
    platform: Optional[str] = None
    age: Optional[str] = None
    gender: Optional[str] = None
    location: Optional[str] = None
    timestamp: Optional[str] = None
    true_sentiment: Optional[str] = None

class DatasetUploadResponse(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_size: int
    upload_date: str
    record_count: int
    detected_columns: List[str]
    suggested_mapping: Dict[str, Optional[str]]
    preview: List[Dict[str, Any]]
    processing_status: str

class StartAnalysisRequest(BaseModel):
    column_mapping: ColumnMapping
    num_topics: Optional[int] = 5
    sentiment_model: Optional[str] = "vader_lexicon" # or "naive_bayes", "logistic_regression"

class DatasetSummary(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_size: int
    upload_date: str
    record_count: int
    processing_status: str
    column_mapping: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None

class PipelineStageInfo(BaseModel):
    stage_index: int
    stage_id: str
    stage_name: str
    status: str
    duration_ms: float
    explanation: str
    output_metadata: Optional[Dict[str, Any]] = None
    error_message: Optional[str] = None

class DashboardMetrics(BaseModel):
    dataset_id: str
    dataset_name: str
    total_records: int
    positive_count: int
    positive_pct: float
    negative_count: int
    negative_pct: float
    neutral_count: int
    neutral_pct: float
    total_topics: int
    total_platforms: int
    total_datasets: int
    avg_confidence: float
    sentiment_distribution: List[Dict[str, Any]]
    topic_distribution: List[Dict[str, Any]]
    platform_sentiment: List[Dict[str, Any]]
    demographic_summary: Dict[str, Any]

class ConversationRecord(BaseModel):
    id: int
    dataset_id: str
    row_index: int
    original_text: str
    cleaned_text: Optional[str] = None
    tokens: Optional[List[str]] = None
    sentiment: str
    confidence_score: float
    sentiment_model: Optional[str] = None
    topic_id: int
    topic_name: Optional[str] = None
    platform: str
    age: Optional[int] = None
    age_group: str
    gender: str
    location: str
    timestamp: Optional[str] = None
    true_sentiment: Optional[str] = None
