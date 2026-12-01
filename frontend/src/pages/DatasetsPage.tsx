import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Database, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Trash2, 
  Play, 
  Sparkles, 
  Eye, 
  HelpCircle,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { ColumnMapping, UploadResponse } from '../types';

export const DatasetsPage: React.FC = () => {
  const navigate = useNavigate();
  const { datasets, selectedDataset, setSelectedDatasetId, refreshDatasets } = useDataset();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeUpload, setActiveUpload] = useState<UploadResponse | null>(null);

  // Manual column mapping state
  const [mapping, setMapping] = useState<ColumnMapping>({
    text: '',
    platform: '',
    age: '',
    gender: '',
    location: '',
    timestamp: '',
    true_sentiment: ''
  });

  const [numTopics, setNumTopics] = useState<number>(5);
  const [sentimentModel, setSentimentModel] = useState<string>('vader_lexicon');
  const [startingAnalysis, setStartingAnalysis] = useState<boolean>(false);

  const handleFileUpload = async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setUploadError('Only CSV files (.csv) are supported.');
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);
      const res = await api.uploadDataset(file);
      setActiveUpload(res);

      // Populate column mapping from automatic detection
      setMapping({
        text: res.suggested_mapping?.text || '',
        platform: res.suggested_mapping?.platform || '',
        age: res.suggested_mapping?.age || '',
        gender: res.suggested_mapping?.gender || '',
        location: res.suggested_mapping?.location || '',
        timestamp: res.suggested_mapping?.timestamp || '',
        true_sentiment: res.suggested_mapping?.true_sentiment || ''
      });

      await refreshDatasets();
      setSelectedDatasetId(res.id);
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleLoadSample = async (filename: string = 'sample_social_pulse_dataset.csv') => {
    try {
      setUploading(true);
      setUploadError(null);
      const res = await fetch(`/${filename}`);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: 'text/csv' });
      await handleFileUpload(file);
    } catch (e: any) {
      setUploadError('Could not load sample dataset: ' + e.message);
      setUploading(false);
    }
  };

  const handleStartAnalysis = async () => {
    if (!activeUpload && !selectedDataset) return;
    const targetId = activeUpload ? activeUpload.id : selectedDataset!.id;

    if (!mapping.text) {
      setUploadError('Please select a column for the Text field. It is required for NLP analysis.');
      return;
    }

    try {
      setStartingAnalysis(true);
      await api.startAnalysis(targetId, mapping, numTopics, sentimentModel);
      await refreshDatasets();
      setSelectedDatasetId(targetId);
      // Navigate straight to the processing pipeline!
      navigate('/pipeline');
    } catch (err: any) {
      setUploadError(err.message || 'Failed to start NLP pipeline');
    } finally {
      setStartingAnalysis(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this dataset? All its records, topics, and analysis results will be removed.')) {
      return;
    }
    try {
      await api.deleteDataset(id);
      if (activeUpload?.id === id) setActiveUpload(null);
      await refreshDatasets();
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <Database className="w-4 h-4" />
            <span>Dataset Management & Ingestion</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Upload & Configure CSV Datasets
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload custom social media conversations, feedback surveys, or tweets. Dynamic column matching binds textual and demographic signals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => handleLoadSample('sample_social_pulse_dataset.csv')}
            disabled={uploading}
            className="px-3.5 py-2 rounded-xl bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 font-semibold text-xs hover:bg-cyan-900/50 transition-all flex items-center gap-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Load Sample 1 (150 Posts)</span>
          </button>
          <button
            onClick={() => handleLoadSample('tech_gadget_social_pulse.csv')}
            disabled={uploading}
            className="px-3.5 py-2 rounded-xl bg-teal-950/70 border border-teal-500/30 text-teal-300 font-semibold text-xs hover:bg-teal-900/50 transition-all flex items-center gap-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>Load Sample 2: Tech Reviews (200 Posts)</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="p-8 sm:p-12 rounded-3xl bg-[#101827] border-2 border-dashed border-cyan-500/30 hover:border-cyan-400/60 transition-all text-center flex flex-col items-center justify-center group cursor-pointer shadow-lg"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-105 transition-transform shadow-[0_0_20px_rgba(6,182,212,0.2)]">
          <UploadCloud className="w-8 h-8" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white mb-1">
          {uploading ? 'Validating and Parsing CSV...' : 'Drag and drop your CSV file here'}
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mb-4">
          Supports standard social media datasets (Text, Platform, Age, Gender, Location, Timestamp). Maximum size: 20MB.
        </p>

        <button
          type="button"
          disabled={uploading}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-xs shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all"
        >
          {uploading ? 'Processing File...' : 'Browse CSV File'}
        </button>
      </div>

      {uploadError && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Dataset Validation & Column Mapping Section (when active upload exists) */}
      {activeUpload && (
        <div className="p-6 rounded-2xl bg-[#101827] border border-cyan-500/30 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]" />
                <h3 className="text-base font-bold text-white">{activeUpload.original_filename}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono">
                  {(activeUpload.file_size / 1024).toFixed(1)} KB • {activeUpload.record_count.toLocaleString()} rows
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{activeUpload.validation_message}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleStartAnalysis}
                disabled={startingAnalysis || !mapping.text}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-xs shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{startingAnalysis ? 'Launching Pipeline...' : 'Start 13-Stage NLP Pipeline'}</span>
              </button>
            </div>
          </div>

          {/* Dynamic Column Mapping Controls */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>Dynamic Column Mapping</span>
              <span className="text-[10px] font-normal lowercase text-slate-400">(auto-detected from your CSV headers)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              {/* Text Column (Required) */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-cyan-500/40">
                <label className="block text-[11px] font-bold text-cyan-400 mb-1">
                  Text / Content Column *
                </label>
                <select
                  value={mapping.text}
                  onChange={(e) => setMapping({ ...mapping, text: e.target.value })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- Select Column --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">Essential for NLP pipeline.</span>
              </div>

              {/* Platform */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Platform / Source (Optional)
                </label>
                <select
                  value={mapping.platform || ''}
                  onChange={(e) => setMapping({ ...mapping, platform: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unknown --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Age */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Age Column (Optional)
                </label>
                <select
                  value={mapping.age || ''}
                  onChange={(e) => setMapping({ ...mapping, age: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unknown --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Gender Column (Optional)
                </label>
                <select
                  value={mapping.gender || ''}
                  onChange={(e) => setMapping({ ...mapping, gender: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unknown --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Location Column (Optional)
                </label>
                <select
                  value={mapping.location || ''}
                  onChange={(e) => setMapping({ ...mapping, location: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unknown --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Timestamp */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Timestamp Column (Optional)
                </label>
                <select
                  value={mapping.timestamp || ''}
                  onChange={(e) => setMapping({ ...mapping, timestamp: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unknown --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ground Truth Sentiment */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Ground Truth Label (Optional)
                </label>
                <select
                  value={mapping.true_sentiment || ''}
                  onChange={(e) => setMapping({ ...mapping, true_sentiment: e.target.value || null })}
                  className="w-full bg-[#101827] border border-slate-700 rounded-lg p-2 text-white text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">-- None / Unlabeled --</option>
                  {activeUpload.detected_columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Analysis Parameters */}
              <div className="p-3 rounded-xl bg-[#070B14] border border-cyan-900/60 flex flex-col justify-between">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    LDA Topics Count
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={10}
                    value={numTopics}
                    onChange={(e) => setNumTopics(Number(e.target.value))}
                    className="w-full bg-[#101827] border border-slate-700 rounded-lg p-1.5 text-white text-xs"
                  />
                </div>
                <div className="mt-2 text-[10px] text-slate-400">
                  Model: VADER Lexicon + Logistic Regression
                </div>
              </div>
            </div>
          </div>

          {/* Dataset Preview Table */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">
              Preview Uploaded CSV (First 5 Rows)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-[#070B14] text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    {activeUpload.detected_columns.map((col) => (
                      <th key={col} className="p-2.5 font-mono text-[11px]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-[#101827]">
                  {activeUpload.preview.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-900/50">
                      {activeUpload.detected_columns.map((col) => (
                        <td key={col} className="p-2.5 max-w-xs truncate text-[11px]">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* List of Uploaded Datasets */}
      <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Repository Datasets ({datasets.length})</span>
          </h3>
          <span className="text-xs text-slate-400">Datasets are stored independently in SQLite</span>
        </div>

        {datasets.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            No datasets uploaded yet. Upload a CSV file or click "Load Sample CSV" above.
          </div>
        ) : (
          <div className="space-y-3">
            {datasets.map((d) => (
              <div
                key={d.id}
                onClick={() => setSelectedDatasetId(d.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selectedDataset?.id === d.id
                    ? 'bg-cyan-950/20 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                    : 'bg-[#070B14] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-bold text-white">{d.original_filename}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        d.processing_status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : d.processing_status === 'processing'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 animate-pulse'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {d.processing_status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-3">
                    <span>{d.record_count.toLocaleString()} records</span>
                    <span>•</span>
                    <span>{(d.file_size / 1024).toFixed(1)} KB</span>
                    <span>•</span>
                    <span>Uploaded: {new Date(d.upload_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {d.processing_status === 'completed' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDatasetId(d.id);
                        navigate('/dashboard');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/20 transition-all flex items-center gap-1.5"
                    >
                      <span>View Analytics</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDatasetId(d.id);
                        navigate('/pipeline');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-300 text-xs font-semibold hover:bg-teal-500/30 transition-all flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Pipeline</span>
                    </button>
                  )}

                  <button
                    onClick={(e) => handleDelete(d.id, e)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-all"
                    title="Delete Dataset"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
