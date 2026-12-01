import asyncio
import json
from fastapi import APIRouter, HTTPException, BackgroundTasks, Request
from sse_starlette.sse import EventSourceResponse
from typing import Dict, Any, List

from app.services.pipeline_manager import PipelineManager, get_subscribers, _event_subscribers
from app.services.dataset_service import get_dataset_by_id
from app.models.schemas import StartAnalysisRequest

router = APIRouter(prefix="/api/analysis", tags=["Pipeline & Analysis"])

@router.post("/{dataset_id}/start")
async def start_analysis(
    dataset_id: str,
    request: StartAnalysisRequest,
    background_tasks: BackgroundTasks
):
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found.")
        
    mapping_dict = request.column_mapping.dict()
    if not mapping_dict.get("text"):
        raise HTTPException(status_code=400, detail="A valid 'text' column mapping is strictly required for NLP processing.")
        
    # Launch async background task for actual execution
    background_tasks.add_task(
        PipelineManager.execute_pipeline,
        dataset_id=dataset_id,
        column_mapping=mapping_dict,
        num_topics=request.num_topics or 5,
        sentiment_model=request.sentiment_model or "vader_lexicon"
    )
    
    return {
        "message": "NLP processing pipeline initiated.",
        "dataset_id": dataset_id,
        "status": "processing"
    }

@router.get("/{dataset_id}/stages")
def get_stages(dataset_id: str):
    ds = get_dataset_by_id(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found.")
    stages = PipelineManager.get_pipeline_stages(dataset_id)
    return {
        "dataset_id": dataset_id,
        "processing_status": ds["processing_status"],
        "stages": stages
    }

@router.get("/{dataset_id}/stream")
async def stream_pipeline_events(dataset_id: str, request: Request):
    """
    Server-Sent Events (SSE) stream delivering real-time pipeline milestones
    as each of the 13 processing stages completes.
    """
    queue: asyncio.Queue = asyncio.Queue()
    subs = get_subscribers(dataset_id)
    subs.append(queue)

    async def event_generator():
        try:
            # Yield initial snapshot of current stages first
            stages = PipelineManager.get_pipeline_stages(dataset_id)
            yield {
                "event": "snapshot",
                "data": json.dumps({"dataset_id": dataset_id, "stages": stages})
            }
            
            while True:
                # Check client disconnect
                if await request.is_disconnected():
                    break
                    
                try:
                    event_data = await asyncio.wait_for(queue.get(), timeout=1.0)
                    yield {
                        "event": "stage_update",
                        "data": json.dumps(event_data)
                    }
                    if event_data.get("stage_id") in ["processing_completed", "pipeline_error"]:
                        # Small delay then end stream
                        await asyncio.sleep(0.5)
                        break
                except asyncio.TimeoutError:
                    # Keep-alive heartbeat
                    yield {
                        "event": "ping",
                        "data": json.dumps({"timestamp": asyncio.get_event_loop().time()})
                    }
        finally:
            if queue in subs:
                subs.remove(queue)

    return EventSourceResponse(event_generator())
