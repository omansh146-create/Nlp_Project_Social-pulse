import math
from typing import Dict, Any, List, Tuple
from nltk.sentiment.vader import SentimentIntensityAnalyzer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB

class SentimentService:
    def __init__(self):
        try:
            self.sia = SentimentIntensityAnalyzer()
        except Exception:
            # In case lexicon needs initialization
            import nltk
            nltk.download('vader_lexicon', quiet=True)
            self.sia = SentimentIntensityAnalyzer()
            
        # Optional baseline models for INT344 Syllabus Unit IV demonstration
        self._init_benchmark_models()

    def _init_benchmark_models(self):
        """
        Seeds standard training phrases to illustrate Logistic Regression and Naive Bayes
        as taught in Unit IV of the NLP syllabus.
        """
        training_corpus = [
            ("This product is absolutely amazing, wonderful experience!", "Positive"),
            ("Love the new update, works fast and very clean.", "Positive"),
            ("Excellent service, highly recommended to everyone.", "Positive"),
            ("Super happy with the performance, great quality!", "Positive"),
            ("Brilliant customer support solved my problem instantly.", "Positive"),
            ("Fantastic features and lovely user interface.", "Positive"),
            ("Terrible customer service, rude and completely unhelpful.", "Negative"),
            ("Worst experience ever, app crashed repeatedly.", "Negative"),
            ("I really dislike this change, extremely frustrating.", "Negative"),
            ("Horrible quality, waste of money and time.", "Negative"),
            ("Broken after update, completely unusable and buggy.", "Negative"),
            ("Very disappointed, failed to meet expectations.", "Negative"),
            ("The package arrived on Tuesday via standard post.", "Neutral"),
            ("Meeting is scheduled for tomorrow at 3 PM.", "Neutral"),
            ("There are four options in the settings menu.", "Neutral"),
            ("The application uses version 2.4.", "Neutral"),
            ("Just checking the status of the order.", "Neutral"),
            ("The device has a 6-inch display screen.", "Neutral")
        ]
        
        texts = [item[0] for item in training_corpus]
        labels = [item[1] for item in training_corpus]
        
        self.vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=500)
        X = self.vectorizer.fit_transform(texts)
        
        self.log_reg = LogisticRegression(max_iter=200, C=1.0)
        self.log_reg.fit(X, labels)
        
        self.nb_classifier = MultinomialNB(alpha=1.0)
        self.nb_classifier.fit(X, labels)

    def analyze_vader(self, text: str) -> Dict[str, Any]:
        """
        Analyzes sentiment using NLTK VADER:
        Compound polarity metric:
        - compound >= 0.05 -> Positive
        - compound <= -0.05 -> Negative
        - else -> Neutral
        """
        scores = self.sia.polarity_scores(text)
        compound = scores['compound']
        pos = scores['pos']
        neg = scores['neg']
        neu = scores['neu']
        
        if compound >= 0.05:
            sentiment = "Positive"
            confidence = min(0.99, max(0.55, abs(compound) * 0.85 + pos * 0.15))
        elif compound <= -0.05:
            sentiment = "Negative"
            confidence = min(0.99, max(0.55, abs(compound) * 0.85 + neg * 0.15))
        else:
            sentiment = "Neutral"
            confidence = min(0.95, max(0.50, neu * 0.80 + (1 - abs(compound)) * 0.20))
            
        return {
            "sentiment": sentiment,
            "confidence_score": round(confidence, 4),
            "model_name": "VADER (Valence Aware Dictionary and sEntiment Reasoner)",
            "scores": {
                "compound": round(compound, 4),
                "positive": round(pos, 4),
                "negative": round(neg, 4),
                "neutral": round(neu, 4)
            }
        }

    def analyze_logistic_regression(self, text: str) -> Dict[str, Any]:
        """
        Unit IV Syllabus: Logistic Regression text classifier with TF-IDF features.
        """
        X = self.vectorizer.transform([text])
        pred_label = self.log_reg.predict(X)[0]
        probs = self.log_reg.predict_proba(X)[0]
        classes = list(self.log_reg.classes_)
        max_idx = list(probs).index(max(probs))
        confidence = float(probs[max_idx])
        
        # If confidence is low, fall back gracefully to Neutral thresholding
        if confidence < 0.42:
            pred_label = "Neutral"
            
        return {
            "sentiment": pred_label,
            "confidence_score": round(confidence, 4),
            "model_name": "Logistic Regression Classifier (Unit IV)",
            "class_probabilities": {cls: round(float(prob), 4) for cls, prob in zip(classes, probs)}
        }

    def analyze_naive_bayes(self, text: str) -> Dict[str, Any]:
        """
        Unit IV Syllabus: Naive Bayes text classifier with Bayes' Rule conditional probabilities.
        """
        X = self.vectorizer.transform([text])
        pred_label = self.nb_classifier.predict(X)[0]
        probs = self.nb_classifier.predict_proba(X)[0]
        classes = list(self.nb_classifier.classes_)
        max_idx = list(probs).index(max(probs))
        confidence = float(probs[max_idx])
        
        return {
            "sentiment": pred_label,
            "confidence_score": round(confidence, 4),
            "model_name": "Multinomial Naive Bayes (Unit IV)",
            "class_probabilities": {cls: round(float(prob), 4) for cls, prob in zip(classes, probs)}
        }

    def analyze_record(self, text: str, model_type: str = "vader_lexicon") -> Dict[str, Any]:
        if model_type == "logistic_regression":
            return self.analyze_logistic_regression(text)
        elif model_type == "naive_bayes":
            return self.analyze_naive_bayes(text)
        else:
            return self.analyze_vader(text)

sentiment_engine = SentimentService()
