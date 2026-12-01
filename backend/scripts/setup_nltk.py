"""
NLTK Data Auto-Setup
Runs at startup to ensure all required NLTK packages are downloaded.
Safe to run multiple times - only downloads if missing.
"""
import nltk
import os

REQUIRED = [
    "punkt",
    "punkt_tab",
    "stopwords",
    "wordnet",
    "vader_lexicon",
    "averaged_perceptron_tagger",
]

def setup():
    for package in REQUIRED:
        try:
            nltk.download(package, quiet=True)
        except Exception as e:
            print(f"  Warning: Could not download NLTK package '{package}': {e}")

if __name__ == "__main__":
    setup()
    print("NLTK setup complete.")
