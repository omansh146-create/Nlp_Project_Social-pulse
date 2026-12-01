import re
import html
from typing import Dict, Any, List, Tuple

# Fallback English stopwords list in case of network or nltk corpus isolation
FALLBACK_STOPWORDS = {
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've",
    "you'll", "you'd", 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his',
    'himself', 'she', "she's", 'her', 'hers', 'herself', 'it', "it's", 'its', 'itself',
    'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which', 'who', 'whom',
    'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be',
    'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a',
    'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until', 'while', 'of',
    'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during',
    'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on',
    'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
    'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
    'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    's', 't', 'can', 'will', 'just', 'don', "don't", 'should', "should've", 'now', 'd',
    'll', 'm', 'o', 're', 've', 'y', 'ain', 'aren', "aren't", 'couldn', "couldn't", 'didn',
    "didn't", 'doesn', "doesn't", 'hadn', "hadn't", 'hasn', "hasn't", 'haven', "haven't",
    'isn', "isn't", 'ma', 'mightn', "mightn't", 'mustn', "mustn't", 'needn', "needn't",
    'shan', "shan't", 'shouldn', "shouldn't", 'wasn', "wasn't", 'weren', "weren't",
    'won', "won't", 'wouldn', "wouldn't", 'rt', 'via', 'amp', 'http', 'https', 'co'
}

def clean_social_text(text: str) -> str:
    """
    Cleans raw social media text:
    1. Unescapes HTML entities (&amp; -> &)
    2. Strips URLs (http://, https://, www.)
    3. Strips Twitter-style mentions (@username)
    4. Normalizes hashtags (#topic -> topic)
    5. Removes special noise characters while preserving alphanumeric and whitespace
    6. Normalizes whitespace
    """
    if not isinstance(text, str):
        return ""
    
    # 1. Unescape HTML
    cleaned = html.unescape(text)
    
    # 2. Remove URLs
    cleaned = re.sub(r'https?://\S+|www\.\S+', '', cleaned)
    
    # 3. Remove @mentions
    cleaned = re.sub(r'@\w+', '', cleaned)
    
    # 4. Normalize hashtags: replace #word with word
    cleaned = re.sub(r'#(\w+)', r'\1', cleaned)
    
    # 5. Remove non-ASCII emojis / non-standard symbols while preserving standard punctuation for sentiment
    cleaned = re.sub(r'[^\w\s.,!?\'-]', ' ', cleaned)
    
    # 6. Normalize multiple spaces
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    
    return cleaned

def get_stopwords_set() -> set:
    try:
        from nltk.corpus import stopwords
        return set(stopwords.words('english')).union({'rt', 'via', 'amp', 'http', 'https', 'co'})
    except Exception:
        return FALLBACK_STOPWORDS
