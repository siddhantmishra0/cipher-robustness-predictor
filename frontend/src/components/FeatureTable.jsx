import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { useState } from 'react';

const FEATURE_RANGES = {
  entropy: { min: 0, max: 4.7, weak: [0, 3.5], moderate: [3.5, 4.3], strong: [4.3, 4.7] },
  index_of_coincidence: { min: 0.03, max: 0.07, weak: [0.06, 0.07], moderate: [0.048, 0.06], strong: [0.03, 0.048] },
  char_freq_variance: { min: 0, max: 0.001, weak: [0.0004, 0.001], moderate: [0.0002, 0.0004], strong: [0, 0.0002] },
  repetition_ratio: { min: 0, max: 1, weak: [0.85, 1], moderate: [0.7, 0.85], strong: [0, 0.7] },
  bigram_repetition: { min: 0, max: 1, weak: [0.5, 1], moderate: [0.2, 0.5], strong: [0, 0.2] },
  trigram_repetition: { min: 0, max: 1, weak: [0.3, 1], moderate: [0.05, 0.3], strong: [0, 0.05] },
  compression_ratio: { min: 0.5, max: 1.3, weak: [0.5, 0.8], moderate: [0.8, 1.0], strong: [1.0, 1.3] },
  ciphertext_length: { min: 0, max: 2000 },
  unique_char_ratio: { min: 0, max: 1 },
};

const FEATURE_COLORS = {
  entropy: '#00d4ff',
  index_of_coincidence: '#a855f7',
  char_freq_variance: '#fbbf24',
  repetition_ratio: '#f87171',
  bigram_repetition: '#34d399',
  trigram_repetition: '#818cf8',
  compression_ratio: '#fb923c',
  ciphertext_length: '#94a3b8',
  unique_char_ratio: '#22d3ee',
};

function getZoneColor(key, value) {
  const range = FEATURE_RANGES[key];
  if (!range) return '#94a3b8';
  if (range.weak && value >= range.weak[0] && value <= range.weak[1]) return '#f87171';
  if (range.moderate && value >= range.moderate[0] && value <= range.moderate[1]) return '#fbbf24';
  if (range.strong && value >= range.strong[0] && value <= range.strong[1]) return '#34d399';
  return '#94a3b8';
}

function getBarWidth(key, value) {
  const range = FEATURE_RANGES[key];
  if (!range) return 50;
  const pct = (value - range.min) / (range.max - range.min);
  return Math.max(2, Math.min(100, pct * 100));
}

export default function FeatureTable({ features, descriptions }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
        {Object.entries(features).map(([key, value], i) => {
          const color = FEATURE_COLORS[key] || '#94a3b8';
          const zoneColor = getZoneColor(key, value);
          const barWidth = getBarWidth(key, value);
          const desc = descriptions?.[key];

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onMouseEnter={() => setHoveredKey(key)}
              onMouseLeave={() => setHoveredKey(null)}
              style={{
                padding: '0.875rem',
                background: 'rgba(5,8,19,0.6)',
                border: `1px solid ${hoveredKey === key ? `${color}40` : 'rgba(0,212,255,0.07)'}`,
                borderRadius: 10, transition: 'border-color 0.2s',
              }}
            >
              {/* Feature name */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 500 }}>
                  {desc?.title || key.replace(/_/g, ' ')}
                </div>
                <div style={{
                  fontSize: '0.9rem', fontWeight: 700, fontFamily: 'JetBrains Mono',
                  color: zoneColor,
                }}>
                  {key === 'ciphertext_length' ? Math.round(value) : value.toFixed(4)}
                </div>
              </div>

              {/* Bar */}
              <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, marginBottom: '0.5rem', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: `linear-gradient(90deg, ${color}, ${zoneColor})`, borderRadius: 2 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut', delay: i * 0.04 }}
                />
              </div>

              {/* Zone badge */}
              <div style={{ fontSize: '0.7rem', color: zoneColor }}>
                {zoneColor === '#f87171' ? '● Weak zone' :
                 zoneColor === '#fbbf24' ? '● Moderate zone' :
                 zoneColor === '#34d399' ? '● Strong zone' : '● —'}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
