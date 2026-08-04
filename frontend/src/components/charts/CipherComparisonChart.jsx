import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
} from 'recharts';

const CIPHER_COLORS = {
  caesar:    '#f87171',
  rail_fence: '#fbbf24',
  vigenere:  '#34d399',
};

const SHORT_KEYS = {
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

export default function CipherComparisonChart({ radarData }) {
  if (!radarData || radarData.length === 0) return null;

  // Transform to recharts format: [{subject, caesar, vigenere, rail_fence}]
  const featureKeys = Object.keys(FEATURE_MAX);
  const chartData = featureKeys.map((key) => {
    const entry = { subject: SHORT_KEYS[key] || key };
    radarData.forEach((row) => {
      const normalized = Math.min(((row[key] || 0) / FEATURE_MAX[key]) * 100, 100);
      entry[row.cipher] = +normalized.toFixed(2);
    });
    return entry;
  });

  const ciphers = radarData.map((r) => r.cipher);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid stroke="rgba(0,212,255,0.08)" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 8 }} tickCount={4} />
        {ciphers.map((cipher) => (
          <Radar
            key={cipher}
            name={cipher.replace('_', ' ')}
            dataKey={cipher}
            stroke={CIPHER_COLORS[cipher] || '#00d4ff'}
            fill={CIPHER_COLORS[cipher] || '#00d4ff'}
            fillOpacity={0.12}
            strokeWidth={2}
          />
        ))}
        <Legend
          formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{value}</span>}
        />
        <Tooltip
          contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: '0.8rem' }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
