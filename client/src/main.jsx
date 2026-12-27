import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { installVitePreloadErrorGuard } from './utils/lazyWithRetry.js';
import { applyUiTheme, getSavedUiTheme } from './services/themeEngine.js';
import { applyDocumentAttributes } from './services/devicePerformanceEngine.js';
import { initAppUpdateMonitor } from './services/appUpdateService.js';
import { initSystemPulseOnBoot } from './services/systemPulseState.js';
import { applyTypographyPresetToDocument, getActiveFontPreset } from './services/typographyThemeService.js';
import { applyCloudGlassConfigToDocument, getSavedCloudGlassConfig } from './services/cloudGlassStudioService.js';
import { applyUiDensityToDocument, getSavedUiDensity } from './services/uiDensityService.js';
import { installMobileZoomLock } from './services/mobileZoomLockEngine.js';
import { applyVisualStudioToDocument, getSavedUserVisualConfig } from './services/visualEffectsStudioService.js';
import { installClientEphemeral24hPurge } from './services/ephemeralDataPurgeService.js';

/* global __APP_BUILD_ID__ */
installVitePreloadErrorGuard();
installMobileZoomLock();
initSystemPulseOnBoot(typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : '');
applyUiTheme(getSavedUiTheme(), false);
applyUiDensityToDocument(getSavedUiDensity(), { persistUser: false, emit: false });
applyCloudGlassConfigToDocument(getSavedCloudGlassConfig(), { persistUser: false, emit: false });
applyVisualStudioToDocument(getSavedUserVisualConfig(), { persistUser: false, emit: false });
applyTypographyPresetToDocument(getActiveFontPreset(), { persistUser: false });
applyDocumentAttributes();
initAppUpdateMonitor();
installClientEphemeral24hPurge();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
