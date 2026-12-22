/**
 * vietnameseTtsWorker.js — Dedicated Background Web Worker for `Xenova/mms-tts-vie` (ONNX WASM)
 *
 * Keeps 100% of model downloading, ONNX Runtime WASM compilation, and VITS neural inference
 * strictly OFF the main UI thread so scrolling, clicking, animations, and stop controls stay
 * locked at 60 FPS with ZERO UI freezes.
 */

const TRANSFORMERS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/dist/transformers.min.js';
const MODEL_ID = 'Xenova/mms-tts-vie';

let pipePromise = null;
let pipeInstance = null;
let lastPercent = 0;

function emitProgress(payload) {
  if (typeof payload?.percent === 'number') {
    lastPercent = Math.max(lastPercent, payload.percent);
  }
  self.postMessage({ type: 'progress', payload });
}

async function ensurePipeline(remoteHost) {
  if (pipeInstance) return pipeInstance;
  if (pipePromise) return pipePromise;

  pipePromise = (async () => {
    emitProgress({
      status: 'loading_runtime',
      percent: 5,
      message: 'Đang nạp bộ máy AI giọng Việt (Web Worker nền)...'
    });

    const transformers = await import(/* @vite-ignore */ TRANSFORMERS_CDN);
    if (transformers.env) {
      transformers.env.allowLocalModels = false;
      transformers.env.useBrowserCache = true;
      transformers.env.remoteHost = remoteHost || 'https://huggingface.co/';
      transformers.env.remotePathTemplate = '{model}/resolve/{revision}/';
      // Cap WASM threads to avoid saturating low-core devices while running smoothly off-thread
      if (transformers.env.backends?.onnx?.wasm) {
        transformers.env.backends.onnx.wasm.numThreads = 1;
      }
    }

    emitProgress({
      status: 'downloading',
      percent: 10,
      message: 'Đang tải AI giọng Việt MMS-TTS (36.6 MB, chỉ tải 1 lần)...'
    });

    const pipe = await transformers.pipeline('text-to-speech', MODEL_ID, {
      dtype: 'q8',
      progress_callback: (ev) => {
        if (!ev) return;
        if (ev.status === 'progress' && typeof ev.progress === 'number') {
          const pct = Math.max(10, Math.min(96, Math.round(ev.progress)));
          emitProgress({
            status: 'downloading',
            percent: pct,
            file: ev.file || '',
            message: `Đang tải AI giọng Việt (${pct}%) — chạy ngầm không làm đơ trang...`
          });
        } else if (ev.status === 'initiate') {
          emitProgress({
            status: 'downloading',
            percent: Math.max(lastPercent, 10),
            message: 'Đang kết nối tải mô hình tiếng Việt...'
          });
        } else if (ev.status === 'done') {
          emitProgress({
            status: 'compiling',
            percent: Math.max(lastPercent, 97),
            message: 'Đang khởi tạo mạng nơ-ron tiếng Việt...'
          });
        }
      }
    });

    pipeInstance = pipe;
    emitProgress({
      status: 'ready',
      percent: 100,
      message: 'AI giọng Việt MMS-TTS sẵn sàng!'
    });
    return pipe;
  })().catch((err) => {
    pipePromise = null;
    const msg = err?.message || 'Không thể tải mô hình AI giọng Việt';
    emitProgress({ status: 'error', percent: 0, message: msg });
    throw err;
  });

  return pipePromise;
}

self.addEventListener('message', async (event) => {
  const { id, type, text, remoteHost, silentProgress } = event.data || {};
  try {
    if (type === 'preload') {
      await ensurePipeline(remoteHost);
      self.postMessage({ id, type: 'result', ok: true, ready: true });
      return;
    }

    if (type === 'synthesize') {
      const pipe = await ensurePipeline(remoteHost);
      if (!silentProgress) {
        emitProgress({
          status: 'synthesizing',
          percent: 100,
          message: 'Đang tổng hợp giọng đọc tiếng Việt...'
        });
      }
      const out = await pipe(text);
      const rawSamples = out?.audio;
      const sampleRate = Number(out?.sampling_rate) || 16000;
      if (!rawSamples || !rawSamples.length) {
        throw new Error('Mô hình AI không trả về dữ liệu âm thanh.');
      }

      let peak = 0;
      for (let i = 0; i < rawSamples.length; i += 1) {
        const abs = Math.abs(rawSamples[i]);
        if (abs > peak) peak = abs;
      }
      const gain = peak > 0.001 ? Math.min(2.2, 0.9 / peak) : 1.0;
      const samples = new Float32Array(rawSamples.length);
      for (let i = 0; i < rawSamples.length; i += 1) {
        samples[i] = Math.max(-1, Math.min(1, rawSamples[i] * gain));
      }

      if (!silentProgress) {
        emitProgress({
          status: 'ready',
          percent: 100,
          message: 'AI giọng Việt MMS-TTS sẵn sàng!'
        });
      }

      // Zero-copy Transferable back to main thread
      self.postMessage(
        { id, type: 'result', ok: true, buffer: samples.buffer, sampleRate },
        [samples.buffer]
      );
    }
  } catch (err) {
    self.postMessage({
      id,
      type: 'result',
      ok: false,
      error: err?.message || 'Lỗi tổng hợp giọng đọc tiếng Việt'
    });
  }
});
