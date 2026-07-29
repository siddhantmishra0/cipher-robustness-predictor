import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Database, PieChart, BarChart, Grid, RefreshCw } from 'lucide-react';
import {
  PieChart as RechartsPie, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import { fetchDatasetStats } from '../services/api';
import useAppStore from '../store/useAppStore';
import CorrelationHeatmap from '../components/charts/CorrelationHeatmap';

const COLORS = {
  Weak: '#f87171',
  Moderate: '#fbbf24',
  Strong: '#34d399',
  caesar: '#f87171',
  rail_fence: '#fbbf24',
  vigenere: '#34d399',
};

export default function DatasetPage() {
  const { datasetStats, setDatasetStats, isFetchingDataset, setIsFetchingDataset } = useAppStore();
  const [activeClass, setActiveClass] = useState(null);

  const load = async () => {
    setIsFetchingDataset(true);
    try {
      const data = await fetchDatasetStats();
      setDatasetStats(data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setIsFetchingDataset(false);
    }
  };

  useEffect(() => { if (!datasetStats) load(); }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{
            fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900,
            background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem',
          }}>Dataset Explorer</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Training dataset statistics, distributions, and feature correlations.
          </p>
        </div>
        <button className="btn-ghost" onClick={load} disabled={isFetchingDataset} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={14} style={{ animation: isFetchingDataset ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {isFetchingDataset && !datasetStats && (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
          <div style={{ width: 40, height: 40, border: '3px solid rgba(0,212,255,0.15)', borderTop: '3px solid #00d4ff', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
          Loading dataset statistics...
        </div>
      )}

      {!datasetStats && !isFetchingDataset && (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Database size={48} style={{ margin: '0 auto 1rem', color: '#475569' }} />
          <p style={{ color: '#94a3b8', marginBottom: '1rem' }}>Dataset not found. Train the model first.</p>
          <button className="btn-primary" onClick={load}>Retry</button>
        </div>
      )}

      {datasetStats && (
        <>
          {/* Stats cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Total Samples', value: datasetStats.dataset_size.toLocaleString(), icon: Database },
              { label: 'Features', value: datasetStats.num_features, icon: Grid },
              { label: 'Cipher Types', value: Object.keys(datasetStats.cipher_distribution).length, icon: BarChart },
              { label: 'Accuracy', value: datasetStats.model_metrics?.accuracy ? `${(datasetStats.model_metrics.accuracy * 100).toFixed(1)}%` : 'N/A', icon: PieChart },
            ].map(({ label, value, icon: Icon }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
                  <Icon size={14} color="#00d4ff" />
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#e2e8f0', fontFamily: 'JetBrains Mono' }}>{value}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
            {/* Class distribution */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 className="section-header">
                <span className="section-accent" />
                Class Distribution
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <RechartsPie>
                  <Pie
                    data={Object.entries(datasetStats.class_distribution).map(([name, value]) => ({ name, value }))}
                    cx="50%" cy="50%" outerRadius={90} innerRadius={55}
                    dataKey="value" nameKey="name"
                    stroke="none"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={{ stroke: '#475569' }}
                  >
                    {Object.keys(datasetStats.class_distribution).map((k) => (
                      <Cell key={k} fill={COLORS[k] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            </motion.div>

            {/* Cipher distribution */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
              className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 className="section-header">
                <span className="section-accent" />
                Cipher Distribution
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <RechartsBar data={Object.entries(datasetStats.cipher_distribution).map(([name, value]) => ({ name, value }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {Object.keys(datasetStats.cipher_distribution).map((k) => (
                      <Cell key={k} fill={COLORS[k] || '#00d4ff'} />
                    ))}
                  </Bar>
                </RechartsBar>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Correlation Heatmap */}
          {datasetStats.correlation_matrix && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 className="section-header">
                <span className="section-accent" />
                Feature Correlation Matrix
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '1rem' }}>
                Pairwise Pearson correlation between extracted features. Strong positive/negative correlations indicate redundancy.
              </p>
              <CorrelationHeatmap data={datasetStats.correlation_matrix} />
            </motion.div>
          )}

          {/* Feature Stats per class */}
          {datasetStats.feature_stats_per_class && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
              className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 className="section-header">
                <span className="section-accent" />
                Feature Statistics per Class
              </h3>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {['All', ...Object.keys(datasetStats.feature_stats_per_class)].map((cls) => (
                  <button
                    key={cls}
                    onClick={() => setActiveClass(cls === 'All' ? null : cls)}
                    style={{
                      padding: '0.3rem 0.875rem', borderRadius: 999,
                      border: `1px solid ${(activeClass === cls || (!activeClass && cls === 'All')) ? COLORS[cls] || '#00d4ff' : 'rgba(0,212,255,0.1)'}`,
                      background: (activeClass === cls || (!activeClass && cls === 'All')) ? `${COLORS[cls] || '#00d4ff'}22` : 'transparent',
                      color: COLORS[cls] || '#94a3b8', cursor: 'pointer', fontSize: '0.8rem',
                    }}
                  >{cls}</button>
                ))}
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      {(activeClass ? [activeClass] : Object.keys(datasetStats.feature_stats_per_class)).flatMap(cls => [
                        <th key={`${cls}-mean`} style={{ color: COLORS[cls] || '#94a3b8' }}>{cls} Mean</th>,
                        <th key={`${cls}-std`} style={{ color: COLORS[cls] || '#94a3b8' }}>{cls} Std</th>,
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {datasetStats.feature_names.map((feat) => (
                      <tr key={feat}>
                        <td style={{ color: '#00d4ff', fontWeight: 500 }}>{feat}</td>
                        {(activeClass ? [activeClass] : Object.keys(datasetStats.feature_stats_per_class)).flatMap(cls => [
                          <td key={`${cls}-mean`}>{datasetStats.feature_stats_per_class[cls][feat]?.mean?.toFixed(4)}</td>,
                          <td key={`${cls}-std`}>{datasetStats.feature_stats_per_class[cls][feat]?.std?.toFixed(4)}</td>,
                        ])}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
