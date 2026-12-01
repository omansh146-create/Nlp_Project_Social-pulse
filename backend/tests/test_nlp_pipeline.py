import pytest
from app.services.preprocessing import clean_social_text
from app.services.tokenization import tokenize_text, remove_stopwords, lemmatize_tokens, stem_tokens
from app.services.sentiment_service import sentiment_engine
from app.services.tfidf_service import compute_corpus_tfidf
from app.services.topic_modeling import fit_lda_topic_model
from app.services.demographic_service import categorize_age, compute_demographic_analytics
from app.services.evaluation_service import evaluate_sentiment_models

def test_clean_social_text():
    raw = "Loving the new update! &amp; Check out https://pulse.ai @pulse #AI #NLP"
    cleaned = clean_social_text(raw)
    assert "https" not in cleaned
    assert "@pulse" not in cleaned
    assert "#AI" not in cleaned
    assert "AI" in cleaned
    assert "Loving the new update" in cleaned

def test_tokenization_and_stopwords():
    text = "The customer service agent was very helpful and fast."
    tokens = tokenize_text(text)
    assert "customer" in tokens
    assert "agent" in tokens
    filtered, removed = remove_stopwords(tokens)
    assert "the" in removed or "the" not in filtered
    assert "customer" in filtered

def test_normalization():
    tokens = ["running", "cats", "better"]
    lemmas = lemmatize_tokens(tokens)
    stems = stem_tokens(tokens)
    assert "cat" in lemmas or "cats" in lemmas
    assert "run" in stems or "running" in stems

def test_sentiment_classification():
    pos_res = sentiment_engine.analyze_vader("This application is absolutely brilliant and amazing!")
    assert pos_res["sentiment"] == "Positive"
    assert pos_res["confidence_score"] > 0.5

    neg_res = sentiment_engine.analyze_vader("Worst experience ever, app keeps crashing, terrible support.")
    assert neg_res["sentiment"] == "Negative"
    assert neg_res["confidence_score"] > 0.5

def test_demographic_categorization():
    assert categorize_age(16) == "Under 18"
    assert categorize_age(22) == "18–24"
    assert categorize_age(31) == "25–34"
    assert categorize_age(42) == "35–44"
    assert categorize_age(50) == "45–54"
    assert categorize_age(67) == "55+"
    assert categorize_age(None) == "Unknown"

def test_evaluation_metrics():
    preds = ["Positive", "Negative", "Neutral", "Positive"]
    truth = ["Positive", "Negative", "Neutral", "Negative"]
    eval_res = evaluate_sentiment_models(preds, truth)
    assert eval_res["has_ground_truth"] is True
    assert eval_res["metrics"]["accuracy"] == 0.75
