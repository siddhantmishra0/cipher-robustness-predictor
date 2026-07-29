import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts';

// Normalize each feature to 0-100 scale for radar
const FEATURE_MAX = {
  entropy: 4.7,
  index_of_coincidence: 0.07,
  char_freq_variance: 0.001,
  repetition_ratio: 1.0,
  bigram_repetition: 1.0,
  trigram_repetition: 1.0,
  compression_ratio: 1.5,
  ciphertext_length: 2000,
  unique_char_ratio: 1.0,
};

const SHORT_LABELS = {
  entropy: 'Entropy',
  index_of_coincidence: 'IC',
  char_freq_variance: 'Freq Var',
  repetition_ratio: 'Repetition',
  bigram_repetition: 'Bigrams',
  trigram_repetition: 'Trigrams',
  compression_ratio: 'Compress',
  ciphertext_length: 'Length',
  unique_char_ratio: 'Unique %',
};

export default function FeatureRadarChart({ features }) {
  const data = Object.entries(features || {})
    .filter(([k]) => k in FEATURE_MAX)
    .map(([key, value]) => ({
      subject: SHORT_LABELS[key] || key,
      value: Math.min(((value || 0) / FEATURE_MAX[key]) * 100, 100),
      rawValue: value,
    }));

  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
        Feature Radar
      </div>
      <ResponsiveContainer width="100%" height={190}>
        <RadarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 20 }}>
          <PolarGrid stroke="rgba(0,212,255,0.1)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#94a3b8', fontSize: 9.5 }}
          />
          <PolarRadiusAxis
            angle={90} domain={[0, 100]}
            tick={{ fill: '#475569', fontSize: 8 }}
            tickCount={4}
          />
          <Radar
            name="Features"
            dataKey="value"
            stroke="#00d4ff"
            fill="#00d4ff"
            fillOpacity={0.15}
            strokeWidth={2}
          />
          <Tooltip
            contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: '0.8rem' }}
            formatter={(value, name, props) => [
              `${props.payload.rawValue?.toFixed(4)} (${value.toFixed(0)}%)`,
              props.payload.subject,
            ]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
