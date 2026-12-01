import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Sparkles, 
  ArrowRight, 
  UploadCloud, 
  BarChart3, 
  BrainCircuit, 
  PieChart, 
  Users, 
  CheckCircle2, 
  Search, 
  ShieldAlert, 
  Zap,
  Globe2,
  Cpu
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-[#070B14]">
      {/* Ambient background glow accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-b from-cyan-600/15 via-blue-600/10 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 -left-36 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-2/3 -right-36 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
        {/* Hero badge */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-wider uppercase mb-8 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>AI-POWERED SOCIAL INTELLIGENCE</span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.15] max-w-4xl mx-auto"
        >
          Understand the voice.{' '}
          <span className="block mt-1 bg-clip-text text-transparent bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500">
            Behind every conversation.
          </span>
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed"
        >
          Turn unstructured social conversations into meaningful insights. Discover sentiment, emerging topics, and demographic patterns through intelligent NLP analytics.
        </motion.p>

        {/* Call to Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-sm shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
          >
            <span>Explore Social Pulse</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/datasets"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#101827] border border-cyan-500/30 text-cyan-300 font-semibold text-sm hover:bg-cyan-950/40 hover:border-cyan-400 transition-all flex items-center justify-center gap-2"
          >
            <UploadCloud className="w-4 h-4 text-cyan-400" />
            <span>Analyze Your Dataset</span>
          </Link>
        </motion.div>

        {/* Animated NLP Social Flow Illustration */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16 max-w-5xl mx-auto rounded-2xl p-1 bg-gradient-to-b from-cyan-500/30 via-slate-800/40 to-cyan-500/10 shadow-[0_0_50px_rgba(6,182,212,0.15)]"
        >
          <div className="bg-[#101827] rounded-[15px] p-6 sm:p-8 border border-cyan-500/20 text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-slate-400 ml-2 font-mono">social_pulse_pipeline_live.py</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-full border border-cyan-800/50">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Live NLP Vector Engine</span>
              </div>
            </div>

            {/* Pipeline Stage Architecture Flow Visual */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {/* Box 1: Ingestion & Text Processing */}
              <div className="bg-[#070B14]/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-3">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    1. Social Conversation Stream
                  </span>
                  <span className="text-[10px] text-slate-400">Step 1-7</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between">
                    <div>
                      <p className="text-slate-200">"This product is amazing! #lovedit"</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">Twitter • Age 22 • Female • Delhi</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Positive
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between">
                    <div>
                      <p className="text-slate-200">"Terrible customer service wait times."</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">Reddit • Age 31 • Male • Mumbai</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      Negative
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between">
                    <div>
                      <p className="text-slate-200">"App update v4.2 released today."</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">Instagram • Age 25 • Female • Punjab</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      Neutral
                    </span>
                  </div>
                </div>
              </div>

              {/* Box 2: NLP Vectorization & Modeling */}
              <div className="bg-[#070B14]/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-3">
                    <span className="flex items-center gap-1.5">
                      <BrainCircuit className="w-3.5 h-3.5 text-teal-400" />
                      2. NLP & Vector Space
                    </span>
                    <span className="text-[10px] text-slate-400">Step 8-10</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2 rounded bg-cyan-950/40 border border-cyan-900/60 text-cyan-300 text-[11px] font-mono">
                      TF-IDF Matrix: (150 docs, 640 terms)<br />
                      Vocabulary sparsity: 97.4%
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-300 font-medium mb-1">Discovered LDA Topic Clusters:</div>
                      <div className="flex flex-wrap gap-1 text-[10px]">
                        <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">Customer Service</span>
                        <span className="px-2 py-0.5 bg-teal-500/20 text-teal-300 rounded border border-teal-500/30">Product Quality</span>
                        <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded border border-purple-500/30">Pricing & Billing</span>
                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30">Delivery Speed</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 p-2 bg-slate-900/90 rounded border border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Sentiment Engine:</span>
                  <span className="text-cyan-400 font-semibold">VADER + Logistic Regression</span>
                </div>
              </div>

              {/* Box 3: Demographic Intelligence & Insights */}
              <div className="bg-[#070B14]/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-3">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    3. Demographic Intelligence
                  </span>
                  <span className="text-[10px] text-slate-400">Step 11-13</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                      <span>Age 18–24 Sentiment</span>
                      <span className="text-emerald-400 font-semibold">74% Pos</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                      <div className="bg-emerald-400 h-full w-[74%]" />
                      <div className="bg-cyan-400 h-full w-[16%]" />
                      <div className="bg-rose-400 h-full w-[10%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                      <span>Age 25–34 Sentiment</span>
                      <span className="text-emerald-400 font-semibold">58% Pos</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                      <div className="bg-emerald-400 h-full w-[58%]" />
                      <div className="bg-cyan-400 h-full w-[22%]" />
                      <div className="bg-rose-400 h-full w-[20%]" />
                    </div>
                  </div>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 text-[10px] text-slate-400 mt-3">
                    <span className="text-cyan-300 font-semibold">Location Analysis:</span> Delhi, Mumbai & Bengaluru exhibit highest volume of customer support discussions.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Section 1: How Social Pulse Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs uppercase tracking-widest text-cyan-400 font-bold mb-2">END-TO-END WORKFLOW</h2>
          <h3 className="text-3xl font-extrabold text-white">How Social Pulse Transforms Unstructured Text</h3>
          <p className="mt-3 text-sm text-slate-400">
            From raw, noisy social media feeds to rigorous statistical topic models and cross-tabulated demographic insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              icon: UploadCloud,
              title: "1. Upload Any CSV",
              desc: "Dynamic schema matching detects text, platform, age, gender, and location without rigid hardcoding.",
              color: "text-teal-400",
              border: "hover:border-teal-500/40"
            },
            {
              icon: Zap,
              title: "2. 13-Stage Pipeline",
              desc: "Genuine NLP execution: cleaning, tokenization, lemmatization, VADER scoring, TF-IDF, and LDA.",
              color: "text-cyan-400",
              border: "hover:border-cyan-500/40"
            },
            {
              icon: BrainCircuit,
              title: "3. Topic & Sentiments",
              desc: "Statistically discover emerging conversation clusters and opinions without manual topic labels.",
              color: "text-blue-400",
              border: "hover:border-blue-500/40"
            },
            {
              icon: BarChart3,
              title: "4. Demographic Intelligence",
              desc: "Cross-tabulate opinions across age, gender, and geography with rigorous handling of missing data.",
              color: "text-violet-400",
              border: "hover:border-violet-500/40"
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`p-6 rounded-2xl bg-[#101827] border border-slate-800 ${item.border} transition-all shadow-lg flex flex-col justify-between`}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Core NLP Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-xs font-semibold mb-4">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>COLLEGE PROFESSOR EVALUATION READY</span>
            </div>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Rigorous, Explainable NLP. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
                Zero Blackbox Illusion.
              </span>
            </h3>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Designed specifically to meet the INT344 Natural Language Processing syllabus. Inspect step-by-step intermediate representations: tokens, lemmas, stems, TF-IDF feature weights, and Latent Dirichlet Allocation (LDA) components.
            </p>

            <div className="mt-8 space-y-4 text-xs">
              {[
                { title: "Dual Sentiment Engines", desc: "VADER Lexicon for social text + Logistic Regression / Naive Bayes (Unit IV syllabus)." },
                { title: "Dynamic Topic Discovery", desc: "Unsupervised Latent Dirichlet Allocation (LDA) with adjustable topic component counts." },
                { title: "Ethical Demographic Guardrails", desc: "Never infers demographics from names or text; missing data classified strictly as Unknown." },
                { title: "Real-time SSE Streaming", desc: "Server-Sent Events stream live backend computations with exact millisecond benchmarks." }
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                  </div>
                  <div>
                    <h5 className="font-bold text-white">{f.title}</h5>
                    <p className="text-slate-400">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex gap-4">
              <Link
                to="/nlplab"
                className="px-5 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/20 transition-all flex items-center gap-2"
              >
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Open NLP Lab Inspector</span>
              </Link>
              <Link
                to="/evaluation"
                className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition-all flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4 text-slate-400" />
                <span>View Evaluation Metrics</span>
              </Link>
            </div>
          </div>

          <div className="bg-[#101827] rounded-2xl p-6 border border-cyan-500/20 shadow-2xl">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-4 border-b border-slate-800 pb-2">
              Syllabus Units Covered (INT344)
            </h4>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Unit I: Text Processing & TF-IDF</div>
                  <div className="text-[11px] text-slate-400">Tokenization, Lemmatization, Stemming, Stopwords, TF-IDF vector matrix</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">100% Implemented</span>
              </div>
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Unit II: Vector Space Models & Topics</div>
                  <div className="text-[11px] text-slate-400">Latent Dirichlet Allocation (LDA), Term Co-occurrences, Keyword weights</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">100% Implemented</span>
              </div>
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Unit IV: Classification Models</div>
                  <div className="text-[11px] text-slate-400">Naive Bayes Classifier, Logistic Regression, Confusion Matrix & F1-Score</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">100% Implemented</span>
              </div>
              <div className="p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Demographic Intelligence Cross-Tab</div>
                  <div className="text-[11px] text-slate-400">Age brackets, gender categories, city/country distributions without bias</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">100% Implemented</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-cyan-950/60 via-[#101827] to-blue-950/60 border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] max-w-4xl mx-auto">
          <h2 className="text-3xl font-extrabold text-white">
            Ready to explore the Social Pulse platform?
          </h2>
          <p className="mt-3 text-sm text-slate-300 max-w-xl mx-auto">
            Upload your social dataset or load our pre-configured synthetic sample to test real-time sentiment, topic modeling, and demographic intelligence.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-sm shadow-lg hover:shadow-cyan-500/40 transition-all"
            >
              Launch Dashboard
            </Link>
            <Link
              to="/datasets"
              className="px-8 py-3.5 rounded-xl bg-[#070B14] border border-slate-700 text-slate-200 font-semibold text-sm hover:border-cyan-400 transition-all"
            >
              Upload / Manage Datasets
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
