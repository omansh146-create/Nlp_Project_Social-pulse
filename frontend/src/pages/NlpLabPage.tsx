import React, { useState } from 'react';
import { 
  Cpu, 
  Code2, 
  BookOpen, 
  Send, 
  CheckCircle2, 
  Terminal, 
  Sparkles, 
  ArrowRight,
  HelpCircle,
  Braces
} from 'lucide-react';
import { api } from '../services/api';

export const NlpLabPage: React.FC = () => {
  const [mode, setMode] = useState<'technical' | 'simple'>('technical');
  const [customText, setCustomText] = useState<string>(
    "I absolutely love the new updates, but customer support took 4 days! #AwesomeApp @support https://socialpulse.ai"
  );
  const [liveResult, setLiveResult] = useState<any>(null);
  const [inspecting, setInspecting] = useState<boolean>(false);

  const handleInspectLive = async () => {
    try {
      setInspecting(true);
      const res = await api.inspectText(customText);
      setLiveResult(res);
    } catch (e: any) {
      alert('Inspection failed: ' + e.message);
    } finally {
      setInspecting(false);
    }
  };

  const sections = [
    {
      id: 1,
      title: "1. Text Preprocessing & Cleaning",
      algo: "Regular Expression Substitution & HTML Entity Decoding",
      library: "Python built-in re & html",
      params: "Patterns for URLs (https?://...), User handles (@\\w+), Hashtag strip (#(\\w+)), whitespace normalization",
      simple: "Removes social media clutter like website links, @username tags, emojis, and weird characters so the computer sees clean text.",
      technical: "Social media micro-text contains non-syntactic tokens that introduce out-of-vocabulary sparsity. The clean_social_text() routine executes entity unescaping, regex pattern stripping for URIs and mentions, and collapses whitespace in O(n) linear time.",
      snippet: `def clean_social_text(text: str) -> str:
    cleaned = html.unescape(text)
    cleaned = re.sub(r'https?://\\S+|www\\.\\S+', '', cleaned) # URL strip
    cleaned = re.sub(r'@\\w+', '', cleaned)                   # Mention strip
    cleaned = re.sub(r'#(\\w+)', r'\\1', cleaned)             # Hashtag retain text
    return re.sub(r'\\s+', ' ', cleaned).strip()`
    },
    {
      id: 2,
      title: "2. Word Tokenization (Unit I)",
      algo: "NLTK Word Tokenization with Regex Fallback",
      library: "nltk.tokenize.word_tokenize",
      params: "Language: English, Punkt word segmentation model",
      simple: "Cuts a whole sentence into separate words so each word can be counted and analyzed individually.",
      technical: "Punkt unsupervised tokenizer uses maximum likelihood estimation for sentence boundary and word segmentation. It handles punctuation contraction splits (e.g. 'don't' -> ['do', \"n't\"]) correctly.",
      snippet: `from nltk.tokenize import word_tokenize
tokens = word_tokenize(text.lower())
tokens = [t for t in tokens if re.search(r'[a-zA-Z0-9]', t)]`
    },
    {
      id: 3,
      title: "3. Stop-Word Removal (Unit I)",
      algo: "Corpus Filtering via Lexical Inverted Index",
      library: "nltk.corpus.stopwords",
      params: "English standard stopword list (179 words) + domain social noise tokens (rt, via, amp, co)",
      simple: "Filters out boring filler words like 'the', 'is', 'at', and 'and' which don't carry any real opinion.",
      technical: "Stopwords carry near-zero discriminative entropy in information retrieval. Filtering reduced words to content words (nouns, adjectives, verbs) using an O(1) hash set membership check.",
      snippet: `stop_words = set(stopwords.words('english')).union({'rt', 'amp', 'co'})
filtered_tokens = [tok for tok in tokens if tok.lower() not in stop_words]`
    },
    {
      id: 4,
      title: "4. Text Normalization: Lemmatization vs Stemming (Unit I)",
      algo: "WordNet Lemmatization & Porter Stemmer",
      library: "nltk.stem.WordNetLemmatizer, nltk.stem.PorterStemmer",
      params: "WordNet Lexical Database 3.0; Porter heuristic suffix stripping rules",
      simple: "Turns words like 'running' and 'ran' into 'run' so the computer knows they mean the same thing.",
      technical: "Stemming chops word affixes heuristically (e.g. 'better' -> 'better', 'crying' -> 'cri'). Lemmatization uses WordNet vocabulary lookup with morphological analysis to return true dictionary lemmas (e.g. 'wolves' -> 'wolf'). Both are demonstrated for comparison.",
      snippet: `lemmatizer = WordNetLemmatizer()
lemmas = [lemmatizer.lemmatize(t) for t in filtered_tokens]
stemmer = PorterStemmer()
stems = [stemmer.stem(t) for t in filtered_tokens]`
    },
    {
      id: 5,
      title: "5. TF-IDF Vectorization (Unit I & II)",
      algo: "Term Frequency-Inverse Document Frequency",
      library: "sklearn.feature_extraction.text.TfidfVectorizer",
      params: "ngram_range=(1, 2), max_features=1000, sublinear_tf=True, norm='l2'",
      simple: "Gives higher math scores to rare, important words that define a topic, while scoring down words that appear everywhere.",
      technical: "TF-IDF maps text documents to vectors in a high-dimensional continuous Euclidean space. TF(t,d) is sublinear 1+log(tf), and IDF(t,D) = log((1+|D|)/(1+df(t)))+1 with Euclidean L2 normalization.",
      snippet: `vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=1000, sublinear_tf=True)
tfidf_matrix = vectorizer.fit_transform(cleaned_corpus)`
    },
    {
      id: 6,
      title: "6. Sentiment Classification (Unit IV)",
      algo: "VADER Lexical Intensity + Multinomial Naive Bayes & Logistic Regression",
      library: "nltk.sentiment.vader, sklearn.linear_model.LogisticRegression, sklearn.naive_bayes.MultinomialNB",
      params: "VADER Compound thresholds: [>= 0.05: Positive, <= -0.05: Negative, else Neutral]. Class probabilities via Softmax / Bayes Rule.",
      simple: "Reads each sentence and calculates an emotional score from -1 (extremely negative) to +1 (extremely positive).",
      technical: "VADER applies valence heuristics tailored for social media: handling punctuation emphasis (!!!), capitalization ('GREAT'), contrastive conjunctions ('good, but...'), and negation flipping. Logistic regression and Naive Bayes provide calibrated posterior probabilities.",
      snippet: `scores = sia.polarity_scores(text)
compound = scores['compound']
if compound >= 0.05: sentiment = "Positive"
elif compound <= -0.05: sentiment = "Negative"
else: sentiment = "Neutral"`
    },
    {
      id: 7,
      title: "7. Topic Modeling (LDA - Unit II)",
      algo: "Latent Dirichlet Allocation (Probabilistic Topic Model)",
      library: "sklearn.decomposition.LatentDirichletAllocation",
      params: "n_components=5, learning_method='batch', max_iter=25, random_state=42",
      simple: "Groups similar conversations into natural discussion topics (like Customer Support, Pricing, or Product Quality) completely automatically without needing any labels.",
      technical: "LDA is a three-level hierarchical Bayesian model where each document is modeled as a finite mixture over an underlying set of topics, and each topic is modeled as an infinite mixture over an underlying set of topic probabilities.",
      snippet: `lda = LatentDirichletAllocation(n_components=num_topics, random_state=42)
doc_topic_dist = lda.fit_transform(count_matrix)
dominant_topic = np.argmax(doc_topic_dist, axis=1)`
    },
    {
      id: 8,
      title: "8. Demographic Aggregation & Integrity",
      algo: "Categorical Binning & Non-Invasive Cross-Tabulation",
      library: "Python standard & pandas",
      params: "Age brackets: [Under 18, 18-24, 25-34, 35-44, 45-54, 55+, Unknown]. Missing values explicitly preserved.",
      simple: "Groups reviews by age, gender, and city without guessing anyone's private details or predicting attributes from their message.",
      technical: "Enforces academic data ethics: guarantees zero demographic hallucination by using only explicit dataset fields, mapping all missing or unparseable entries strictly to 'Unknown', and calculating joint contingency tables.",
      snippet: `def categorize_age(age_val):
    if not age_val or str(age_val).lower() in ['nan', 'none']: return 'Unknown'
    num = float(age_val)
    if num < 18: return 'Under 18'
    elif 18 <= num <= 24: return '18–24'
    # ... mapped to standard sociological brackets`
    },
    {
      id: 9,
      title: "9. Analytics Synthesis & KPIs",
      algo: "Relational Indexing & Cross-Distribution Aggregation",
      library: "SQLite3 + Python",
      params: "ACID transactional commits, compound indexing on (dataset_id, sentiment, topic_id)",
      simple: "Combines all the sentiment, topic, and demographic numbers together into clear charts and summaries for the dashboard.",
      technical: "Computes aggregated sentiment balances, macro confidence averages, and cross-tabulated contingency matrices indexed in SQLite for low-latency sub-millisecond query responses.",
      snippet: `cursor.execute("""
    SELECT COUNT(*), SUM(CASE WHEN sentiment='Positive' THEN 1 ELSE 0 END),
           AVG(confidence_score) FROM records WHERE dataset_id=?
""", (dataset_id,))`
    },
    {
      id: 10,
      title: "10. Model Evaluation & Performance (Unit IV)",
      algo: "Precision, Recall, F1-Score & Confusion Matrix",
      library: "sklearn.metrics",
      params: "Confusion matrix (3x3), macro & weighted F1, accuracy",
      simple: "Tests how accurate the sentiment predictions are when human-verified answers are provided in the CSV.",
      technical: "Calculates Accuracy = (TP+TN)/Total, Class-wise Precision = TP/(TP+FP), Recall = TP/(TP+FN), and harmonic mean F1 = 2*(P*R)/(P+R). Displays complete 3x3 confusion matrix without fabricated statistics.",
      snippet: `acc = accuracy_score(y_true, y_pred)
prec, rec, f1, _ = precision_recall_fscore_support(y_true, y_pred, average='macro')
cm = confusion_matrix(y_true, y_pred, labels=['Positive', 'Neutral', 'Negative'])`
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-1">
            <Cpu className="w-4 h-4" />
            <span>Academic NLP Inspection & Defense</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            NLP Lab — Algorithmic Architecture
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Designed for college faculty evaluation: inspect exact libraries, mathematical formulas, parameters, and live backend execution.
          </p>
        </div>

        {/* Explanation Mode Switcher */}
        <div className="flex items-center p-1 bg-[#101827] border border-cyan-500/30 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setMode('simple')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'simple'
                ? 'bg-cyan-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Simple Explanation
          </button>
          <button
            onClick={() => setMode('technical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'technical'
                ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Professor / Technical Mode
          </button>
        </div>
      </div>

      {/* Interactive Live NLP Sandbox Test Box */}
      <div className="p-6 rounded-2xl bg-[#101827] border border-cyan-500/30 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Live NLP Sandbox Inspection</h3>
          </div>
          <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950 px-2.5 py-0.5 rounded border border-cyan-800">
            Real-Time Backend Inference
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Enter any custom social media sentence or tweet to watch the live backend NLP pipeline clean, tokenize, normalize, and score it!
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Type any sentence (e.g. 'Amazing product but customer service took 3 days #Awesome')..."
            className="flex-1 bg-[#070B14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            onClick={handleInspectLive}
            disabled={inspecting}
            className="px-6 py-2.5 bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-600 text-white font-semibold text-xs rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all flex items-center justify-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{inspecting ? 'Computing...' : 'Run Live Inspection'}</span>
          </button>
        </div>

        {/* Live Result Output Grid */}
        {liveResult && (
          <div className="mt-4 p-4 rounded-xl bg-[#070B14] border border-slate-800 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Cleaning & Tokenization */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-cyan-400">Preprocessing & Tokens</span>
                <p className="text-[11px] text-slate-300">Cleaned: <span className="text-emerald-300 font-mono">"{liveResult.preprocessing.cleaned}"</span></p>
                <div className="text-[10px] text-slate-400 font-mono mt-1">
                  Raw Tokens ({liveResult.tokenization.token_count}): {liveResult.tokenization.tokens.join(', ')}
                </div>
              </div>

              {/* Stopwords & Normalization */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-teal-400">Stopwords & Lemmas</span>
                <p className="text-[10px] text-slate-400">
                  Removed: {liveResult.stopword_removal.removed_stopwords.join(', ') || 'None'}
                </p>
                <div className="text-[10px] text-slate-300 font-mono mt-1">
                  Lemmatized: {liveResult.normalization.lemmatized_tokens.join(', ')}
                </div>
              </div>

              {/* Sentiment Models Comparison */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-violet-400">Multi-Model Sentiment (Unit IV)</span>
                <div className="text-[11px] text-slate-200">
                  VADER: <span className="text-emerald-400 font-bold">{liveResult.sentiment_classification.vader.sentiment}</span> ({liveResult.sentiment_classification.vader.scores.compound} compound)
                </div>
                <div className="text-[10px] text-slate-400">
                  Logistic Regression: <span className="text-cyan-300 font-semibold">{liveResult.sentiment_classification.logistic_regression.sentiment}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Naive Bayes: <span className="text-blue-300 font-semibold">{liveResult.sentiment_classification.naive_bayes.sentiment}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 10 Detailed NLP Pipeline Stages Breakdown */}
      <div className="space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span>Complete 10-Stage Algorithmic Architecture</span>
        </h3>

        <div className="space-y-4">
          {sections.map((s) => (
            <div
              key={s.id}
              className="p-6 rounded-2xl bg-[#101827] border border-slate-800 hover:border-cyan-500/30 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <h4 className="text-base font-bold text-white">{s.title}</h4>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 font-mono text-[10px] border border-cyan-800">
                    {s.library}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">{s.algo}</span>
                </div>
              </div>

              {/* Mode-dependent Explanation */}
              <div className="text-xs text-slate-300 leading-relaxed bg-[#070B14] p-3.5 rounded-xl border border-slate-800">
                <span className="font-bold text-cyan-400 mr-1">
                  {mode === 'technical' ? 'Algorithmic Theory & Details:' : 'Intuitive Explanation:'}
                </span>
                {mode === 'technical' ? s.technical : s.simple}
              </div>

              {mode === 'technical' && (
                <div className="space-y-2">
                  <div className="text-[11px] text-slate-400">
                    <strong className="text-slate-300">Parameters:</strong> {s.params}
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                      Actual Backend Python Implementation:
                    </span>
                    <pre className="p-3 rounded-xl bg-[#070B14] border border-slate-800 text-[11px] text-cyan-300 font-mono overflow-x-auto">
                      {s.snippet}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
