import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Activity, 
  BarChart3, 
  Database, 
  GitFork, 
  Layers, 
  MessageSquare, 
  Cpu, 
  CheckCircle2, 
  Menu, 
  X,
  ChevronDown
} from 'lucide-react';
import { useDataset } from '../../context/DatasetContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { datasets, selectedDataset, setSelectedDatasetId } = useDataset();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [datasetDropdownOpen, setDatasetDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/', icon: Activity },
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Datasets', path: '/datasets', icon: Database },
    { name: 'Pipeline', path: '/pipeline', icon: GitFork },
    { name: 'Analytics', path: '/analytics', icon: Layers },
    { name: 'Conversations', path: '/conversations', icon: MessageSquare },
    { name: 'NLP Lab', path: '/nlplab', icon: Cpu },
    { name: 'Evaluation', path: '/evaluation', icon: CheckCircle2 },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#070B14]/90 backdrop-blur-md border-b border-cyan-900/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-blue-600 p-[1.5px] shadow-[0_0_15px_rgba(6,182,212,0.4)] group-hover:shadow-[0_0_20px_rgba(6,182,212,0.7)] transition-all">
              <div className="w-full h-full bg-[#070B14] rounded-[10px] flex items-center justify-center">
                <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-cyan-400">
                SOCIAL PULSE
              </span>
              <span className="text-[9px] uppercase tracking-wider text-cyan-400/80 -mt-1 font-semibold">
                Sentiment & Topics
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Active Dataset Dropdown Selector */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setDatasetDropdownOpen(!datasetDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#101827] border border-cyan-500/20 rounded-lg text-xs font-medium text-slate-200 hover:border-cyan-500/50 transition-all shadow-inner"
              >
                <div className={`w-2 h-2 rounded-full ${selectedDataset ? 'bg-emerald-400 shadow-[0_0_6px_#10B981]' : 'bg-amber-400'}`} />
                <span className="max-w-[130px] truncate">
                  {selectedDataset ? selectedDataset.original_filename : 'No Dataset Selected'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {datasetDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#101827] border border-cyan-500/30 rounded-xl shadow-2xl p-2 z-50">
                  <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider border-b border-slate-800 mb-1">
                    Select Active Dataset
                  </div>
                  {datasets.length === 0 ? (
                    <div className="text-xs text-slate-400 px-2 py-3 text-center">
                      No datasets uploaded yet.{' '}
                      <Link to="/datasets" onClick={() => setDatasetDropdownOpen(false)} className="text-cyan-400 underline">
                        Upload one
                      </Link>
                    </div>
                  ) : (
                    <div className="max-h-56 overflow-y-auto space-y-1">
                      {datasets.map((d) => (
                        <button
                          key={d.id}
                          onClick={() => {
                            setSelectedDatasetId(d.id);
                            setDatasetDropdownOpen(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition-all ${
                            selectedDataset?.id === d.id
                              ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span className="truncate max-w-[160px]">{d.original_filename}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                            d.processing_status === 'completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {d.record_count} rows
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="pt-2 mt-1 border-t border-slate-800">
                    <Link
                      to="/datasets"
                      onClick={() => setDatasetDropdownOpen(false)}
                      className="block text-center text-xs font-semibold text-cyan-400 hover:text-cyan-300 py-1"
                    >
                      + Manage / Upload Datasets
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/datasets"
              className="px-3.5 py-1.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white rounded-lg text-xs font-semibold shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all"
            >
              Upload CSV
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#070B14] border-b border-cyan-900/40 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                {link.name}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
};
