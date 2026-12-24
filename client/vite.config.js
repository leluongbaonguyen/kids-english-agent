import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import net from 'node:net';

const API_HOST = process.env.VITE_API_HOST || '127.0.0.1';
const API_PORT = Number(process.env.VITE_API_PORT || 5001);

function probeTcpPort(host, port, timeoutMs = 250) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}

let inflightBackendWait = null;
function waitForBackendReady(host = API_HOST, port = API_PORT, maxWaitMs = 5000) {
  if (inflightBackendWait) return inflightBackendWait;
  inflightBackendWait = (async () => {
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      if (await probeTcpPort(host, port, 250)) return true;
      await new Promise((r) => setTimeout(r, 120));
    }
    return false;
  })().finally(() => {
    inflightBackendWait = null;
  });
  return inflightBackendWait;
}

function waitForApiBackendPlugin() {
  return {
    name: 'wait-for-api-backend',
    configureServer(server) {
      server.middlewares.use('/api', async (_req, res, next) => {
        const isUp = await probeTcpPort(API_HOST, API_PORT, 200);
        if (isUp) return next();

        const recovered = await waitForBackendReady(API_HOST, API_PORT, 5000);
        if (recovered) return next();

        if (!res.headersSent && !res.writableEnded) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, restarting: true, error: 'Backend server unavailable' }));
        }
      });
    },
  };
}

const APP_BUILT_AT = Date.now();
const APP_BUILD_ID = process.env.VITE_APP_BUILD_ID || `b_${APP_BUILT_AT.toString(36)}`;
const APP_RELEASE_NOTES = [
  'Nút Cập Nhật Phiên Bản Mới Nhất 1 chạm (đồng bộ dữ liệu trước, xóa sạch cache cũ, tải lại an toàn)',
  'Bảng Kế Hoạch Hằng Ngày gọn 1 màn hình + Bảng Siêu Tóm Tắt Chia Dọc 3/5/7 Cột + Tổng Kết Cuối Ngày',
  'Sửa lỗi tự động cập nhật & đồng bộ xuyên thiết bị cho App Desktop (PWA) và App Mobile (PWA)'
];

function emitBuildMetaPlugin() {
  return {
    name: 'emit-build-meta',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'build-meta.json',
        source: JSON.stringify({
          version: 'V20.0',
          buildId: APP_BUILD_ID,
          builtAt: APP_BUILT_AT,
          releaseNotes: APP_RELEASE_NOTES
        })
      });
    }
  };
}

export default defineConfig({
  define: {
    __APP_BUILD_ID__: JSON.stringify(APP_BUILD_ID),
    __APP_BUILT_AT__: JSON.stringify(APP_BUILT_AT)
  },
  plugins: [react(), waitForApiBackendPlugin(), emitBuildMetaPlugin()],
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  optimizeDeps: {
    include: ['react', 'react-dom']
  },
  server: {
    port: 5174,
    open: true,
    proxy: {
      '/api': {
        target: `http://${API_HOST}:${API_PORT}`,
        changeOrigin: true,
      },
    },
  },
  esbuild: {
    drop: ['debugger'],
  },
  worker: {
    format: 'es',
  },
  build: {
    target: ['es2020', 'safari14', 'chrome87', 'firefox78'],
    cssCodeSplit: true,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normId = id.replace(/\\/g, '/');
          if (normId.includes('node_modules')) {
            if (normId.includes('/lucide-react/')) return 'vendor-icons';
            if (normId.includes('/peerjs/')) return 'vendor-p2p';
            if (normId.includes('/@google/generative-ai/')) return 'vendor-ai';
            if (normId.includes('/hanzi-writer/')) return 'vendor-hanzi';
            if (
              normId.includes('/react/') ||
              normId.includes('/react-dom/') ||
              normId.includes('/scheduler/')
            ) {
              return 'vendor-core';
            }
            return 'vendor';
          }
          if (
            normId.includes('nativeSpeechEngine') ||
            normId.includes('voiceProsodyEngine') ||
            normId.includes('vietnameseLocalTts')
          ) {
            return 'speech-engine';
          }
          if (
            normId.includes('KawaiiStaticBackdrop') ||
            normId.includes('kawaiiBackdropsCatalog') ||
            normId.includes('layoutMotifsCatalog') ||
            normId.includes('ThemeMascotArt')
          ) {
            return 'theme-studio';
          }
          if (
            normId.includes('vocabIcons') ||
            normId.includes('vocabSemanticIcons') ||
            normId.includes('fluent3dEmojiMap') ||
            normId.includes('zhToneUtils')
          ) {
            return 'vocab-icons';
          }
          if (
            normId.includes('kidsVocabularyDatabase') ||
            normId.includes('vocabFunnyExamples') ||
            normId.includes('worldEncyclopediaDatabase')
          ) {
            return 'vocab-database';
          }
          if (normId.includes('hsk30LessonsDatabase')) {
            return 'hsk30-lessons-db';
          }
          if (normId.includes('hskExamDatabase') || normId.includes('hskExams')) {
            return 'hsk-exams-db';
          }
          if (normId.includes('chineseDict') || normId.includes('chineseDictionaryDatabase')) {
            return 'chinese-dictionary';
          }
        },
      },
    },
  },
});
