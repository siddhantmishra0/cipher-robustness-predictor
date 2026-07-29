import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(10, 20, 45, 0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(0, 212, 255, 0.2)',
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.875rem',
          },
          success: {
            iconTheme: { primary: '#00ff88', secondary: '#050813' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#050813' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
