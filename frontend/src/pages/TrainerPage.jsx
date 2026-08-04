import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Cpu, Upload, RefreshCw, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { retrainModel } from '../services/api';
import useAppStore from '../store/useAppStore';
import ConfusionMatrix from '../components/charts/ConfusionMatrix';

const METRIC_COLOR = { accuracy: '#00d4ff', precision: '#a855f7', recall: '#fbbf24', f1: '#34d399' };

export default function TrainerPage() {
  const [csvFile, setCsvFile] = useState(null);
  const { trainingResult, isTraining, trainingError, setTrainingResult, setIsTraining, setTrainingError } = useAppStore();

  const onDrop = useCallback((files) => {
    const f = files[0];
    if (f) { setCsvFile(f); toast.success(`Loaded: ${f.name}`); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
  });

  const handleTrain = async (useExisting = false) => {
    setIsTraining(true);
    toast('Training in progress... this may take 30-60 seconds.', { icon: '⚙️', duration: 60000 });
    try {
      const result = await retrainModel(useExisting ? null : csvFile, useExisting);
      setTrainingResult(result);
      toast.dismiss();
      toast.success('Model retrained successfully!');
    } catch (e) {
      setTrainingError(e.message);
      toast.dismiss();
      toast.error(e.message);
    }
  };

  const metrics = trainingResult
    ? [
        { name: 'Accuracy',  value: +(trainingResult.accuracy * 100).toFixed(2) },
        { name: 'Precision', value: +(trainingResult.precision * 100).toFixed(2) },
        { name: 'Recall',    value: +(trainingResult.recall * 100).toFixed(2) },
        { name: 'F1 Score',  value: +(trainingResult.f1 * 100).toFixed(2) },
      ]
    : [];

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900,
          background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem',
        }}>Model Trainer</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
          Retrain the Random Forest model on existing or uploaded dataset. Monitor accuracy, precision, recall, F1, and confusion matrix.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '1.5rem' }}>
        {/* ── Left: Training controls ──────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* CSV Upload */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#e2e8f0' }}>
              <Upload size={16} color="#00d4ff" /> Upload Custom Dataset
            </h3>
            <div
              {...getRootProps()}
              style={{
                border: `2px dashed ${isDragActive ? 'rgba(0,212,255,0.6)' : 'rgba(0,212,255,0.2)'}`,
                borderRadius: 10, padding: '2rem', textAlign: 'center', cursor: 'pointer',
                background: isDragActive ? 'rgba(0,212,255,0.05)' : 'rgba(5,8,19,0.5)',
                transition: 'all 0.25s',
              }}
            >
              <input {...getInputProps()} />
              <Upload size={28} style={{ margin: '0 auto 0.75rem', color: isDragActive ? '#00d4ff' : '#475569' }} />
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                {csvFile ? csvFile.name : (isDragActive ? 'Drop CSV here!' : 'Drag CSV or click to browse')}
              </p>
              <p style={{ color: '#475569', fontSize: '0.75rem' }}>
                Requires: {['entropy','index_of_coincidence','char_freq_variance','...','label'].join(', ')} columns
              </p>
            </div>

            {csvFile && (
              <div style={{ marginTop: '0.75rem', padding: '0.625rem', background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8, fontSize: '0.8rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={14} /> {csvFile.name} ({(csvFile.size / 1024).toFixed(1)} KB)
              </div>
            )}

            <button
              className="btn-primary"
              style={{ marginTop: '1rem', width: '100%' }}
              onClick={() => handleTrain(false)}
              disabled={isTraining || !csvFile}
            >
              {isTraining ? <Spinner /> : <><Cpu size={16} /> Train on Uploaded CSV</>}
            </button>
          </div>

          {/* Or use existing */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontWeight: 600, marginBottom: '0.75rem', color: '#e2e8f0', fontSize: '0.95rem' }}>
              Use Existing Dataset
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '1rem' }}>
              Retrain on the previously generated dataset (dataset.csv) without uploading a new file.
            </p>
            <button
              className="btn-ghost"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              onClick={() => handleTrain(true)}
              disabled={isTraining}
            >
              {isTraining ? <Spinner /> : <><RefreshCw size={14} /> Retrain on Existing Data</>}
            </button>
          </div>

          {/* Error */}
          {trainingError && (
            <div style={{ padding: '0.875rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, color: '#f87171', fontSize: '0.85rem', display: 'flex', gap: '0.5rem' }}>
              <XCircle size={16} style={{ flexShrink: 0 }} />
              {trainingError}
            </div>
          )}

          {/* Training guide */}
          <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)' }}>
            <h4 style={{ color: '#a855f7', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>
              ⚡ CSV Format
            </h4>
            <p style={{ color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.6 }}>
              Required columns: <code style={{ color: '#00d4ff' }}>entropy, index_of_coincidence, char_freq_variance, repetition_ratio, bigram_repetition, trigram_repetition, compression_ratio, ciphertext_length, unique_char_ratio, label</code>
              <br /><br />
              Valid labels: <code style={{ color: '#f87171' }}>Weak</code>, <code style={{ color: '#fbbf24' }}>Moderate</code>, <code style={{ color: '#34d399' }}>Strong</code>
            </p>
          </div>
        </div>

        {/* ── Right: Results ──────────────────────────────────────────── */}
        <div>
          <AnimatePresence mode="wait">
            {!trainingResult && !isTraining && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card"
                style={{ padding: '4rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'float 3s ease-in-out infinite' }}>
                  <Cpu size={28} color="#00d4ff" />
                </div>
                <p style={{ color: '#94a3b8' }}>Training results will appear here</p>
              </motion.div>
            )}

            {isTraining && (
              <motion.div key="training" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card"
                style={{ padding: '4rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', height: '100%' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ width: 64, height: 64, border: '3px solid rgba(0,212,255,0.15)', borderTop: '3px solid #00d4ff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  <Cpu size={20} color="#00d4ff" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                </div>
                <div>
                  <p style={{ color: '#00d4ff', fontFamily: 'JetBrains Mono', marginBottom: '0.5rem' }}>Training Random Forest...</p>
                  <p style={{ color: '#475569', fontSize: '0.8rem' }}>Generating dataset → scaling → fitting → evaluating</p>
                </div>
              </motion.div>
            )}

            {trainingResult && !isTraining && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Metric cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem' }}>
                  {metrics.map(({ name, value }, i) => (
                    <motion.div key={name} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                      className="glass-card" style={{ padding: '1.25rem', textAlign: 'center', border: `1px solid ${METRIC_COLOR[name.toLowerCase().replace(' ','')]}33` }}>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{name}</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: METRIC_COLOR[name.toLowerCase().replace(' ','')], fontFamily: 'JetBrains Mono' }}>
                        {value}%
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Metrics bar chart */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <h3 className="section-header">
                    <span className="section-accent" />
                    Metrics Overview
                  </h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={metrics} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} unit="%" />
                      <Tooltip
                        contentStyle={{ background: 'rgba(10,20,45,0.95)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }}
                        formatter={(v) => [`${v}%`, '']}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {metrics.map(({ name }) => (
                          <Cell key={name} fill={METRIC_COLOR[name.toLowerCase().replace(' ', '')] || '#00d4ff'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Confusion Matrix */}
                {trainingResult.confusion_matrix && (
                  <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <h3 className="section-header">
                      <span className="section-accent" />
                      Confusion Matrix
                    </h3>
                    <ConfusionMatrix
                      matrix={trainingResult.confusion_matrix}
                      classes={trainingResult.classes}
                    />
                  </div>
                )}

                {/* Dataset size */}
                <div style={{ padding: '0.875rem 1rem', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 8, fontSize: '0.8rem', color: '#94a3b8', display: 'flex', gap: '1.5rem' }}>
                  <span>Dataset: <strong style={{ color: '#e2e8f0' }}>{trainingResult.dataset_size?.toLocaleString()} samples</strong></span>
                  <span>Classes: <strong style={{ color: '#e2e8f0' }}>{trainingResult.classes?.join(', ')}</strong></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
      `}</style>
    </div>
  );
}

function Spinner() {
  return (
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
      <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
      Training...
    </span>
  );
}
