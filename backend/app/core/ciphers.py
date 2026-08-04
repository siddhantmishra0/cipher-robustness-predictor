"""
Classical cipher implementations for dataset generation.
Ciphers: Caesar, Vigenère, Rail Fence
"""

import random
import string
from typing import Optional


# ---------------------------------------------------------------------------
# Caesar Cipher
# ---------------------------------------------------------------------------

def caesar_encrypt(plaintext: str, shift: Optional[int] = None) -> str:
    """
    Encrypt plaintext using Caesar cipher with a given shift (1-25).
    If shift is None, a random shift is chosen.
    Works on alphabetic characters only; others are passed through.
    """
    if shift is None:
        shift = random.randint(1, 25)
    result = []
    for char in plaintext:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            result.append(chr((ord(char) - base + shift) % 26 + base))
        else:
            result.append(char)
    return ''.join(result)


def caesar_decrypt(ciphertext: str, shift: int) -> str:
    return caesar_encrypt(ciphertext, 26 - shift)


# ---------------------------------------------------------------------------
# Vigenère Cipher
# ---------------------------------------------------------------------------

VIGENERE_LONG_KEYS = [
    "CRYPTOGRAPHY", "SECUREKEY", "RANDOMPHRASE", "INTELLIGENCE",
    "SHAKESPEARE", "POLYNOMIAL", "ALGORITHMS", "ENCRYPTION",
    "BLOCKCHAIN", "MATHEMATICS", "FIBONACCI", "LOGARITHM",
    "RENAISSANCE", "PYTHAGORAS", "ARCHIMEDES", "DIFFERENTIAL"
]


def vigenere_encrypt(plaintext: str, key: Optional[str] = None) -> str:
    """
    Encrypt plaintext using Vigenère cipher.
    Key defaults to a random long key (8+ chars) for 'Strong' label.
    """
    if key is None:
        key = random.choice(VIGENERE_LONG_KEYS)
    key = key.upper()
    key_len = len(key)
    result = []
    key_index = 0
    for char in plaintext:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            shift = ord(key[key_index % key_len]) - ord('A')
            result.append(chr((ord(char) - base + shift) % 26 + base))
            key_index += 1
        else:
            result.append(char)
    return ''.join(result)


def vigenere_decrypt(ciphertext: str, key: str) -> str:
    key = key.upper()
    key_len = len(key)
    result = []
    key_index = 0
    for char in ciphertext:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            shift = ord(key[key_index % key_len]) - ord('A')
            result.append(chr((ord(char) - base - shift) % 26 + base))
            key_index += 1
        else:
            result.append(char)
    return ''.join(result)


# ---------------------------------------------------------------------------
# Rail Fence Cipher
# ---------------------------------------------------------------------------

def rail_fence_encrypt(plaintext: str, rails: Optional[int] = None) -> str:
    """
    Encrypt plaintext using Rail Fence cipher.
    Rails defaults to a random value between 2 and 5.
    """
    if rails is None:
        rails = random.randint(2, 5)
    if rails == 1:
        return plaintext

    fence = [[] for _ in range(rails)]
    rail = 0
    direction = 1

    for char in plaintext:
        fence[rail].append(char)
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction

    return ''.join(''.join(r) for r in fence)


def rail_fence_decrypt(ciphertext: str, rails: int) -> str:
    if rails == 1:
        return ciphertext
    n = len(ciphertext)
    fence_len = [0] * rails
    rail = 0
    direction = 1
    for _ in range(n):
        fence_len[rail] += 1
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction

    # Split ciphertext
    idx = 0
    fence = []
    for length in fence_len:
        fence.append(list(ciphertext[idx:idx + length]))
        idx += length

    # Re-read in zigzag order
    result = []
    indices = [0] * rails
    rail = 0
    direction = 1
    for _ in range(n):
        result.append(fence[rail][indices[rail]])
        indices[rail] += 1
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction

    return ''.join(result)


# ---------------------------------------------------------------------------
# Cipher registry
# ---------------------------------------------------------------------------

CIPHER_REGISTRY = {
    "caesar": caesar_encrypt,
    "vigenere": vigenere_encrypt,
    "rail_fence": rail_fence_encrypt,
}

LABEL_MAP = {
    "caesar": "Weak",
    "rail_fence": "Moderate",
    "vigenere": "Strong",
}
