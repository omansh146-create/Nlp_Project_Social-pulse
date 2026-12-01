import asyncio
import json
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional, AsyncGenerator
import pandas as pd

from app.config import DATASETS_DIR
from app.database import get_db
from app.services.preprocessing import clean_social_text
from app.services.tokenization import tokenize_text, remove_stopwords, lemmatize_tokens, stem_tokens, compute_corpus_token_stats
from app.services.sentiment_service import sentiment_engine
from app.services.tfidf_service import compute_corpus_tfidf
from app.services.topic_modeling import fit_lda_topic_model
from app.services.demographic_service import categorize_age, clean_category, compute_demographic_analytics
from app.services.evaluation_service import evaluate_sentiment_models, compute_data_hygiene_metrics

# Stage definitions with pedagogical descriptions
PIPELINE_STAGES = [
    {
        "index": 1,
        "id": "dataset_uploaded",
        "name": "Dataset Uploaded",
        "explanation": "Validating physical file integrity, encoding, and reading records into memory."
    },
    {
        "index": 2,
        "id": "dataset_validation",
        "name": "Dataset Validation",
        "explanation": "Inspecting column structures, null values, and verifying required text field availability."
    },
    {
        "index": 3,
        "id": "text_extraction",
        "name": "Text Extraction",
        "explanation": "Extracting unstructured conversation text according to column mappings and filtering blank entries."
    },
    {
        "index": 4,
        "id": "text_cleaning",
        "name": "Text Cleaning",
        "explanation": "Removing social media noise: URLs, @mentions, HTML entities, and formatting symbols."
    },
    {
        "index": 5,
        "id": "tokenization",
        "name": "Word Tokenization",
        "explanation": "Segmenting continuous sentence strings into individual linguistic word tokens (NLTK Tokenizer)."
    },
    {
        "index": 6,
        "id": "stopword_removal",
        "name": "Stop-word Removal",
        "explanation": "Filtering high-frequency low-information words (the, is, at, which, on) using English lexicons."
    },
    {
        "index": 7,
        "id": "text_normalization",
        "name": "Text Normalization",
        "explanation": "Morphological reduction: computing WordNet lemmas and Porter stems for linguistic consistency."
    },
    {
        "index": 8,
        "id": "sentiment_analysis",
        "name": "Sentiment Classification",
        "explanation": "Classifying opinions into Positive, Negative, and Neutral with calibrated confidence scores."
    },
    {
        "index": 9,
        "id": "tfidf_vectorization",
        "name": "TF-IDF Vectorization",
        "explanation": "Transforming text into numerical vector space using Term Frequency-Inverse Document Frequency."
    },
    {
        "index": 10,
        "id": "topic_modeling",
        "name": "Topic Modeling (LDA)",
        "explanation": "Unsupervised Latent Dirichlet Allocation to discover underlying thematic conversation clusters."
    },
    {
        "index": 11,
        "id": "demographic_processing",
        "name": "Demographic Aggregation",
        "explanation": "Grouping opinions across available age brackets, gender categories, platforms, and locations."
    },
    {
        "index": 12,
        "id": "analytics_generation",
        "name": "Analytics Generation",
        "explanation": "Synthesizing cross-tabulations, sentiment distributions, and dataset evaluation metrics."
    },
    {
        "index": 13,
        "id": "processing_completed",
        "name": "Processing Completed",
        "explanation": "Final database indexing completed. All analytics insights and conversation explorer records are ready."
    }
]

# In-memory pub/sub queues for SSE streaming per dataset
_event_subscribers: Dict[str, List[asyncio.Queue]] = {}

def get_subscribers(dataset_id: str) -> List[asyncio.Queue]:
    if dataset_id not in _event_subscribers:
        _event_subscribers[dataset_id] = []
    return _event_subscribers[dataset_id]

async def broadcast_event(dataset_id: str, event_data: Dict[str, Any]):
    subscribers = get_subscribers(dataset_id)
    for q in subscribers:
        await q.put(event_data)

class PipelineManager:
    @staticmethod
    def get_pipeline_stages(dataset_id: str) -> List[Dict[str, Any]]:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM pipeline_events 
                WHERE dataset_id = ? 
                ORDER BY stage_index ASC
            """, (dataset_id,))
            rows = cursor.fetchall()
            
        if rows:
            return [
                {
                    "stage_index": r["stage_index"],
                    "stage_id": r["stage_id"],
                    "stage_name": r["stage_name"],
                    "status": r["status"],
                    "duration_ms": r["duration_ms"],
                    "start_time": r["start_time"],
                    "end_time": r["end_time"],
                    "explanation": r["explanation"],
                    "output_metadata": json.loads(r["output_metadata"]) if r["output_metadata"] else {},
                    "error_message": r["error_message"]
                }
                for r in rows
            ]
            
        # If not started yet, return default template
        return [
            {
                "stage_index": s["index"],
                "stage_id": s["id"],
                "stage_name": s["name"],
                "status": "waiting",
                "duration_ms": 0.0,
                "start_time": None,
                "end_time": None,
                "explanation": s["explanation"],
                "output_metadata": None,
                "error_message": None
            }
            for s in PIPELINE_STAGES
        ]

    @staticmethod
    async def record_stage(
        dataset_id: str,
        stage_idx: int,
        stage_id: str,
        stage_name: str,
        status: str,
        duration_ms: float,
        explanation: str,
        output_metadata: Optional[Dict[str, Any]] = None,
        error_message: Optional[str] = None
    ):
        now_str = datetime.utcnow().isoformat()
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO pipeline_events 
                (dataset_id, stage_index, stage_id, stage_name, status, duration_ms, start_time, end_time, explanation, output_metadata, error_message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                dataset_id, stage_idx, stage_id, stage_name, status, duration_ms, now_str, now_str,
                explanation, json.dumps(output_metadata) if output_metadata else None, error_message
            ))
            
        event_payload = {
            "dataset_id": dataset_id,
            "stage_index": stage_idx,
            "stage_id": stage_id,
            "stage_name": stage_name,
            "status": status,
            "duration_ms": duration_ms,
            "explanation": explanation,
            "output_metadata": output_metadata,
            "error_message": error_message
        }
        await broadcast_event(dataset_id, event_payload)

    @staticmethod
    async def execute_pipeline(
        dataset_id: str,
        column_mapping: Dict[str, Optional[str]],
        num_topics: int = 5,
        sentiment_model: str = "vader_lexicon"
    ):
        # Update dataset status to 'processing'
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("UPDATE datasets SET processing_status = 'processing', column_mapping = ? WHERE id = ?", 
                           (json.dumps(column_mapping), dataset_id))
            cursor.execute("SELECT * FROM datasets WHERE id = ?", (dataset_id,))
            ds = cursor.fetchone()
            
        if not ds:
            return
            
        file_path = DATASETS_DIR / ds["filename"]
        text_col = column_mapping.get("text")
        plat_col = column_mapping.get("platform")
        age_col = column_mapping.get("age")
        gen_col = column_mapping.get("gender")
        loc_col = column_mapping.get("location")
        time_col = column_mapping.get("timestamp")
        truth_col = column_mapping.get("true_sentiment")

        try:
            # Stage 1: Dataset Uploaded
            t0 = time.time()
            try:
                df = pd.read_csv(file_path, encoding='utf-8')
            except UnicodeDecodeError:
                df = pd.read_csv(file_path, encoding='latin-1')
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 1, "dataset_uploaded", "Dataset Uploaded", "completed", dur,
                "File parsed from local repository storage.",
                {"file_size_bytes": ds["file_size"], "raw_row_count": len(df), "columns_found": list(df.columns)}
            )

            # Stage 2: Dataset Validation
            t0 = time.time()
            if not text_col or text_col not in df.columns:
                raise ValueError(f"Selected text column '{text_col}' not found in dataset columns: {list(df.columns)}")
            
            missing_text_count = int(df[text_col].isna().sum())
            duplicate_count = int(df.duplicated(subset=[text_col]).sum())
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 2, "dataset_validation", "Dataset Validation", "completed", dur,
                "Structure and column mapping successfully validated.",
                {
                    "text_column": text_col,
                    "missing_text_rows": missing_text_count,
                    "duplicate_text_rows": duplicate_count,
                    "usable_rows": len(df) - missing_text_count
                }
            )

            # Stage 3: Text Extraction
            t0 = time.time()
            valid_df = df.dropna(subset=[text_col]).copy()
            raw_texts = [str(t) for t in valid_df[text_col].tolist()]
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 3, "text_extraction", "Text Extraction", "completed", dur,
                "Extracted valid textual strings for the NLP processing engine.",
                {
                    "extracted_count": len(raw_texts),
                    "sample_raw": raw_texts[:3] if raw_texts else []
                }
            )

            # Stage 4: Text Cleaning
            t0 = time.time()
            cleaned_texts = [clean_social_text(t) for t in raw_texts]
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 4, "text_cleaning", "Text Cleaning", "completed", dur,
                "Stripped URLs, emojis, social handles, and HTML entity noise.",
                {
                    "cleaned_count": len(cleaned_texts),
                    "comparison": [
                        {"raw": raw_texts[i], "cleaned": cleaned_texts[i]}
                        for i in range(min(3, len(raw_texts)))
                    ]
                }
            )

            # Stage 5: Word Tokenization
            t0 = time.time()
            raw_tokens_list = [tokenize_text(t) for t in cleaned_texts]
            token_stats = compute_corpus_token_stats(raw_tokens_list)
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 5, "tokenization", "Word Tokenization", "completed", dur,
                "Tokenized sentences into words and computed vocabulary stats.",
                {
                    "total_tokens": token_stats["total_tokens"],
                    "vocabulary_size": token_stats["vocabulary_size"],
                    "type_token_ratio": token_stats["type_token_ratio"],
                    "sample_tokens": raw_tokens_list[0] if raw_tokens_list else []
                }
            )

            # Stage 6: Stop-word Removal
            t0 = time.time()
            filtered_tokens_list = []
            all_removed_stopwords = []
            for tokens in raw_tokens_list:
                f_tokens, r_words = remove_stopwords(tokens)
                filtered_tokens_list.append(f_tokens)
                all_removed_stopwords.extend(r_words)
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 6, "stopword_removal", "Stop-word Removal", "completed", dur,
                "Removed high-frequency non-informative stop words.",
                {
                    "total_stopwords_removed": len(all_removed_stopwords),
                    "unique_stopwords_filtered": len(set(all_removed_stopwords)),
                    "sample_filtered": filtered_tokens_list[0] if filtered_tokens_list else []
                }
            )

            # Stage 7: Text Normalization (Lemmatization & Stemming)
            t0 = time.time()
            lemmatized_list = [lemmatize_tokens(toks) for toks in filtered_tokens_list]
            stemmed_list = [stem_tokens(toks) for toks in filtered_tokens_list]
            # Normalised cleaned text representations
            normalized_texts = [" ".join(toks) for toks in lemmatized_list]
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 7, "text_normalization", "Text Normalization", "completed", dur,
                "Computed WordNet lemmas and Porter stems for root standardization.",
                {
                    "sample_comparison": {
                        "tokens": filtered_tokens_list[0][:6] if filtered_tokens_list and filtered_tokens_list[0] else [],
                        "lemmas": lemmatized_list[0][:6] if lemmatized_list and lemmatized_list[0] else [],
                        "stems": stemmed_list[0][:6] if stemmed_list and stemmed_list[0] else []
                    }
                }
            )

            # Stage 8: Sentiment Analysis
            t0 = time.time()
            sentiment_results = []
            sent_counts = {"Positive": 0, "Negative": 0, "Neutral": 0}
            for text in raw_texts:
                res = sentiment_engine.analyze_record(text, model_type=sentiment_model)
                sentiment_results.append(res)
                sent_counts[res["sentiment"]] = sent_counts.get(res["sentiment"], 0) + 1
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 8, "sentiment_analysis", "Sentiment Classification", "completed", dur,
                f"Classified all records using {sentiment_model.replace('_', ' ').title()}.",
                {
                    "model_used": sentiment_model,
                    "positive_count": sent_counts["Positive"],
                    "negative_count": sent_counts["Negative"],
                    "neutral_count": sent_counts["Neutral"],
                    "sample_predictions": [
                        {
                            "text": raw_texts[i],
                            "sentiment": sentiment_results[i]["sentiment"],
                            "confidence": sentiment_results[i]["confidence_score"]
                        }
                        for i in range(min(3, len(raw_texts)))
                    ]
                }
            )

            # Stage 9: TF-IDF Vectorization
            t0 = time.time()
            tfidf_results = compute_corpus_tfidf(normalized_texts)
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 9, "tfidf_vectorization", "TF-IDF Vectorization", "completed", dur,
                "Extracted n-gram weights and feature space matrix.",
                {
                    "vocabulary_size": tfidf_results["vocabulary_size"],
                    "matrix_shape": tfidf_results["feature_matrix_shape"],
                    "sparsity": tfidf_results["sparsity"],
                    "top_terms": tfidf_results["top_terms"][:10]
                }
            )

            # Stage 10: Topic Modeling (LDA)
            t0 = time.time()
            topic_results = fit_lda_topic_model(normalized_texts, num_topics=num_topics)
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 10, "topic_modeling", "Topic Modeling (LDA)", "completed", dur,
                f"Discovered {len(topic_results['topics'])} statistical topics using Latent Dirichlet Allocation.",
                {
                    "num_topics": len(topic_results["topics"]),
                    "perplexity": topic_results["perplexity"],
                    "log_likelihood": topic_results["log_likelihood"],
                    "topics_summary": [
                        {"topic": t["name"], "keywords": t["keywords"][:5], "pct": t["percentage"]}
                        for t in topic_results["topics"]
                    ]
                }
            )

            # Stage 11: Demographic Data Processing
            t0 = time.time()
            processed_records = []
            for idx, (_, row) in enumerate(valid_df.iterrows()):
                sent_info = sentiment_results[idx]
                topic_idx = topic_results["doc_topic_assignments"][idx] if topic_results["doc_topic_assignments"] else 0
                
                # Extract demographic attributes safely
                age_val = row[age_col] if age_col and age_col in row and pd.notna(row[age_col]) else None
                age_group = categorize_age(age_val)
                
                gender_val = clean_category(row[gen_col]) if gen_col and gen_col in row and pd.notna(row[gen_col]) else "Unknown"
                loc_val = clean_category(row[loc_col]) if loc_col and loc_col in row and pd.notna(row[loc_col]) else "Unknown"
                plat_val = clean_category(row[plat_col]) if plat_col and plat_col in row and pd.notna(row[plat_col]) else "Unknown"
                time_val = str(row[time_col]).strip() if time_col and time_col in row and pd.notna(row[time_col]) else None
                truth_val = str(row[truth_col]).strip() if truth_col and truth_col in row and pd.notna(row[truth_col]) else None
                
                processed_records.append({
                    "dataset_id": dataset_id,
                    "row_index": idx,
                    "original_text": raw_texts[idx],
                    "cleaned_text": cleaned_texts[idx],
                    "tokens": lemmatized_list[idx],
                    "sentiment": sent_info["sentiment"],
                    "confidence_score": sent_info["confidence_score"],
                    "sentiment_model": sent_info.get("model_name", sentiment_model),
                    "topic_id": topic_idx,
                    "platform": plat_val,
                    "age": int(age_val) if age_val is not None and str(age_val).isdigit() else None,
                    "age_group": age_group,
                    "gender": gender_val,
                    "location": loc_val,
                    "timestamp": time_val,
                    "true_sentiment": truth_val
                })
                
            demo_analytics = compute_demographic_analytics(processed_records)
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 11, "demographic_processing", "Demographic Aggregation", "completed", dur,
                "Aggregated cross-tabulations across age groups, gender, platform, and geography.",
                {
                    "age_groups_found": [a["group"] for a in demo_analytics["age_distribution"]],
                    "gender_categories_found": [g["category"] for g in demo_analytics["gender_distribution"]],
                    "platforms_found": [p["platform"] for p in demo_analytics["platform_distribution"]],
                    "missing_stats": demo_analytics["missing_statistics"]
                }
            )

            # Stage 12: Analytics Generation & Evaluation
            t0 = time.time()
            # Save Topics into Database
            with get_db() as conn:
                cursor = conn.cursor()
                cursor.execute("DELETE FROM topics WHERE dataset_id = ?", (dataset_id,))
                for t in topic_results["topics"]:
                    # Compute sentiment distribution for this topic
                    t_records = [r for r in processed_records if r["topic_id"] == t["topic_number"]]
                    t_sent = {"Positive": 0, "Negative": 0, "Neutral": 0}
                    for r in t_records:
                        t_sent[r["sentiment"]] = t_sent.get(r["sentiment"], 0) + 1
                        
                    cursor.execute("""
                        INSERT INTO topics (dataset_id, topic_number, name, keywords, record_count, percentage, sentiment_distribution)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    """, (
                        dataset_id, t["topic_number"], t["name"], json.dumps(t["keywords"]),
                        t["record_count"], t["percentage"], json.dumps(t_sent)
                    ))
                    
                # Save Records into Database
                cursor.execute("DELETE FROM records WHERE dataset_id = ?", (dataset_id,))
                record_tuples = [
                    (
                        r["dataset_id"], r["row_index"], r["original_text"], r["cleaned_text"],
                        json.dumps(r["tokens"]), r["sentiment"], r["confidence_score"],
                        r["sentiment_model"], r["topic_id"], r["platform"], r["age"],
                        r["age_group"], r["gender"], r["location"], r["timestamp"], r["true_sentiment"]
                    )
                    for r in processed_records
                ]
                cursor.executemany("""
                    INSERT INTO records (dataset_id, row_index, original_text, cleaned_text, tokens, sentiment,
                                        confidence_score, sentiment_model, topic_id, platform, age, age_group,
                                        gender, location, timestamp, true_sentiment)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, record_tuples)

                # Compute Evaluation
                pred_labels = [r["sentiment"] for r in processed_records]
                truth_labels = [r["true_sentiment"] for r in processed_records]
                eval_res = evaluate_sentiment_models(pred_labels, truth_labels)
                hygiene_res = compute_data_hygiene_metrics(len(df), processed_records, duplicate_count)
                
                cursor.execute("DELETE FROM evaluations WHERE dataset_id = ?", (dataset_id,))
                cursor.execute("""
                    INSERT INTO evaluations (dataset_id, created_at, has_ground_truth, metrics, confusion_matrix, data_hygiene, topic_evaluation)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (
                    dataset_id, datetime.utcnow().isoformat(),
                    1 if eval_res["has_ground_truth"] else 0,
                    json.dumps(eval_res.get("metrics")),
                    json.dumps(eval_res.get("confusion_matrix")),
                    json.dumps(hygiene_res),
                    json.dumps({"perplexity": topic_results["perplexity"], "log_likelihood": topic_results["log_likelihood"]})
                ))
                
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 12, "analytics_generation", "Analytics Generation", "completed", dur,
                "Computed KPI summaries, sentiment balances, and model evaluation metrics.",
                {
                    "evaluated_ground_truth": eval_res["has_ground_truth"],
                    "accuracy": eval_res.get("metrics", {}).get("accuracy") if eval_res["has_ground_truth"] else "N/A (No Ground Truth Labels)",
                    "records_persisted": len(processed_records)
                }
            )

            # Stage 13: Processing Completed
            t0 = time.time()
            with get_db() as conn:
                cursor = conn.cursor()
                cursor.execute("UPDATE datasets SET processing_status = 'completed', record_count = ? WHERE id = ?",
                               (len(processed_records), dataset_id))
            dur = round((time.time() - t0) * 1000, 2)
            await PipelineManager.record_stage(
                dataset_id, 13, "processing_completed", "Processing Completed", "completed", dur,
                "All pipeline stages finished successfully. Dashboard and explorer are ready for inspection.",
                {"status": "READY", "total_records_indexed": len(processed_records)}
            )

        except Exception as e:
            # Mark current stage as failed
            with get_db() as conn:
                cursor = conn.cursor()
                cursor.execute("UPDATE datasets SET processing_status = 'failed' WHERE id = ?", (dataset_id,))
            await PipelineManager.record_stage(
                dataset_id, 99, "pipeline_error", "Processing Failed", "failed", 0.0,
                "An error occurred during pipeline execution.",
                None, str(e)
            )
            raise
