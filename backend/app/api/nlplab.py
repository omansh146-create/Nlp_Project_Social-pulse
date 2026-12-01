from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, Any, List

from app.services.preprocessing import clean_social_text
from app.services.tokenization import tokenize_text, remove_stopwords, lemmatize_tokens, stem_tokens
from app.services.sentiment_service import sentiment_engine
from app.services.tfidf_service import compute_corpus_tfidf

router = APIRouter(prefix="/api/nlplab", tags=["NLP Lab Inspection"])

class InspectTextRequest(BaseModel):
    text: str

@router.post("/inspect")
def inspect_text_pipeline(request: InspectTextRequest):
    text = request.text or "I absolutely love the new updates, but customer support took 4 days! #AwesomeApp @support https://socialpulse.ai"
    
    # 1. Clean text
    cleaned = clean_social_text(text)
    
    # 2. Tokenize
    raw_tokens = tokenize_text(cleaned)
    
    # 3. Stop-word removal
    filtered_tokens, removed_stops = remove_stopwords(raw_tokens)
    
    # 4. Lemmatization & Stemming
    lemmas = lemmatize_tokens(filtered_tokens)
    stems = stem_tokens(filtered_tokens)
    
    # 5. Sentiment analysis
    vader_res = sentiment_engine.analyze_vader(text)
    log_reg_res = sentiment_engine.analyze_logistic_regression(text)
    nb_res = sentiment_engine.analyze_naive_bayes(text)
    
    # 6. TF-IDF single doc sample
    tfidf_sample = compute_corpus_tfidf([cleaned] if cleaned else ["empty"])
    
    return {
        "input_text": text,
        "preprocessing": {
            "original": text,
            "cleaned": cleaned,
            "modifications_applied": [
                "HTML unescaping",
                "URL stripping (https://...)",
                "Social handle removal (@support)",
                "Hashtag text extraction (#AwesomeApp -> AwesomeApp)",
                "Punctuation & whitespace normalization"
            ]
        },
        "tokenization": {
            "tokens": raw_tokens,
            "token_count": len(raw_tokens)
        },
        "stopword_removal": {
            "filtered_tokens": filtered_tokens,
            "removed_stopwords": removed_stops,
            "retention_percentage": round((len(filtered_tokens) / len(raw_tokens)) * 100, 2) if raw_tokens else 0.0
        },
        "normalization": {
            "lemmatized_tokens": lemmas,
            "stemmed_tokens": stems,
            "comparison": [
                {"token": filtered_tokens[i], "lemma": lemmas[i], "stem": stems[i]}
                for i in range(min(len(filtered_tokens), 10))
            ]
        },
        "sentiment_classification": {
            "vader": vader_res,
            "logistic_regression": log_reg_res,
            "naive_bayes": nb_res
        },
        "tfidf": {
            "vocabulary_size": tfidf_sample["vocabulary_size"],
            "terms": tfidf_sample["sample_vector"]
        }
    }
