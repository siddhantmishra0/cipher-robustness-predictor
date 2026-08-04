import { motion } from 'framer-motion';

export default function CorrelationHeatmap({ data }) {
  if (!data) return null;
  const { features, matrix } = data;

  const min = Math.min(...matrix.flat());
  const max = Math.max(...matrix.flat());

  const getColor = (val) => {
    if (val >= 0) {
      const intensity = val / Math.max(max, 0.001);
      return `rgba(0, 212, 255, ${0.1 + intensity * 0.85})`;
    } else {
      const intensity = Math.abs(val) / Math.max(Math.abs(min), 0.001);
      return `rgba(239, 68, 68, ${0.1 + intensity * 0.85})`;
    }
  };

  const getTextColor = (val) => Math.abs(val) > 0.5 ? '#fff' : '#94a3b8';

  const shortLabels = features.map((f) =>
    f.replace('index_of_coincidence', 'IC')
     .replace('char_freq_variance', 'FreqVar')
     .replace('repetition_ratio', 'RepRatio')
     .replace('bigram_repetition', 'Bigram')
     .replace('trigram_repetition', 'Trigram')
     .replace('compression_ratio', 'Compress')
     .replace('ciphertext_length', 'Length')
     .replace('unique_char_ratio', 'Unique')
     .replace('entropy', 'Entropy')
  );

  const cellSize = Math.min(52, Math.floor(600 / features.length));
  const fontSize = Math.max(7, cellSize * 0.2);

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'inline-block', minWidth: '100%' }}>
        {/* Y-axis labels */}
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ width: 70, flexShrink: 0 }} />
          {shortLabels.map((label) => (
            <div key={label} style={{
              width: cellSize, flexShrink: 0, textAlign: 'center',
              fontSize: 9, color: '#94a3b8',
              transform: 'rotate(-45deg)', transformOrigin: 'bottom center',
              height: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              paddingBottom: 4,
            }}>
              {label}
            </div>
          ))}
        </div>

        {/* Rows */}
        {matrix.map((row, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 70, flexShrink: 0, fontSize: 9, color: '#94a3b8', textAlign: 'right', paddingRight: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {shortLabels[i]}
            </div>
            {row.map((val, j) => (
              <motion.div
                key={j}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i * features.length + j) * 0.005, duration: 0.2 }}
                style={{
                  width: cellSize, height: cellSize, flexShrink: 0,
                  background: getColor(val),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: Math.max(6, cellSize * 0.22),
                  color: getTextColor(val),
                  fontFamily: 'JetBrains Mono',
                  border: '1px solid rgba(0,0,0,0.2)',
                  cursor: 'default',
                  position: 'relative',
                }}
                title={`${shortLabels[i]} × ${shortLabels[j]}: ${val.toFixed(3)}`}
              >
                {Math.abs(val) > 0.05 ? val.toFixed(2) : ''}
              </motion.div>
            ))}
          </div>
        ))}

        {/* Legend */}
        <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
          <span style={{ color: '#ef4444' }}>-1.0 (neg)</span>
          <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'linear-gradient(90deg, rgba(239,68,68,0.9), rgba(0,0,0,0.1), rgba(0,212,255,0.9))' }} />
          <span style={{ color: '#00d4ff' }}>+1.0 (pos)</span>
        </div>
      </div>
    </div>
  );
}
