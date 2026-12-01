import React from 'react';
import { Activity, ShieldCheck, BookOpen, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#070B14] border-t border-slate-800/80 mt-20 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <span className="font-bold text-white text-sm tracking-tight">SOCIAL PULSE</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Intelligent social media intelligence, sentiment classification, topic discovery, and demographic analytics.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/40 text-[10px] text-cyan-300">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Academic NLP Capstone Prototype</span>
            </div>
          </div>

          {/* Syllabus Mapping */}
          <div className="space-y-2 md:col-span-1">
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Syllabus Mapping (INT344)
            </h4>
            <ul className="space-y-1 text-[11px] text-slate-400">
              <li>• Unit I: Tokenization, Stopwords & TF-IDF</li>
              <li>• Unit II: Vector Space & LDA Topic Models</li>
              <li>• Unit III: Autocomplete & N-Gram Probabilities</li>
              <li>• Unit IV: Naive Bayes & Logistic Regression</li>
              <li>• Unit V & VI: Attention & Transformer Models</li>
            </ul>
          </div>

          {/* Core Pipeline */}
          <div className="space-y-2 md:col-span-1">
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider">
              13-Stage NLP Pipeline
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Every stage executes genuine Python computations streamed via Server-Sent Events (SSE). No simulated progress or fake metrics.
            </p>
            <div className="text-[10px] text-cyan-400/90 font-mono">
              FastAPI • SQLite • Scikit-Learn • NLTK
            </div>
          </div>

          {/* College Defense */}
          <div className="space-y-2 md:col-span-1">
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Ethical Demographic Handling
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Demographics are extracted strictly from explicit CSV columns. Missing values are classified as Unknown; identities and demographics are never guessed from text.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400">
          <div>
            © 2026 Social Pulse Analytics. Built for B.Tech CSE NLP Evaluation.
          </div>
          <div className="mt-2 sm:mt-0 flex gap-4">
            <span className="hover:text-cyan-400 cursor-pointer">Documentation</span>
            <span className="hover:text-cyan-400 cursor-pointer">NLP Lab Guide</span>
            <span className="hover:text-cyan-400 cursor-pointer">Evaluation Metrics</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
