import numpy as np
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer

def compute_corpus_tfidf(cleaned_texts: List[str], max_features: int = 1000) -> Dict[str, Any]:
    """
    Computes TF-IDF vectorization across the cleaned corpus.
    Formula:
      TF(t, d) = count of t in d / total words in d
      IDF(t, D) = log( (1 + |D|) / (1 + df(t)) ) + 1
      TF-IDF = TF * IDF (with L2 normalization)
    """
    if not cleaned_texts or all(len(t.strip()) == 0 for t in cleaned_texts):
        return {
            "vocabulary_size": 0,
            "top_terms": [],
            "feature_matrix_shape": [0, 0],
            "sparsity": 0.0,
            "sample_vector": []
        }
    
    # Unit I syllabus: Capturing word dependency using TF-IDF with unigrams & bigrams
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=max_features,
        stop_words='english',
        sublinear_tf=True
    )
    
    tfidf_matrix = vectorizer.fit_transform(cleaned_texts)
    feature_names = vectorizer.get_feature_names_out()
    
    # Calculate mean TF-IDF weight for each term across all documents
    mean_weights = np.asarray(tfidf_matrix.mean(axis=0)).flatten()
    top_indices = mean_weights.argsort()[::-1][:30]
    
    top_terms = [
        {
            "term": feature_names[idx],
            "weight": round(float(mean_weights[idx]), 4),
            "idf": round(float(vectorizer.idf_[idx]), 4) if hasattr(vectorizer, 'idf_') else 1.0
        }
        for idx in top_indices
    ]
    
    # Matrix sparsity
    total_elements = tfidf_matrix.shape[0] * tfidf_matrix.shape[1]
    nonzero_elements = tfidf_matrix.nnz
    sparsity = round(1.0 - (nonzero_elements / total_elements if total_elements > 0 else 0.0), 4)
    
    # First document sample representation
    sample_vec = []
    if tfidf_matrix.shape[0] > 0:
        first_row = tfidf_matrix[0].toarray().flatten()
        nonzeros = np.where(first_row > 0)[0]
        for idx in nonzeros[:10]:
            sample_vec.append({
                "term": feature_names[idx],
                "score": round(float(first_row[idx]), 4)
            })
            
    return {
        "vocabulary_size": len(feature_names),
        "top_terms": top_terms,
        "feature_matrix_shape": list(tfidf_matrix.shape),
        "sparsity": sparsity,
        "sample_vector": sample_vec
    }
