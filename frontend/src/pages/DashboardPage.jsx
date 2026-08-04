import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Info } from 'lucide-react';
import useAppStore from '../store/useAppStore';
import { fetchDatasetStats } from '../services/api';
import EntropyGauge from '../components/charts/EntropyGauge';
import FrequencyHistogram from '../components/charts/FrequencyHistogram';
import FeatureRadarChart from '../components/charts/FeatureRadarChart';
import ConfidenceMeter from '../components/charts/ConfidenceMeter';
import CipherComparisonChart from '../components/charts/CipherComparisonChart';

export default function DashboardPage() {
  const { analysisResult, datasetStats, setDatasetStats } = useAppStore();

  useEffect(() => {
    if (!datasetStats) {
      fetchDatasetStats().then(setDatasetStats).catch(() => {});
    }
  }, []);

  const hasResult = !!analysisResult;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900,
          background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem',
        }}>
          Visualization Dashboard
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          {hasResult
            ? 'Visualizations for the most recent analysis.'
            : 'Run an analysis first to see detailed visualizations. Dataset-level charts are shown below.'}
        </p>
      </div>

      {hasResult ? (
        <>
          {/* Row 1: Gauges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <EntropyGauge value={analysisResult.features.entropy} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <ConfidenceMeter
                confidence={analysisResult.prediction.confidence}
                label={analysisResult.prediction.label}
                classProbabilities={analysisResult.prediction.class_probabilities}
              />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <FeatureRadarChart features={analysisResult.features} />
            </motion.div>
          </div>

          {/* Row 2: Histogram */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 className="section-header">
              <span className="section-accent" />
              Character Frequency Distribution
            </h3>
            <FrequencyHistogram ciphertext={analysisResult.ciphertext_preview} />
          </motion.div>
        </>
      ) : (
        <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem', textAlign: 'center' }}>
          <BarChart2 size={40} style={{ margin: '0 auto 1rem', color: '#475569' }} />
          <p style={{ color: '#94a3b8' }}>Analyze a ciphertext on the Analyzer page to see per-analysis visualizations.</p>
        </div>
      )}

      {/* Cipher Comparison — always shown if dataset loaded */}
      {datasetStats?.radar_data && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 className="section-header">
            <span className="section-accent" />
            Cipher Feature Comparison
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Average feature values per cipher type from the training dataset.
          </p>
          <CipherComparisonChart radarData={datasetStats.radar_data} />
        </motion.div>
      )}
    </div>
  );
}
