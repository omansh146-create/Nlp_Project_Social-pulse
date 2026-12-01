import sqlite3
import json
import logging
from contextlib import contextmanager
from typing import Generator, Any, Dict, List, Optional
from app.config import DB_PATH

logger = logging.getLogger("social_pulse.db")

@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        logger.error(f"Database error: {e}")
        raise
    finally:
        conn.close()

def init_db():
    with get_db() as conn:
        cursor = conn.cursor()
        
        # 1. Datasets table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS datasets (
                id TEXT PRIMARY KEY,
                filename TEXT NOT NULL,
                original_filename TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                upload_date TEXT NOT NULL,
                record_count INTEGER DEFAULT 0,
                column_mapping TEXT, -- JSON
                processing_status TEXT DEFAULT 'uploaded', -- uploaded, processing, completed, failed
                metadata TEXT -- JSON
            )
        """)
        
        # 2. Records table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dataset_id TEXT NOT NULL,
                row_index INTEGER NOT NULL,
                original_text TEXT NOT NULL,
                cleaned_text TEXT,
                tokens TEXT, -- JSON
                sentiment TEXT, -- Positive, Negative, Neutral
                confidence_score REAL DEFAULT 0.0,
                sentiment_model TEXT,
                topic_id INTEGER DEFAULT -1,
                platform TEXT DEFAULT 'Unknown',
                age INTEGER,
                age_group TEXT DEFAULT 'Unknown',
                gender TEXT DEFAULT 'Unknown',
                location TEXT DEFAULT 'Unknown',
                timestamp TEXT,
                true_sentiment TEXT,
                FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_records_dataset_id ON records(dataset_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_records_sentiment ON records(sentiment)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_records_topic ON records(topic_id)")
        
        # 3. Topics table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS topics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dataset_id TEXT NOT NULL,
                topic_number INTEGER NOT NULL,
                name TEXT NOT NULL,
                keywords TEXT NOT NULL, -- JSON list of strings
                record_count INTEGER DEFAULT 0,
                percentage REAL DEFAULT 0.0,
                sentiment_distribution TEXT, -- JSON
                FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_topics_dataset_id ON topics(dataset_id)")
        
        # 4. Pipeline stages / events table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS pipeline_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dataset_id TEXT NOT NULL,
                stage_index INTEGER NOT NULL,
                stage_id TEXT NOT NULL,
                stage_name TEXT NOT NULL,
                status TEXT NOT NULL, -- waiting, processing, completed, failed
                duration_ms REAL DEFAULT 0.0,
                start_time TEXT,
                end_time TEXT,
                explanation TEXT,
                output_metadata TEXT, -- JSON
                error_message TEXT,
                FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_events_dataset ON pipeline_events(dataset_id)")
        
        # 5. Evaluations table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS evaluations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dataset_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                has_ground_truth INTEGER DEFAULT 0,
                metrics TEXT, -- JSON
                confusion_matrix TEXT, -- JSON
                data_hygiene TEXT, -- JSON
                topic_evaluation TEXT, -- JSON
                FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_eval_dataset ON evaluations(dataset_id)")
        
        logger.info("Database initialized successfully.")
