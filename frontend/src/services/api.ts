import {
  Dataset,
  UploadResponse,
  ColumnMapping,
  PipelineStage,
  DashboardMetrics,
  ConversationRecord,
  EvaluationResults
} from '../types';

const API_BASE = '/api';

export const api = {
  // Datasets
  async uploadDataset(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  async getDatasets(): Promise<Dataset[]> {
    const res = await fetch(`${API_BASE}/datasets`);
    if (!res.ok) throw new Error('Failed to fetch datasets');
    return res.json();
  },

  async getDataset(id: string): Promise<Dataset> {
    const res = await fetch(`${API_BASE}/datasets/${id}`);
    if (!res.ok) throw new Error('Failed to fetch dataset');
    return res.json();
  },

  async deleteDataset(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/datasets/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete dataset');
  },

  // Analysis Pipeline
  async startAnalysis(
    datasetId: string,
    columnMapping: ColumnMapping,
    numTopics: number = 5,
    sentimentModel: string = 'vader_lexicon'
  ): Promise<{ message: string; dataset_id: string; status: string }> {
    const res = await fetch(`${API_BASE}/analysis/${datasetId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        column_mapping: columnMapping,
        num_topics: numTopics,
        sentiment_model: sentimentModel,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to start analysis' }));
      throw new Error(err.detail || 'Failed to start analysis');
    }
    return res.json();
  },

  async getStages(datasetId: string): Promise<{ dataset_id: string; processing_status: string; stages: PipelineStage[] }> {
    const res = await fetch(`${API_BASE}/analysis/${datasetId}/stages`);
    if (!res.ok) throw new Error('Failed to fetch pipeline stages');
    return res.json();
  },

  getStageEventSource(datasetId: string): EventSource {
    return new EventSource(`${API_BASE}/analysis/${datasetId}/stream`);
  },

  // Analytics
  async getDashboardMetrics(datasetId: string): Promise<DashboardMetrics> {
    const res = await fetch(`${API_BASE}/analytics/${datasetId}/dashboard`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Dataset not processed yet' }));
      throw new Error(err.detail || 'Failed to fetch dashboard metrics');
    }
    return res.json();
  },

  // Conversations Explorer
  async getConversations(
    datasetId: string,
    params: {
      sentiment?: string;
      topic_id?: number;
      platform?: string;
      age_group?: string;
      gender?: string;
      search?: string;
      sort_by?: string;
      sort_order?: string;
      page?: number;
      page_size?: number;
    } = {}
  ): Promise<{
    records: ConversationRecord[];
    total_records: number;
    page: number;
    page_size: number;
    total_pages: number;
  }> {
    const query = new URLSearchParams();
    if (params.sentiment && params.sentiment !== 'all') query.append('sentiment', params.sentiment);
    if (params.topic_id !== undefined && params.topic_id !== -1) query.append('topic_id', String(params.topic_id));
    if (params.platform && params.platform !== 'all') query.append('platform', params.platform);
    if (params.age_group && params.age_group !== 'all') query.append('age_group', params.age_group);
    if (params.gender && params.gender !== 'all') query.append('gender', params.gender);
    if (params.search) query.append('search', params.search);
    if (params.sort_by) query.append('sort_by', params.sort_by);
    if (params.sort_order) query.append('sort_order', params.sort_order);
    if (params.page) query.append('page', String(params.page));
    if (params.page_size) query.append('page_size', String(params.page_size));

    const res = await fetch(`${API_BASE}/conversations/${datasetId}?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch conversations');
    return res.json();
  },

  // Evaluation
  async getEvaluation(datasetId: string): Promise<EvaluationResults> {
    const res = await fetch(`${API_BASE}/evaluation/${datasetId}`);
    if (!res.ok) throw new Error('Failed to fetch evaluation');
    return res.json();
  },

  // NLP Lab Live Sandbox Inspection
  async inspectText(text: string): Promise<any> {
    const res = await fetch(`${API_BASE}/nlplab/inspect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error('Failed to inspect text');
    return res.json();
  },
};
