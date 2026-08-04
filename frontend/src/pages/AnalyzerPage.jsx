import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  Shield, Upload, FileText, Zap, AlertTriangle,
  Lock, Unlock, ShieldAlert, Info, ChevronDown, ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';

import { analyzeCiphertext, analyzeFile } from '../services/api';
import useAppStore from '../store/useAppStore';
import FeatureRadarChart from '../components/charts/FeatureRadarChart';
import FrequencyHistogram from '../components/charts/FrequencyHistogram';
import ConfidenceMeter from '../components/charts/ConfidenceMeter';
import EntropyGauge from '../components/charts/EntropyGauge';
import InsightPanel from '../components/InsightPanel';
import FeatureTable from '../components/FeatureTable';

const CIPHER_SAMPLES = {
  caesar: `GUVF VF N FRPERG ZRFFNTR RAPBQRQ JVGU PNRFNE PVCURE JVGU N FUVSG BS GUVEGRRA. GUR DHDPX OEBJA SBK WHZCF BIRE GUR YNML QBT. RAPELCGVBA VF GUR CENPGVPR BS FRPHEVAT PBZZHAVPNGVBA SEBZ GUVEQ CNEGVRF. PYNFFVPNY PVCUREF NER RNFL GB OERNX.`,
  vigenere: `LXFOPVEFRNHR OGUEVQRSJUBC NLXFAFKXTGFL MOPVGFBPKXEF NLRHUEVQRSJB FAFKXTGFLMOP VGFBPKXEFNLR HUEVQRSJBFAF KXTGFLMOPVGF BPKXEFNLRHUE VQRSJBFAFKXT`,
  railfence: `TEAEMGAESCDIHSASCRTEFNEIEWRLTASRIECETOEHSCNEIHECSRPAITNSM FHEAOETRETAESSCDUIGHNAIINLNHRCPAACOEEDRLSTIH`,
};

export default function AnalyzerPage() {
  const [ciphertext, setCiphertext] = useState('');
  const [activeTab, setActiveTab] = useState('text');
  const [expandedInsight, setExpandedInsight] = useState(true);

  const { analysisResult, isAnalyzing, analysisError, setAnalysisResult, setIsAnalyzing, setAnalysisError } = useAppStore();

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeFile(file);
      setAnalysisResult(result);
      toast.success('File analyzed successfully!');
    } catch (e) {
      setAnalysisError(e.message);
      toast.error(e.message);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'] },
    multiple: false,
  });

  const handleAnalyze = async () => {
    if (!ciphertext.trim()) {
      toast.error('Please enter or paste ciphertext first.');
      return;
    }
    setIsAnalyzing(true);
    try {
      const result = await analyzeCiphertext(ciphertext);
      setAnalysisResult(result);
      toast.success('Analysis complete!');
    } catch (e) {
      setAnalysisError(e.message);
      toast.error(e.message);
    }
  };

  const loadSample = (type) => {
    setCiphertext(CIPHER_SAMPLES[type]);
    setActiveTab('text');
  };

  return (
    <div>
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontFamily: 'Orbitron, sans-serif', fontSize: '2rem', fontWeight: 900,
          background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem',
        }}>
          Cipher Analyzer
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.95rem', maxWidth: 580 }}>
          Paste any ciphertext or upload a .txt file. The ML model extracts 9 statistical features
          and predicts robustness without requiring knowledge of the cipher used.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* ── Left: Input ──────────────────────────────────────────────── */}
        <div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {['text', 'upload'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '0.5rem 1.25rem', borderRadius: 8,
                  border: '1px solid',
                  borderColor: activeTab === tab ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.1)',
                  background: activeTab === tab ? 'rgba(0,212,255,0.12)' : 'transparent',
                  color: activeTab === tab ? '#00d4ff' : '#94a3b8',
                  cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500,
                  textTransform: 'capitalize',
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  transition: 'all 0.2s',
                }}
              >
                {tab === 'text' ? <FileText size={14} /> : <Upload size={14} />}
                {tab === 'text' ? 'Paste Text' : 'Upload File'}
              </button>
            ))}
          </div>

          {activeTab === 'text' ? (
            <div>
              <textarea
                className="input-field"
                rows={12}
                placeholder="Paste your ciphertext here...&#10;&#10;Example: GUVF VF N GRFG ZRFFNTR RAPBQRQ JVGU PNRFNE..."
                value={ciphertext}
                onChange={(e) => setCiphertext(e.target.value)}
                style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem', letterSpacing: '0.03em' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#475569', fontFamily: 'JetBrains Mono' }}>
                  {ciphertext.length} characters
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-ghost" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }} onClick={() => setCiphertext('')}>Clear</button>
                </div>
              </div>
            </div>
          ) : (
            <div
              {...getRootProps()}
              style={{
                border: `2px dashed ${isDragActive ? 'rgba(0,212,255,0.6)' : 'rgba(0,212,255,0.2)'}`,
                borderRadius: 12, padding: '3rem',
                textAlign: 'center', cursor: 'pointer',
                background: isDragActive ? 'rgba(0,212,255,0.05)' : 'rgba(5,8,19,0.5)',
                transition: 'all 0.25s ease',
              }}
            >
              <input {...getInputProps()} />
              <Upload size={40} style={{ margin: '0 auto 1rem', color: isDragActive ? '#00d4ff' : '#475569' }} />
              <p style={{ color: isDragActive ? '#00d4ff' : '#94a3b8', marginBottom: '0.5rem' }}>
                {isDragActive ? 'Drop it here!' : 'Drag & drop a .txt file, or click to browse'}
              </p>
              <p style={{ color: '#475569', fontSize: '0.8rem' }}>Only .txt files are accepted</p>
            </div>
          )}

          {/* Sample loaders */}
          <div style={{ marginTop: '1rem' }}>
            <p style={{ color: '#475569', fontSize: '0.75rem', marginBottom: '0.5rem' }}>Load sample ciphertext:</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { key: 'caesar', label: '🔴 Caesar (Weak)' },
                { key: 'railfence', label: '🟡 Rail Fence (Moderate)', type: 'rail_fence' },
                { key: 'vigenere', label: '🟢 Vigenère (Strong)' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => loadSample(key === 'railfence' ? 'railfence' : key)}
                  className="btn-ghost"
                  style={{ fontSize: '0.75rem', padding: '0.3rem 0.75rem' }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Analyze button */}
          <motion.button
            className="btn-primary"
            style={{ marginTop: '1.25rem', width: '100%', padding: '0.875rem', fontSize: '1rem' }}
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isAnalyzing ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <SpinnerIcon /> Analyzing...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Zap size={18} /> Analyze Ciphertext
              </span>
            )}
          </motion.button>

          {/* Error */}
          {analysisError && (
            <div style={{
              marginTop: '1rem', padding: '0.875rem',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 10, color: '#f87171', fontSize: '0.85rem',
              display: 'flex', gap: '0.5rem', alignItems: 'flex-start',
            }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              {analysisError}
            </div>
          )}
        </div>

        {/* ── Right: Results ───────────────────────────────────────────── */}
        <div>
          <AnimatePresence mode="wait">
            {!analysisResult && !isAnalyzing && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card"
                style={{
                  padding: '3rem', textAlign: 'center',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
                  minHeight: 300,
                }}
              >
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  animation: 'float 3s ease-in-out infinite',
                }}>
                  <Shield size={28} style={{ color: '#00d4ff' }} />
                </div>
                <div>
                  <p style={{ color: '#94a3b8', marginBottom: '0.4rem' }}>Enter ciphertext and click Analyze</p>
                  <p style={{ color: '#475569', fontSize: '0.8rem' }}>
                    The ML model will extract features and predict robustness
                  </p>
                </div>
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card"
                style={{ padding: '3rem', textAlign: 'center', minHeight: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}
              >
                <div style={{ width: 48, height: 48, border: '3px solid rgba(0,212,255,0.15)', borderTop: '3px solid #00d4ff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#00d4ff', fontFamily: 'JetBrains Mono' }}>Extracting features...</p>
              </motion.div>
            )}

            {analysisResult && !isAnalyzing && (
              <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <PredictionCard result={analysisResult} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Full-width Analysis Details ──────────────────────────────── */}
      <AnimatePresence>
        {analysisResult && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{ marginTop: '2rem' }}
          >
            <div className="cyber-divider" />

            {/* Charts row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <EntropyGauge value={analysisResult.features.entropy} />
              <ConfidenceMeter
                confidence={analysisResult.prediction.confidence}
                label={analysisResult.prediction.label}
                classProbabilities={analysisResult.prediction.class_probabilities}
              />
              <FeatureRadarChart features={analysisResult.features} />
            </div>

            {/* Feature Table */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 className="section-header">
                <span className="section-accent" />
                Extracted Features
              </h3>
              <FeatureTable features={analysisResult.features} descriptions={analysisResult.feature_descriptions} />
            </div>

            {/* Cryptanalysis Insight */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: expandedInsight ? '1rem' : 0 }}
                onClick={() => setExpandedInsight(!expandedInsight)}
              >
                <h3 className="section-header" style={{ marginBottom: 0 }}>
                  <span className="section-accent" />
                  Cryptanalysis Insights
                </h3>
                {expandedInsight ? <ChevronUp size={18} color="#94a3b8" /> : <ChevronDown size={18} color="#94a3b8" />}
              </div>
              <AnimatePresence>
                {expandedInsight && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <InsightPanel insights={analysisResult.insights} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function PredictionCard({ result }) {
  const { prediction, ciphertext_length } = result;
  const labelConfig = {
    Weak:     { icon: Unlock,      color: '#f87171', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)',  badge: 'badge-weak' },
    Moderate: { icon: ShieldAlert, color: '#fbbf24', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', badge: 'badge-moderate' },
    Strong:   { icon: Lock,        color: '#34d399', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)',   badge: 'badge-strong' },
  };
  const cfg = labelConfig[prediction.label] || labelConfig.Moderate;
  const Icon = cfg.icon;

  return (
    <div className="glass-card" style={{ padding: '1.5rem', border: `1px solid ${cfg.border}` }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: cfg.bg, border: `1px solid ${cfg.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={22} color={cfg.color} />
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.2rem' }}>ROBUSTNESS PREDICTION</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: cfg.color, lineHeight: 1 }}>
            {prediction.label}
          </div>
        </div>
      </div>

      {/* Confidence */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Confidence</span>
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: cfg.color, fontFamily: 'JetBrains Mono' }}>
            {prediction.confidence}%
          </span>
        </div>
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}88)` }}
            initial={{ width: 0 }}
            animate={{ width: `${prediction.confidence}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Class probs */}
      <div style={{ borderTop: '1px solid rgba(0,212,255,0.08)', paddingTop: '1rem' }}>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.75rem' }}>Class Probabilities</p>
        {Object.entries(prediction.class_probabilities || {}).map(([cls, prob]) => {
          const c = labelConfig[cls] || labelConfig.Moderate;
          return (
            <div key={cls} style={{ marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                <span style={{ fontSize: '0.78rem', color: c.color }}>{cls}</span>
                <span style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono', color: '#94a3b8' }}>{prob}%</span>
              </div>
              <div className="progress-bar" style={{ height: 4 }}>
                <motion.div
                  style={{ height: '100%', borderRadius: 999, background: c.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${prob}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Meta */}
      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', borderRadius: 6, padding: '0.25rem 0.625rem', fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
          Length: {ciphertext_length} chars
        </div>
        <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', borderRadius: 6, padding: '0.25rem 0.625rem', fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
          Features: 9
        </div>
        <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', borderRadius: 6, padding: '0.25rem 0.625rem', fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
          Model: Random Forest
        </div>
      </div>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <span style={{
      display: 'inline-block', width: 16, height: 16,
      border: '2px solid rgba(255,255,255,0.3)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  );
}
