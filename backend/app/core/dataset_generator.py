"""
Dataset generator for the Cipher Robustness Predictor.
Generates labeled ciphertext samples for training the Random Forest model.
"""

import random
import string
import os
import sys
from pathlib import Path

import pandas as pd

# Allow import from parent package
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from app.core.ciphers import caesar_encrypt, vigenere_encrypt, rail_fence_encrypt, LABEL_MAP
from app.core.features import extract_features, FEATURE_NAMES
from app.config import settings


# ---------------------------------------------------------------------------
# Plaintext corpus sources
# ---------------------------------------------------------------------------

SENTENCES = [
    "The quick brown fox jumps over the lazy dog",
    "To be or not to be that is the question",
    "All that glitters is not gold",
    "A journey of a thousand miles begins with a single step",
    "In the beginning was the word and the word was with god",
    "It was the best of times it was the worst of times",
    "Call me Ishmael some years ago never mind how long precisely",
    "It is a truth universally acknowledged that a single man in possession of a good fortune must be in want of a wife",
    "Happy families are all alike every unhappy family is unhappy in its own way",
    "Last night I dreamt I went to Manderley again",
    "It was a bright cold day in April and the clocks were striking thirteen",
    "The sky above the port was the color of television tuned to a dead channel",
    "Whether I shall turn out to be the hero of my own life or whether that station will be held by anybody else",
    "Lolita light of my life fire of my loins my sin my soul",
    "As Gregor Samsa awoke one morning from uneasy dreams he found himself transformed in his bed into a gigantic insect",
    "Someone must have slandered Josef K for one morning without having done anything wrong he was arrested",
    "Many years later as he faced the firing squad Colonel Aureliano Buendia was to remember that distant afternoon",
    "It was love at first sight the first time Yossarian saw the chaplain he fell madly in love with him",
    "In my younger and more vulnerable years my father gave me some advice that I have been turning over in my mind ever since",
    "If you really want to hear about it the first thing you will probably want to know is where I was born",
    "The sun shone having no alternative on the nothing new",
    "They shoot the white girl first with the rest they can afford to wait",
    "124 was spiteful full of a baby's venom",
    "riverrun past Eve and Adam from swerve of shore to bend of bay",
    "You are about to begin reading Italo Calvino's new novel If on a winter's night a traveler",
    "We were somewhere around Barstow on the edge of the desert when the drugs began to take hold",
    "It was a dark and stormy night the rain fell in torrents except at occasional intervals",
    "The cold passed reluctantly from the earth and the retiring fogs revealed an army stretched out on the hills resting",
    "It was seven minutes after midnight the dog was lying on the grass in the middle of the lawn in front of Mrs Shears house",
    "The human race to which so many of my readers belong has been playing at children's games from the beginning",
    "Machine learning is a subset of artificial intelligence that provides systems the ability to learn",
    "Cryptography is the practice and study of techniques for secure communication",
    "The fundamental goal of cryptography is to allow two people to communicate over an insecure channel",
    "A cipher is an algorithm for performing encryption or decryption",
    "Frequency analysis is the study of the frequency of letters or groups of letters in a ciphertext",
    "The Vigenere cipher is a method of encrypting alphabetic text by using a series of different Caesar ciphers",
    "The rail fence cipher works by writing the message diagonally and then reading off each row",
    "Caesar cipher shifts each letter of the alphabet by a fixed number of positions",
    "Random forests are an ensemble learning method for classification regression and other tasks",
    "Feature extraction transforms raw data into numerical features that can be processed while preserving information",
    "Neural networks are computing systems inspired by biological neural networks that constitute animal brains",
    "Deep learning is part of a broader family of machine learning methods based on artificial neural networks",
    "The index of coincidence is a measure used in cryptanalysis to examine the frequency distribution of letters",
    "Shannon entropy measures the average amount of information or uncertainty inherent in a variable",
    "Kasiski examination is a method of attacking polyalphabetic substitution ciphers",
    "Public key cryptography allows two parties to communicate securely without sharing a secret key",
    "The Advanced Encryption Standard is a specification for the encryption of electronic data",
    "Differential cryptanalysis is a form of cryptanalysis applicable to block ciphers",
    "Linear cryptanalysis is a general form of cryptanalysis based on finding affine approximations",
    "Brute force attack consists of systematically checking all possible keys until the correct key is found",
]


def generate_random_text(min_len: int = 100, max_len: int = 800) -> str:
    """Generate random plaintext by concatenating and repeating sentences."""
    target_len = random.randint(min_len, max_len)
    sentences = random.choices(SENTENCES, k=20)
    text = ' '.join(sentences)
    # Keep only alphabetic + spaces, uppercase
    text = ''.join(c for c in text.upper() if c.isalpha() or c == ' ')
    # Trim or extend
    while len(text) < target_len:
        text += ' ' + text
    return text[:target_len]


# ---------------------------------------------------------------------------
# Dataset generation
# ---------------------------------------------------------------------------

def generate_dataset(samples_per_class: int = 1000) -> pd.DataFrame:
    """
    Generate a balanced dataset with samples_per_class rows per cipher type.
    Returns DataFrame with feature columns + 'cipher' + 'label'.
    """
    rows = []

    cipher_configs = [
        ("caesar", caesar_encrypt),
        ("vigenere", vigenere_encrypt),
        ("rail_fence", rail_fence_encrypt),
    ]

    for cipher_name, encrypt_fn in cipher_configs:
        label = LABEL_MAP[cipher_name]
        print(f"  Generating {samples_per_class} samples for {cipher_name} ({label})...")
        for _ in range(samples_per_class):
            plaintext = generate_random_text()
            ciphertext = encrypt_fn(plaintext)
            features = extract_features(ciphertext)
            row = {**features, "cipher": cipher_name, "label": label}
            rows.append(row)

    df = pd.DataFrame(rows)
    # Reorder columns
    cols = FEATURE_NAMES + ["cipher", "label"]
    df = df[cols]
    return df


def save_dataset(df: pd.DataFrame, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(path, index=False)
    print(f"  Dataset saved to {path} ({len(df)} rows)")


if __name__ == "__main__":
    from app.config import settings
    print("Generating training dataset...")
    df = generate_dataset(samples_per_class=settings.SAMPLES_PER_CLASS)
    save_dataset(df, settings.DATASET_PATH)
    print("Done.")
    print(df["label"].value_counts())
