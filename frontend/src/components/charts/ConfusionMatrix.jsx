import { motion } from 'framer-motion';

const CLASS_COLORS = {
  Weak:     '#f87171',
  Moderate: '#fbbf24',
  Strong:   '#34d399',
};

export default function ConfusionMatrix({ matrix, classes }) {
  if (!matrix || !classes) return null;

  const total = matrix.flat().reduce((a, b) => a + b, 0);

  return (
    <div style={{ overflowX: 'auto' }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
        <div style={{ width: 90, flexShrink: 0 }} />
        <div style={{ flex: 1, textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
          PREDICTED
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
        <div style={{ width: 90, flexShrink: 0 }} />
        {classes.map((cls) => (
          <div key={cls} style={{ flex: 1, textAlign: 'center', fontSize: '0.8rem', fontWeight: 600, color: CLASS_COLORS[cls] || '#94a3b8', padding: '0.3rem' }}>
            {cls}
          </div>
        ))}
      </div>

      {matrix.map((row, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
          {/* Row label */}
          <div style={{ width: 90, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: '0.75rem' }}>
            {i === 0 && (
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', letterSpacing: '0.05em', writingMode: 'vertical-rl', transform: 'rotate(180deg)', position: 'absolute', left: 0 }}>
              </span>
            )}
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: CLASS_COLORS[classes[i]] || '#94a3b8' }}>
              {classes[i]}
            </span>
          </div>

          {row.map((val, j) => {
            const pct = total > 0 ? val / total : 0;
            const isDiag = i === j;
            const intensity = isDiag
              ? Math.min(0.15 + pct * 3, 0.85)
              : Math.min(0.05 + pct * 5, 0.5);
            const bg = isDiag
              ? `rgba(0, 255, 136, ${intensity})`
              : `rgba(239, 68, 68, ${intensity})`;
            const border = isDiag
              ? `rgba(0, 255, 136, ${intensity * 0.8})`
              : `rgba(239, 68, 68, ${intensity * 0.8})`;

            return (
              <motion.div
                key={j}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (i * classes.length + j) * 0.06, duration: 0.3 }}
                style={{
                  flex: 1, aspectRatio: '1',
                  background: bg, border: `1px solid ${border}`,
                  borderRadius: 8, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  padding: '0.75rem', minHeight: 70,
                }}
              >
                <div style={{
                  fontSize: '1.4rem', fontWeight: 800, fontFamily: 'JetBrains Mono',
                  color: isDiag ? '#34d399' : val > 0 ? '#f87171' : '#475569',
                  lineHeight: 1,
                }}>
                  {val}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                  {total > 0 ? `${(pct * 100).toFixed(1)}%` : '0%'}
                </div>
              </motion.div>
            );
          })}
        </div>
      ))}

      {/* Actual label */}
      <div style={{ display: 'flex', marginTop: '0.25rem' }}>
        <div style={{ width: 90, fontSize: '0.7rem', color: '#94a3b8', letterSpacing: '0.05em', textAlign: 'right', paddingRight: '0.75rem' }}>ACTUAL →</div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', fontSize: '0.75rem', color: '#94a3b8' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: 12, height: 12, background: 'rgba(0,255,136,0.4)', borderRadius: 3, display: 'inline-block' }} />
          Correct predictions (diagonal)
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: 12, height: 12, background: 'rgba(239,68,68,0.3)', borderRadius: 3, display: 'inline-block' }} />
          Misclassifications
        </span>
      </div>
    </div>
  );
}
