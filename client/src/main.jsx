import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { installVitePreloadErrorGuard } from './utils/lazyWithRetry.js';
import { applyUiTheme, getSavedUiTheme } from './services/themeEngine.js';
import { applyDocumentAttributes } from './services/devicePerformanceEngine.js';
import { initAppUpdateMonitor } from './services/appUpdateService.js';

installVitePreloadErrorGuard();
applyUiTheme(getSavedUiTheme(), false);
applyDocumentAttributes();
initAppUpdateMonitor();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
