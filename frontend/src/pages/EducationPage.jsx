import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronDown, ChevronUp, Eye, Target, Crosshair } from 'lucide-react';

const FEATURE_DESCRIPTIONS = {
  entropy: {
    title: 'Shannon Entropy',
    icon: '📊',
    color: '#00d4ff',
    what: 'Measures the average information content per character. Higher entropy means more randomness and unpredictability.',
    why: 'Strong ciphers produce near-maximum entropy (~4.7 bits for A-Z). Weak ciphers inherit structure from plaintext, resulting in lower entropy.',
    attack: 'Low entropy reveals structural patterns that frequency analysis can directly exploit. Attackers compare observed character frequencies against known language frequencies to recover the key.',
    formula: 'H = -Σ p(x) × log₂(p(x))',
    typical: {
      Weak: '< 3.5 bits',
      Moderate: '3.5 – 4.3 bits',
      Strong: '> 4.3 bits',
    },
  },
  index_of_coincidence: {
    title: 'Index of Coincidence (IC)',
    icon: '🎯',
    color: '#a855f7',
    what: 'Probability that two randomly chosen characters from the ciphertext are identical. English text IC ≈ 0.065, random IC ≈ 0.038.',
    why: 'Caesar cipher preserves letter frequency ordering, keeping IC near English. Vigenère with long keys flattens the distribution toward random.',
    attack: "Core metric in Kasiski examination. Cryptanalysts compute IC for different assumed key lengths. When the correct length divides the text into Caesar-like groups, each group's IC rises to ~0.065.",
    formula: 'IC = Σ nᵢ(nᵢ-1) / N(N-1)',
    typical: {
      Weak: '> 0.060 (English-like)',
      Moderate: '0.050 – 0.060',
      Strong: '< 0.045 (near random)',
    },
  },
  char_freq_variance: {
    title: 'Character Frequency Variance',
    icon: '📉',
    color: '#fbbf24',
    what: 'Statistical variance of individual character relative frequencies across the ciphertext.',
    why: 'High variance indicates a skewed distribution typical of monoalphabetic ciphers. Low variance means characters are more uniformly distributed.',
    attack: 'High-variance ciphertexts are directly vulnerable to frequency analysis: identify the highest-frequency cipher character as the substitute for "E" and build outward.',
    formula: 'Var = Σ(fᵢ - f̄)² / n',
    typical: {
      Weak: '> 0.0005 (skewed)',
      Moderate: '0.0002 – 0.0005',
      Strong: '< 0.0002 (flat)',
    },
  },
  repetition_ratio: {
    title: 'Repetition Ratio',
    icon: '🔁',
    color: '#f87171',
    what: 'Fraction of total characters that appear more than once in the ciphertext.',
    why: 'Repeated characters indicate limited alphabet usage, characteristic of structurally simple ciphers with small key spaces.',
    attack: 'High repetition allows cribs (known plaintext fragments) to be placed against the cipher to anchor decryption. Common words like THE, AND create predictable patterns.',
    formula: 'R = chars_appearing_more_than_once / total_chars',
    typical: {
      Weak: '> 0.85',
      Moderate: '0.70 – 0.85',
      Strong: '< 0.70',
    },
  },
  bigram_repetition: {
    title: 'Bigram Repetition',
    icon: '🔗',
    color: '#34d399',
    what: 'Fraction of all 2-character sequences (bigrams) that appear more than once in the ciphertext.',
    why: "English has highly non-uniform bigram frequencies ('TH', 'HE', 'IN' are very common). These survive monoalphabetic substitution.",
    attack: 'Bigram frequency tables allow partial decryption. Matching the most frequent ciphertext bigrams to common English bigrams significantly narrows the keyspace.',
    formula: 'BR = repeated_bigrams / total_bigrams',
    typical: {
      Weak: '> 0.50',
      Moderate: '0.20 – 0.50',
      Strong: '< 0.20',
    },
  },
  trigram_repetition: {
    title: 'Trigram Repetition',
    icon: '🧩',
    color: '#818cf8',
    what: 'Fraction of all 3-character sequences (trigrams) that repeat in the ciphertext.',
    why: "Repeated trigrams are the basis of the Kasiski test. In Vigenère, the same plaintext+key position combination produces the same ciphertext trigram.",
    attack: "Kasiski examination: find repeated trigrams, measure distances between occurrences. GCD of distances reveals probable key length. Then each column is a Caesar cipher.",
    formula: 'TR = repeated_trigrams / total_trigrams',
    typical: {
      Weak: '> 0.30',
      Moderate: '0.05 – 0.30',
      Strong: '< 0.05',
    },
  },
  compression_ratio: {
    title: 'Compression Ratio',
    icon: '🗜️',
    color: '#fb923c',
    what: 'Ratio of DEFLATE-compressed ciphertext size to original size. Values < 1 indicate redundancy; values > 1 indicate near-random data.',
    why: 'Structured/redundant text compresses well (ratio < 1). True random data resists compression. Strong ciphers produce near-random outputs.',
    attack: "If ciphertext compresses significantly, it retains plaintext structure and is trivially easier to attack. A compression ratio < 0.75 is a strong indicator of weak encryption.",
    formula: 'CR = compressed_size / original_size',
    typical: {
      Weak: '< 0.80 (compressible)',
      Moderate: '0.80 – 1.0',
      Strong: '> 1.0 (incompressible)',
    },
  },
  ciphertext_length: {
    title: 'Ciphertext Length',
    icon: '📏',
    color: '#94a3b8',
    what: 'Total number of characters in the ciphertext. Provides statistical power to all other features.',
    why: 'Longer ciphertexts give attackers more data, making frequency analysis and pattern detection more reliable. However, short texts are also harder to classify accurately.',
    attack: 'Frequency analysis becomes reliable at ~50+ characters. Kasiski examination needs 100+ characters to find repeated trigrams with meaningful GCD distances.',
    formula: 'L = len(ciphertext)',
    typical: {
      Weak: 'Any length is vulnerable',
      Moderate: '> 50 chars for analysis',
      Strong: '> 500 chars recommended for strong ciphers',
    },
  },
  unique_char_ratio: {
    title: 'Unique Character Ratio',
    icon: '🌈',
    color: '#22d3ee',
    what: 'Ratio of distinct characters used to the total ciphertext length. High ratio means many unique characters per text length.',
    why: 'Rail Fence and Caesar ciphers preserve the original character set. Very low unique char ratio (many repeated chars) indicates a restricted alphabet.',
    attack: 'Low unique char ratio narrows the brute-force keyspace. A cipher using only 10 distinct characters is far easier to attack than one using 26.',
    formula: 'UCR = unique_chars / total_chars',
    typical: {
      Weak: '< 0.10 (very restricted)',
      Moderate: '0.10 – 0.20',
      Strong: 'Depends on length',
    },
  },
};

export default function EducationPage() {
  const [expanded, setExpanded] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{
            fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900,
            background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem',
          }}>Educational Mode</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', maxWidth: 600 }}>
            Learn what each extracted feature means, why it matters for cryptanalysis, and how attackers exploit it.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['grid', 'list'].map((mode) => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className="btn-ghost" style={{
                padding: '0.4rem 0.875rem', fontSize: '0.8rem',
                background: viewMode === mode ? 'rgba(0,212,255,0.12)' : 'transparent',
                borderColor: viewMode === mode ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.1)',
                color: viewMode === mode ? '#00d4ff' : '#94a3b8',
              }}>
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Feature grid/list */}
      <div style={viewMode === 'grid'
        ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }
        : { display: 'flex', flexDirection: 'column', gap: '0.75rem' }
      }>
        {Object.entries(FEATURE_DESCRIPTIONS).map(([key, feat], i) => (
          <FeatureCard
            key={key}
            featureKey={key}
            feat={feat}
            index={i}
            isExpanded={expanded === key}
            onToggle={() => setExpanded(expanded === key ? null : key)}
          />
        ))}
      </div>

      {/* Attack overview */}
      <div style={{ marginTop: '3rem' }}>
        <div className="cyber-divider" />
        <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.5rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1.5rem' }}>
          Classical Attack Methods
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {ATTACKS.map((atk, i) => (
            <AttackCard key={atk.name} atk={atk} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ featureKey, feat, index, isExpanded, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card"
      style={{ overflow: 'hidden', cursor: 'pointer' }}
      onClick={onToggle}
    >
      {/* Header */}
      <div style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: `${feat.color}15`,
          border: `1px solid ${feat.color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.25rem', flexShrink: 0,
        }}>
          {feat.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: feat.color, marginBottom: '0.2rem', fontSize: '0.95rem' }}>{feat.title}</div>
          <div style={{ fontSize: '0.8rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {feat.what.substring(0, 70)}...
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          {isExpanded ? <ChevronUp size={16} color="#475569" /> : <ChevronDown size={16} color="#475569" />}
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
              {/* Formula */}
              {feat.formula && (
                <div style={{ marginTop: '1rem', padding: '0.625rem 1rem', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 8, fontFamily: 'JetBrains Mono', fontSize: '0.85rem', color: '#00d4ff', marginBottom: '1rem' }}>
                  {feat.formula}
                </div>
              )}

              {[
                { icon: <Eye size={14} />, label: 'What it is', text: feat.what, color: '#00d4ff' },
                { icon: <Target size={14} />, label: 'Why it matters', text: feat.why, color: '#a855f7' },
                { icon: <Crosshair size={14} />, label: 'How attackers use it', text: feat.attack, color: '#f87171' },
              ].map(({ icon, label, text, color }) => (
                <div key={label} style={{ marginTop: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color, fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                    {icon} {label}
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.65, margin: 0 }}>{text}</p>
                </div>
              ))}

              {/* Typical ranges */}
              {feat.typical && (
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                    Typical Ranges
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    {Object.entries(feat.typical).map(([label, range]) => {
                      const c = { Weak: '#f87171', Moderate: '#fbbf24', Strong: '#34d399' }[label] || '#94a3b8';
                      return (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <span style={{ width: 56, fontSize: '0.72rem', fontWeight: 600, color: c }}>{label}</span>
                          <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>{range}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AttackCard({ atk, index }) {
  const diffColor = { Low: '#f87171', 'Low to Moderate': '#fbbf24', Moderate: '#fbbf24', 'Moderate to High': '#34d399', High: '#34d399' };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="glass-card"
      style={{ padding: '1.25rem' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <h3 style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.95rem', flex: 1 }}>{atk.name}</h3>
        <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.625rem', borderRadius: 999, background: `${diffColor[atk.difficulty] || '#94a3b8'}18`, color: diffColor[atk.difficulty] || '#94a3b8', border: `1px solid ${diffColor[atk.difficulty] || '#94a3b8'}33`, whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
          {atk.difficulty}
        </span>
      </div>
      <p style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.65, marginBottom: '0.75rem' }}>{atk.description}</p>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {atk.targets.map((t) => (
          <span key={t} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', borderRadius: 4, color: '#94a3b8' }}>{t}</span>
        ))}
      </div>
    </motion.div>
  );
}

const ATTACKS = [
  {
    name: 'Frequency Analysis',
    difficulty: 'Low',
    description: 'Exploits non-uniform letter distribution in natural language. English: E=12.7%, T=9.1%, A=8.2%... By mapping most frequent ciphertext chars to known English frequencies, analysts recover substitution keys.',
    targets: ['Caesar', 'Monoalphabetic'],
  },
  {
    name: 'Kasiski Examination',
    difficulty: 'Low to Moderate',
    description: 'Finds repeated 3-gram sequences and measures spacing between occurrences. GCD of spacings reveals key length. Each column then solved as a Caesar cipher using frequency analysis.',
    targets: ['Vigenère', 'Beaufort'],
  },
  {
    name: 'Index of Coincidence Method',
    difficulty: 'Moderate',
    description: 'Computes IC for varying key lengths. At the correct key length, columns have IC≈0.065 (English). More systematic than Kasiski, works even with short repeated sequences.',
    targets: ['Vigenère', 'Running key'],
  },
  {
    name: 'Brute Force',
    difficulty: 'Low',
    description: 'Tests all possible keys exhaustively. Practical for Caesar (25 keys) and small-key Rail Fence. Trivially parallelizable on modern hardware.',
    targets: ['Caesar', 'Rail Fence'],
  },
  {
    name: 'Chi-Squared Analysis',
    difficulty: 'Low',
    description: 'Compares observed letter frequencies to expected English frequencies using the chi-squared statistic. The shift minimizing chi-squared is the correct key.',
    targets: ['Caesar', 'Monoalphabetic'],
  },
  {
    name: 'Anagramming',
    difficulty: 'Low to Moderate',
    description: 'For transposition ciphers, attempts to rearrange columns/rows to produce readable text. Combined with digraph frequency tables, efficiently recovers Rail Fence patterns.',
    targets: ['Rail Fence', 'Columnar Transposition'],
  },
];
