import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  BarChart3, 
  ShieldCheck, 
  AlertCircle, 
  Database, 
  RefreshCw, 
  Sparkles,
  Info
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { EvaluationResults } from '../types';

export const EvaluationPage: React.FC = () => {
  const { selectedDataset, selectedDatasetId } = useDataset();
  const [evalData, setEvalData] = useState<EvaluationResults | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedDatasetId) {
      loadEvaluation(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  const loadEvaluation = async (id: string) => {
    try {
      setLoading(true);
      const data = await api.getEvaluation(id);
      setEvalData(data);
    } catch (e) {
      console.error(e);
      setEvalData(null);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedDataset) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">No Active Dataset</h2>
        <p className="text-xs">Select or upload a dataset to inspect model evaluation metrics.</p>
      </div>
    );
  }

  const hasGroundTruth = evalData?.has_ground_truth && evalData.sentiment_metrics;
  const metrics = evalData?.sentiment_metrics;
  const cm = evalData?.confusion_matrix;
  const hygiene = evalData?.data_hygiene;
  const topicEval = evalData?.topic_evaluation;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Empirical NLP Model Evaluation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Model Evaluation & Validation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Standard metrics (Accuracy, Precision, Recall, F1, Confusion Matrix) calculated dynamically when ground-truth labels are present.
          </p>
        </div>

        <button
          onClick={() => selectedDatasetId && loadEvaluation(selectedDatasetId)}
          className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Supervised Metrics Section */}
      {hasGroundTruth && metrics ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#101827] border border-emerald-500/30 shadow-md">
              <span className="text-[11px] text-emerald-400 font-bold block mb-1">Overall Accuracy</span>
              <div className="text-3xl font-extrabold text-white font-mono">
                {(metrics.accuracy * 100).toFixed(1)}%
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Correct / Total</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#101827] border border-cyan-500/30 shadow-md">
              <span className="text-[11px] text-cyan-400 font-bold block mb-1">Macro Precision</span>
              <div className="text-3xl font-extrabold text-white font-mono">
                {(metrics.macro_precision * 100).toFixed(1)}%
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Unweighted average</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#101827] border border-blue-500/30 shadow-md">
              <span className="text-[11px] text-blue-400 font-bold block mb-1">Macro Recall</span>
              <div className="text-3xl font-extrabold text-white font-mono">
                {(metrics.macro_recall * 100).toFixed(1)}%
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">True Positive Rate</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#101827] border border-teal-500/30 shadow-md">
              <span className="text-[11px] text-teal-400 font-bold block mb-1">Macro F1-Score</span>
              <div className="text-3xl font-extrabold text-white font-mono">
                {(metrics.macro_f1 * 100).toFixed(1)}%
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Harmonic Mean</span>
            </div>
          </div>

          {/* Confusion Matrix and Per-Class Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Confusion Matrix */}
            {cm && (
              <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-1">3x3 Confusion Matrix</h3>
                <p className="text-xs text-slate-400 mb-6">Rows: Ground Truth • Columns: Model Predictions</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-center text-xs">
                    <thead>
                      <tr>
                        <th className="p-2 text-slate-500 text-[10px]">Actual \ Pred</th>
                        {cm.labels.map((l) => (
                          <th key={l} className="p-2 text-white font-bold text-[11px]">
                            {l}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono">
                      {cm.matrix.map((row, i) => (
                        <tr key={i}>
                          <td className="p-2.5 font-bold text-slate-300 text-left text-[11px]">
                            {cm.labels[i]}
                          </td>
                          {row.map((val, j) => {
                            const isDiagonal = i === j;
                            return (
                              <td
                                key={j}
                                className={`p-2.5 rounded text-sm font-bold ${
                                  isDiagonal
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                    : val > 0
                                    ? 'bg-rose-500/10 text-rose-300'
                                    : 'text-slate-600'
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Per-Class Precision, Recall, F1 */}
            <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white">Class-Wise Performance Breakdown</h3>
              <div className="space-y-3">
                {metrics.class_metrics &&
                  Object.entries(metrics.class_metrics).map(([cls, m]) => (
                    <div key={cls} className="p-3.5 rounded-xl bg-[#070B14] border border-slate-800 space-y-2">
                      <div className="flex justify-between font-bold text-xs">
                        <span className="text-white">{cls} Class</span>
                        <span className="text-slate-400 font-normal">Support: {m.support} samples</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] text-center pt-1 font-mono">
                        <div>
                          <div className="text-cyan-400 font-bold">{(m.precision * 100).toFixed(1)}%</div>
                          <div className="text-[10px] text-slate-500">Precision</div>
                        </div>
                        <div>
                          <div className="text-blue-400 font-bold">{(m.recall * 100).toFixed(1)}%</div>
                          <div className="text-[10px] text-slate-500">Recall</div>
                        </div>
                        <div>
                          <div className="text-teal-400 font-bold">{(m.f1_score * 100).toFixed(1)}%</div>
                          <div className="text-[10px] text-slate-500">F1-Score</div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Explanatory Banner when ground truth is absent */
        <div className="p-8 rounded-2xl bg-[#101827] border border-cyan-500/20 text-center max-w-2xl mx-auto space-y-3">
          <div className="w-12 h-12 rounded-xl bg-cyan-950/70 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto">
            <Info className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">Ground-Truth Column Not Provided</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            In supervised machine learning, metrics such as Accuracy, F1-Score, and Confusion Matrices strictly require human-annotated ground-truth labels.
            <br />
            Because this uploaded dataset contains only unlabeled text, Social Pulse honestly displays model inference without fabricating false performance metrics.
          </p>
          <div className="text-[11px] text-cyan-400 font-mono pt-2">
            Tip: Upload our included sample dataset which contains ground-truth labels to inspect complete supervised evaluation metrics!
          </div>
        </div>
      )}

      {/* Data Hygiene & Unsupervised Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Data Hygiene */}
        {hygiene && (
          <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Data Hygiene & Corpus Quality</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Raw Rows Uploaded:</span>
                <span className="text-white font-mono">{hygiene.raw_rows_uploaded}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Valid Processed Records:</span>
                <span className="text-emerald-400 font-mono">{hygiene.valid_processed_records}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Duplicate Text Rows Detected:</span>
                <span className="text-amber-400 font-mono">{hygiene.duplicate_records_detected}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Corpus Retention Rate:</span>
                <span className="text-cyan-400 font-bold font-mono">{hygiene.retention_rate_pct}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Unsupervised Topic Quality */}
        {topicEval && (
          <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-400" />
              <span>Unsupervised LDA Topic Metrics</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Model Perplexity:</span>
                <span className="text-white font-mono">{topicEval.perplexity}</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-[#070B14]">
                <span className="text-slate-400">Log-Likelihood Score:</span>
                <span className="text-cyan-400 font-mono">{topicEval.log_likelihood}</span>
              </div>
              <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
                Perplexity captures how surprised the probabilistic topic model is by unseen words (lower is generally better). Log-likelihood reflects the statistical goodness of fit on the term-document matrix.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
