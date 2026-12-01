import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  Smile, 
  Frown, 
  Meh, 
  Layers, 
  Sparkles,
  X
} from 'lucide-react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { ConversationRecord } from '../types';

export const ConversationExplorerPage: React.FC = () => {
  const { selectedDataset, selectedDatasetId } = useDataset();
  const [records, setRecords] = useState<ConversationRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [sentiment, setSentiment] = useState<string>('all');
  const [platform, setPlatform] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('id');
  const [sortOrder, setSortOrder] = useState<string>('asc');

  // Inspection modal
  const [inspectRecord, setInspectRecord] = useState<ConversationRecord | null>(null);

  useEffect(() => {
    if (selectedDatasetId) {
      loadConversations();
    }
  }, [selectedDatasetId, page, sentiment, platform, sortBy, sortOrder]);

  const loadConversations = async () => {
    if (!selectedDatasetId) return;
    try {
      setLoading(true);
      const res = await api.getConversations(selectedDatasetId, {
        sentiment,
        platform,
        search,
        sort_by: sortBy,
        sort_order: sortOrder,
        page,
        page_size: 15
      });
      setRecords(res.records);
      setTotalRecords(res.total_records);
      setTotalPages(res.total_pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadConversations();
  };

  if (!selectedDataset) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">No Active Dataset</h2>
        <p className="text-xs">Select or upload a dataset to explore individual conversations.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <MessageSquare className="w-4 h-4" />
            <span>Record Level NLP Inspector</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Conversation Explorer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Examine how each raw social post was cleaned, tokenized, assigned sentiment confidence, and classified into LDA topic clusters.
          </p>
        </div>

        <div className="text-right">
          <span className="text-sm font-bold text-white font-mono">{totalRecords.toLocaleString()}</span>
          <span className="text-xs text-slate-400 block">Matching Records</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#101827] border border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search raw or cleaned text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#070B14] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 placeholder-slate-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Sentiment Filter */}
          <select
            value={sentiment}
            onChange={(e) => {
              setSentiment(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-[#070B14] border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Sentiments</option>
            <option value="Positive">Positive Only</option>
            <option value="Neutral">Neutral Only</option>
            <option value="Negative">Negative Only</option>
          </select>

          {/* Sort By */}
          <select
            value={`${sortBy}_${sortOrder}`}
            onChange={(e) => {
              const [b, o] = e.target.value.split('_');
              setSortBy(b);
              setSortOrder(o);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-[#070B14] border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="id_asc">Sort: Oldest First</option>
            <option value="id_desc">Sort: Newest First</option>
            <option value="confidence_desc">Highest Confidence</option>
            <option value="confidence_asc">Lowest Confidence</option>
          </select>
        </div>
      </div>

      {/* Conversations Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#101827] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#070B14] text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Conversation Text</th>
                <th className="py-3 px-4">Sentiment & Conf.</th>
                <th className="py-3 px-4">Topic Theme</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Demographics</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    Loading conversations from database...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No conversations match the selected filters.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setInspectRecord(r)}
                    className="hover:bg-cyan-950/20 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">{r.row_index + 1}</td>
                    <td className="py-3.5 px-4 max-w-md">
                      <p className="text-white font-medium line-clamp-2">"{r.original_text}"</p>
                      {r.cleaned_text && r.cleaned_text !== r.original_text && (
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5 line-clamp-1">
                          Cleaned: {r.cleaned_text}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          r.sentiment === 'Positive'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : r.sentiment === 'Negative'
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                            : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                        }`}
                      >
                        {r.sentiment === 'Positive' ? <Smile className="w-3 h-3" /> :
                         r.sentiment === 'Negative' ? <Frown className="w-3 h-3" /> : <Meh className="w-3 h-3" />}
                        <span>{r.sentiment} ({(r.confidence_score * 100).toFixed(0)}%)</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-[150px] truncate">
                      <span className="text-[11px] font-semibold text-teal-300 bg-teal-950/60 px-2 py-0.5 rounded border border-teal-800/40">
                        {r.topic_name || `Topic ${r.topic_id + 1}`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-[11px] font-medium text-slate-300">{r.platform}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-slate-400">
                      <div>Age: <span className="text-slate-200">{r.age_group}</span></div>
                      <div>{r.gender} • {r.location}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button className="p-1 rounded-lg hover:bg-slate-800 text-cyan-400">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-[#070B14] border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing Page <span className="font-bold text-white">{page}</span> of{' '}
            <span className="font-bold text-white">{totalPages}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Record Inspection Modal */}
      {inspectRecord && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#101827] border border-cyan-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyan-400">Record #{inspectRecord.row_index + 1}</span>
                <h3 className="text-base font-bold text-white">Linguistic Audit & Classification</h3>
              </div>
              <button
                onClick={() => setInspectRecord(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[11px] font-bold text-slate-400 block mb-1">Original Text:</span>
                <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 text-slate-200">
                  "{inspectRecord.original_text}"
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 block mb-1">Cleaned NLP String:</span>
                <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 font-mono text-cyan-300 text-[11px]">
                  "{inspectRecord.cleaned_text}"
                </div>
              </div>

              {inspectRecord.tokens && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 block mb-1">
                    Normalized Lemma Tokens ({inspectRecord.tokens.length}):
                  </span>
                  <div className="flex flex-wrap gap-1 p-2 rounded-xl bg-[#070B14] border border-slate-800">
                    {inspectRecord.tokens.map((tok, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">
                        {tok}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Assigned Sentiment</span>
                  <span className="text-sm font-bold text-white">{inspectRecord.sentiment}</span>
                  <div className="text-[10px] text-cyan-400 mt-1">
                    Confidence: {(inspectRecord.confidence_score * 100).toFixed(1)}% ({inspectRecord.sentiment_model})
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Assigned LDA Topic</span>
                  <span className="text-sm font-bold text-white">{inspectRecord.topic_name}</span>
                  <div className="text-[10px] text-teal-400 mt-1">Cluster Index #{inspectRecord.topic_id + 1}</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 flex justify-between text-slate-400 text-[11px]">
                <span>Platform: <strong className="text-white">{inspectRecord.platform}</strong></span>
                <span>Age: <strong className="text-white">{inspectRecord.age_group}</strong></span>
                <span>Gender: <strong className="text-white">{inspectRecord.gender}</strong></span>
                <span>Location: <strong className="text-white">{inspectRecord.location}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
