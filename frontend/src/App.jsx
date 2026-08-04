import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import {
  Shield, BarChart2, Database, Cpu, BookOpen, Activity, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

import AnalyzerPage from './pages/AnalyzerPage';
import DashboardPage from './pages/DashboardPage';
import DatasetPage from './pages/DatasetPage';
import TrainerPage from './pages/TrainerPage';
import EducationPage from './pages/EducationPage';

import { checkHealth } from './services/api';
import useAppStore from './store/useAppStore';

const NAV_ITEMS = [
  { path: '/',            label: 'Analyzer',    icon: Shield },
  { path: '/dashboard',  label: 'Dashboard',   icon: BarChart2 },
  { path: '/dataset',    label: 'Dataset',     icon: Database },
  { path: '/trainer',    label: 'Trainer',     icon: Cpu },
  { path: '/education',  label: 'Learn',       icon: BookOpen },
];

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -16 },
};

export default function App() {
  const location = useLocation();
  const setHealth = useAppStore((s) => s.setHealth);

  useEffect(() => {
    checkHealth()
      .then((h) => {
        setHealth(h);
        if (!h.model_loaded) {
          toast('Model not loaded — run train_model.py', {
            icon: '⚠️',
            duration: 8000,
          });
        }
      })
      .catch(() =>
        toast.error('Backend offline — start uvicorn on port 8000', { duration: 8000 })
      );
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(5, 8, 19, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0,212,255,0.1)',
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 1.5rem', height: 64,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={18} color="white" />
            </div>
            <div>
              <div style={{
                fontFamily: 'Orbitron, sans-serif',
                fontWeight: 700, fontSize: '0.95rem',
                color: '#00d4ff',
                letterSpacing: '0.05em',
                lineHeight: 1,
              }}>
                CIPHER
              </div>
              <div style={{
                fontFamily: 'Orbitron, sans-serif',
                fontWeight: 400, fontSize: '0.65rem',
                color: '#94a3b8',
                letterSpacing: '0.15em',
              }}>
                ROBUSTNESS PREDICTOR
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav style={{ display: 'flex', gap: '0.25rem' }}>
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  padding: '0.4rem 0.875rem',
                  borderRadius: 8,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                  background: isActive ? 'rgba(0,212,255,0.12)' : 'transparent',
                  color: isActive ? '#00d4ff' : '#94a3b8',
                  border: isActive ? '1px solid rgba(0,212,255,0.25)' : '1px solid transparent',
                })}
              >
                <Icon size={14} />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Status pill */}
          <StatusPill />
        </div>
      </header>

      {/* ── Page Content ─────────────────────────────────────────────── */}
      <main style={{ flex: 1, maxWidth: 1280, width: '100%', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <Routes location={location}>
              <Route path="/"           element={<AnalyzerPage />} />
              <Route path="/dashboard"  element={<DashboardPage />} />
              <Route path="/dataset"    element={<DatasetPage />} />
              <Route path="/trainer"    element={<TrainerPage />} />
              <Route path="/education"  element={<EducationPage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid rgba(0,212,255,0.07)',
        padding: '1rem 1.5rem',
        textAlign: 'center',
        color: '#475569',
        fontSize: '0.75rem',
        fontFamily: 'JetBrains Mono, monospace',
      }}>
        Cipher Robustness Predictor · ML + Cryptography Research Tool · v1.0
      </footer>
    </div>
  );
}

function StatusPill() {
  const health = useAppStore((s) => s.health);
  if (!health) return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.4rem',
      background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
      borderRadius: 999, padding: '0.3rem 0.75rem',
      fontSize: '0.75rem', color: '#fbbf24',
    }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b' }} />
      Connecting...
    </div>
  );
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.4rem',
      background: health.model_loaded ? 'rgba(0,255,136,0.08)' : 'rgba(239,68,68,0.08)',
      border: `1px solid ${health.model_loaded ? 'rgba(0,255,136,0.2)' : 'rgba(239,68,68,0.2)'}`,
      borderRadius: 999, padding: '0.3rem 0.75rem',
      fontSize: '0.75rem',
      color: health.model_loaded ? '#34d399' : '#f87171',
    }}>
      <div style={{
        width: 6, height: 6, borderRadius: '50%',
        background: health.model_loaded ? '#00ff88' : '#ef4444',
        animation: 'pulse-glow 2s infinite',
      }} />
      {health.model_loaded ? 'Model Ready' : 'No Model'}
    </div>
  );
}
