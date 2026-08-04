"""
Statistical feature extraction from ciphertext.
Extracts 9 features used as ML model inputs.
"""

import math
import zlib
import string
from collections import Counter
from typing import Dict


# ---------------------------------------------------------------------------
# Individual feature functions
# ---------------------------------------------------------------------------

def compute_entropy(text: str) -> float:
    """Shannon entropy: measures randomness/information content."""
    if not text:
        return 0.0
    counts = Counter(text)
    n = len(text)
    entropy = -sum((c / n) * math.log2(c / n) for c in counts.values() if c > 0)
    return round(entropy, 6)


def compute_index_of_coincidence(text: str) -> float:
    """
    Index of Coincidence (IC):
    IC = sum(n_i * (n_i - 1)) / (N * (N - 1))
    English: ~0.065, random: ~0.038
    """
    alpha_text = ''.join(c.upper() for c in text if c.isalpha())
    n = len(alpha_text)
    if n < 2:
        return 0.0
    counts = Counter(alpha_text)
    numerator = sum(c * (c - 1) for c in counts.values())
    denominator = n * (n - 1)
    return round(numerator / denominator, 6)


def compute_char_freq_variance(text: str) -> float:
    """
    Variance of character frequencies.
    High variance → uneven distribution (like Caesar); low → flat (Vigenère).
    """
    if not text:
        return 0.0
    counts = Counter(text.upper())
    n = len(text)
    freqs = [c / n for c in counts.values()]
    mean = sum(freqs) / len(freqs)
    variance = sum((f - mean) ** 2 for f in freqs) / len(freqs)
    return round(variance, 8)


def compute_repetition_ratio(text: str) -> float:
    """Fraction of repeated characters."""
    if not text:
        return 0.0
    counts = Counter(text)
    repeated = sum(c for c in counts.values() if c > 1)
    return round(repeated / len(text), 6)


def compute_bigram_repetition(text: str) -> float:
    """Ratio of repeated bigrams to total bigrams."""
    if len(text) < 2:
        return 0.0
    bigrams = [text[i:i+2] for i in range(len(text) - 1)]
    total = len(bigrams)
    counts = Counter(bigrams)
    repeated = sum(c for c in counts.values() if c > 1)
    return round(repeated / total, 6)


def compute_trigram_repetition(text: str) -> float:
    """Ratio of repeated trigrams to total trigrams."""
    if len(text) < 3:
        return 0.0
    trigrams = [text[i:i+3] for i in range(len(text) - 2)]
    total = len(trigrams)
    counts = Counter(trigrams)
    repeated = sum(c for c in counts.values() if c > 1)
    return round(repeated / total, 6)


def compute_compression_ratio(text: str) -> float:
    """
    Compression ratio = compressed_size / original_size.
    Highly structured text compresses better (lower ratio = more redundant).
    """
    if not text:
        return 1.0
    encoded = text.encode("utf-8")
    compressed = zlib.compress(encoded, level=9)
    return round(len(compressed) / len(encoded), 6)


def compute_unique_char_ratio(text: str) -> float:
    """Ratio of unique characters to total length."""
    if not text:
        return 0.0
    return round(len(set(text)) / len(text), 6)


# ---------------------------------------------------------------------------
# Main feature extraction
# ---------------------------------------------------------------------------

FEATURE_NAMES = [
    "entropy",
    "index_of_coincidence",
    "char_freq_variance",
    "repetition_ratio",
    "bigram_repetition",
    "trigram_repetition",
    "compression_ratio",
    "ciphertext_length",
    "unique_char_ratio",
]


def extract_features(ciphertext: str) -> Dict[str, float]:
    """
    Extract all 9 statistical features from ciphertext.
    Returns a dict mapping feature name → value.
    """
    text = ciphertext.strip()
    return {
        "entropy": compute_entropy(text),
        "index_of_coincidence": compute_index_of_coincidence(text),
        "char_freq_variance": compute_char_freq_variance(text),
        "repetition_ratio": compute_repetition_ratio(text),
        "bigram_repetition": compute_bigram_repetition(text),
        "trigram_repetition": compute_trigram_repetition(text),
        "compression_ratio": compute_compression_ratio(text),
        "ciphertext_length": float(len(text)),
        "unique_char_ratio": compute_unique_char_ratio(text),
    }


def features_to_vector(features: Dict[str, float]) -> list:
    """Convert feature dict to ordered list matching FEATURE_NAMES."""
    return [features[name] for name in FEATURE_NAMES]


# ---------------------------------------------------------------------------
# Feature metadata for Educational Mode
# ---------------------------------------------------------------------------

FEATURE_DESCRIPTIONS = {
    "entropy": {
        "title": "Shannon Entropy",
        "what": "Measures the average information content per character. Higher entropy means more randomness.",
        "why": "Strong ciphers produce near-maximum entropy (~4.7 bits). Weak ciphers inherit structure from plaintext.",
        "attack": "Low entropy reveals structural patterns that frequency analysis exploits directly.",
        "range": "0 – ~4.7 bits (for A–Z alphabet)",
        "weak_hint": "< 3.5",
        "strong_hint": "> 4.5",
    },
    "index_of_coincidence": {
        "title": "Index of Coincidence (IC)",
        "what": "Probability that two randomly chosen characters are the same. English text IC ≈ 0.065, random ≈ 0.038.",
        "why": "Caesar cipher preserves letter frequency, so its IC stays near 0.065. Vigenère lowers IC toward random.",
        "attack": "Used in Kasiski Examination to determine key length for polyalphabetic ciphers.",
        "range": "0.038 (random) – 0.065 (English)",
        "weak_hint": "> 0.060",
        "strong_hint": "< 0.045",
    },
    "char_freq_variance": {
        "title": "Character Frequency Variance",
        "what": "Statistical variance of individual character frequencies in the ciphertext.",
        "why": "High variance indicates a skewed distribution typical of monoalphabetic ciphers.",
        "attack": "High-variance ciphertexts are vulnerable to direct frequency analysis matching English letter frequencies.",
        "range": "0 (flat) – 0.001+ (highly skewed)",
        "weak_hint": "> 0.0005",
        "strong_hint": "< 0.0002",
    },
    "repetition_ratio": {
        "title": "Repetition Ratio",
        "what": "Fraction of characters that appear more than once in the text.",
        "why": "Repeated characters indicate limited alphabet usage, a hallmark of structurally simple ciphers.",
        "attack": "High repetition enables cribs and pattern matching attacks.",
        "range": "0 – 1.0",
        "weak_hint": "> 0.85",
        "strong_hint": "< 0.70",
    },
    "bigram_repetition": {
        "title": "Bigram Repetition",
        "what": "Fraction of 2-character sequences (bigrams) that repeat in the text.",
        "why": "Repeated bigrams leak information about common letter pairs in the language.",
        "attack": "Bigram frequency tables allow partial decryption of monoalphabetic ciphers.",
        "range": "0 – 1.0",
        "weak_hint": "> 0.50",
        "strong_hint": "< 0.20",
    },
    "trigram_repetition": {
        "title": "Trigram Repetition",
        "what": "Fraction of 3-character sequences (trigrams) that repeat in the ciphertext.",
        "why": "Repeated trigrams are the basis of the Kasiski test for Vigenère cipher key length estimation.",
        "attack": "Kasiski Examination uses trigram spacing to factor and recover the key length.",
        "range": "0 – 1.0",
        "weak_hint": "> 0.30",
        "strong_hint": "< 0.10",
    },
    "compression_ratio": {
        "title": "Compression Ratio",
        "what": "Ratio of compressed ciphertext size to original size using DEFLATE compression.",
        "why": "Structured/redundant text compresses well (ratio < 1). True randomness cannot be compressed.",
        "attack": "If ciphertext compresses significantly, it retains plaintext structure and is easier to attack.",
        "range": "0.5 (highly redundant) – 1.2+ (incompressible)",
        "weak_hint": "< 0.75",
        "strong_hint": "> 1.0",
    },
    "ciphertext_length": {
        "title": "Ciphertext Length",
        "what": "Total number of characters in the ciphertext.",
        "why": "Longer ciphertexts provide more statistical data for both features and attacks. Short texts are harder to analyze but also harder to classify.",
        "attack": "Longer Caesar ciphertexts give attackers more data points for frequency analysis.",
        "range": "Any positive integer",
        "weak_hint": "Any length",
        "strong_hint": "> 500 chars recommended",
    },
    "unique_char_ratio": {
        "title": "Unique Character Ratio",
        "what": "Ratio of distinct characters used to total ciphertext length.",
        "why": "Rail Fence and Caesar preserve the original character set; Vigenère can spread more evenly.",
        "attack": "Low unique char ratio means a restricted alphabet, narrowing brute-force search space.",
        "range": "0 – 1.0",
        "weak_hint": "< 0.15",
        "strong_hint": "> 0.15 (depends on length)",
    },
}
