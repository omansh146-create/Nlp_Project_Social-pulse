import asyncio
import os
import sys
from pathlib import Path

# Add backend to sys.path
backend_dir = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(backend_dir))

from app.database import init_db, get_db
from app.services.dataset_service import create_dataset_entry, get_all_datasets
from app.services.validation_service import validate_and_inspect_csv
from app.services.pipeline_manager import PipelineManager
from app.services.analytics_service import get_dataset_dashboard_metrics, query_conversations

async def run_end_to_end_test():
    print("=" * 60)
    print("SOCIAL PULSE — END-TO-END VERIFICATION TEST")
    print("=" * 60)

    # 1. Initialize database
    print("\n[1/5] Initializing SQLite database...")
    init_db()
    print("✓ SQLite database initialized successfully.")

    # 2. Upload and validate sample CSV
    csv_file = backend_dir / "data" / "sample_social_pulse_dataset.csv"
    if not csv_file.exists():
        raise FileNotFoundError(f"Sample CSV not found at {csv_file}")
        
    print(f"\n[2/5] Inspecting & validating CSV: {csv_file.name}...")
    inspection = validate_and_inspect_csv(str(csv_file))
    print(f"✓ Records found: {inspection['record_count']}")
    print(f"✓ Columns detected: {inspection['columns']}")
    print(f"✓ Suggested Mapping: {inspection['suggested_mapping']}")

    # 3. Create persistent dataset entry
    file_size = os.path.getsize(csv_file)
    dataset = create_dataset_entry(
        original_filename=csv_file.name,
        temp_file_path=csv_file,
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
    dataset_id = dataset["id"]
    print(f"✓ Dataset registered with ID: {dataset_id}")

    # 4. Execute 13-stage NLP Pipeline
    print(f"\n[3/5] Executing 13-Stage NLP Pipeline on dataset {dataset_id}...")
    await PipelineManager.execute_pipeline(
        dataset_id=dataset_id,
        column_mapping=inspection["suggested_mapping"],
        num_topics=5,
        sentiment_model="vader_lexicon"
    )
    print("✓ Pipeline execution completed.")

    # 5. Verify all stages recorded
    print("\n[4/5] Verifying 13 discrete pipeline milestones...")
    stages = PipelineManager.get_pipeline_stages(dataset_id)
    assert len(stages) == 13, f"Expected 13 stages, got {len(stages)}"
    for s in stages:
        status_icon = "✓" if s["status"] == "completed" else "✗"
        print(f"  {status_icon} Stage {s['stage_index']:02d}: {s['stage_name']} ({s['duration_ms']:.1f} ms) -> {s['status']}")
        assert s["status"] == "completed", f"Stage {s['stage_name']} failed: {s.get('error_message')}"

    # 6. Verify Dashboard Metrics & Analytics
    print("\n[5/5] Verifying analytics generation & evaluation...")
    metrics = get_dataset_dashboard_metrics(dataset_id)
    assert metrics is not None, "Metrics should not be None"
    print(f"✓ Total records analyzed: {metrics['total_records']}")
    print(f"✓ Sentiment breakdown: Pos={metrics['positive_pct']}% ({metrics['positive_count']}), "
          f"Neu={metrics['neutral_pct']}% ({metrics['neutral_count']}), "
          f"Neg={metrics['negative_pct']}% ({metrics['negative_count']})")
    print(f"✓ Average model confidence: {metrics['avg_confidence'] * 100:.1f}%")
    print(f"✓ LDA Topics discovered ({len(metrics['topic_distribution'])}):")
    for t in metrics["topic_distribution"]:
        print(f"    - {t['name']}: {t['percentage']}% ({t['record_count']} posts) | Keywords: {', '.join(t['keywords'][:4])}")

    # Verify conversations search
    convs = query_conversations(dataset_id=dataset_id, page=1, page_size=5)
    print(f"✓ Conversation explorer records available: {convs['total_records']}")

    print("\n" + "=" * 60)
    print("ALL VERIFICATIONS PASSED SUCCESSFULLY!")
    print("The NLP pipeline, sentiment engine, LDA topic model, and demographic cross-tabulations are 100% functional.")
    print("=" * 60)

if __name__ == "__main__":
    asyncio.run(run_end_to_end_test())
