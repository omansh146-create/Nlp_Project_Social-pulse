import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Layers, 
  Users, 
  Smile, 
  Frown, 
  Meh, 
  Filter, 
  MapPin, 
  Share2, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { DashboardMetrics } from '../types';

export const AnalyticsPage: React.FC = () => {
  const { datasets, selectedDataset, selectedDatasetId, setSelectedDatasetId } = useDataset();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activeTab, setActiveTab] = useState<'sentiment' | 'topics' | 'demographics'>('sentiment');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedDatasetId) {
      loadMetrics(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  const loadMetrics = async (id: string) => {
    try {
      setLoading(true);
      const data = await api.getDashboardMetrics(id);
      setMetrics(data);
    } catch (e) {
      console.error(e);
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedDataset || !metrics) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">No Active Analytics Data</h2>
        <p className="text-xs mb-6">Select an uploaded and processed dataset to explore sentiment, topics, and demographics.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Interactive Social Intelligence Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Analytics & Visualizations
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Deep dive into NLP sentiment classification, unsupervised LDA topic models, and ethical demographic cross-tabulations.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 bg-[#101827] border border-cyan-500/30 rounded-xl">
          <button
            onClick={() => setActiveTab('sentiment')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'sentiment'
                ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sentiment Overview
          </button>
          <button
            onClick={() => setActiveTab('topics')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'topics'
                ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Topic Intelligence
          </button>
          <button
            onClick={() => setActiveTab('demographics')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'demographics'
                ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Demographic Intelligence
          </button>
        </div>
      </div>

      {/* Tab 1: Sentiment Overview */}
      {activeTab === 'sentiment' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sentiment Gauge & Breakdown */}
            <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smile className="w-4 h-4 text-emerald-400" />
                <span>Overall Polarity Breakdown</span>
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.sentiment_distribution}
                      innerRadius={50}
                      outerRadius={75}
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
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 rounded-lg bg-[#070B14]">
                  <span className="text-emerald-400 font-bold">Positive</span>
                  <span className="text-white font-mono">{metrics.positive_count} ({metrics.positive_pct}%)</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-[#070B14]">
                  <span className="text-cyan-400 font-bold">Neutral</span>
                  <span className="text-white font-mono">{metrics.neutral_count} ({metrics.neutral_pct}%)</span>
                </div>
                <div className="flex justify-between items-center p-2 rounded-lg bg-[#070B14]">
                  <span className="text-rose-400 font-bold">Negative</span>
                  <span className="text-white font-mono">{metrics.negative_count} ({metrics.negative_pct}%)</span>
                </div>
              </div>
            </div>

            {/* Platform Comparison */}
            <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800 lg:col-span-2">
              <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-blue-400" />
                <span>Platform Sentiment Comparison</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">Compares volume and positive vs negative ratios per platform</p>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.platform_sentiment}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="platform" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <RechartsTooltip
                      contentStyle={{ backgroundColor: '#070B14', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="Positive" fill="#10B981" />
                    <Bar dataKey="Neutral" fill="#06B6D4" />
                    <Bar dataKey="Negative" fill="#EF4444" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Topic Intelligence */}
      {activeTab === 'topics' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Discovered Topics & Semantic Cluster Themes</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Latent Dirichlet Allocation (LDA) models documents as mixtures of topics and topics as mixtures of words.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {metrics.topic_distribution.map((t) => (
                <div
                  key={t.topic_id}
                  className="p-5 rounded-xl bg-[#070B14] border border-slate-800 space-y-4 hover:border-cyan-500/40 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                        Topic {t.topic_id + 1}
                      </span>
                      <h4 className="text-base font-bold text-white">{t.name}</h4>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
                      {t.percentage}% ({t.record_count} posts)
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                      Prominent Statistical Keywords:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {t.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-mono"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Sentiment distribution inside topic */}
                  <div className="pt-3 border-t border-slate-800 text-xs">
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Topic Sentiment:</span>
                      <span className="text-white font-mono">
                        +{t.sentiment_distribution.Positive || 0} / ={t.sentiment_distribution.Neutral || 0} / -{t.sentiment_distribution.Negative || 0}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden flex">
                      <div
                        className="bg-emerald-400 h-full"
                        style={{ width: `${(t.sentiment_distribution.Positive / (t.record_count || 1)) * 100}%` }}
                      />
                      <div
                        className="bg-cyan-400 h-full"
                        style={{ width: `${(t.sentiment_distribution.Neutral / (t.record_count || 1)) * 100}%` }}
                      />
                      <div
                        className="bg-rose-400 h-full"
                        style={{ width: `${(t.sentiment_distribution.Negative / (t.record_count || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Demographic Intelligence */}
      {activeTab === 'demographics' && (
        <div className="space-y-6">
          {/* Missing data safeguard card */}
          <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-cyan-400 shrink-0" />
              <div>
                <span className="font-bold text-white">Ethical Demographic Boundary:</span> Demographic attributes are aggregated strictly from explicit CSV columns. Missing values are classified as Unknown; demographic characteristics are never inferred from unstructured text.
              </div>
            </div>
            <div className="text-[10px] text-cyan-300 font-mono">
              Missing Age: {metrics.demographic_summary?.missing_statistics?.missing_age_pct || 0}%
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Age Brackets Chart */}
            <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-1">Sentiment Across Age Groups</h3>
              <p className="text-xs text-slate-400 mb-4">Under 18, 18-24, 25-34, 35-44, 45-54, 55+, and Unknown</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.demographic_summary.age_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="group" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <RechartsTooltip contentStyle={{ backgroundColor: '#070B14', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="Positive" fill="#10B981" />
                    <Bar dataKey="Neutral" fill="#06B6D4" />
                    <Bar dataKey="Negative" fill="#EF4444" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Location Distribution */}
            <div className="p-6 rounded-2xl bg-[#101827] border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-400" />
                <span>Geographic & City Distribution</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">Top reporting locations in the dataset</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.demographic_summary.location_distribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis type="number" stroke="#64748b" fontSize={11} />
                    <YAxis dataKey="location" type="category" stroke="#64748b" fontSize={10} width={90} />
                    <RechartsTooltip contentStyle={{ backgroundColor: '#070B14', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }} />
                    <Bar dataKey="total" fill="#0EA5E9" name="Records" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
