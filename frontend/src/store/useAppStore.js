import { create } from 'zustand';

const useAppStore = create((set, get) => ({
  // ── Analysis state ────────────────────────────────────────────────────
  analysisResult: null,
  isAnalyzing: false,
  analysisError: null,

  setAnalysisResult: (result) => set({ analysisResult: result, analysisError: null, isAnalyzing: false }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
  setAnalysisError: (err) => set({ analysisError: err, isAnalyzing: false }),
  clearAnalysis: () => set({ analysisResult: null, analysisError: null }),

  // ── Dataset state ─────────────────────────────────────────────────────
  datasetStats: null,
  isFetchingDataset: false,
  datasetError: null,

  setDatasetStats: (stats) => set({ datasetStats: stats }),
  setIsFetchingDataset: (v) => set({ isFetchingDataset: v }),
  setDatasetError: (err) => set({ datasetError: err }),

  // ── Training state ────────────────────────────────────────────────────
  trainingResult: null,
  isTraining: false,
  trainingError: null,

  setTrainingResult: (result) => set({ trainingResult: result, trainingError: null }),
  setIsTraining: (v) => set({ isTraining: v }),
  setTrainingError: (err) => set({ trainingError: err, isTraining: false }),

  // ── Health ────────────────────────────────────────────────────────────
  health: null,
  setHealth: (h) => set({ health: h }),
}));

export default useAppStore;
