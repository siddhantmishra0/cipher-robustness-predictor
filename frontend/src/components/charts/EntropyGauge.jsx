import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Label } from 'recharts';

const MAX_ENTROPY = 4.7;

const COLOR_STOPS = [
  { threshold: 3.0, color: '#f87171' },
  { threshold: 3.8, color: '#fbbf24' },
  { threshold: 4.7, color: '#34d399' },
];

function getColor(value) {
  if (value < 3.0) return '#f87171';
  if (value < 3.8) return '#fbbf24';
  return '#34d399';
}

function getLabel(value) {
  if (value < 3.0) return 'Very Low';
  if (value < 3.5) return 'Low';
  if (value < 4.0) return 'Medium';
  if (value < 4.4) return 'High';
  return 'Very High';
}

export default function EntropyGauge({ value }) {
  const pct = Math.min(value / MAX_ENTROPY, 1);
  const fillValue = pct;
  const remainValue = 1 - pct;
  const color = getColor(value);

  const data = [
    { name: 'fill', value: fillValue },
    { name: 'empty', value: remainValue },
  ];

  return (
    <div className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }}>
      <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
        Shannon Entropy
      </div>

      <div style={{ position: 'relative' }}>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data}
              startAngle={180} endAngle={0}
              cx="50%" cy="85%"
              innerRadius={55}
              outerRadius={70}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.04)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center text */}
        <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color, fontFamily: 'JetBrains Mono', lineHeight: 1 }}>
            {value?.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>bits</div>
        </div>
      </div>

      {/* Label */}
      <div style={{
        display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: 999,
        background: `${color}18`, border: `1px solid ${color}30`,
        color, fontSize: '0.8rem', fontWeight: 600, marginTop: '0.5rem',
      }}>
        {getLabel(value)}
      </div>

      {/* Scale */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', padding: '0 0.5rem' }}>
        {[0, 1, 2, 3, 4, 4.7].map((v) => (
          <span key={v} style={{ fontSize: '0.65rem', color: '#475569', fontFamily: 'JetBrains Mono' }}>{v}</span>
        ))}
      </div>
      <div style={{
        height: 4, borderRadius: 2, marginTop: '0.25rem',
        background: 'linear-gradient(90deg, #f87171, #fbbf24, #34d399)',
        position: 'relative',
      }}>
        <div style={{
          position: 'absolute', top: -3,
          left: `${(value / MAX_ENTROPY) * 100}%`,
          width: 2, height: 10, background: 'white',
          borderRadius: 1, transform: 'translateX(-50%)',
        }} />
      </div>
    </div>
  );
}
