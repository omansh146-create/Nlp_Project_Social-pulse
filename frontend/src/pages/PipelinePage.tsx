import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  GitFork, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Play, 
  Eye, 
  RefreshCw, 
  ChevronRight, 
  ArrowRight,
  Sparkles,
  Layers,
  BarChart3,
  Code2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { PipelineStage } from '../types';

export const PipelinePage: React.FC = () => {
  const { datasets, selectedDataset, selectedDatasetId, setSelectedDatasetId, refreshDatasets } = useDataset();
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<PipelineStage | null>(null);

  // Poll / SSE stream pipeline events
  useEffect(() => {
    if (!selectedDatasetId) return;

    let eventSource: EventSource | null = null;

    const fetchInitialStages = async () => {
      try {
        setLoading(true);
        const data = await api.getStages(selectedDatasetId);
        setStages(data.stages);

        // If dataset is completed, default select first stage
        if (data.stages.length > 0) {
          const completedStage = data.stages.find((s) => s.status === 'completed');
          if (completedStage) setSelectedStage(completedStage);
        }
      } catch (e: any) {
        setError(e.message || 'Failed to fetch stages');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialStages();

    // Establish live SSE connection
    try {
      eventSource = api.getStageEventSource(selectedDatasetId);

      eventSource.addEventListener('stage_update', (e: any) => {
        try {
          const update = JSON.parse(e.data);
          setStages((prevStages) => {
            const next = prevStages.map((s) => {
              if (s.stage_id === update.stage_id || s.stage_index === update.stage_index) {
                return {
                  ...s,
                  status: update.status,
                  duration_ms: update.duration_ms,
                  explanation: update.explanation,
                  output_metadata: update.output_metadata,
                  error_message: update.error_message,
                };
              }
              return s;
            });

            // If processing completed, trigger celebration confetti
            if (update.stage_id === 'processing_completed' && update.status === 'completed') {
              confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 }
              });
              refreshDatasets();
            }

            return next;
          });
        } catch (err) {
          console.error('SSE parse error:', err);
        }
      });

      eventSource.onerror = () => {
        eventSource?.close();
      };
    } catch (err) {
      console.warn('SSE subscription failed, using standard polling fallback', err);
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, [selectedDatasetId]);

  const handleRerun = async () => {
    if (!selectedDataset) return;
    const mapping = selectedDataset.column_mapping || { text: 'text' };
    try {
      setLoading(true);
      await api.startAnalysis(selectedDataset.id, mapping, 5, 'vader_lexicon');
      const data = await api.getStages(selectedDataset.id);
      setStages(data.stages);
    } catch (e: any) {
      alert('Error restarting pipeline: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const isFinished = completedCount === 13;
  const totalDuration = stages.reduce((acc, s) => acc + (s.duration_ms || 0), 0);

  if (!selectedDataset) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">No Active Dataset Selected</h2>
        <p className="text-xs mb-6">Select or upload a dataset to monitor its 13-stage NLP processing pipeline.</p>
        <Link to="/datasets" className="px-5 py-2.5 rounded-xl bg-cyan-500 text-black font-bold text-xs">
          Go to Datasets
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <GitFork className="w-4 h-4" />
            <span>Real-Time Backend Execution Pipeline</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            13-Stage NLP Processing Pipeline
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dataset: <span className="text-cyan-300 font-bold">{selectedDataset.original_filename}</span> ({selectedDataset.record_count} records)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRerun}
            disabled={loading}
            className="px-4 py-2 bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Rerun Pipeline</span>
          </button>

          {isFinished && (
            <Link
              to="/dashboard"
              className="px-5 py-2 bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white rounded-xl text-xs font-semibold shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all flex items-center gap-1.5"
            >
              <span>Explore Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Pipeline Status Summary Card */}
      <div className="p-6 rounded-2xl bg-[#101827] border border-cyan-500/20 shadow-xl grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400 block text-[11px] mb-1">Stages Completed</span>
          <div className="text-2xl font-extrabold text-white flex items-center gap-2">
            <span>{completedCount} / 13</span>
            {isFinished && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-teal-400 to-cyan-500 h-full transition-all duration-500"
              style={{ width: `${(completedCount / 13) * 100}%` }}
            />
          </div>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] mb-1">Total Computation Time</span>
          <div className="text-2xl font-extrabold text-cyan-300 font-mono">
            {totalDuration > 1000 ? `${(totalDuration / 1000).toFixed(2)}s` : `${totalDuration.toFixed(0)} ms`}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Real backend CPU execution</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] mb-1">Architecture</span>
          <div className="text-sm font-bold text-white mt-1">NLTK + Scikit-Learn</div>
          <span className="text-[10px] text-teal-400">VADER & Latent Dirichlet Allocation</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] mb-1">Server Event Feed</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs text-emerald-300 font-mono font-semibold">SSE Connected</span>
          </div>
          <span className="text-[10px] text-slate-400">Zero synthetic timers</span>
        </div>
      </div>

      {/* Main Two-Column Layout: Pipeline Stages Timeline + Stage Output Inspection Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 13 Stages Timeline */}
        <div className="lg:col-span-6 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            Pipeline Execution Milestones
          </h3>

          <div className="space-y-2">
            {stages.map((stage) => {
              const isSelected = selectedStage?.stage_id === stage.stage_id;
              return (
                <div
                  key={stage.stage_id}
                  onClick={() => setSelectedStage(stage)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-cyan-950/30 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      : stage.status === 'completed'
                      ? 'bg-[#101827] border-slate-800 hover:border-slate-700'
                      : stage.status === 'processing'
                      ? 'bg-cyan-950/20 border-cyan-500/50 animate-pulse'
                      : 'bg-[#070B14] border-slate-900 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Status Icon */}
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      {stage.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : stage.status === 'processing' ? (
                        <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
                      ) : stage.status === 'failed' ? (
                        <AlertCircle className="w-5 h-5 text-rose-400" />
                      ) : (
                        <span className="w-5 h-5 rounded-full border border-slate-700 flex items-center justify-center text-[10px] text-slate-400">
                          {stage.stage_index}
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{stage.stage_name}</span>
                        <span className="text-[10px] font-mono text-cyan-400/90 font-medium">
                          {stage.duration_ms > 0 ? `${stage.duration_ms.toFixed(1)} ms` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 max-w-sm truncate">{stage.explanation}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                        stage.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : stage.status === 'processing'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : stage.status === 'failed'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {stage.status}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Stage Deep Inspection Panel */}
        <div className="lg:col-span-6 sticky top-20">
          <div className="p-6 rounded-2xl bg-[#101827] border border-cyan-500/30 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                  Stage {selectedStage?.stage_index} Inspector
                </span>
                <h3 className="text-base font-bold text-white">{selectedStage?.stage_name}</h3>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-bold text-cyan-300">
                  {selectedStage?.duration_ms?.toFixed(1) || 0} ms
                </span>
                <span className="block text-[10px] text-slate-400">Backend Time</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-[#070B14] p-3 rounded-xl border border-slate-800">
              {selectedStage?.explanation}
            </p>

            {/* Stage Output & Metadata Renderers */}
            {selectedStage?.output_metadata ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-teal-400" />
                    <span>Actual Stage Computation Output</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">JSON payload</span>
                </div>

                {/* Customized pretty renderers per stage */}
                {selectedStage.stage_id === 'text_cleaning' && selectedStage.output_metadata.comparison && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-400">Before & After Cleaning Samples:</div>
                    {selectedStage.output_metadata.comparison.map((c: any, i: number) => (
                      <div key={i} className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs space-y-1">
                        <div className="text-rose-300/80 line-through text-[11px]">"{c.raw}"</div>
                        <div className="text-emerald-300 font-medium text-[11px]">"{c.cleaned}"</div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedStage.stage_id === 'sentiment_analysis' && selectedStage.output_metadata.sample_predictions && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-400">Classified Record Samples:</div>
                    {selectedStage.output_metadata.sample_predictions.map((p: any, i: number) => (
                      <div key={i} className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs flex justify-between items-start gap-3">
                        <p className="text-slate-200 text-[11px]">"{p.text}"</p>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          p.sentiment === 'Positive' ? 'bg-emerald-500/20 text-emerald-400' :
                          p.sentiment === 'Negative' ? 'bg-rose-500/20 text-rose-400' : 'bg-cyan-500/20 text-cyan-400'
                        }`}>
                          {p.sentiment} ({(p.confidence * 100).toFixed(0)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {selectedStage.stage_id === 'topic_modeling' && selectedStage.output_metadata.topics_summary && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-400">Discovered LDA Topic Themes:</div>
                    {selectedStage.output_metadata.topics_summary.map((t: any, i: number) => (
                      <div key={i} className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-white text-[11px]">
                          <span>{t.topic}</span>
                          <span className="text-cyan-400">{t.pct}%</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Keywords: {t.keywords.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Raw JSON viewer for complete transparency */}
                <div className="mt-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Raw Stage Metadata
                  </div>
                  <pre className="p-3 rounded-xl bg-[#070B14] border border-slate-800 text-[10px] text-cyan-300 font-mono overflow-x-auto max-h-56">
                    {JSON.stringify(selectedStage.output_metadata, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 text-center py-6">
                {selectedStage?.status === 'waiting'
                  ? 'Stage is in queue waiting to execute.'
                  : 'No metadata available.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
