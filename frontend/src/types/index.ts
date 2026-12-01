export interface ColumnMapping {
  text: string;
  platform?: string | null;
  age?: string | null;
  gender?: string | null;
  location?: string | null;
  timestamp?: string | null;
  true_sentiment?: string | null;
}

export interface Dataset {
  id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  upload_date: string;
  record_count: number;
  processing_status: 'uploaded' | 'processing' | 'completed' | 'failed';
  column_mapping?: ColumnMapping;
  metadata?: {
    columns?: string[];
    missing_counts?: Record<string, number>;
    duplicate_count?: number;
    validation_message?: string;
  };
}

export interface UploadResponse extends Dataset {
  detected_columns: string[];
  suggested_mapping: ColumnMapping;
  preview: Record<string, any>[];
  missing_counts: Record<string, number>;
  duplicate_count: number;
  validation_message: string;
}

export interface PipelineStage {
  stage_index: number;
  stage_id: string;
  stage_name: string;
  status: 'waiting' | 'processing' | 'completed' | 'failed';
  duration_ms: number;
  start_time?: string | null;
  end_time?: string | null;
  explanation: string;
  output_metadata?: Record<string, any> | null;
  error_message?: string | null;
}

export interface DashboardMetrics {
  dataset_id: string;
  dataset_name: string;
  processing_status: string;
  total_records: number;
  positive_count: number;
  positive_pct: number;
  negative_count: number;
  negative_pct: number;
  neutral_count: number;
  neutral_pct: number;
  total_topics: number;
  total_platforms: number;
  total_datasets: number;
  avg_confidence: number;
  sentiment_distribution: {
    name: string;
    value: number;
    percentage: number;
    color: string;
  }[];
  topic_distribution: {
    topic_id: number;
    name: string;
    keywords: string[];
    record_count: number;
    percentage: number;
    sentiment_distribution: Record<string, number>;
  }[];
  platform_sentiment: {
    platform: string;
    total: number;
    Positive: number;
    Negative: number;
    Neutral: number;
  }[];
  demographic_summary: {
    age_distribution: {
      group: string;
      total: number;
      percentage: number;
      Positive: number;
      Negative: number;
      Neutral: number;
    }[];
    gender_distribution: {
      category: string;
      total: number;
      percentage: number;
      Positive: number;
      Negative: number;
      Neutral: number;
    }[];
    location_distribution: {
      location: string;
      total: number;
      percentage: number;
      Positive: number;
      Negative: number;
      Neutral: number;
    }[];
    platform_distribution: {
      platform: string;
      total: number;
      percentage: number;
      Positive: number;
      Negative: number;
      Neutral: number;
    }[];
    missing_statistics: {
      total_records: number;
      missing_age: number;
      missing_age_pct: number;
      missing_gender: number;
      missing_gender_pct: number;
      missing_location: number;
      missing_location_pct: number;
      missing_platform: number;
      missing_platform_pct: number;
    };
  };
}

export interface ConversationRecord {
  id: number;
  dataset_id: string;
  row_index: number;
  original_text: string;
  cleaned_text?: string;
  tokens?: string[];
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  confidence_score: number;
  sentiment_model?: string;
  topic_id: number;
  topic_name?: string;
  platform: string;
  age?: number | null;
  age_group: string;
  gender: string;
  location: string;
  timestamp?: string | null;
  true_sentiment?: string | null;
}

export interface EvaluationResults {
  dataset_id: string;
  dataset_name: string;
  has_ground_truth: boolean;
  created_at?: string;
  sentiment_metrics?: {
    accuracy: number;
    macro_precision: number;
    macro_recall: number;
    macro_f1: number;
    weighted_f1: number;
    class_metrics: Record<string, {
      precision: number;
      recall: number;
      f1_score: number;
      support: number;
    }>;
  };
  confusion_matrix?: {
    labels: string[];
    matrix: number[][];
  };
  data_hygiene?: {
    raw_rows_uploaded: number;
    valid_processed_records: number;
    missing_or_blank_text_records: number;
    duplicate_records_detected: number;
    retention_rate_pct: number;
  };
  topic_evaluation?: {
    perplexity: number;
    log_likelihood: number;
  };
  notes?: string;
}
