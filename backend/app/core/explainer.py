"""
Cryptanalysis Insight Engine.
Maps feature patterns to human-readable security explanations,
attack vectors, and difficulty ratings.
"""

from typing import Dict, Any, List


# ---------------------------------------------------------------------------
# Thresholds for feature interpretation
# ---------------------------------------------------------------------------

THRESHOLDS = {
    "entropy": {"low": 3.5, "high": 4.3},
    "index_of_coincidence": {"high": 0.060, "low": 0.045},
    "char_freq_variance": {"high": 0.0004, "low": 0.0002},
    "bigram_repetition": {"high": 0.40, "low": 0.20},
    "trigram_repetition": {"high": 0.20, "low": 0.05},
    "compression_ratio": {"low": 0.80, "high": 1.00},
}


def classify_entropy(value: float) -> str:
    if value < THRESHOLDS["entropy"]["low"]:
        return "low"
    elif value > THRESHOLDS["entropy"]["high"]:
        return "high"
    return "medium"


def classify_ic(value: float) -> str:
    if value > THRESHOLDS["index_of_coincidence"]["high"]:
        return "high"
    elif value < THRESHOLDS["index_of_coincidence"]["low"]:
        return "low"
    return "medium"


# ---------------------------------------------------------------------------
# Explanation builder
# ---------------------------------------------------------------------------

CIPHER_SIGNATURES = {
    "caesar_like": {
        "title": "Caesar or Simple Monoalphabetic Cipher",
        "description": (
            "This ciphertext exhibits high Index of Coincidence and high character frequency variance, "
            "which are hallmarks of a monoalphabetic substitution cipher such as Caesar. "
            "The letter distribution closely mirrors natural language, preserving the relative "
            "frequency ordering of characters."
        ),
        "attacks": ["Frequency Analysis", "Brute Force (26 shifts)", "Chi-Squared Analysis"],
        "difficulty": "Low",
    },
    "rail_fence_like": {
        "title": "Rail Fence or Simple Transposition Cipher",
        "description": (
            "The ciphertext shows a moderate Index of Coincidence and compression ratio consistent "
            "with transposition ciphers. Character frequencies are nearly identical to natural language "
            "since transposition does not change individual letter frequencies — only their positions. "
            "Repeating patterns at fixed intervals are visible."
        ),
        "attacks": ["Anagramming", "Pattern Matching", "Column Transposition Analysis"],
        "difficulty": "Low to Moderate",
    },
    "vigenere_like": {
        "title": "Polyalphabetic Cipher (Vigenère or similar)",
        "description": (
            "The ciphertext exhibits low Index of Coincidence and near-uniform character frequency "
            "distribution, consistent with a polyalphabetic cipher such as Vigenère with a long key. "
            "Entropy is high and trigram repetitions are sparse, indicating strong diffusion of "
            "plaintext structure."
        ),
        "attacks": ["Kasiski Examination", "Index of Coincidence Method", "Frequency Analysis (per key position)"],
        "difficulty": "Moderate to High",
    },
    "unknown": {
        "title": "Unknown / Complex Cipher",
        "description": (
            "The statistical features of this ciphertext are ambiguous. It may be a variant of a "
            "classical cipher, a composite cipher, or a very short text that lacks sufficient "
            "statistical data for confident classification."
        ),
        "attacks": ["Statistical Analysis", "Differential Cryptanalysis"],
        "difficulty": "Unknown",
    },
}

ATTACK_EXPLANATIONS = {
    "Frequency Analysis": (
        "Exploits the non-uniform distribution of letters in natural language. "
        "In English, 'E' appears ~12.7% of the time. By mapping the most frequent ciphertext "
        "character to 'E', analysts can recover the substitution key."
    ),
    "Kasiski Examination": (
        "Finds repeated sequences in the ciphertext and measures the distances between them. "
        "The GCD of these distances reveals probable key lengths, after which each column "
        "can be solved as a Caesar cipher."
    ),
    "Index of Coincidence Method": (
        "Computes IC for different assumed key lengths. When the correct key length is used "
        "to split the text into groups, each group has IC ≈ 0.065 (English), revealing the key length."
    ),
    "Brute Force (26 shifts)": (
        "Tests all 25 possible Caesar shifts and checks which produces readable English. "
        "Computationally trivial even without computers."
    ),
    "Chi-Squared Analysis": (
        "Compares the frequency distribution of ciphertext letters against expected English "
        "frequencies using the chi-squared statistic. The shift producing the lowest chi-squared "
        "value is the correct key."
    ),
    "Anagramming": (
        "For transposition ciphers, attempts to rearrange columns/rows to form readable text. "
        "Combined with digraph/trigraph frequency tables, can efficiently recover the key."
    ),
    "Pattern Matching": (
        "Identifies word boundaries and common short words (THE, AND, IS) in the ciphertext "
        "to anchor the solution and recover the transposition pattern."
    ),
    "Column Transposition Analysis": (
        "Tests different column orderings of the ciphertext grid to find arrangements that "
        "produce high-frequency English digraphs at column boundaries."
    ),
    "Differential Cryptanalysis": (
        "Analyzes how differences in plaintext pairs affect differences in ciphertext pairs "
        "to recover key information. Requires chosen plaintext access."
    ),
    "Statistical Analysis": (
        "General examination of character frequencies, n-gram distributions, and autocorrelation "
        "to detect patterns that narrow the search space."
    ),
}


def infer_cipher_type(features: Dict[str, float]) -> str:
    """Heuristic rule-based cipher type inference from features."""
    ic = features.get("index_of_coincidence", 0)
    entropy = features.get("entropy", 0)
    freq_var = features.get("char_freq_variance", 0)
    compression = features.get("compression_ratio", 1.0)
    bigram_rep = features.get("bigram_repetition", 0)

    if ic > 0.058 and freq_var > 0.0003:
        return "caesar_like"
    elif ic > 0.045 and compression < 0.85 and freq_var > 0.00015:
        return "rail_fence_like"
    elif ic < 0.052 and entropy > 4.0:
        return "vigenere_like"
    else:
        return "unknown"


def generate_insights(
    features: Dict[str, float],
    prediction: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Build full cryptanalysis insight payload from features + prediction.
    """
    label = prediction["label"]
    confidence = prediction["confidence"]
    cipher_type = infer_cipher_type(features)
    sig = CIPHER_SIGNATURES[cipher_type]

    # Override title with prediction label context
    label_context = {
        "Weak": "This ciphertext is classified as WEAK. It offers minimal resistance to modern cryptanalysis.",
        "Moderate": "This ciphertext is classified as MODERATE. It provides some resistance, but classical attacks remain viable.",
        "Strong": "This ciphertext is classified as STRONG. It exhibits good statistical properties, though it remains breakable by classical techniques.",
    }

    # Feature highlights
    highlights = _build_highlights(features)

    # Attack explanations for inferred cipher
    attack_details = {
        attack: ATTACK_EXPLANATIONS.get(attack, "")
        for attack in sig["attacks"]
    }

    # Security recommendations
    recommendations = _build_recommendations(label)

    return {
        "inferred_cipher": sig["title"],
        "security_verdict": label_context[label],
        "cipher_description": sig["description"],
        "likely_attacks": sig["attacks"],
        "attack_details": attack_details,
        "attack_difficulty": sig["difficulty"],
        "feature_highlights": highlights,
        "recommendations": recommendations,
        "confidence": confidence,
    }


def _build_highlights(features: Dict[str, float]) -> List[str]:
    highlights = []

    entropy = features.get("entropy", 0)
    ic = features.get("index_of_coincidence", 0)
    compression = features.get("compression_ratio", 1.0)
    bigram = features.get("bigram_repetition", 0)
    trigram = features.get("trigram_repetition", 0)

    if entropy < 3.5:
        highlights.append(f"Low entropy ({entropy:.2f} bits) indicates significant structure inherited from plaintext.")
    elif entropy > 4.3:
        highlights.append(f"High entropy ({entropy:.2f} bits) indicates strong diffusion of plaintext structure.")
    else:
        highlights.append(f"Moderate entropy ({entropy:.2f} bits) — some plaintext structure remains.")

    if ic > 0.060:
        highlights.append(f"High Index of Coincidence ({ic:.4f}) closely matches natural English text — characteristic of monoalphabetic ciphers.")
    elif ic < 0.045:
        highlights.append(f"Low Index of Coincidence ({ic:.4f}) near random — characteristic of polyalphabetic or strong ciphers.")
    else:
        highlights.append(f"Index of Coincidence ({ic:.4f}) falls between English and random — possible transposition cipher.")

    if compression < 0.80:
        highlights.append(f"Low compression ratio ({compression:.2f}) — ciphertext is highly compressible, revealing structural redundancy.")
    elif compression > 1.0:
        highlights.append(f"High compression ratio ({compression:.2f}) — ciphertext resists compression, suggesting good randomness.")

    if bigram > 0.40:
        highlights.append(f"High bigram repetition ({bigram:.2%}) — common letter pairs are visible and exploitable.")

    if trigram > 0.20:
        highlights.append(f"High trigram repetition ({trigram:.2%}) — Kasiski examination may be effective.")
    elif trigram < 0.05:
        highlights.append(f"Low trigram repetition ({trigram:.2%}) — sparse trigrams resist Kasiski-style attacks.")

    return highlights


def _build_recommendations(label: str) -> List[str]:
    if label == "Weak":
        return [
            "Replace with a modern symmetric cipher (AES-256) immediately.",
            "Never use Caesar or simple monoalphabetic ciphers for sensitive data.",
            "Implement proper key management with cryptographically secure random keys.",
            "Consider authenticated encryption (AES-GCM) to prevent tampering.",
        ]
    elif label == "Moderate":
        return [
            "While transposition ciphers are harder to break than substitution ciphers, they remain insecure.",
            "Combine with substitution for a product cipher, or migrate to AES.",
            "For academic purposes, increase rail count and combine with Vigenère.",
            "Production systems must use modern cryptographic standards (AES, ChaCha20).",
        ]
    else:  # Strong
        return [
            "Vigenère with long keys provides moderate classical security but is broken by Kasiski analysis.",
            "For real-world use, upgrade to AES-256 or ChaCha20-Poly1305.",
            "Key management is critical — even strong ciphers fail with weak key practices.",
            "Consider post-quantum cryptography standards (CRYSTALS-Kyber, CRYSTALS-Dilithium) for future-proofing.",
        ]
