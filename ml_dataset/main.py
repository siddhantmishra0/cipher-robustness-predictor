import random
import math
import zlib
from collections import Counter
from itertools import islice

import pandas as pd
import numpy as np

from nltk.corpus import brown

# =====================================================
# TEXT SOURCE
# =====================================================

sentences = brown.sents()

def get_random_plaintext(min_words=30, max_words=100):
    length = random.randint(min_words, max_words)

    words = []
    while len(words) < length:
        words.extend(random.choice(sentences))

    text = " ".join(words[:length])

    text = "".join(
        c.upper() for c in text
        if c.isalpha() or c == " "
    )

    return text


# =====================================================
# CAESAR CIPHER
# =====================================================

def caesar_encrypt(text, shift):
    result = []

    for ch in text:
        if 'A' <= ch <= 'Z':
            val = (ord(ch) - ord('A') + shift) % 26
            result.append(chr(val + ord('A')))
        else:
            result.append(ch)

    return "".join(result)


# =====================================================
# VIGENERE CIPHER
# =====================================================

def vigenere_encrypt(text, key):
    key = key.upper()

    result = []
    k = 0

    for ch in text:
        if 'A' <= ch <= 'Z':
            shift = ord(key[k % len(key)]) - ord('A')

            val = (ord(ch) - ord('A') + shift) % 26

            result.append(chr(val + ord('A')))
            k += 1
        else:
            result.append(ch)

    return "".join(result)


# =====================================================
# RAIL FENCE CIPHER
# =====================================================

def rail_fence_encrypt(text, rails):
    if rails <= 1:
        return text

    fence = [[] for _ in range(rails)]

    rail = 0
    direction = 1

    for char in text:
        fence[rail].append(char)

        rail += direction

        if rail == rails - 1:
            direction = -1
        elif rail == 0:
            direction = 1

    return ''.join(''.join(row) for row in fence)


# =====================================================
# FEATURE EXTRACTION
# =====================================================

def entropy(text):
    counter = Counter(text)
    n = len(text)

    ent = 0

    for count in counter.values():
        p = count / n
        ent -= p * math.log2(p)

    return ent


def index_of_coincidence(text):
    filtered = [c for c in text if c.isalpha()]
    n = len(filtered)

    if n <= 1:
        return 0

    freq = Counter(filtered)

    numerator = sum(v * (v - 1) for v in freq.values())
    denominator = n * (n - 1)

    return numerator / denominator


def frequency_variance(text):
    filtered = [c for c in text if c.isalpha()]

    if not filtered:
        return 0

    freq = Counter(filtered)

    total = len(filtered)

    probs = []

    for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        probs.append(freq[letter] / total)

    return np.var(probs)


def repetition_ratio(text):
    words = text.split()

    if len(words) == 0:
        return 0

    unique_words = len(set(words))

    return 1 - unique_words / len(words)


def count_repeated_ngrams(text, n):
    text = text.replace(" ", "")

    if len(text) < n:
        return 0

    ngrams = [
        text[i:i+n]
        for i in range(len(text) - n + 1)
    ]

    counts = Counter(ngrams)

    return sum(1 for v in counts.values() if v > 1)


def compression_ratio(text):
    original = text.encode()

    compressed = zlib.compress(original)

    return len(compressed) / max(len(original), 1)


def unique_char_ratio(text):
    return len(set(text)) / max(len(text), 1)


# =====================================================
# DATASET GENERATION
# =====================================================

rows = []

NUM_CAESAR = 350
NUM_RAIL = 300
NUM_VIGENERE = 350

# -----------------------------
# Caesar -> Weak
# -----------------------------

for _ in range(NUM_CAESAR):

    plaintext = get_random_plaintext()

    shift = random.randint(1, 25)

    cipher = caesar_encrypt(plaintext, shift)

    rows.append({
        "cipher": "Caesar",
        "entropy": entropy(cipher),
        "index_of_coincidence": index_of_coincidence(cipher),
        "freq_variance": frequency_variance(cipher),
        "repetition_ratio": repetition_ratio(cipher),
        "bigram_count": count_repeated_ngrams(cipher, 2),
        "trigram_count": count_repeated_ngrams(cipher, 3),
        "compression_ratio": compression_ratio(cipher),
        "length": len(cipher),
        "unique_char_ratio": unique_char_ratio(cipher),
        "label": "Weak"
    })

# -----------------------------
# Rail Fence -> Moderate
# -----------------------------

for _ in range(NUM_RAIL):

    plaintext = get_random_plaintext()

    rails = random.randint(2, 6)

    cipher = rail_fence_encrypt(plaintext, rails)

    rows.append({
        "cipher": "RailFence",
        "entropy": entropy(cipher),
        "index_of_coincidence": index_of_coincidence(cipher),
        "freq_variance": frequency_variance(cipher),
        "repetition_ratio": repetition_ratio(cipher),
        "bigram_count": count_repeated_ngrams(cipher, 2),
        "trigram_count": count_repeated_ngrams(cipher, 3),
        "compression_ratio": compression_ratio(cipher),
        "length": len(cipher),
        "unique_char_ratio": unique_char_ratio(cipher),
        "label": "Moderate"
    })

# -----------------------------
# Vigenere -> Strong
# -----------------------------

for _ in range(NUM_VIGENERE):

    plaintext = get_random_plaintext()

    key_length = random.randint(6, 12)

    key = "".join(
        random.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
        for _ in range(key_length)
    )

    cipher = vigenere_encrypt(plaintext, key)

    rows.append({
        "cipher": "Vigenere",
        "entropy": entropy(cipher),
        "index_of_coincidence": index_of_coincidence(cipher),
        "freq_variance": frequency_variance(cipher),
        "repetition_ratio": repetition_ratio(cipher),
        "bigram_count": count_repeated_ngrams(cipher, 2),
        "trigram_count": count_repeated_ngrams(cipher, 3),
        "compression_ratio": compression_ratio(cipher),
        "length": len(cipher),
        "unique_char_ratio": unique_char_ratio(cipher),
        "label": "Strong"
    })

# =====================================================
# SAVE DATASET
# =====================================================

df = pd.DataFrame(rows)

df.to_csv("cipher_robustness_dataset.csv", index=False)

print("Dataset Generated Successfully")
print("Rows:", len(df))
print(df.head())