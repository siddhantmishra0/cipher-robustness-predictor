import { motion } from 'framer-motion';

const LABEL_CONFIG = {
  Weak:     { color: '#f87171', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)' },
  Moderate: { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)' },
  Strong:   { color: '#34d399', bg: 'rgba(0,255,136,0.08)',  border: 'rgba(0,255,136,0.2)' },
};

export default function ConfidenceMeter({ confidence, label, classProbabilities }) {
  const cfg = LABEL_CONFIG[label] || LABEL_CONFIG.Moderate;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (confidence / 100) * circumference;

  return (
    <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
        Confidence Meter
      </div>

      {/* SVG ring */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
        <svg width={130} height={130} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle cx={65} cy={65} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={10} />
          {/* Fill */}
          <motion.circle
            cx={65} cy={65} r={radius}
            fill="none"
            stroke={cfg.color}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />
          {/* Glow */}
          <motion.circle
            cx={65} cy={65} r={radius}
            fill="none"
            stroke={cfg.color}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            style={{ filter: `blur(6px)`, opacity: 0.5 }}
          />
          {/* Center */}
          <g style={{ transform: 'rotate(90deg)', transformOrigin: '65px 65px' }}>
            <text x={65} y={58} textAnchor="middle" fill={cfg.color} fontSize={22} fontWeight={800} fontFamily="JetBrains Mono">
              {confidence}%
            </text>
            <text x={65} y={75} textAnchor="middle" fill="#94a3b8" fontSize={10}>
              confidence
            </text>
          </g>
        </svg>
      </div>

      {/* Label badge */}
      <div style={{
        display: 'inline-block', padding: '0.3rem 1rem', borderRadius: 999,
        background: cfg.bg, border: `1px solid ${cfg.border}`,
        color: cfg.color, fontSize: '0.85rem', fontWeight: 700,
        marginBottom: '0.875rem', letterSpacing: '0.05em',
      }}>
        {label}
      </div>

      {/* Mini bars */}
      {classProbabilities && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {Object.entries(classProbabilities).map(([cls, prob]) => {
            const c = LABEL_CONFIG[cls] || { color: '#94a3b8' };
            return (
              <div key={cls}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.15rem' }}>
                  <span style={{ fontSize: '0.72rem', color: c.color }}>{cls}</span>
                  <span style={{ fontSize: '0.72rem', color: '#475569', fontFamily: 'JetBrains Mono' }}>{prob}%</span>
                </div>
                <div style={{ height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
                  <motion.div
                    style={{ height: '100%', borderRadius: 2, background: c.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${prob}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
