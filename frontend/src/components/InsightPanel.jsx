import { motion } from 'framer-motion';
import { AlertTriangle, Shield, Zap, Lock, TrendingDown, Info } from 'lucide-react';

const DIFFICULTY_CONFIG = {
  'Low':              { color: '#f87171', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)' },
  'Low to Moderate':  { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
  'Moderate':         { color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
  'Moderate to High': { color: '#34d399', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)' },
  'High':             { color: '#34d399', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)' },
  'Unknown':          { color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.2)' },
};

export default function InsightPanel({ insights }) {
  if (!insights) return null;
  const {
    inferred_cipher, security_verdict, cipher_description,
    likely_attacks, attack_details, attack_difficulty,
    feature_highlights, recommendations,
  } = insights;

  const diffCfg = DIFFICULTY_CONFIG[attack_difficulty] || DIFFICULTY_CONFIG['Unknown'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Verdict Banner */}
      <div style={{
        padding: '1rem 1.25rem',
        background: 'rgba(124,58,237,0.08)',
        border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: 10,
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
      }}>
        <Shield size={18} style={{ color: '#a855f7', flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontSize: '0.75rem', color: '#a855f7', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>
            Security Verdict
          </div>
          <p style={{ color: '#e2e8f0', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>{security_verdict}</p>
        </div>
      </div>

      {/* Two columns: Cipher info + Attacks */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Cipher Description */}
        <div style={{ padding: '1rem', background: 'rgba(5,8,19,0.6)', border: '1px solid rgba(0,212,255,0.08)', borderRadius: 10 }}>
          <div style={{ fontSize: '0.75rem', color: '#00d4ff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Zap size={12} /> Inferred Cipher
          </div>
          <div style={{ fontWeight: 600, color: '#e2e8f0', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{inferred_cipher}</div>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.65, margin: 0 }}>{cipher_description}</p>
        </div>

        {/* Attack Info */}
        <div style={{ padding: '1rem', background: 'rgba(5,8,19,0.6)', border: '1px solid rgba(0,212,255,0.08)', borderRadius: 10 }}>
          <div style={{ fontSize: '0.75rem', color: '#f87171', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <AlertTriangle size={12} /> Likely Attacks
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.75rem' }}>
            {likely_attacks?.map((atk) => (
              <div key={atk} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ color: '#f87171', fontSize: '0.75rem', flexShrink: 0, marginTop: '0.2rem' }}>▸</span>
                <div>
                  <div style={{ color: '#e2e8f0', fontSize: '0.82rem', fontWeight: 500 }}>{atk}</div>
                  {attack_details?.[atk] && (
                    <div style={{ color: '#475569', fontSize: '0.75rem', lineHeight: 1.5, marginTop: '0.15rem' }}>
                      {attack_details[atk].substring(0, 120)}...
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Difficulty */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Attack Difficulty:</span>
            <span style={{
              padding: '0.15rem 0.625rem', borderRadius: 999,
              background: diffCfg.bg, border: `1px solid ${diffCfg.border}`,
              color: diffCfg.color, fontSize: '0.75rem', fontWeight: 600,
            }}>
              {attack_difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Feature Highlights */}
      {feature_highlights?.length > 0 && (
        <div style={{ padding: '1rem', background: 'rgba(5,8,19,0.6)', border: '1px solid rgba(0,212,255,0.08)', borderRadius: 10 }}>
          <div style={{ fontSize: '0.75rem', color: '#00d4ff', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Info size={12} /> Feature Observations
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {feature_highlights.map((hl, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                style={{ display: 'flex', gap: '0.625rem', alignItems: 'flex-start' }}
              >
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#00d4ff', flexShrink: 0, marginTop: '0.5rem' }} />
                <p style={{ color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.6, margin: 0 }}>{hl}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations?.length > 0 && (
        <div style={{ padding: '1rem', background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.12)', borderRadius: 10 }}>
          <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Lock size={12} /> Security Recommendations
          </div>
          {recommendations.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              style={{ display: 'flex', gap: '0.625rem', marginBottom: '0.5rem', alignItems: 'flex-start' }}
            >
              <span style={{ color: '#34d399', fontSize: '0.8rem', flexShrink: 0 }}>{i + 1}.</span>
              <p style={{ color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.6, margin: 0 }}>{rec}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
