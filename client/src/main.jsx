import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { installVitePreloadErrorGuard } from './utils/lazyWithRetry.js';
import { applyUiTheme, getSavedUiTheme } from './services/themeEngine.js';

installVitePreloadErrorGuard();
applyUiTheme(getSavedUiTheme(), false);

// Universal PWA Service Worker registration (secure contexts / non-dev or explicit preview)
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' || window.location.hostname === 'localhost') &&
  window.location.port !== '5174'
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
