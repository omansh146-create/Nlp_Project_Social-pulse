import re
from typing import List, Dict, Any, Tuple
from app.services.preprocessing import get_stopwords_set

def tokenize_text(text: str) -> List[str]:
    """
    Tokenizes text into individual word tokens.
    Uses NLTK word_tokenize with a regex fallback.
    """
    if not text:
        return []
    
    try:
        from nltk.tokenize import word_tokenize
        tokens = word_tokenize(text.lower())
    except Exception:
        # Fallback regex tokenizer
        tokens = re.findall(r'\b[a-zA-Z0-9_\'-]+\b', text.lower())
    
    # Filter out pure punctuation tokens
    tokens = [t for t in tokens if re.search(r'[a-zA-Z0-9]', t)]
    return tokens

def remove_stopwords(tokens: List[str]) -> Tuple[List[str], List[str]]:
    """
    Removes English stop words from token list.
    Returns: (filtered_tokens, removed_stopwords)
    """
    stop_words = get_stopwords_set()
    filtered = []
    removed = []
    
    for token in tokens:
        if token.lower() in stop_words:
            removed.append(token)
        else:
            filtered.append(token)
            
    return filtered, removed

def lemmatize_tokens(tokens: List[str]) -> List[str]:
    """
    Applies WordNet lemmatization to reduce words to their dictionary lemma.
    """
    try:
        from nltk.stem import WordNetLemmatizer
        lemmatizer = WordNetLemmatizer()
        return [lemmatizer.lemmatize(t) for t in tokens]
    except Exception:
        return tokens

def stem_tokens(tokens: List[str]) -> List[str]:
    """
    Applies Porter Stemmer to reduce words to their stem (e.g. running -> run).
    """
    try:
        from nltk.stem import PorterStemmer
        stemmer = PorterStemmer()
        return [stemmer.stem(t) for t in tokens]
    except Exception:
        return tokens

def compute_corpus_token_stats(all_tokens_list: List[List[str]]) -> Dict[str, Any]:
    """
    Computes overall token and vocabulary statistics across the corpus.
    """
    total_tokens = sum(len(t) for t in all_tokens_list)
    flat_tokens = [tok for sublist in all_tokens_list for tok in sublist]
    vocab = set(flat_tokens)
    vocab_size = len(vocab)
    
    # Lexical Diversity (Type-Token Ratio)
    ttr = round(vocab_size / total_tokens, 4) if total_tokens > 0 else 0.0
    
    # Frequency distribution
    freq_dict: Dict[str, int] = {}
    for tok in flat_tokens:
        freq_dict[tok] = freq_dict.get(tok, 0) + 1
        
    top_20 = sorted(freq_dict.items(), key=lambda x: x[1], reverse=True)[:20]
    
    return {
        "total_tokens": total_tokens,
        "vocabulary_size": vocab_size,
        "type_token_ratio": ttr,
        "top_frequencies": [{"word": k, "count": v} for k, v in top_20]
    }
