import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Link2,
  Loader2,
  Mic,
  MicOff,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
  Volume2,
  X,
  ArrowUp,
  ArrowDown,
  Files,
  Library,
  Languages,
  Globe,
  Subtitles,
} from 'lucide-react';
import { VIDEO_LESSONS_DATABASE } from '../data/videoLessonsDatabase.js';
import { apiRequest } from '../services/apiClient.js';
import {
  speakWord,
  speakChineseWord,
  stopSpeaking,
} from '../services/nativeSpeechEngine.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import {
  VIDEO_DOCS_STORAGE_KEY,
  MAX_STORAGE_BYTES,
  extractYouTubeId,
  extractDirectMediaUrl,
  extractWavChunksFromMediaFile,
  formatTimestamp,
  parseTimestamp,
  createEmptyLine,
  parseTranscriptText,
  buildClozeTokens,
  createNewStudyDoc,
  createStudyDocFromLibraryVideo,
  loadSavedVideoDocs,
  saveVideoDoc,
  deleteVideoDoc,
  duplicateVideoDoc,
  consumeVideoComposerHandoff,
  parseAiStudyGuideJson,
  buildStudyDocFilename,
  exportStudyDocToMarkdown,
  exportStudyDocToWordHtml,
  exportStudyDocToSrt,
  exportStudyDocToText,
  triggerTextDownload,
  getUtf8ByteLength,
} from '../services/videoComposerService.js';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function VideoTranscriptStudioPage({ addToast, onNavigateTab }) {
  const [savedDocs, setSavedDocs] = useState(() => loadSavedVideoDocs());
  const [doc, setDoc] = useState(() => {
    const handoff = consumeVideoComposerHandoff();
    if (handoff) return createStudyDocFromLibraryVideo(handoff);
    const existing = loadSavedVideoDocs();
    if (existing.length > 0) return existing[0];
    return createNewStudyDoc({
      title: 'Bài Soạn Video Song Ngữ Đầu Tiên',
      lang: 'en',
      sourceType: 'youtube',
    });
  });

  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [showDocsDrawer, setShowDocsDrawer] = useState(false);
  const [docsSearch, setDocsSearch] = useState('');
  const [docsLangFilter, setDocsLangFilter] = useState('all');

  // Source import controls
  const [importMode, setImportMode] = useState(() =>
    doc.sourceType === 'local' ? 'local' : doc.sourceType === 'direct' ? 'direct' : 'youtube'
  );
  const [ytInput, setYtInput] = useState(() => (doc.youtubeId ? `https://www.youtube.com/watch?v=${doc.youtubeId}` : ''));
  const [directUrlInput, setDirectUrlInput] = useState(() => doc.directMediaUrl || '');
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [metaNotice, setMetaNotice] = useState('');
  const [availableTracks, setAvailableTracks] = useState([]);
  const [activeTrackLang, setActiveTrackLang] = useState('');
  const [targetLang, setTargetLang] = useState('vi');
  const [isTranslatingLines, setIsTranslatingLines] = useState(false);
  const [isTranscribingLocal, setIsTranscribingLocal] = useState(false);
  const [localBlobUrl, setLocalBlobUrl] = useState('');
  const [localIsAudio, setLocalIsAudio] = useState(false);
  const [isPlayerMounted, setIsPlayerMounted] = useState(() => Boolean(doc.youtubeId));
  const [playbackRate, setPlaybackRate] = useState(1);
  const [localCurrentSec, setLocalCurrentSec] = useState(0);
  const [activeCueId, setActiveCueId] = useState('');
  const localFileObjRef = useRef(null);

  // Library quick picker
  const [libSearch, setLibSearch] = useState('');
  const [libLang, setLibLang] = useState('all');

  // Manual stopwatch for YouTube timestamping
  const [ytTimerSec, setYtTimerSec] = useState(0);
  const [ytTimerRunning, setYtTimerRunning] = useState(false);
  const ytTimerSecRef = useRef(0);
  const sourceTypeRef = useRef(doc.sourceType);
  useEffect(() => { ytTimerSecRef.current = ytTimerSec; }, [ytTimerSec]);
  useEffect(() => { sourceTypeRef.current = doc.sourceType; }, [doc.sourceType]);

  // Bulk transcript paste modal/panel
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [rawPasteText, setRawPasteText] = useState('');
  const [pasteMode, setPasteMode] = useState('replace'); // 'replace' | 'append'

  // Live voice dictation (Web Speech API)
  const [dictationLang, setDictationLang] = useState('en-US');
  const [isDictating, setIsDictating] = useState(false);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef(null);
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  // AI composer state
  const [isAiComposing, setIsAiComposing] = useState(false);
  const [aiError, setAiError] = useState('');

  // Right-hand workspace tabs
  const [activeTab, setActiveTab] = useState('transcript'); // 'transcript' | 'guide' | 'vocab' | 'practice' | 'export'
  const [lineSearch, setLineSearch] = useState('');
  const [compactLines, setCompactLines] = useState(false);
  const [showPhonetic, setShowPhonetic] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [largeReadingFont, setLargeReadingFont] = useState(false);

  // Practice (Cloze + Quiz)
  const [clozeRatio, setClozeRatio] = useState(0.28);
  const [revealedBlanks, setRevealedBlanks] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});

  const mediaRef = useRef(null);
  const ytIframeRef = useRef(null);
  const subtitleFileRef = useRef(null);
  const localMediaFileRef = useRef(null);
  const jsonImportRef = useRef(null);

  const storageBytes = useMemo(() => {
    try {
      return getUtf8ByteLength(JSON.stringify(savedDocs));
    } catch {
      return 0;
    }
  }, [savedDocs]);

  const updateDoc = useCallback((updater) => {
    setDoc((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
    setIsDirty(true);
  }, []);

  // Sync dictation default language with doc language
  useEffect(() => {
    if (doc.lang === 'zh') setDictationLang('zh-CN');
    else if (doc.lang === 'en') setDictationLang('en-US');
  }, [doc.lang]);

  // Register player with Eco/Sleep manager (NEVER hibernate/unmount active video player!)
  useEffect(() => {
    const cleanup = registerSubsystem({
      id: 'video_composer_player',
      name: 'Studio Dịch Thuật & Soạn Thảo Video',
      category: 'media',
      estMemoryMB: 20,
      canHibernate: false,
      routeScope: ['video_composer'],
      initialState: 'active',
    });
    return () => {
      cleanup();
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {}
    };
  }, []);

  // Revoke transient blob URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (localBlobUrl) {
        try {
          URL.revokeObjectURL(localBlobUrl);
        } catch {}
      }
    };
  }, [localBlobUrl]);

  // Lightweight manual stopwatch for YouTube timestamp capture
  useEffect(() => {
    if (!ytTimerRunning) return undefined;
    const id = setInterval(() => {
      setYtTimerSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [ytTimerRunning]);

  // Listen for cross-device vault sync updates
  useEffect(() => {
    const refreshFromStorage = () => {
      setSavedDocs(loadSavedVideoDocs());
    };
    const onStorage = (e) => {
      if (!e || e.key === VIDEO_DOCS_STORAGE_KEY || e.key === null) refreshFromStorage();
    };
    const onVaultUpdated = (ev) => {
      if (ev?.type === 'kids-vault-updated') {
        const kind = ev?.detail?.kind;
        if (kind !== 'cloud_delta' && kind !== 'hydrated') return;
        const keys = ev?.detail?.keys;
        if (Array.isArray(keys) && !keys.includes(VIDEO_DOCS_STORAGE_KEY)) return;
      }
      refreshFromStorage();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('kids-vault-updated', onVaultUpdated);
    window.addEventListener('kids-vault-restored', onVaultUpdated);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('kids-vault-updated', onVaultUpdated);
      window.removeEventListener('kids-vault-restored', onVaultUpdated);
    };
  }, []);

  // Playback speed for local media
  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, localBlobUrl]);

  const getCurrentCaptureSeconds = useCallback(() => {
    if (doc.sourceType === 'local' && mediaRef.current && localBlobUrl) {
      return Math.floor(mediaRef.current.currentTime || 0);
    }
    if (ytTimerSec > 0) return ytTimerSec;
    const last = doc.lines[doc.lines.length - 1];
    return last ? Math.floor((Number(last.startSec) || 0) + 10) : 0;
  }, [doc.sourceType, doc.lines, localBlobUrl, ytTimerSec]);

  const seekPlayerTo = (sec, lineId = '') => {
    const target = Math.max(0, Math.floor(Number(sec) || 0));
    if (lineId) setActiveCueId(lineId);
    if ((doc.sourceType === 'local' && localBlobUrl) || (doc.sourceType === 'direct' && doc.directMediaUrl)) {
      if (mediaRef.current) {
        mediaRef.current.currentTime = target;
        mediaRef.current.play().catch(() => {});
        setLocalCurrentSec(target);
      }
      return;
    }
    if (doc.sourceType === 'youtube' && doc.youtubeId) {
      setYtTimerSec(target);
      if (!isPlayerMounted) {
        setIsPlayerMounted(true);
        markSubsystemActive('video_composer_player', 20);
        setTimeout(() => {
          try {
            ytIframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'seekTo', args: [target, true] }),
              '*'
            );
            ytIframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
              '*'
            );
          } catch {}
        }, 1200);
        return;
      }
      try {
        ytIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [target, true] }),
          'https://www.youtube-nocookie.com'
        );
        ytIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          'https://www.youtube-nocookie.com'
        );
      } catch {}
    }
  };

  const handleSaveDoc = (docOverride = null, silent = false) => {
    const target = docOverride || doc;
    const res = saveVideoDoc(target);
    if (!res.ok) {
      addToast?.(`⚠️ ${res.error}`, 'error');
      return false;
    }
    setDoc(res.doc);
    setSavedDocs(res.docs);
    setIsDirty(false);
    setLastSavedAt(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    if (!silent) {
      addToast?.(
        res.trimmed
          ? '💾 Đã lưu & đồng bộ! (Một bài quá cũ đã được dọn bớt để giữ dung lượng < 440 KB).'
          : '💾 Đã lưu bài soạn & tự động đồng bộ toàn thiết bị!',
        'success'
      );
    }
    return true;
  };

  const handleCreateNew = () => {
    if (isDirty && !window.confirm('Bạn có thay đổi chưa lưu. Tạo bài soạn mới?')) return;
    const fresh = createNewStudyDoc({ title: 'Bài Soạn Video Mới', lang: 'en', sourceType: 'youtube' });
    setDoc(fresh);
    setYtInput('');
    setLocalBlobUrl('');
    setIsPlayerMounted(false);
    setYtTimerSec(0);
    setYtTimerRunning(false);
    setMetaNotice('');
    setAiError('');
    setRevealedBlanks({});
    setQuizAnswers({});
    setIsDirty(false);
    setActiveTab('transcript');
  };

  const handleOpenSavedDoc = (saved) => {
    if (isDirty && saved.id !== doc.id && !window.confirm('Bạn có thay đổi chưa lưu. Mở bài soạn khác?')) return;
    setDoc(createNewStudyDoc(saved));
    setImportMode(saved.sourceType === 'local' ? 'local' : 'youtube');
    setYtInput(saved.youtubeId ? `https://www.youtube.com/watch?v=${saved.youtubeId}` : '');
    if (saved.sourceType !== 'local') setLocalBlobUrl('');
    setIsPlayerMounted(false);
    setYtTimerSec(0);
    setYtTimerRunning(false);
    setMetaNotice('');
    setAiError('');
    setRevealedBlanks({});
    setQuizAnswers({});
    setIsDirty(false);
    setShowDocsDrawer(false);
  };

  const handleLoadDirectMediaUrl = (rawUrl = directUrlInput) => {
    const cleanUrl = extractDirectMediaUrl(rawUrl);
    if (!cleanUrl) {
      addToast?.('⚠️ Vui lòng nhập link HTTPS trực tiếp tới tệp video/audio (.mp4, .webm, .ogg, .mp3, .wav).', 'warning');
      return;
    }
    const isAud = /\.(mp3|wav|m4a|ogg)(?:$|\?)/i.test(cleanUrl);
    const baseName = decodeURIComponent(cleanUrl.split('/').pop()?.split('?')[0] || 'Video Trực Tuyến').replace(/\.[^.]+$/, '');
    setLocalBlobUrl('');
    localFileObjRef.current = null;
    setLocalIsAudio(isAud);
    setLocalCurrentSec(0);
    setAvailableTracks([]);
    updateDoc((prev) => ({
      ...prev,
      sourceType: 'direct',
      directMediaUrl: cleanUrl,
      youtubeId: '',
      localFileName: '',
      title: baseName || prev.title,
    }));
    setMetaNotice('✅ Đã nạp trình phát video trực tiếp! Bạn có thể nạp phụ đề .SRT/.VTT, dán lời thoại hoặc bấm "🎙️ Nghe & Dịch Trực Tiếp" rồi bấm "🌐 Dịch Toàn Bộ".');
    addToast?.(`🎬 Đã mở video trực tiếp: ${baseName}`, 'success');
  };

  const handleFetchYouTubeMeta = async (overrideSourceLang = 'auto', overrideInput = null) => {
    const raw = String(overrideInput ?? ytInput).trim();
    const directUrl = extractDirectMediaUrl(raw);
    if (directUrl) {
      setImportMode('direct');
      setDirectUrlInput(directUrl);
      handleLoadDirectMediaUrl(directUrl);
      return;
    }
    const ytId = extractYouTubeId(raw);
    if (!ytId) {
      addToast?.('⚠️ Vui lòng nhập link YouTube (watch, youtu.be, shorts, live), mã ID 11 ký tự hoặc link video .mp4/.webm.', 'warning');
      return;
    }
    setLoadingMeta(true);
    setMetaNotice('⏳ Đang tải trình phát, trích xuất phụ đề YouTube và tự động dịch song ngữ...');
    // Mount YouTube player immediately so user sees the video right away without blank delay!
    setIsPlayerMounted(true);
    markSubsystemActive('video_composer_player', 20);
    updateDoc((prev) => ({
      ...prev,
      sourceType: 'youtube',
      youtubeId: ytId,
      directMediaUrl: '',
      localFileName: '',
    }));

    try {
      const res = await apiRequest('/api/v1/video/extract', {
        method: 'POST',
        timeoutMs: 25000,
        body: JSON.stringify({
          urlOrId: ytId,
          sourceLang: overrideSourceLang || 'auto',
          targetLang,
        }),
      });
      const data = res?.data?.data || res?.data || res;
      const extracted = Array.isArray(data?.lines)
        ? data.lines.map((ln, idx) =>
            createEmptyLine(Number(ln.startSec) || 0, {
              id: `yt_${ytId}_${idx}_${Date.now().toString(36)}`,
              endSec: ln.endSec != null ? Number(ln.endSec) : null,
              text: String(ln.text || ''),
              phonetic: String(ln.phonetic || ''),
              translation: String(ln.translation || ''),
              note:
                data?.captionSource === 'description_chapters'
                  ? 'Phân đoạn trích từ mô tả video'
                  : data?.captionSource === 'metadata_only'
                  ? 'Trích từ tiêu đề/mô tả video'
                  : '',
            })
          )
        : [];

      const detectedDocLang = data?.detectedLang === 'zh' ? 'zh' : 'en';
      setAvailableTracks(Array.isArray(data?.availableTracks) ? data.availableTracks : []);
      setActiveTrackLang(data?.activeTrack?.languageCode || '');
      if (extracted[0]?.id) setActiveCueId(extracted[0].id);

      let nextDocSnapshot = null;
      setDoc((prev) => {
        nextDocSnapshot = {
          ...prev,
          sourceType: 'youtube',
          youtubeId: ytId,
          directMediaUrl: '',
          localFileName: '',
          lang: detectedDocLang,
          title: data?.title || prev.title,
          channel: data?.authorName || prev.channel,
          summary:
            data?.titleTranslated && data?.title
              ? `🎬 ${data.title} — Dịch nghĩa: ${data.titleTranslated}`
              : prev.summary,
          lines: extracted.length > 0 ? extracted : prev.lines,
        };
        return nextDocSnapshot;
      });
      setIsDirty(true);
      setActiveTab('transcript');
      setMetaNotice(
        data?.captionsNote ||
          `✅ Đã trích xuất & dịch xong ${extracted.length} dòng phụ đề song ngữ!`
      );
      addToast?.(
        extracted.length > 0
          ? `🎬 Đã nạp & dịch tự động ${extracted.length} dòng phụ đề từ video "${data?.title || ytId}"!`
          : `🎬 Đã nạp video: ${data?.title || ytId}`,
        'success'
      );
      if (nextDocSnapshot && extracted.length > 0) {
        setTimeout(() => handleSaveDoc(nextDocSnapshot, true), 250);
      }
    } catch (err) {
      // Fallback: still call lightweight metadata endpoint & mount player so NEVER blank!
      try {
        const metaRes = await apiRequest(`/api/v1/video/metadata?id=${encodeURIComponent(ytId)}`, { timeoutMs: 6000 });
        const metaData = metaRes?.data?.data || metaRes?.data || metaRes;
        updateDoc((prev) => ({
          ...prev,
          sourceType: 'youtube',
          youtubeId: ytId,
          title: metaData?.title || prev.title,
          channel: metaData?.authorName || prev.channel,
          lines:
            prev.lines.length > 0
              ? prev.lines
              : [createEmptyLine(0, { text: metaData?.title || `Video YouTube (${ytId})`, note: 'Tiêu đề video — bấm Dịch Toàn Bộ hoặc dán phụ đề để bổ sung' })],
        }));
      } catch {
        updateDoc((prev) => ({ ...prev, sourceType: 'youtube', youtubeId: ytId }));
      }
      setIsPlayerMounted(true);
      setMetaNotice(
        err?.message ||
          'Đã mở trình phát YouTube. Hệ thống chưa trích được phụ đề đóng từ video này — bạn có thể bấm "🎙️ Nghe & Dịch Trực Tiếp", nạp file .SRT/.VTT hoặc dán lời thoại rồi bấm "🌐 Dịch Toàn Bộ".'
      );
      addToast?.(`⚠️ ${err?.message || 'Đã mở video, mời dùng Dịch Trực Tiếp hoặc nạp SRT'}`, 'warning');
    } finally {
      setLoadingMeta(false);
    }
  };

  const handleTranslateAllLines = async (forceOverwrite = false) => {
    const targets = doc.lines.filter((l) => l.text.trim().length > 0 && (forceOverwrite || !l.translation.trim()));
    if (targets.length === 0) {
      addToast?.(
        doc.lines.length === 0
          ? '⚠️ Chưa có dòng lời thoại nào để dịch. Hãy nhập video YouTube, nạp .SRT hoặc thu âm trước!'
          : '✅ Toàn bộ các dòng đều đã có bản dịch! Giữ nút "Dịch lại tất cả" nếu muốn dịch sang ngôn ngữ khác.',
        'info'
      );
      return;
    }
    setIsTranslatingLines(true);
    try {
      const res = await apiRequest('/api/v1/video/translate', {
        method: 'POST',
        timeoutMs: 25000,
        body: JSON.stringify({
          sourceLang: doc.lang === 'zh' ? 'zh' : doc.lang === 'en' ? 'en' : 'auto',
          targetLang,
          lines: targets.map((l) => ({
            id: l.id,
            startSec: l.startSec,
            text: l.text,
            phonetic: forceOverwrite ? '' : l.phonetic,
            translation: forceOverwrite ? '' : l.translation,
          })),
        }),
      });
      const data = res?.data?.data || res?.data || res;
      const mapById = new Map((data?.lines || []).map((item) => [item.id, item]));
      let updatedSnapshot = null;
      setDoc((prev) => {
        updatedSnapshot = {
          ...prev,
          lines: prev.lines.map((ln) => {
            const hit = mapById.get(ln.id);
            if (!hit) return ln;
            return {
              ...ln,
              translation: hit.translation || ln.translation,
              phonetic: hit.phonetic || ln.phonetic,
            };
          }),
        };
        return updatedSnapshot;
      });
      setIsDirty(true);
      addToast?.(`🌐 Đã dịch song ngữ xong ${targets.length} dòng sang ${targetLang === 'vi' ? 'Tiếng Việt' : targetLang.toUpperCase()}!`, 'success');
      if (updatedSnapshot) setTimeout(() => handleSaveDoc(updatedSnapshot, true), 200);
    } catch (err) {
      addToast?.(`⚠️ Lỗi dịch phụ đề: ${err?.message || 'Không thể kết nối máy chủ dịch'}`, 'error');
    } finally {
      setIsTranslatingLines(false);
    }
  };

  const handleTranscribeLocalMedia = async () => {
    const file = localFileObjRef.current;
    if (!file) {
      addToast?.('⚠️ Hãy chọn tệp video/audio từ máy trước khi tách lời thoại AI.', 'warning');
      return;
    }
    setIsTranscribingLocal(true);
    setMetaNotice('🎙️ Đang giải mã rãnh âm thanh (16kHz mono WAV) và nhờ AI Whisper tách lời + dịch song ngữ...');
    try {
      const { chunks, totalSec, truncated } = await extractWavChunksFromMediaFile(file, {
        maxDurationSec: 90,
        chunkSec: 30,
      });
      const collected = [];
      for (let i = 0; i < chunks.length; i += 1) {
        setMetaNotice(`🤖 AI Whisper đang nghe & dịch đoạn ${i + 1}/${chunks.length} (${totalSec}s âm thanh)...`);
        const res = await apiRequest('/api/v1/video/transcribe', {
          method: 'POST',
          timeoutMs: 35000,
          body: JSON.stringify({
            audioBase64: chunks[i].audioBase64,
            offsetSec: chunks[i].offsetSec,
            targetLang,
          }),
        });
        const data = res?.data?.data || res?.data || res;
        (data?.lines || []).forEach((ln, idx) => {
          collected.push(
            createEmptyLine(Number(ln.startSec) || chunks[i].offsetSec, {
              id: `wh_${i}_${idx}_${Date.now().toString(36)}`,
              endSec: ln.endSec != null ? Number(ln.endSec) : null,
              text: String(ln.text || ''),
              phonetic: String(ln.phonetic || ''),
              translation: String(ln.translation || ''),
              note: 'AI Whisper tự động tách lời từ video',
            })
          );
        });
      }
      if (collected.length === 0) {
        setMetaNotice('⚠️ Không phát hiện giọng nói rõ trong tệp video này. Bạn có thể nạp file .SRT/.VTT hoặc bật micro thu âm trực tiếp.');
        addToast?.('⚠️ Không tìm thấy lời nói rõ trong âm thanh video.', 'warning');
        return;
      }
      updateDoc((prev) => ({ ...prev, lines: collected }));
      setActiveCueId(collected[0].id);
      setActiveTab('transcript');
      setMetaNotice(
        `✅ AI Whisper đã tách & dịch thành công ${collected.length} câu từ video cục bộ${truncated ? ' (90 giây đầu — video dài hơn có thể nạp .SRT để xem đủ 100%)' : ''}!`
      );
      addToast?.(`✨ Đã tự động tách lời & dịch ${collected.length} dòng từ video!`, 'success');
    } catch (err) {
      const msg = err?.message || 'Không thể tách lời tự động trên môi trường này.';
      setMetaNotice(`ℹ️ ${msg} Bạn có thể bấm "🎙️ Thu âm & Dịch trực tiếp" khi phát video hoặc nạp file .SRT/.VTT.`);
      addToast?.(`⚠️ ${msg}`, 'warning');
    } finally {
      setIsTranscribingLocal(false);
    }
  };

  const handleSelectLocalMedia = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localBlobUrl) {
      try {
        URL.revokeObjectURL(localBlobUrl);
      } catch {}
    }
    localFileObjRef.current = file;
    const blobUrl = URL.createObjectURL(file);
    setLocalBlobUrl(blobUrl);
    setLocalIsAudio(file.type.startsWith('audio/'));
    setLocalCurrentSec(0);
    setAvailableTracks([]);
    const cleanName = file.name.replace(/\.[^.]+$/, '');
    updateDoc((prev) => ({
      ...prev,
      sourceType: 'local',
      localFileName: file.name,
      youtubeId: '',
      directMediaUrl: '',
      title: prev.title === 'Bài Soạn Video Mới' || prev.title === 'Bài Soạn Video Song Ngữ Đầu Tiên' ? cleanName : prev.title,
    }));
    setMetaNotice('✅ Đã mở trình phát video/audio cục bộ! Bấm "🤖 AI Tách Lời & Dịch Video Này" bên dưới khung phát, hoặc nạp file .SRT/.VTT để xem phụ đề song ngữ chạy khớp từng giây.');
    addToast?.(`📁 Đã mở tệp cục bộ: ${file.name}`, 'success');
    e.target.value = '';
  };

  const handleImportFromLibrary = (video) => {
    if (isDirty && !window.confirm('Thay thế bài đang soạn bằng bài mẫu từ kho 100 video?')) return;
    const loaded = createStudyDocFromLibraryVideo(video);
    setDoc(loaded);
    setImportMode('youtube');
    setYtInput(`https://www.youtube.com/watch?v=${video.youtubeId}`);
    setLocalBlobUrl('');
    setIsPlayerMounted(true);
    markSubsystemActive('video_composer_player', 20);
    setYtTimerSec(0);
    setYtTimerRunning(false);
    setMetaNotice('Đã nạp sẵn tóm tắt, mục tiêu, ý chính, mẫu câu và từ vựng của video. Bấm "Tải & Dịch Video Ngay" nếu muốn tự động lấy toàn bộ phụ đề gốc từ YouTube!');
    setIsDirty(true);
    addToast?.(`✨ Đã nạp "${video.title}" vào Studio Dịch Thuật Video!`, 'success');
    if (loaded.lines?.[0]?.id) setActiveCueId(loaded.lines[0].id);
  };

  const handleApplyPastedTranscript = () => {
    const parsed = parseTranscriptText(rawPasteText);
    if (parsed.length === 0) {
      addToast?.('⚠️ Chưa có nội dung văn bản hợp lệ để tách dòng.', 'warning');
      return;
    }
    updateDoc((prev) => ({
      ...prev,
      lines: pasteMode === 'append' ? [...prev.lines, ...parsed] : parsed,
    }));
    setRawPasteText('');
    setShowPastePanel(false);
    setActiveTab('transcript');
    addToast?.(`📝 Đã tách thành công ${parsed.length} dòng có mốc thời gian!`, 'success');
  };

  const handleUploadSubtitleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const parsed = parseTranscriptText(content);
      if (parsed.length === 0) {
        addToast?.('⚠️ Không đọc được dòng phụ đề nào từ tệp này.', 'warning');
        return;
      }
      updateDoc((prev) => ({
        ...prev,
        lines: pasteMode === 'append' ? [...prev.lines, ...parsed] : parsed,
      }));
      setShowPastePanel(false);
      setActiveTab('transcript');
      addToast?.(`📄 Đã nhập ${parsed.length} dòng từ ${file.name}!`, 'success');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const toggleDictation = () => {
    if (isDictating) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsDictating(false);
      setInterimText('');
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      addToast?.('⚠️ Trình duyệt hiện tại không hỗ trợ Web Speech API. Hãy dùng Chrome/Edge/Cốc Cốc mới nhất.', 'warning');
      return;
    }
    try {
      stopSpeaking();
      const rec = new Ctor();
      rec.lang = dictationLang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            const cleaned = transcript.trim();
            if (cleaned) {
              const sec =
                (sourceTypeRef.current === 'local' || sourceTypeRef.current === 'direct') && mediaRef.current
                  ? Math.floor(mediaRef.current.currentTime || 0)
                  : ytTimerSecRef.current;
              const newLine = createEmptyLine(sec, { text: cleaned, note: `Thu âm trực tiếp (${dictationLang})` });
              updateDoc((prev) => ({
                ...prev,
                lines: [...prev.lines, newLine],
              }));
              setActiveCueId(newLine.id);
              // Automatically translate each newly captured line into target language!
              apiRequest('/api/v1/video/translate', {
                method: 'POST',
                timeoutMs: 8000,
                body: JSON.stringify({
                  sourceLang: dictationLang.startsWith('zh') ? 'zh' : dictationLang.startsWith('vi') ? 'vi' : 'en',
                  targetLang,
                  lines: [{ id: newLine.id, startSec: sec, text: cleaned }],
                }),
              })
                .then((trRes) => {
                  const trData = trRes?.data?.data || trRes?.data || trRes;
                  const hit = trData?.lines?.[0];
                  if (hit?.translation) {
                    setDoc((prev) => ({
                      ...prev,
                      lines: prev.lines.map((item) =>
                        item.id === newLine.id
                          ? { ...item, translation: hit.translation, phonetic: hit.phonetic || item.phonetic }
                          : item
                      ),
                    }));
                  }
                })
                .catch(() => {});
            }
          } else {
            interim += transcript;
          }
        }
        setInterimText(interim.trim());
      };
      rec.onerror = (ev) => {
        if (ev.error !== 'no-speech') {
          addToast?.(`⚠️ Lỗi nhận diện giọng nói: ${ev.error}`, 'warning');
        }
      };
      rec.onend = () => {
        setIsDictating(false);
        setInterimText('');
      };
      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
      addToast?.(`🎙️ Đang thu âm chuyển chữ (${dictationLang})...`, 'info');
    } catch (err) {
      addToast?.(`⚠️ Không thể bật micro: ${err?.message || 'Lỗi quyền truy cập'}`, 'error');
    }
  };

  const handleAiCompose = async () => {
    const hasLines = doc.lines.some((l) => l.text.trim().length > 0);
    if (!hasLines && !doc.summary.trim() && !doc.personalNotes.trim()) {
      addToast?.('⚠️ Hãy dán transcript/phụ đề, thu âm hoặc thêm ít nhất 1 dòng câu gốc trước khi nhờ AI soạn bài!', 'warning');
      return;
    }
    setIsAiComposing(true);
    setAiError('');
    try {
      const sampleLines = doc.lines.slice(0, 45).map((l, idx) => ({
        index: idx,
        time: formatTimestamp(l.startSec),
        text: l.text.trim().slice(0, 320),
      }));
      const langDesc = doc.lang === 'zh' ? 'Tiếng Trung (kèm Pinyin có dấu thanh và âm Hán-Việt)' : doc.lang === 'bilingual' ? 'Song ngữ Anh – Trung' : 'Tiếng Anh (kèm phiên âm IPA chuẩn)';
      const userPrompt = [
        `Hãy biên soạn giáo trình học ${langDesc} siêu chi tiết TỪ ĐÚNG NỘI DUNG DƯỚI ĐÂY (không bịa lời thoại mới).`,
        `Tiêu đề video: ${doc.title}`,
        doc.channel ? `Kênh: ${doc.channel}` : '',
        doc.summary ? `Tóm tắt hiện có: ${doc.summary}` : '',
        sampleLines.length > 0
          ? `Danh sách ${sampleLines.length} dòng transcript (giữ đúng index khi điền phonetic/translation/note):\n${JSON.stringify(sampleLines)}`
          : `Ghi chú gốc:\n${doc.personalNotes.slice(0, 4000)}`,
        'Yêu cầu trích xuất thêm 6–12 từ vựng quan trọng nhất, 2–5 cấu trúc ngữ pháp/cụm hay và 4 câu hỏi trắc nghiệm 4 đáp án.',
      ]
        .filter(Boolean)
        .join('\n\n')
        .slice(0, 11500);

      const res = await apiRequest('/api/ai/chat', {
        method: 'POST',
        timeoutMs: 45000,
        body: JSON.stringify({
          mode: 'video_study',
          maxTokens: 2600,
          temperature: 0.25,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });

      const aiPayload = res?.data || res;
      const parsed = parseAiStudyGuideJson(aiPayload?.reply || '');
      if (!parsed) {
        setAiError('AI đã phản hồi nhưng chưa đúng định dạng JSON chuẩn. Bạn có thể bấm thử lại hoặc sao chép từ ghi chú.');
        addToast?.('⚠️ Phản hồi AI chưa đúng cấu trúc JSON, vui lòng thử lại.', 'warning');
        return;
      }

      const aiLinesMap = new Map(
        (Array.isArray(parsed.lines) ? parsed.lines : [])
          .filter((item) => item && typeof item.index === 'number')
          .map((item) => [item.index, item])
      );

      let mergedDoc = null;
      setDoc((prev) => {
        const nextLines = prev.lines.map((ln, idx) => {
          const hit = aiLinesMap.get(idx);
          if (!hit) return ln;
          return {
            ...ln,
            phonetic: ln.phonetic?.trim() ? ln.phonetic : String(hit.phonetic || ''),
            translation: ln.translation?.trim() ? ln.translation : String(hit.translation || ''),
            note: ln.note?.trim() ? ln.note : String(hit.note || ''),
          };
        });
        const existingWords = new Set(prev.vocabulary.map((v) => v.word.trim().toLowerCase()));
        const addedVocab = (Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [])
          .filter((v) => v?.word && !existingWords.has(String(v.word).trim().toLowerCase()))
          .map((v) => ({
            word: String(v.word || ''),
            phonetic: String(v.phonetic || ''),
            pos: String(v.pos || ''),
            meaning: String(v.meaning || ''),
            example: String(v.example || ''),
          }));
        const existingPatterns = new Set(prev.grammar.map((g) => g.pattern.trim().toLowerCase()));
        const addedGrammar = (Array.isArray(parsed.grammar) ? parsed.grammar : [])
          .filter((g) => g?.pattern && !existingPatterns.has(String(g.pattern).trim().toLowerCase()))
          .map((g) => ({
            pattern: String(g.pattern || ''),
            meaning: String(g.meaning || ''),
            explanation: String(g.explanation || ''),
            example: String(g.example || ''),
          }));
        const addedQuiz = (Array.isArray(parsed.quiz) ? parsed.quiz : [])
          .filter((q) => q?.question && Array.isArray(q.options) && q.options.length >= 2)
          .map((q) => ({
            question: String(q.question || ''),
            options: q.options.slice(0, 4).map((o) => String(o || '')),
            answerIndex: Math.max(0, Math.min(3, Number(q.answerIndex) || 0)),
            explanation: String(q.explanation || ''),
          }));

        mergedDoc = {
          ...prev,
          summary: String(parsed.summary || '').trim() || prev.summary,
          objectives:
            Array.isArray(parsed.objectives) && parsed.objectives.length > 0
              ? parsed.objectives.map((s) => String(s))
              : prev.objectives,
          keyPoints:
            Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0
              ? parsed.keyPoints.map((s) => String(s))
              : prev.keyPoints,
          lines: nextLines,
          vocabulary: [...prev.vocabulary, ...addedVocab],
          grammar: [...prev.grammar, ...addedGrammar],
          quiz: addedQuiz.length > 0 ? addedQuiz : prev.quiz,
        };
        return mergedDoc;
      });

      setIsDirty(true);
      setQuizAnswers({});
      setActiveTab('guide');
      addToast?.(
        `✨ AI đã soạn xong giáo trình (${aiPayload?.model ? aiPayload.model.split('/').pop() : 'Workers AI'})!`,
        'success'
      );
      if (mergedDoc) {
        setTimeout(() => handleSaveDoc(mergedDoc, true), 200);
      }
    } catch (err) {
      const msg = err?.message || 'Không thể kết nối Workers AI.';
      setAiError(msg);
      addToast?.(`⚠️ ${msg}`, 'error');
    } finally {
      setIsAiComposing(false);
    }
  };

  // Speech helpers using nativeSpeechEngine (respects user's Hanoi male Vietnamese voice!)
  const speakOriginal = (text, forcedLang = null) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const isZh = forcedLang === 'zh' || (doc.lang === 'zh' && !forcedLang) || /[\u4e00-\u9fff]/.test(clean);
    if (isZh) {
      speakChineseWord(clean, '', { bilingual: false, slow: false });
    } else {
      speakWord(clean, { repeat: 1 });
    }
  };

  const speakPair = (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const isZh = doc.lang === 'zh' || /[\u4e00-\u9fff]/.test(clean);
    if (isZh) {
      speakChineseWord(clean, '', { bilingual: false });
    } else {
      speakWord(clean);
    }
  };

  // Line CRUD helpers
  const updateLine = (lineId, patch) => {
    updateDoc((prev) => ({
      ...prev,
      lines: prev.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
    }));
  };

  const addLineAtNow = () => {
    const sec = getCurrentCaptureSeconds();
    updateDoc((prev) => ({
      ...prev,
      lines: [...prev.lines, createEmptyLine(sec)],
    }));
    setActiveTab('transcript');
  };

  const removeLine = (lineId) => {
    updateDoc((prev) => ({
      ...prev,
      lines: prev.lines.filter((l) => l.id !== lineId),
    }));
  };

  const moveLine = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= doc.lines.length) return;
    updateDoc((prev) => {
      const copy = [...prev.lines];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, lines: copy };
    });
  };

  // Filtered library picker
  const libraryMatches = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return VIDEO_LESSONS_DATABASE.filter((v) => {
      if (libLang !== 'all' && v.lang !== libLang) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        v.level.toLowerCase().includes(q)
      );
    }).slice(0, 24);
  }, [libSearch, libLang]);

  const filteredSavedDocs = useMemo(() => {
    const q = docsSearch.trim().toLowerCase();
    return savedDocs.filter((d) => {
      if (docsLangFilter !== 'all' && d.lang !== docsLangFilter) return false;
      if (!q) return true;
      return (d.title || '').toLowerCase().includes(q) || (d.channel || '').toLowerCase().includes(q);
    });
  }, [savedDocs, docsSearch, docsLangFilter]);

  const visibleLines = useMemo(() => {
    const q = lineSearch.trim().toLowerCase();
    if (!q) return doc.lines.map((ln, idx) => ({ ln, idx }));
    return doc.lines
      .map((ln, idx) => ({ ln, idx }))
      .filter(
        ({ ln }) =>
          ln.text.toLowerCase().includes(q) ||
          ln.translation.toLowerCase().includes(q) ||
          ln.phonetic.toLowerCase().includes(q)
      );
  }, [doc.lines, lineSearch]);

  const handleImportJsonDoc = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = createNewStudyDoc({ ...parsed, id: undefined });
        setDoc(imported);
        setYtInput(imported.youtubeId ? `https://www.youtube.com/watch?v=${imported.youtubeId}` : '');
        setLocalBlobUrl('');
        setIsPlayerMounted(false);
        setIsDirty(true);
        addToast?.(`📥 Đã nhập bài soạn "${imported.title}"!`, 'success');
      } catch {
        addToast?.('⚠️ File JSON không hợp lệ.', 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const quizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    doc.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] !== undefined) {
        answered += 1;
        if (quizAnswers[idx] === q.answerIndex) correct += 1;
      }
    });
    return { correct, answered, total: doc.quiz.length };
  }, [doc.quiz, quizAnswers]);

  const activeCue = useMemo(() => {
    if (!doc.lines.length) return null;
    if (doc.sourceType === 'local' || doc.sourceType === 'direct') {
      const current = localCurrentSec;
      const synced = [...doc.lines]
        .sort((a, b) => (Number(a.startSec) || 0) - (Number(b.startSec) || 0))
        .reduce((best, ln) => ((Number(ln.startSec) || 0) <= current + 0.5 ? ln : best), null);
      if (synced) return synced;
    }
    if (activeCueId) {
      const byId = doc.lines.find((l) => l.id === activeCueId);
      if (byId) return byId;
    }
    return doc.lines[0] || null;
  }, [doc.lines, doc.sourceType, localCurrentSec, activeCueId]);

  const markdownPreview = useMemo(() => exportStudyDocToMarkdown(doc), [doc]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Studio Header */}
      <div className="rounded-3xl border border-fuchsia-500/35 bg-gradient-to-br from-slate-900/95 via-indigo-950/80 to-slate-950/95 p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/35 text-fuchsia-200 text-[11px] font-black">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>DỊCH THUẬT VIDEO AI &amp; PHỤ ĐỀ SONG NGỮ • ANH – TRUNG – VIỆT</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white font-heading">
              🎬 Dịch Thuật Video Tự Động &amp; Soạn Giáo Trình Song Ngữ AI
            </h1>
            <p className="text-xs text-slate-300">
              Dán link YouTube/Shorts, link MP4 trực tiếp, tải video từ máy hoặc chọn 100 Video HD → tự động trích xuất phụ đề, dịch song ngữ Anh–Trung–Việt, hiện Pinyin/IPA &amp; phụ đề đôi ngay trên trình phát!
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 shrink-0">
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('video_academy')}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kho 100 Video</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowDocsDrawer((v) => !v)}
              className="px-3 py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-100 hover:bg-indigo-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Bài đã soạn ({savedDocs.length})</span>
            </button>
            <button
              type="button"
              onClick={handleCreateNew}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Bài mới</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveDoc()}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg cursor-pointer transition ${
                isDirty
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:brightness-110'
                  : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isDirty ? 'Lưu ngay • Chưa lưu' : lastSavedAt ? `Đã lưu ${lastSavedAt}` : 'Lưu & Đồng bộ'}</span>
            </button>
          </div>
        </div>

        {/* Saved Docs Drawer (Collapsible) */}
        {showDocsDrawer && (
          <div className="rounded-2xl border border-indigo-400/35 bg-slate-950/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
                <FolderOpen className="h-4 w-4" />
                Thư Viện Bài Đã Soạn ({savedDocs.length} bài • {(storageBytes / 1024).toFixed(1)} / {Math.round(MAX_STORAGE_BYTES / 1024)} KB đồng bộ đám mây)
              </h2>
              <button
                type="button"
                onClick={() => setShowDocsDrawer(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Đóng danh sách bài đã soạn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docsSearch}
                  onChange={(e) => setDocsSearch(e.target.value)}
                  placeholder="Tìm bài đã soạn..."
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <select
                value={docsLangFilter}
                onChange={(e) => setDocsLangFilter(e.target.value)}
                className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
              >
                <option value="all">Mọi ngôn ngữ</option>
                <option value="en">🇬🇧 Tiếng Anh</option>
                <option value="zh">🇨🇳 Tiếng Trung</option>
                <option value="bilingual">🌐 Song ngữ</option>
              </select>
            </div>
            {filteredSavedDocs.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-4">Chưa có bài soạn nào được lưu.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                {filteredSavedDocs.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition ${
                      item.id === doc.id
                        ? 'border-cyan-400 bg-cyan-950/35'
                        : 'border-white/10 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSavedDoc(item)}
                      className="text-left space-y-1 cursor-pointer"
                    >
                      <div className="text-xs font-black text-white line-clamp-2">{item.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {item.lang === 'zh' ? '🇨🇳 Trung' : item.lang === 'bilingual' ? '🌐 Song ngữ' : '🇬🇧 Anh'} •{' '}
                        {item.lines?.length || 0} dòng • {item.vocabulary?.length || 0} từ
                      </div>
                    </button>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{new Date(item.updatedAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const dup = duplicateVideoDoc(item.id);
                            if (dup.ok) {
                              setSavedDocs(dup.docs);
                              addToast?.('📄 Đã nhân bản bài soạn.', 'info');
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-cyan-300 cursor-pointer"
                          title="Nhân bản"
                        >
                          <Files className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Xóa bài soạn "${item.title}"?`)) {
                              const next = deleteVideoDoc(item.id);
                              setSavedDocs(next);
                              addToast?.('🗑️ Đã xóa bài soạn.', 'info');
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Source Import Strip (Strictly Even 4-Mode Grid!) */}
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-3.5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'youtube', icon: Link2, label: 'Link YouTube / Shorts' },
              { id: 'local', icon: Upload, label: 'Video / Audio từ máy' },
              { id: 'direct', icon: Globe, label: 'Link MP4 / WebM' },
              { id: 'library', icon: Library, label: 'Kho 100 Video HD' },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setImportMode(m.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    importMode === m.id
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'bg-slate-900 text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </button>
              );
            })}
          </div>

          {importMode === 'youtube' && (
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFetchYouTubeMeta('auto');
                  }}
                  placeholder="Dán link YouTube (youtube.com/watch?v=..., youtu.be/..., shorts/...) hoặc mã 11 ký tự..."
                  className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-amber-200 shrink-0"
                  aria-label="Ngôn ngữ đích dịch video"
                >
                  <option value="vi">🇻🇳 Dịch sang Việt</option>
                  <option value="en">🇬🇧 Dịch sang Anh</option>
                  <option value="zh">🇨🇳 Dịch sang Trung</option>
                </select>
                <button
                  type="button"
                  disabled={loadingMeta}
                  onClick={() => handleFetchYouTubeMeta('auto')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0 shadow-lg"
                >
                  {loadingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
                  <span>{loadingMeta ? 'Đang tải & dịch...' : 'Tải & Dịch Video Ngay'}</span>
                </button>
              </div>
              {availableTracks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-bold flex items-center gap-1">
                    <Subtitles className="h-3.5 w-3.5 text-cyan-300" />
                    Phụ đề gốc trên YouTube:
                  </span>
                  {availableTracks.slice(0, 8).map((tk) => (
                    <button
                      key={`${tk.languageCode}_${tk.kind}`}
                      type="button"
                      disabled={loadingMeta}
                      onClick={() => handleFetchYouTubeMeta(tk.languageCode)}
                      className={`px-2 py-0.5 rounded-lg border font-bold cursor-pointer transition ${
                        activeTrackLang === tk.languageCode
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900 border-white/10 text-slate-300 hover:border-cyan-400/50'
                      }`}
                    >
                      {tk.name} {tk.kind === 'asr' ? '(Auto)' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {importMode === 'direct' && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={directUrlInput}
                onChange={(e) => setDirectUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLoadDirectMediaUrl();
                }}
                placeholder="Dán link video trực tiếp HTTPS (https://.../lesson.mp4, .webm, .mp3)..."
                className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleLoadDirectMediaUrl()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Mở &amp; Phát Video</span>
              </button>
            </div>
          )}

          {importMode === 'local' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={localMediaFileRef}
                type="file"
                accept="video/*,audio/*"
                onChange={handleSelectLocalMedia}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => localMediaFileRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Chọn MP4 / WebM / MOV / MP3 từ máy</span>
              </button>
              {localBlobUrl && (
                <button
                  type="button"
                  disabled={isTranscribingLocal}
                  onClick={handleTranscribeLocalMedia}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow"
                >
                  {isTranscribingLocal ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>{isTranscribingLocal ? 'AI đang tách lời & dịch...' : '🤖 AI Tự Động Tách Lời & Dịch Video Này'}</span>
                </button>
              )}
              <span className="text-xs text-slate-300">
                {doc.localFileName ? `Đang mở: ${doc.localFileName}` : 'Hỗ trợ phát cục bộ 0.5x–2.0x + AI Whisper tách lời & dịch tức thì.'}
              </span>
            </div>
          )}

          {importMode === 'library' && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={libSearch}
                  onChange={(e) => setLibSearch(e.target.value)}
                  placeholder="Tìm trong 100 video (IPA, IELTS, Pinyin, HSK 3.0, Lucy, Grace...)"
                  className="flex-1 min-w-[200px] rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
                <select
                  value={libLang}
                  onChange={(e) => setLibLang(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">Tất cả (100)</option>
                  <option value="en">🇬🇧 Tiếng Anh (50)</option>
                  <option value="zh">🇨🇳 Tiếng Trung (50)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                {libraryMatches.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleImportFromLibrary(v)}
                    className="text-left flex items-center gap-2 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/50 transition cursor-pointer"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${v.youtubeId}/default.jpg`}
                      alt={v.title}
                      loading="lazy"
                      className="w-14 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white line-clamp-2">{v.title}</div>
                      <div className="text-[10px] text-cyan-300 truncate">{v.lang === 'zh' ? '🇨🇳' : '🇬🇧'} {v.channel}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {metaNotice && (
            <div className="rounded-xl bg-cyan-950/40 border border-cyan-400/30 px-3 py-2 text-[11px] text-cyan-100 flex items-start gap-2">
              <AlertCircle className="h-3.5 w-3.5 text-cyan-300 shrink-0 mt-0.5" />
              <span>{metaNotice}</span>
            </div>
          )}

          {/* Document Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
            <input
              type="text"
              value={doc.title}
              onChange={(e) => updateDoc({ title: e.target.value })}
              placeholder="Tiêu đề bài soạn..."
              className="sm:col-span-2 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
            />
            <select
              value={doc.lang}
              onChange={(e) => updateDoc({ lang: e.target.value })}
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            >
              <option value="en">🇬🇧 Tiếng Anh</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
              <option value="bilingual">🌐 Song ngữ Anh – Trung</option>
            </select>
            <input
              type="text"
              value={doc.level}
              onChange={(e) => updateDoc({ level: e.target.value })}
              placeholder="Trình độ (VD: B1, HSK 3...)"
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: Sticky Player + Capture + AI Actions */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-3">
          <div className="rounded-3xl border border-white/10 bg-slate-950/90 overflow-hidden shadow-xl">
            <div className="relative aspect-video bg-slate-900 flex items-center justify-center">
              {doc.sourceType === 'direct' && doc.directMediaUrl ? (
                localIsAudio ? (
                  <div className="w-full p-6 text-center space-y-3">
                    <div className="text-3xl">🎧</div>
                    <div className="text-xs font-bold text-white truncate">{doc.title}</div>
                    <audio
                      ref={mediaRef}
                      src={doc.directMediaUrl}
                      controls
                      onTimeUpdate={(e) => setLocalCurrentSec(Math.floor(e.currentTarget.currentTime || 0))}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <video
                    ref={mediaRef}
                    src={doc.directMediaUrl}
                    controls
                    playsInline
                    onTimeUpdate={(e) => setLocalCurrentSec(Math.floor(e.currentTarget.currentTime || 0))}
                    className="w-full h-full bg-black"
                  />
                )
              ) : doc.sourceType === 'local' ? (
                localBlobUrl ? (
                  localIsAudio ? (
                    <div className="w-full p-6 text-center space-y-3">
                      <div className="text-3xl">🎧</div>
                      <div className="text-xs font-bold text-white truncate">{doc.localFileName}</div>
                      <audio
                        ref={mediaRef}
                        src={localBlobUrl}
                        controls
                        onTimeUpdate={(e) => setLocalCurrentSec(Math.floor(e.currentTarget.currentTime || 0))}
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <video
                      ref={mediaRef}
                      src={localBlobUrl}
                      controls
                      playsInline
                      onTimeUpdate={(e) => setLocalCurrentSec(Math.floor(e.currentTarget.currentTime || 0))}
                      className="w-full h-full bg-black"
                    />
                  )
                ) : (
                  <div className="p-6 text-center space-y-2">
                    <div className="text-xs text-slate-300">
                      Bài soạn này gắn tệp cục bộ: <strong>{doc.localFileName || 'Chưa chọn'}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => localMediaFileRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold cursor-pointer"
                    >
                      Chọn lại tệp trên máy để phát
                    </button>
                  </div>
                )
              ) : doc.youtubeId ? (
                isPlayerMounted ? (
                  <iframe
                    ref={ytIframeRef}
                    key={doc.youtubeId}
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${doc.youtubeId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window !== 'undefined' && window.location?.origin ? `&origin=${encodeURIComponent(window.location.origin)}` : ''}`}
                    title={doc.title}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayerMounted(true);
                      markSubsystemActive('video_composer_player', 20);
                    }}
                    className="group relative w-full h-full flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${doc.youtubeId}/hqdefault.jpg`}
                      alt={doc.title}
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition"
                    />
                    <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 text-white shadow-xl group-hover:scale-110 transition">
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    </span>
                  </button>
                )
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 space-y-1">
                  <div className="text-2xl">🎬</div>
                  <div>Dán link YouTube, link MP4, chọn 100 Video HD hoặc mở tệp video từ máy để dịch tự động ngay!</div>
                </div>
              )}
            </div>

            {/* LIVE SYNCED DUAL-SUBTITLE CINEMA BAR */}
            {activeCue && (
              <div
                data-video-dual-subtitle="true"
                className="px-3.5 py-3 bg-[#090d1f] border-t border-cyan-400/30 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                    <Subtitles className="h-3.5 w-3.5" />
                    Phụ Đề Song Ngữ • [{formatTimestamp(activeCue.startSec)}]
                  </span>
                  <button
                    type="button"
                    onClick={() => speakOriginal(activeCue.text)}
                    className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 text-[10px] font-black cursor-pointer"
                  >
                    🔊 Đọc câu này
                  </button>
                </div>
                <div className="text-sm sm:text-base font-black text-white leading-snug">
                  {activeCue.text || 'Chưa có câu gốc'}
                </div>
                {activeCue.phonetic && (
                  <div className="text-xs font-mono-code text-amber-300">{activeCue.phonetic}</div>
                )}
                <div className="text-xs sm:text-sm font-bold text-emerald-300 leading-snug">
                  {activeCue.translation ? `🇻🇳 ${activeCue.translation}` : '⏳ Bấm "🌐 Dịch Toàn Bộ Phụ Đề" bên dưới để dịch câu này!'}
                </div>
              </div>
            )}

            {/* Playback & Timestamp Controls */}
            <div className="p-3 bg-slate-900/90 border-t border-white/10 space-y-2.5">
              {(doc.sourceType === 'local' && localBlobUrl) || (doc.sourceType === 'direct' && doc.directMediaUrl) ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => seekPlayerTo(Math.max(0, localCurrentSec - 5))}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 hover:text-white font-bold cursor-pointer"
                    >
                      -5s
                    </button>
                    <span className="px-2 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 font-mono-code font-black">
                      {formatTimestamp(localCurrentSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => seekPlayerTo(localCurrentSec + 5)}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 hover:text-white font-bold cursor-pointer"
                    >
                      +5s
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {SPEED_OPTIONS.map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setPlaybackRate(sp)}
                        className={`px-1.5 py-1 rounded-lg font-bold cursor-pointer ${
                          playbackRate === sp ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {sp}x
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Đồng hồ ghi mốc YouTube:</span>
                    <span className="font-mono-code font-black text-cyan-300">{formatTimestamp(ytTimerSec)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setYtTimerRunning((r) => !r)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                    >
                      {ytTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setYtTimerRunning(false);
                        setYtTimerSec(0);
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      title="Đặt lại đồng hồ"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Capture & Instant Auto-Translate Buttons (Strictly Even 2×2 Grid!) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isTranslatingLines || doc.lines.length === 0}
                  onClick={() => handleTranslateAllLines(false)}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow"
                >
                  {isTranslatingLines ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
                  <span>{isTranslatingLines ? 'Đang dịch...' : '🌐 Dịch Toàn Bộ'}</span>
                </button>
                <button
                  type="button"
                  disabled={isTranslatingLines || doc.lines.length === 0}
                  onClick={() => handleTranslateAllLines(true)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-400/35 text-xs font-bold text-emerald-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Dịch lại tất cả</span>
                </button>
                <button
                  type="button"
                  onClick={addLineAtNow}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-cyan-300" />
                  <span>+ Dòng ({formatTimestamp(getCurrentCaptureSeconds())})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPastePanel((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-amber-300" />
                  <span>Dán / Nạp SRT</span>
                </button>
              </div>

              {/* Voice-to-Text Dictation Bar */}
              <div className="flex items-center gap-2">
                <select
                  value={dictationLang}
                  onChange={(e) => setDictationLang(e.target.value)}
                  disabled={isDictating}
                  className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-2 text-[11px] text-white"
                  aria-label="Ngôn ngữ thu âm chuyển chữ"
                >
                  <option value="en-US">🇬🇧 Anh (US)</option>
                  <option value="en-GB">🇬🇧 Anh (UK)</option>
                  <option value="zh-CN">🇨🇳 Trung (PT)</option>
                  <option value="vi-VN">🇻🇳 Tiếng Việt</option>
                </select>
                <button
                  type="button"
                  onClick={toggleDictation}
                  disabled={!speechSupported}
                  className={`flex-1 px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50 ${
                    isDictating
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 hover:bg-indigo-500/35'
                  }`}
                >
                  {isDictating ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  <span>{isDictating ? 'Dừng thu âm' : 'Thu âm chuyển chữ'}</span>
                </button>
              </div>
              {interimText && (
                <div className="rounded-xl bg-rose-950/40 border border-rose-400/30 px-3 py-1.5 text-xs text-rose-100 italic">
                  🎙️ {interimText}
                </div>
              )}

              {/* AI Composer CTA */}
              <button
                type="button"
                disabled={isAiComposing}
                onClick={handleAiCompose}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-500 text-white text-xs font-black shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isAiComposing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-amber-200" />}
                <span>
                  {isAiComposing
                    ? 'AI đang phân tích IPA/Pinyin, dịch & tạo Quiz...'
                    : '✨ AI Soạn Bài Học Siêu Chi Tiết (Từ Transcript)'}
                </span>
              </button>
              {aiError && (
                <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 px-3 py-2 text-[11px] text-rose-200">
                  {aiError}
                </div>
              )}
            </div>
          </div>

          {/* Bulk Paste / SRT / VTT Import Panel */}
          {showPastePanel && (
            <div className="rounded-3xl border border-amber-400/35 bg-slate-950/95 p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-amber-200 uppercase">Dán Transcript / YouTube / SRT / VTT</h3>
                <button
                  type="button"
                  onClick={() => setShowPastePanel(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Hỗ trợ tự nhận diện: phụ đề <code>.srt</code> / <code>.vtt</code>, bản chép lời copy trực tiếp từ nút <em>&ldquo;Hiện bản chép lời&rdquo;</em> trên YouTube, dòng có mốc <code>[01:23]</code> hoặc văn bản thường.
              </p>
              <textarea
                rows={6}
                value={rawPasteText}
                onChange={(e) => setRawPasteText(e.target.value)}
                placeholder={'0:00\nHello everyone, welcome back!\n0:04\nToday we will practice daily English.'}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs text-white font-mono-code focus:border-amber-400 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <select
                    value={pasteMode}
                    onChange={(e) => setPasteMode(e.target.value)}
                    className="rounded-xl bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-[11px] text-white"
                  >
                    <option value="replace">Thay thế danh sách</option>
                    <option value="append">Nối thêm vào cuối</option>
                  </select>
                  <input
                    ref={subtitleFileRef}
                    type="file"
                    accept=".srt,.vtt,.txt"
                    onChange={handleUploadSubtitleFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => subtitleFileRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    📂 Mở file .SRT/.VTT
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleApplyPastedTranscript}
                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Tách dòng ngay
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: 5-Tab Composer Workspace */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap gap-1.5 bg-slate-900/85 border border-white/10 rounded-2xl p-2">
            {[
              { id: 'transcript', label: `📝 Transcript (${doc.lines.length})` },
              { id: 'guide', label: '📖 Giáo Trình' },
              { id: 'vocab', label: `🔤 Từ Vựng & NP (${doc.vocabulary.length + doc.grammar.length})` },
              { id: 'practice', label: `🧠 Luyện Tập (${doc.quiz.length})` },
              { id: 'export', label: '📤 Lưu & Xuất File' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow'
                    : 'bg-slate-950/70 text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: TRANSCRIPT EDITOR */}
          {activeTab === 'transcript' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lineSearch}
                    onChange={(e) => setLineSearch(e.target.value)}
                    placeholder="Lọc dòng transcript..."
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCompactLines((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-[11px] font-bold text-slate-300 cursor-pointer"
                  >
                    {compactLines ? 'Mở rộng ô' : 'Thu gọn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => stopSpeaking()}
                    className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-[11px] font-bold text-rose-200 flex items-center gap-1 cursor-pointer"
                    title="Dừng đọc TTS"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>Dừng đọc</span>
                  </button>
                </div>
              </div>

              {visibleLines.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center space-y-3 text-xs text-slate-400">
                  <FileText className="h-8 w-8 mx-auto text-slate-500" />
                  <div>Chưa có dòng transcript nào. Hãy bấm <strong>+ Dòng</strong>, <strong>Dán / Nạp SRT</strong> hoặc bật <strong>Thu âm chuyển chữ</strong>.</div>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[760px] overflow-y-auto custom-scrollbar pr-1">
                  {visibleLines.map(({ ln, idx }) => (
                    <div key={ln.id} className="rounded-2xl border border-white/10 bg-slate-900/80 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-slate-500">#{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => seekPlayerTo(ln.startSec, ln.id)}
                            className={`px-2 py-0.5 rounded-lg border text-[11px] font-mono-code font-black transition cursor-pointer ${
                              activeCue?.id === ln.id
                                ? 'bg-cyan-400 border-cyan-300 text-slate-950 shadow'
                                : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950'
                            }`}
                            title="Bấm để tua video & hiện phụ đề đôi ở mốc này"
                          >
                            ▶ {formatTimestamp(ln.startSec)}
                          </button>
                          <input
                            type="text"
                            defaultValue={formatTimestamp(ln.startSec)}
                            key={`${ln.id}_${ln.startSec}`}
                            onBlur={(e) => updateLine(ln.id, { startSec: parseTimestamp(e.target.value) })}
                            className="w-16 rounded-lg bg-slate-950 border border-slate-700 px-1.5 py-0.5 text-[11px] font-mono-code text-slate-200 text-center"
                            aria-label="Sửa mốc thời gian"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => speakOriginal(ln.text)}
                            className="px-2 py-1 rounded-lg bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 text-[10px] font-bold cursor-pointer"
                            title="Đọc câu gốc"
                          >
                            🔊 Nghe
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLine(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Đưa lên"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLine(idx, 1)}
                            disabled={idx === doc.lines.length - 1}
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Đưa xuống"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLine(ln.id)}
                            className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                            title="Xóa dòng"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={compactLines ? 1 : 2}
                        value={ln.text}
                        onChange={(e) => updateLine(ln.id, { text: e.target.value })}
                        placeholder="Câu gốc (Tiếng Anh / Chữ Hán)..."
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none"
                      />
                      {!compactLines && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={ln.phonetic}
                            onChange={(e) => updateLine(ln.id, { phonetic: e.target.value })}
                            placeholder="Phiên âm (IPA hoặc Pinyin)..."
                            className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs font-mono-code text-cyan-300 focus:border-cyan-400 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={ln.translation}
                            onChange={(e) => updateLine(ln.id, { translation: e.target.value })}
                            placeholder="Dịch nghĩa tiếng Việt..."
                            className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-emerald-200 focus:border-emerald-400 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={ln.note}
                            onChange={(e) => updateLine(ln.id, { note: e.target.value })}
                            placeholder="Ghi chú phát âm / ngữ pháp / mẹo nhớ..."
                            className="sm:col-span-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-1 text-[11px] text-slate-300 focus:border-indigo-400 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FULL BILINGUAL STUDY GUIDE */}
          {activeTab === 'guide' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 sm:p-5 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-cyan-300 uppercase flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  1. Tóm tắt bài học
                </label>
                <textarea
                  rows={3}
                  value={doc.summary}
                  onChange={(e) => updateDoc({ summary: e.target.value })}
                  placeholder="Nhập tóm tắt nội dung video hoặc bấm 'AI Soạn Bài Học'..."
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-3 text-xs sm:text-sm text-slate-100 leading-relaxed focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { key: 'objectives', title: '2. Mục tiêu học tập', icon: GraduationCap, accent: 'text-indigo-300', bullet: '•' },
                  { key: 'keyPoints', title: '3. Ý chính trọng tâm', icon: CheckCircle2, accent: 'text-emerald-300', bullet: '✓' },
                ].map((sec) => {
                  const Icon = sec.icon;
                  const items = doc[sec.key] || [];
                  return (
                    <div key={sec.key} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className={`text-xs font-black uppercase flex items-center gap-1.5 ${sec.accent}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {sec.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => updateDoc({ [sec.key]: [...items, ''] })}
                          className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                        >
                          + Thêm ý
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {items.map((val, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <span className={`${sec.accent} font-black text-xs`}>{sec.bullet}</span>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => {
                                const copy = [...items];
                                copy[i] = e.target.value;
                                updateDoc({ [sec.key]: copy });
                              }}
                              className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() => updateDoc({ [sec.key]: items.filter((_, idx) => idx !== i) })}
                              className="text-slate-500 hover:text-rose-400 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        {items.length === 0 && <div className="text-[11px] text-slate-500 italic">Chưa có mục nào.</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bilingual Reading Mode */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-amber-200 uppercase">4. Bản đọc song ngữ đầy đủ</h3>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {[
                      { label: 'Phiên âm', active: showPhonetic, set: setShowPhonetic },
                      { label: 'Dịch Việt', active: showTranslation, set: setShowTranslation },
                      { label: 'Ghi chú', active: showNotes, set: setShowNotes },
                      { label: 'Chữ lớn', active: largeReadingFont, set: setLargeReadingFont },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => opt.set((v) => !v)}
                        className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                          opt.active
                            ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                            : 'bg-slate-900 border-white/10 text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.lines.map((ln) => (
                    <div key={ln.id} className="rounded-xl bg-slate-900/75 border border-white/5 p-3 flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => seekPlayerTo(ln.startSec)}
                          className="text-[10px] font-mono-code font-bold text-cyan-400 hover:underline cursor-pointer"
                        >
                          [{formatTimestamp(ln.startSec)}]
                        </button>
                        <div className={`font-black text-white leading-snug ${largeReadingFont ? 'text-lg' : 'text-sm'}`}>
                          {ln.text}
                        </div>
                        {showPhonetic && ln.phonetic && (
                          <div className="text-xs font-mono-code text-cyan-300">{ln.phonetic}</div>
                        )}
                        {showTranslation && ln.translation && (
                          <div className={`text-emerald-200 ${largeReadingFont ? 'text-base' : 'text-xs'}`}>
                            → {ln.translation}
                          </div>
                        )}
                        {showNotes && ln.note && <div className="text-[11px] text-slate-400 italic">💡 {ln.note}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakPair(ln.text, showTranslation ? ln.translation : '')}
                        className="p-2 rounded-xl bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 shrink-0 cursor-pointer"
                        title="Nghe câu này"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {doc.lines.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">Chưa có dòng văn bản để hiển thị.</div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-300 uppercase">5. Ghi chú cá nhân</label>
                <textarea
                  rows={3}
                  value={doc.personalNotes}
                  onChange={(e) => updateDoc({ personalNotes: e.target.value })}
                  placeholder="Viết thêm cảm nhận, ví dụ tự đặt hoặc câu hỏi cần ôn..."
                  className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-3 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 3: VOCABULARY & GRAMMAR */}
          {activeTab === 'vocab' && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-cyan-300 uppercase">Bảng Từ Vựng Trọng Tâm ({doc.vocabulary.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDoc({
                        vocabulary: [...doc.vocabulary, { word: '', phonetic: '', pos: '', meaning: '', example: '' }],
                      })
                    }
                    className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer"
                  >
                    + Thêm từ vựng
                  </button>
                </div>
                <div className="space-y-2 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.vocabulary.map((v, idx) => (
                    <div key={idx} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={v.word}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], word: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Từ / Hán tự"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-black text-white"
                      />
                      <input
                        type="text"
                        value={v.phonetic}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], phonetic: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="IPA / Pinyin"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs font-mono-code text-cyan-300"
                      />
                      <input
                        type="text"
                        value={v.pos}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], pos: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Loại / Hán-Việt"
                        className="sm:col-span-2 rounded-lg bg-slate-950 border border-slate-800 px-2 py-1.5 text-[11px] text-amber-200"
                      />
                      <input
                        type="text"
                        value={v.meaning}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], meaning: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Nghĩa tiếng Việt"
                        className="sm:col-span-3 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-emerald-200"
                      />
                      <div className="sm:col-span-1 flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => speakOriginal(v.word)}
                          className="p-1 text-cyan-300 hover:text-white cursor-pointer"
                          title="Đọc từ"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDoc({ vocabulary: doc.vocabulary.filter((_, i) => i !== idx) })}
                          className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={v.example}
                        onChange={(e) => {
                          const copy = [...doc.vocabulary];
                          copy[idx] = { ...copy[idx], example: e.target.value };
                          updateDoc({ vocabulary: copy });
                        }}
                        placeholder="Câu ví dụ áp dụng..."
                        className="sm:col-span-12 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-300"
                      />
                    </div>
                  ))}
                  {doc.vocabulary.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">Chưa có từ vựng nào. Bấm + Thêm hoặc dùng AI Soạn Bài!</div>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-fuchsia-300 uppercase">Cấu Trúc Ngữ Pháp &amp; Cụm Hay ({doc.grammar.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDoc({
                        grammar: [...doc.grammar, { pattern: '', meaning: '', explanation: '', example: '' }],
                      })
                    }
                    className="px-3 py-1 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold cursor-pointer"
                  >
                    + Thêm cấu trúc
                  </button>
                </div>
                <div className="space-y-2.5">
                  {doc.grammar.map((g, idx) => (
                    <div key={idx} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={g.pattern}
                          onChange={(e) => {
                            const copy = [...doc.grammar];
                            copy[idx] = { ...copy[idx], pattern: e.target.value };
                            updateDoc({ grammar: copy });
                          }}
                          placeholder="Cấu trúc / Mẫu câu (VD: 只要…就…)"
                          className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-black text-white"
                        />
                        <input
                          type="text"
                          value={g.meaning}
                          onChange={(e) => {
                            const copy = [...doc.grammar];
                            copy[idx] = { ...copy[idx], meaning: e.target.value };
                            updateDoc({ grammar: copy });
                          }}
                          placeholder="Nghĩa ngắn"
                          className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                        />
                        <button
                          type="button"
                          onClick={() => updateDoc({ grammar: doc.grammar.filter((_, i) => i !== idx) })}
                          className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={g.explanation}
                        onChange={(e) => {
                          const copy = [...doc.grammar];
                          copy[idx] = { ...copy[idx], explanation: e.target.value };
                          updateDoc({ grammar: copy });
                        }}
                        placeholder="Giải thích cách dùng..."
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      />
                      <input
                        type="text"
                        value={g.example}
                        onChange={(e) => {
                          const copy = [...doc.grammar];
                          copy[idx] = { ...copy[idx], example: e.target.value };
                          updateDoc({ grammar: copy });
                        }}
                        placeholder="Ví dụ minh họa..."
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1 text-xs text-cyan-200"
                      />
                    </div>
                  ))}
                  {doc.grammar.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">Chưa có cấu trúc ngữ pháp nào.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRACTICE (CLOZE & QUIZ) */}
          {activeTab === 'practice' && (
            <div className="space-y-4">
              {/* Cloze Active Recall */}
              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-cyan-300 uppercase">Luyện Nghe &amp; Che Từ (Cloze — Bấm Ô Trống Để Lật)</h3>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {[
                      { label: 'Dễ 20%', val: 0.2 },
                      { label: 'Vừa 30%', val: 0.3 },
                      { label: 'Khó 45%', val: 0.45 },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => {
                          setClozeRatio(opt.val);
                          setRevealedBlanks({});
                        }}
                        className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                          clozeRatio === opt.val ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setRevealedBlanks({})}
                      className="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <EyeOff className="h-3 w-3" />
                      <span>Ẩn hết</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const all = {};
                        doc.lines.forEach((ln) => {
                          buildClozeTokens(ln.text, doc.lang, clozeRatio).forEach((tk) => {
                            if (tk.isBlank) all[`${ln.id}_${tk.index}`] = true;
                          });
                        });
                        setRevealedBlanks(all);
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Hiện hết</span>
                    </button>
                  </div>
                </div>
                <div className="space-y-2 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
                  {doc.lines.map((ln) => {
                    const tokens = buildClozeTokens(ln.text, doc.lang, clozeRatio);
                    return (
                      <div key={ln.id} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3 flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-white leading-relaxed">
                            {tokens.map((tk) => {
                              if (!tk.isBlank) return <span key={tk.index}>{tk.value}</span>;
                              const key = `${ln.id}_${tk.index}`;
                              const isOpen = Boolean(revealedBlanks[key]);
                              return (
                                <span key={tk.index}>
                                  {tk.prefix || ''}
                                  <button
                                    type="button"
                                    onClick={() => setRevealedBlanks((prev) => ({ ...prev, [key]: !prev[key] }))}
                                    className={`mx-0.5 px-1.5 py-0.5 rounded-md border font-black transition cursor-pointer ${
                                      isOpen
                                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                        : 'bg-cyan-500/20 border-cyan-400/60 text-transparent hover:bg-cyan-500/35 select-none'
                                    }`}
                                    title={isOpen ? 'Bấm để ẩn' : 'Bấm để xem đáp án'}
                                  >
                                    {tk.value}
                                  </button>
                                  {tk.suffix || ''}
                                </span>
                              );
                            })}
                          </div>
                          {ln.translation && <div className="text-[11px] text-slate-400">{ln.translation}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakOriginal(ln.text)}
                          className="p-2 rounded-xl bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                  {doc.lines.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">Cần ít nhất 1 dòng transcript để luyện điền từ.</div>
                  )}
                </div>
              </div>

              {/* Quiz */}
              <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-amber-200 uppercase flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4" />
                    Trắc Nghiệm Ôn Tập ({quizScore.correct}/{quizScore.total} đúng)
                  </h3>
                  <div className="flex gap-1.5">
                    {quizScore.answered > 0 && (
                      <button
                        type="button"
                        onClick={() => setQuizAnswers({})}
                        className="px-2.5 py-1 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
                      >
                        Làm lại
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        updateDoc({
                          quiz: [
                            ...doc.quiz,
                            { question: 'Câu hỏi mới...', options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answerIndex: 0, explanation: '' },
                          ],
                        })
                      }
                      className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      + Thêm câu hỏi
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {doc.quiz.map((q, qi) => {
                    const picked = quizAnswers[qi];
                    return (
                      <div key={qi} className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs sm:text-sm font-black text-white">
                            Câu {qi + 1}: {q.question}
                          </div>
                          <button
                            type="button"
                            onClick={() => updateDoc({ quiz: doc.quiz.filter((_, idx) => idx !== qi) })}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt, oi) => {
                            const isPicked = picked === oi;
                            const isRight = oi === q.answerIndex;
                            let cls = 'bg-slate-950 border-slate-800 text-slate-200 hover:border-cyan-400';
                            if (picked !== undefined) {
                              if (isRight) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
                              else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-100';
                            }
                            return (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                                className={`text-left px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${cls}`}
                              >
                                <span className="font-black mr-1.5">{String.fromCharCode(65 + oi)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && q.explanation && (
                          <div className="text-[11px] text-cyan-200 bg-cyan-950/35 border border-cyan-500/25 rounded-xl px-3 py-1.5">
                            💡 {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {doc.quiz.length === 0 && (
                    <div className="text-xs text-slate-500 italic text-center py-4">
                      Chưa có câu hỏi Quiz. Bấm <strong>AI Soạn Bài Học</strong> để AI tự tạo 4 câu hỏi từ transcript!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SAVE & EXPORT */}
          {activeTab === 'export' && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 p-4 sm:p-5 space-y-4">
              <div className="rounded-2xl bg-slate-900/80 border border-emerald-500/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
                  <span>☁️ Bộ nhớ đồng bộ đám mây (&lt;1s toàn thiết bị)</span>
                  <span>{(storageBytes / 1024).toFixed(1)} / {Math.round(MAX_STORAGE_BYTES / 1024)} KB</span>
                </div>
                <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                    style={{ width: `${Math.min(100, Math.round((storageBytes / MAX_STORAGE_BYTES) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToWordHtml(doc), buildStudyDocFilename(doc, 'doc'), 'application/msword;charset=utf-8');
                    addToast?.('📄 Đã tải file Word (.doc)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-blue-600/25 border border-blue-400/50 text-blue-100 hover:bg-blue-600/35 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-5 w-5 text-blue-300" />
                  <span>Xuất Word (.doc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(markdownPreview, buildStudyDocFilename(doc, 'md'), 'text/markdown;charset=utf-8');
                    addToast?.('📝 Đã tải Markdown (.md)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-cyan-600/20 border border-cyan-400/40 text-cyan-100 hover:bg-cyan-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-cyan-300" />
                  <span>Xuất Markdown (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToSrt(doc), buildStudyDocFilename(doc, 'srt'), 'text/plain;charset=utf-8');
                    addToast?.('🎬 Đã tải phụ đề song ngữ (.srt)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-fuchsia-600/20 border border-fuchsia-400/40 text-fuchsia-100 hover:bg-fuchsia-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Clock className="h-5 w-5 text-fuchsia-300" />
                  <span>Xuất Phụ Đề (.srt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(exportStudyDocToText(doc), buildStudyDocFilename(doc, 'txt'), 'text/plain;charset=utf-8');
                    addToast?.('📃 Đã tải văn bản (.txt)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-slate-800 border border-white/15 text-slate-100 hover:bg-slate-700 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="h-5 w-5 text-slate-300" />
                  <span>Xuất Văn Bản (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerTextDownload(JSON.stringify(doc, null, 2), buildStudyDocFilename(doc, 'json'), 'application/json;charset=utf-8');
                    addToast?.('💾 Đã tải bản sao lưu (.json)!', 'success');
                  }}
                  className="p-3 rounded-2xl bg-emerald-600/20 border border-emerald-400/40 text-emerald-100 hover:bg-emerald-600/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-5 w-5 text-emerald-300" />
                  <span>Sao lưu (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(markdownPreview).then(
                      () => addToast?.('📋 Đã copy toàn bộ giáo trình Markdown!', 'success'),
                      () => addToast?.('⚠️ Không thể truy cập clipboard.', 'warning')
                    );
                  }}
                  className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-100 hover:bg-amber-500/30 text-xs font-black flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="h-5 w-5 text-amber-300" />
                  <span>Copy Markdown</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  ref={jsonImportRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportJsonDoc}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => jsonImportRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-slate-200 hover:text-white cursor-pointer"
                >
                  📥 Nhập lại từ file .json
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>In giáo trình</span>
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-black uppercase text-slate-400">Xem trước Markdown</div>
                <pre className="rounded-2xl bg-slate-900 border border-white/10 p-3 text-[11px] text-slate-200 font-mono-code whitespace-pre-wrap max-h-72 overflow-y-auto custom-scrollbar">
                  {markdownPreview}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
