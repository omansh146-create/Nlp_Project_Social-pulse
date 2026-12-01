import numpy as np
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.decomposition import LatentDirichletAllocation

def generate_topic_title(keywords: List[str], topic_index: int) -> str:
    """
    Constructs a human-readable descriptive theme label from top keywords.
    """
    theme_mappings = {
        ('customer', 'service', 'support', 'help', 'team', 'agent', 'call'): "Customer Service & Support",
        ('delivery', 'shipping', 'order', 'delay', 'arrived', 'package'): "Delivery & Fulfillment",
        ('price', 'cost', 'expensive', 'worth', 'subscription', 'refund', 'money'): "Pricing & Value",
        ('update', 'bug', 'crash', 'app', 'version', 'fix', 'error', 'slow'): "App Performance & Updates",
        ('quality', 'design', 'features', 'product', 'built', 'look', 'feel'): "Product Quality & UX",
        ('battery', 'camera', 'hardware', 'screen', 'device', 'display'): "Hardware & Device Features"
    }
    
    top_set = set(k.lower() for k in keywords[:5])
    for theme_keys, title in theme_mappings.items():
        if len(top_set.intersection(theme_keys)) >= 2:
            return title
            
    # Default descriptive label using top 2 keywords
    kw_str = " / ".join([k.capitalize() for k in keywords[:2]])
    return f"Topic {topic_index + 1}: {kw_str}"

def fit_lda_topic_model(cleaned_texts: List[str], num_topics: int = 5) -> Dict[str, Any]:
    """
    Fits Latent Dirichlet Allocation (LDA) on the cleaned corpus.
    Probabilistic generative model representing documents as mixtures of topics,
    and topics as mixtures of words.
    """
    if not cleaned_texts or len(cleaned_texts) < 2:
        return {
            "topics": [],
            "doc_topic_assignments": [0] * len(cleaned_texts),
            "doc_topic_probabilities": [[1.0]] * len(cleaned_texts),
            "perplexity": 0.0,
            "log_likelihood": 0.0
        }
        
    # Limit topics if dataset is smaller than num_topics
    actual_num_topics = max(2, min(num_topics, len(cleaned_texts) // 3 if len(cleaned_texts) > 6 else 2))
    
    vectorizer = CountVectorizer(
        max_df=0.95,
        min_df=1,
        max_features=800,
        stop_words='english',
        token_pattern=r'\b[a-zA-Z]{3,}\b'
    )
    
    dtm = vectorizer.fit_transform(cleaned_texts)
    feature_names = vectorizer.get_feature_names_out()
    
    if len(feature_names) == 0:
        return {
            "topics": [],
            "doc_topic_assignments": [0] * len(cleaned_texts),
            "doc_topic_probabilities": [[1.0]] * len(cleaned_texts),
            "perplexity": 0.0,
            "log_likelihood": 0.0
        }
        
    lda = LatentDirichletAllocation(
        n_components=actual_num_topics,
        random_state=42,
        learning_method='batch',
        max_iter=25
    )
    
    doc_topic_dist = lda.fit_transform(dtm)
    doc_assignments = [int(np.argmax(dist)) for dist in doc_topic_dist]
    
    # Calculate topic keywords and metrics
    topics = []
    total_docs = len(cleaned_texts)
    
    for topic_idx, topic in enumerate(lda.components_):
        top_indices = topic.argsort()[:-11:-1]
        top_keywords = [str(feature_names[i]) for i in top_indices]
        
        # Count documents assigned to this topic
        count = doc_assignments.count(topic_idx)
        pct = round((count / total_docs) * 100, 2) if total_docs > 0 else 0.0
        
        title = generate_topic_title(top_keywords, topic_idx)
        
        topics.append({
            "topic_number": topic_idx,
            "name": title,
            "keywords": top_keywords,
            "record_count": count,
            "percentage": pct
        })
        
    perplexity = round(float(lda.perplexity(dtm)), 2)
    log_likelihood = round(float(lda.score(dtm)), 2)
    
    return {
        "topics": topics,
        "doc_topic_assignments": doc_assignments,
        "doc_topic_probabilities": [[round(float(p), 4) for p in dist] for dist in doc_topic_dist],
        "perplexity": perplexity,
        "log_likelihood": log_likelihood
    }
