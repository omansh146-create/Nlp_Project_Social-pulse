import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3, 
  Smile, 
  Frown, 
  Meh, 
  Layers, 
  Share2, 
  Database, 
  UploadCloud, 
  ArrowUpRight, 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { DashboardMetrics } from '../types';

export const DashboardPage: React.FC = () => {
  const { datasets, selectedDataset, selectedDatasetId, setSelectedDatasetId, refreshDatasets } = useDataset();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDatasetId) {
      loadMetrics(selectedDatasetId);
    } else {
      setMetrics(null);
    }
  }, [selectedDatasetId]);

  const loadMetrics = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDashboardMetrics(id);
      setMetrics(data);
    } catch (err: any) {
      console.error('Failed to load metrics:', err);
      setError(err.message || 'Error loading analytics for this dataset.');
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async () => {
    try {
      setLoading(true);
      const res = await fetch('/sample_social_pulse_dataset.csv');
      const blob = await res.blob();
      const file = new File([blob], 'sample_social_pulse_dataset.csv', { type: 'text/csv' });
      const uploaded = await api.uploadDataset(file);
      await api.startAnalysis(uploaded.id, uploaded.suggested_mapping, 5, 'vader_lexicon');
      await refreshDatasets();
      setSelectedDatasetId(uploaded.id);
    } catch (e: any) {
      alert('Could not auto-load sample: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Empty state if no dataset uploaded yet
  if (datasets.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-lg mx-auto p-8 rounded-3xl bg-[#101827] border border-cyan-500/20 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center mx-auto mb-6 text-cyan-400">
            <Database className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">No Datasets Uploaded</h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Upload your social media CSV file to generate sentiment analysis, Latent Dirichlet Allocation (LDA) topics, and demographic intelligence.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/datasets"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-xs shadow-lg hover:shadow-cyan-500/30 transition-all flex items-center justify-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload CSV Dataset</span>
            </Link>
            <button
              onClick={handleLoadSample}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-semibold text-xs hover:border-cyan-400 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Load 150-Record Sample</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header & Dataset Selection Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Social Media Intelligence Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {selectedDataset ? selectedDataset.original_filename : 'Dashboard Overview'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Dataset Switcher */}
          <select
            value={selectedDatasetId || ''}
            onChange={(e) => setSelectedDatasetId(e.target.value)}
            className="px-3.5 py-2 bg-[#101827] border border-cyan-500/30 rounded-xl text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-400"
          >
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.original_filename} ({d.record_count} records)
              </option>
            ))}
          </select>

          <Link
            to="/pipeline"
            className="px-3.5 py-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-xs font-semibold text-cyan-400 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>View Pipeline</span>
          </Link>

          <Link
            to="/datasets"
            className="px-4 py-2 bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white rounded-xl text-xs font-semibold shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all flex items-center gap-1.5"
          >
            <UploadCloud className="w-4 h-4" />
            <span>New Dataset</span>
          </Link>
        </div>
      </div>

      {/* Dataset Status Banner if still processing or failed */}
      {selectedDataset?.processing_status === 'processing' && (
        <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 text-cyan-300 flex items-center justify-between text-xs animate-pulse">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
            <div>
              <span className="font-bold">NLP Processing in Progress:</span> The 13-stage pipeline is actively computing sentiment, TF-IDF vectors, and LDA topics.
            </div>
          </div>
          <Link to="/pipeline" className="px-3 py-1 bg-cyan-500 text-black font-bold rounded-lg text-xs">
            Open Pipeline Monitor →
          </Link>
        </div>
      )}

      {selectedDataset?.processing_status === 'uploaded' && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-300 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            <div>
              <span className="font-bold">Dataset Uploaded:</span> Column mappings confirmed. Analysis has not been triggered yet.
            </div>
          </div>
          <Link to="/datasets" className="px-3 py-1 bg-amber-500 text-black font-bold rounded-lg text-xs">
            Start Analysis →
          </Link>
        </div>
      )}

      {/* 7 Core KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
        {/* Total records */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 font-medium">
            <span>Records</span>
            <Database className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {metrics?.total_records.toLocaleString() || 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Processed</div>
        </div>

        {/* Positive sentiment */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-emerald-500/20 shadow-md">
          <div className="flex items-center justify-between text-emerald-400 text-[11px] mb-1 font-medium">
            <span>Positive</span>
            <Smile className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-emerald-400">
            {metrics?.positive_pct || 0}%
          </div>
          <div className="text-[10px] text-slate-400 mt-1">{metrics?.positive_count || 0} records</div>
        </div>

        {/* Neutral sentiment */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-cyan-500/20 shadow-md">
          <div className="flex items-center justify-between text-cyan-400 text-[11px] mb-1 font-medium">
            <span>Neutral</span>
            <Meh className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-extrabold text-cyan-400">
            {metrics?.neutral_pct || 0}%
          </div>
          <div className="text-[10px] text-slate-400 mt-1">{metrics?.neutral_count || 0} records</div>
        </div>

        {/* Negative sentiment */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-rose-500/20 shadow-md">
          <div className="flex items-center justify-between text-rose-400 text-[11px] mb-1 font-medium">
            <span>Negative</span>
            <Frown className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-extrabold text-rose-400">
            {metrics?.negative_pct || 0}%
          </div>
          <div className="text-[10px] text-slate-400 mt-1">{metrics?.negative_count || 0} records</div>
        </div>

        {/* Discovered Topics */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 font-medium">
            <span>LDA Topics</span>
            <Layers className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {metrics?.total_topics || 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Discovered</div>
        </div>

        {/* Platforms represented */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 font-medium">
            <span>Platforms</span>
            <Share2 className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {metrics?.total_platforms || 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Channels</div>
        </div>

        {/* Confidence score */}
        <div className="p-4 rounded-2xl bg-[#101827] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1 font-medium">
            <span>Confidence</span>
            <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {metrics ? `${(metrics.avg_confidence * 100).toFixed(1)}%` : '0%'}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Average</div>
        </div>
      </div>

      {/* Main Visualizations Row: Sentiment Donut & Platform Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sentiment Distribution Pie */}
        <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Sentiment Balance</h3>
              <p className="text-[11px] text-slate-400">Classified across 3 linguistic polarities</p>
            </div>
            <Smile className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="h-56 relative flex items-center justify-center">
            {metrics && metrics.sentiment_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.sentiment_distribution}
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {metrics.sentiment_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#070B14', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400">Loading chart...</div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-800 text-center">
            <div>
              <div className="text-xs font-bold text-emerald-400">{metrics?.positive_pct || 0}%</div>
              <div className="text-[10px] text-slate-400">Positive</div>
            </div>
            <div>
              <div className="text-xs font-bold text-cyan-400">{metrics?.neutral_pct || 0}%</div>
              <div className="text-[10px] text-slate-400">Neutral</div>
            </div>
            <div>
              <div className="text-xs font-bold text-rose-400">{metrics?.negative_pct || 0}%</div>
              <div className="text-[10px] text-slate-400">Negative</div>
            </div>
          </div>
        </div>

        {/* Platform-wise Sentiment Stacked Bar Chart */}
        <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Platform-Wise Sentiment Distribution</h3>
              <p className="text-[11px] text-slate-400">Breakdown across Twitter, Reddit, Instagram, LinkedIn, etc.</p>
            </div>
            <Share2 className="w-4 h-4 text-blue-400" />
          </div>

          <div className="h-64">
            {metrics && metrics.platform_sentiment && metrics.platform_sentiment.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.platform_sentiment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="platform" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#070B14', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Positive" stackId="a" fill="#10B981" />
                  <Bar dataKey="Neutral" stackId="a" fill="#06B6D4" />
                  <Bar dataKey="Negative" stackId="a" fill="#EF4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No platform metadata available in this dataset.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Discovered Topics Section */}
      <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Discovered Topics (Latent Dirichlet Allocation)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Unsupervised statistical clustering from textual co-occurrences without pre-labeled themes.
            </p>
          </div>
          <Link
            to="/analytics"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
          >
            <span>Detailed Topic Analytics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics && metrics.topic_distribution && metrics.topic_distribution.length > 0 ? (
            metrics.topic_distribution.map((t) => (
              <div
                key={t.topic_id}
                className="p-4 rounded-xl bg-[#070B14] border border-slate-800 hover:border-cyan-500/30 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-xs font-bold text-white max-w-[180px] truncate">{t.name}</h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 font-semibold border border-cyan-800">
                    {t.percentage}% ({t.record_count})
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mb-3">
                  Keywords:{' '}
                  <span className="text-slate-300 font-mono">
                    {t.keywords.slice(0, 5).join(', ')}
                  </span>
                </div>
                {/* Sentiment Mini Bar */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                  <div
                    className="bg-emerald-400 h-full"
                    style={{ width: `${(t.sentiment_distribution.Positive / (t.record_count || 1)) * 100}%` }}
                    title={`Positive: ${t.sentiment_distribution.Positive || 0}`}
                  />
                  <div
                    className="bg-cyan-400 h-full"
                    style={{ width: `${(t.sentiment_distribution.Neutral / (t.record_count || 1)) * 100}%` }}
                    title={`Neutral: ${t.sentiment_distribution.Neutral || 0}`}
                  />
                  <div
                    className="bg-rose-400 h-full"
                    style={{ width: `${(t.sentiment_distribution.Negative / (t.record_count || 1)) * 100}%` }}
                    title={`Negative: ${t.sentiment_distribution.Negative || 0}`}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center text-xs text-slate-400 py-6">
              No topics discovered yet. Please process the dataset in the Pipeline.
            </div>
          )}
        </div>
      </div>

      {/* Demographic Insights Summary Card */}
      <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Demographic Overview (Explicit CSV Attributes Only)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ethical sentiment analysis grouped by user age brackets and available gender categories.
            </p>
          </div>
          <Link
            to="/analytics"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
          >
            <span>Explore Demographics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Age Brackets Distribution */}
          <div>
            <h5 className="text-xs font-semibold text-slate-300 mb-3">Age Groups Distribution & Sentiment</h5>
            <div className="space-y-2.5">
              {metrics?.demographic_summary?.age_distribution?.slice(0, 5).map((a) => (
                <div key={a.group} className="text-xs">
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span className="font-medium">{a.group}</span>
                    <span className="text-slate-400">{a.total} records ({a.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden flex">
                    <div className="bg-emerald-400 h-full" style={{ width: `${(a.Positive / a.total) * 100}%` }} />
                    <div className="bg-cyan-400 h-full" style={{ width: `${(a.Neutral / a.total) * 100}%` }} />
                    <div className="bg-rose-400 h-full" style={{ width: `${(a.Negative / a.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gender Distribution */}
          <div>
            <h5 className="text-xs font-semibold text-slate-300 mb-3">Gender Categories Distribution</h5>
            <div className="space-y-2.5">
              {metrics?.demographic_summary?.gender_distribution?.map((g) => (
                <div key={g.category} className="text-xs">
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span className="font-medium">{g.category}</span>
                    <span className="text-slate-400">{g.total} records ({g.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden flex">
                    <div className="bg-emerald-400 h-full" style={{ width: `${(g.Positive / g.total) * 100}%` }} />
                    <div className="bg-cyan-400 h-full" style={{ width: `${(g.Neutral / g.total) * 100}%` }} />
                    <div className="bg-rose-400 h-full" style={{ width: `${(g.Negative / g.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
