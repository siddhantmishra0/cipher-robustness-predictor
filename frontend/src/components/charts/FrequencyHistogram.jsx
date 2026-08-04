import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

export default function FrequencyHistogram({ ciphertext }) {
  const data = useMemo(() => {
    if (!ciphertext) return [];
    const counts = {};
    for (const ch of ciphertext.toUpperCase()) {
      if (ch >= 'A' && ch <= 'Z') {
        counts[ch] = (counts[ch] || 0) + 1;
      }
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 26)
      .map(([char, count]) => ({
        char,
        freq: +((count / total) * 100).toFixed(2),
        count,
      }));
  }, [ciphertext]);

  // English letter frequencies for overlay reference
  const englishFreq = { E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0, D: 4.3 };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
          Top {data.length} characters · {ciphertext?.length || 0} total chars
        </span>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: '#475569' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: 10, height: 10, background: '#00d4ff', borderRadius: 2, display: 'inline-block' }} /> Ciphertext
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" vertical={false} />
          <XAxis dataKey="char" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            unit="%"
          />
          <Tooltip
            contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }}
            formatter={(value, name, props) => [
              `${value}% (${props.payload.count} times)`,
              `'${props.payload.char}'`
            ]}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Bar dataKey="freq" radius={[4, 4, 0, 0]} barSize={20}>
            {data.map((entry, index) => {
              // Color by deviation from English frequency
              const engFreq = englishFreq[entry.char];
              const deviation = engFreq ? Math.abs(entry.freq - engFreq) / engFreq : 0;
              const alpha = Math.min(0.4 + deviation * 0.6, 1);
              return (
                <Cell
                  key={entry.char}
                  fill={`rgba(0, 212, 255, ${alpha})`}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
