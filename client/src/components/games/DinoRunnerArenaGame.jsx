import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Zap,
  Wrench,
  Sparkles,
  Crown,
  Gift,
  Eye,
  Maximize2,
  Minimize2,
  BookOpen,
  Gem
} from 'lucide-react';
import SuperExerciseRunner from '../SuperExerciseRunner.jsx';
import MistakeNotebookProModal from '../MistakeNotebookProModal.jsx';
import FoldableSection from '../FoldableSection.jsx';
import { GameTopBar } from './GameStudioHud.jsx';
import CoPlayLiveActionBar from './CoPlayLiveActionBar.jsx';
import { realtimeGameService } from '../../services/realtimeGameService.js';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import { getGameLevelEngine } from '../../services/gameLevelSystem.js';
import { getGameHellState, subscribeGameHellUpdates, DINO_HELL_SUPER_OBSTACLES } from '../../services/gameHellModeEngine.js';
import { DinoBossController } from '../../services/dinoBossEngine.js';
import { useActiveGameFullscreen } from '../../utils/gameFullscreen.js';
import { broadcastBulkFold, setSectionFolded } from '../../services/systemFoldEngine.js';
import { getNextUniqueExerciseBatch, getPetEvolution } from '../../services/superArenaEngine.js';
import { recordArenaSessionResult } from '../../services/superArenaStorage.js';
import {
  getMistakeNotebook,
  subscribeMistakeNotebook,
  computeNotebookAnalytics,
  recordDinoCrashLog
} from '../../services/mistakeNotebookService.js';
import {
  DINO_UPGRADE_STORAGE_KEY,
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  DINO_X,
  GATE_INTERVAL_M,
  BOSS_WAVE_INTERVAL_M,
  MAX_REVIVES_PER_RUN,
  DINO_BIOMES,
  DINO_SCENERY_SCENES,
  SCENERY_SPAN_M,
  DINO_OBSTACLES,
  DINO_CORE_OBSTACLE_COUNT,
  DINO_EXTRA_OBSTACLE_COUNT,
  DINO_COLLECTIBLES,
  DINO_UPGRADE_TRACKS,
  DINO_CHARACTER_UPGRADES,
  DINO_ACCESSORIES,
  DINO_TRAILS,
  DINO_MILESTONES,
  DINO_MASCOTS,
  getMascotById,
  getTrailById,
  getSceneryAtDistance,
  getObstacleMetaById,
  getEffectiveSpecies,
  getInfiniteBiomeAtDistance,
  getDinoDifficultyPhase,
  getUpgradeCost,
  getMascotUpgradeCost,
  getAccessoryUpgradeCost,
  getTrailUpgradeCost,
  getCollectibleUpgradeCost,
  formatCollectibleItemEffect,
  computeDinoTotalBonuses,
  loadDinoSave,
  persistDinoSave,
  computeInfiniteSpeed,
  computeDashCooldownSec,
  computeFeverDurationSec,
  computeCoinMultiplier,
  computeMaxJumps,
  pickNextObstacleWave,
  buildBossMiniWave
} from '../../services/dinoRunnerEngine.js';
import { renderDinoFrame } from './dinoCanvasRenderer.js';
import DinoAnswerFeedbackOverlay from './DinoAnswerFeedbackOverlay.jsx';
import '../../styles/dinoFeedbackFx.css';
import {
  playClickSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  playHintSound,
  playAlarmWrongSound
} from '../../utils/gameAudio.js';

const DINO_RULES = [
  {
    title: 'Bé Khủng Long Siêu Cute • 50 Cảnh Nền & 42 Chướng Ngại',
    detail:
      'Đường chạy đặc 100% (không trong suốt) kéo dài vô cực qua 50 cảnh đẹp luân chuyển mỗi 160m và 42 chướng ngại dễ thương (12 gốc + 30 mới)! Khủng Long CÓ THỂ CHẾT khi va chướng ngại & bấm Space / Chạy Lại ngay.'
  },
  {
    title: 'Điều Khiển Nhảy ×2/×3, Cúi Né & ⚡ Lướt Xung Kích',
    detail:
      'Space / ↑ / W (hoặc chạm màn hình) để Nhảy (Lò Xo Lv4 mở Nhảy 3 Bậc!). ↓ / S (hoặc vuốt xuống) để Cúi chui dưới tia Laser. Shift / E để ⚡ Lướt Xung Kích vượt qua 1 vật cản! Đạp Nấm 🍄 bật siêu cao ăn Ngọc!'
  },
  {
    title: 'Cứu Mạng Giới Hạn (Tối Đa 1 Lần/Chặng) & Cổng Tri Thức 250m',
    detail:
      'Mỗi chặng chạy có tối đa 1 lần giải 1 câu song ngữ để cứu mạng; nếu chết lần 2 sẽ kết thúc chặng và chạy lại từ 0m để phá kỷ lục! Mỗi 250m gặp Cổng Tri Thức thưởng Xu nâng cấp Khủng Long Hình Hộp.'
  }
];

function safeSfx(fn) {
  try {
    fn?.();
  } catch {}
}

function setTextFast(el, text) {
  if (!el) return;
  const next = String(text);
  if (el.childNodes.length === 1 && el.firstChild.nodeType === 3) {
    if (el.firstChild.nodeValue !== next) el.firstChild.nodeValue = next;
  } else {
    el.textContent = next;
  }
}

/** Zero-GC in-place array compaction (eliminates 240 array allocations/sec in the 60fps loop!) */
function compactInPlace(arr, keepFn) {
  let write = 0;
  for (let read = 0; read < arr.length; read += 1) {
    const item = arr[read];
    if (keepFn(item)) {
      if (write !== read) arr[write] = item;
      write += 1;
    }
  }
  arr.length = write;
}

function createInitialEngine(save) {
  const startShields = Math.min(3, Math.max(0, (save?.shieldLv || 1) - 1));
  return {
    y: GROUND_Y,
    vy: 0,
    jumpsUsed: 0,
    coyoteSec: 0,
    jumpBufferSec: 0,
    ducking: false,
    isDead: false,
    deadAtMs: 0,
    dist: 0,
    scrollPx: 0,
    score: 0,
    coins: 0,
    pendingCoins: 0, // Flushed to localStorage ONLY on pause/gate/crash -> ZERO disk/React jank mid-run!
    shields: startShields,
    turboSec: 0,
    feverPct: 0,
    feverSec: 0,
    magnetSec: 0,
    dashSec: 0,
    dashCd: 0,
    happySec: 0,
    fxKind: null,
    fxSec: 0,
    fxMaxSec: 0,
    combo: 0,
    maxCombo: 0,
    dodgedCount: 0,
    speed: 310,
    nextGateDist: GATE_INTERVAL_M,
    nextBossDist: BOSS_WAVE_INTERVAL_M,
    nextChestDist: 500,
    bossWaveIdx: 0,
    lastBiomeIdx: 0,
    manualSceneIdx: null,
    prevScene: null,
    sceneBlend: 1,
    squashSec: 0,
    activeBoss: null,
    nextStageBossDist: 280,
    stageBossIdx: 0,
    bossBeamSec: 0,
    spawnCooldown: 0.95,
    obstacles: [],
    collectibles: [],
    particles: [],
    popups: [],
    frameTick: 0
  };
}

const dinoLevelEngine = getGameLevelEngine('dino_runner');

export default function DinoRunnerArenaGame({ tier = 1, langFilter = 'both', arenaState, onClose, onStateUpdated }) {
  const pet = arenaState?.pet || { name: 'Bông Sao', xp: 0, equippedAccessory: 'none' };
  const petEvo = getPetEvolution(pet.xp || 0);
  const persistedSeen = useMemo(() => arenaState?.seenByMode?.mixed || [], [arenaState?.seenByMode?.mixed]);

  const [dinoSave, setDinoSave] = useState(() => loadDinoSave());
  const [gameLevel, setGameLevel] = useState(() => dinoLevelEngine.getProgress().currentLevel);
  const [hellState, setHellState] = useState(() => getGameHellState('dino_runner'));
  useEffect(() => {
    setHellState(getGameHellState('dino_runner'));
    return subscribeGameHellUpdates(() => setHellState(getGameHellState('dino_runner')));
  }, []);
  const levelConfig = useMemo(() => dinoLevelEngine.getConfig(gameLevel), [gameLevel, hellState.tierId, hellState.curses.length]);
  const levelConfigRef = useRef(levelConfig);
  levelConfigRef.current = levelConfig;
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'gate' | 'crashed'
  // Discrete snapshot values synced on pause/gate/crash (ZERO 60fps setState spam while running!)
  const [summaryDist, setSummaryDist] = useState(0);
  const [summaryScore, setSummaryScore] = useState(0);
  const [summaryCoins, setSummaryCoins] = useState(0);
  const [summaryDodged, setSummaryDodged] = useState(0);
  const [killedByMeta, setKilledByMeta] = useState(null);
  const [reviveUsed, setReviveUsed] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionSeenIds, setSessionSeenIds] = useState([]);
  const [activeChallenge, setActiveChallenge] = useState(null); // { kind: 'gate' | 'revive', exercise }
  const [workshopTab, setWorkshopTab] = useState('upgrades'); // 'upgrades' | 'characters' | 'items' | 'atlas'
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [notebookTab, setNotebookTab] = useState('questions');
  const [notebookSummary, setNotebookSummary] = useState(() => computeNotebookAnalytics(getMistakeNotebook()));
  const [calmMode, setCalmMode] = useState(false); // Default OFF so all 50 super-cute scenes shine vibrantly!
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(null);
  const [focusStage, setFocusStage] = useState(false); // Hides extra top HUD while running for zero distractions
  const { isFullscreen, portalTarget, toggleFullscreen, exitFullscreen } = useActiveGameFullscreen();

  // Keep GameTopBar back button automatically restored whenever fullscreen exits (button or Esc)
  useEffect(() => {
    if (!isFullscreen) setFocusStage(false);
  }, [isFullscreen]);

  useEffect(() => {
    return subscribeMistakeNotebook((nb) => setNotebookSummary(computeNotebookAnalytics(nb)));
  }, []);

  const [bossAlert, setBossAlert] = useState(null);
  const [bannerTip, setBannerTip] = useState('');
  const bannerTimerRef = useRef(null);
  const showAutoTip = useCallback((msg, durationMs = 2800) => {
    setBannerTip(msg);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    if (msg && durationMs > 0) {
      bannerTimerRef.current = setTimeout(() => setBannerTip(''), durationMs);
    }
  }, []);

  const [answerFx, setAnswerFx] = useState(null); // { id, kind: 'correct'|'wrong', label }
  const answerFxTimerRef = useRef(null);

  const canvasRef = useRef(null);
  const canvasBoxSizeRef = useRef({ w: CANVAS_W, h: CANVAS_H });
  const adaptiveDprRef = useRef(1.25);
  const workshopAnchorRef = useRef(null);
  const touchStartYRef = useRef(null);

  // Measure canvas box via ResizeObserver + fullscreenchange + resize (Zero Layout Thrash & Instant Fullscreen Snap!)
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const syncSize = () => {
      if (isFullscreenRef.current && typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
        const w = el.clientWidth > 0 ? el.clientWidth : window.innerWidth;
        const h = el.clientHeight > 0 ? el.clientHeight : window.innerHeight;
        canvasBoxSizeRef.current = { w, h };
      } else if (el.clientWidth > 0 && el.clientHeight > 0) {
        canvasBoxSizeRef.current = { w: el.clientWidth, h: el.clientHeight };
      }
    };
    // Lower initial DPR cap gently on fullscreen so first frame is immediately locked at 60 FPS
    if (isFullscreen && adaptiveDprRef.current > 1.2) {
      adaptiveDprRef.current = 1.15;
    }
    syncSize();
    const raf1 = requestAnimationFrame(syncSize);
    const raf2 = requestAnimationFrame(() => requestAnimationFrame(syncSize));
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(el);
    window.addEventListener('resize', syncSize);
    document.addEventListener('fullscreenchange', syncSize);
    document.addEventListener('webkitfullscreenchange', syncSize);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
      document.removeEventListener('fullscreenchange', syncSize);
      document.removeEventListener('webkitfullscreenchange', syncSize);
    };
  }, [isFullscreen]);

  // Direct lightweight DOM refs updated at ~10Hz during gameplay -> ZERO React re-renders!
  const hudDistRef = useRef(null);
  const hudScoreRef = useRef(null);
  const hudCoinsRef = useRef(null);
  const hudShieldRef = useRef(null);
  const hudGateRef = useRef(null);
  const hudFeverTextRef = useRef(null);
  const hudFeverBarRef = useRef(null);
  const hudDashBtnRef = useRef(null);
  const hudDashLabelRef = useRef(null);
  const hudBoostBadgeRef = useRef(null);

  const saveRef = useRef(dinoSave);
  saveRef.current = dinoSave;
  const calmModeRef = useRef(calmMode);
  calmModeRef.current = calmMode;
  const isFullscreenRef = useRef(isFullscreen);
  isFullscreenRef.current = isFullscreen;

  const engineRef = useRef(createInitialEngine(dinoSave));
  const runStatusRef = useRef(runStatus);
  const coStudyRoom = useCoStudyRoom();
  const coStudyRoomRef = useRef(coStudyRoom);
  coStudyRoomRef.current = coStudyRoom;
  const lastOnlineSyncRef = useRef(0);
  const [dinoCoopBanner, setDinoCoopBanner] = useState('');

  // Real-time Co-Op Dino Boosts: receive live +1 Shield or Boss Zap from teammates in the same room!
  useEffect(() => {
    if (!coStudyRoom?.subscribeCoPlayGameEvents) return undefined;
    return coStudyRoom.subscribeCoPlayGameEvents((ev) => {
      if (ev?.type !== 'COPLAY_GAME_ACTION' || ev.gameId !== 'dino_runner') return;
      if (ev.actionKind === 'coop_shield') {
        const eng = engineRef.current;
        eng.shields = Math.min(4, (eng.shields || 0) + 1);
        safeSfx(playMatchSound);
        setDinoCoopBanner(`🛡️ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa tiếp sức +1 Khiên Bảo Vệ cho bạn!`);
      } else if (ev.actionKind === 'coop_boss_zap') {
        const eng = engineRef.current;
        if (eng.activeBoss?.active) {
          DinoBossController.applyKnowledgeStrike(eng.activeBoss, 2);
          eng.bossBeamSec = 0.4;
        }
        eng.feverPct = Math.min(100, (eng.feverPct || 0) + 25);
        safeSfx(playVictorySound);
        setDinoCoopBanner(`⚡ ${ev.senderAvatar || '🐼'} ${ev.senderName || 'Bạn'} vừa phóng Tia Sét hỗ trợ +25% Fever & đánh Boss!`);
      }
    });
  }, [coStudyRoom]);
  runStatusRef.current = runStatus;
  const sessionSeenRef = useRef(sessionSeenIds);
  sessionSeenRef.current = sessionSeenIds;
  const saltRef = useRef(Date.now());

  const activeSpecies = useMemo(() => getEffectiveSpecies(dinoSave.evoLv), [dinoSave.evoLv]);
  const activeBiomeInfo = useMemo(() => getInfiniteBiomeAtDistance(summaryDist), [summaryDist]);
  const activeDiffPhase = useMemo(() => getDinoDifficultyPhase(summaryDist, gameLevel), [summaryDist, gameLevel]);
  const totalBonuses = useMemo(() => computeDinoTotalBonuses(dinoSave), [dinoSave]);
  const maxJumps = useMemo(() => computeMaxJumps(dinoSave.jumpLv), [dinoSave.jumpLv]);
  const activeAccessoryObj = useMemo(
    () => DINO_ACCESSORIES.find((a) => a.id === dinoSave.accessoryId) || DINO_ACCESSORIES[0],
    [dinoSave.accessoryId]
  );
  const activeMascotObj = useMemo(
    () => getMascotById(dinoSave.mascotId || 'dino'),
    [dinoSave.mascotId]
  );
  const activeTrailObj = useMemo(
    () => getTrailById(dinoSave.trailId || 'stardust'),
    [dinoSave.trailId]
  );

  const activeExercises = useMemo(
    () => (activeChallenge?.exercise ? [activeChallenge.exercise] : []),
    [activeChallenge]
  );

  const commitSave = useCallback((updater) => {
    setDinoSave((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistDinoSave(next);
      return next;
    });
  }, []);

  // Push live telemetry directly to DOM TextNodes with ZERO React reconciliation & ZERO node allocations!
  const syncLiveHudDom = useCallback((eng, baseCoins) => {
    const distM = Math.floor(eng.dist);
    const sc = Math.floor(eng.score);
    const totalCoins = (baseCoins || 0) + (eng.pendingCoins || 0);
    const fsNow = isFullscreenRef.current;
    setTextFast(hudDistRef.current, `${distM.toLocaleString()}m`);
    setTextFast(hudScoreRef.current, sc.toLocaleString());
    setTextFast(hudCoinsRef.current, totalCoins.toLocaleString());
    setTextFast(hudShieldRef.current, `🛡️×${eng.shields}`);
    setTextFast(hudGateRef.current, fsNow ? `⛩️ ${eng.nextGateDist}m` : `⛩️ Cổng: ${eng.nextGateDist}m`);
    setTextFast(
      hudFeverTextRef.current,
      eng.feverSec > 0
        ? (fsNow ? `🌈 ${eng.feverSec.toFixed(1)}s` : `🌈 FEVER ${eng.feverSec.toFixed(1)}s`)
        : (fsNow ? `🌈 ${Math.round(eng.feverPct)}%` : `🌈 Fever ${Math.round(eng.feverPct)}%`)
    );
    if (hudFeverBarRef.current) {
      const wStr = `${eng.feverSec > 0 ? 100 : Math.max(4, Math.round(eng.feverPct))}%`;
      if (hudFeverBarRef.current.style.width !== wStr) hudFeverBarRef.current.style.width = wStr;
    }
    setTextFast(
      hudDashLabelRef.current,
      eng.dashCd > 0
        ? (fsNow ? `${eng.dashCd.toFixed(1)}s` : `${eng.dashCd.toFixed(1)}s`)
        : (fsNow ? '⚡' : 'Lướt ⚡')
    );
    if (hudDashBtnRef.current) {
      const cooling = eng.dashCd > 0 && runStatusRef.current === 'running';
      hudDashBtnRef.current.disabled = cooling;
      hudDashBtnRef.current.style.opacity = cooling ? '0.58' : '1';
    }
    if (hudBoostBadgeRef.current) {
      if (eng.turboSec > 0) {
        setTextFast(hudBoostBadgeRef.current, `🪽 Bất Tử ${eng.turboSec.toFixed(1)}s`);
        hudBoostBadgeRef.current.style.display = 'inline-flex';
      } else if (eng.magnetSec > 0) {
        setTextFast(hudBoostBadgeRef.current, `🧲 Nam Châm ${eng.magnetSec.toFixed(1)}s`);
        hudBoostBadgeRef.current.style.display = 'inline-flex';
      } else {
        hudBoostBadgeRef.current.style.display = 'none';
      }
    }
  }, []);

  // Flush accumulated coins & records safely ONLY when paused, crashed, at gate, or unmounting
  const flushRunToStorage = useCallback(
    (includeRecords = false) => {
      const eng = engineRef.current;
      const pending = eng.pendingCoins || 0;
      const distM = Math.floor(eng.dist);
      const sc = Math.floor(eng.score);
      setSummaryDist(distM);
      setSummaryScore(sc);
      setSummaryCoins(eng.coins);
      setSummaryDodged(eng.dodgedCount);

      if (pending > 0 || includeRecords) {
        eng.pendingCoins = 0;
        const loopNow = getInfiniteBiomeAtDistance(eng.dist).loopCount;
        commitSave((p) => ({
          ...p,
          coins: p.coins + pending,
          bestDist: Math.max(p.bestDist, distM),
          bestScore: Math.max(p.bestScore, sc),
          maxCombo: Math.max(p.maxCombo || 0, eng.maxCombo),
          bestLoop: Math.max(p.bestLoop || 1, loopNow),
          totalObstaclesDodged: includeRecords ? (p.totalObstaclesDodged || 0) + eng.dodgedCount : p.totalObstaclesDodged || 0
        }));
      }

      if (coStudyRoomRef.current?.isInRoom) {
        coStudyRoomRef.current.publishCoPlayTelemetry(
          {
            kind: 'game',
            gameId: 'dino_runner',
            activityTitle: '🦖 Khủng Long Siêu Cute Pro',
            dist: distM,
            score: sc,
            level: levelConfigRef.current.level,
            combo: eng.combo,
            streak: eng.combo,
            bossHp: eng.activeBoss?.active ? eng.activeBoss.hp : null,
            status: eng.isDead ? 'crashed' : 'active'
          },
          { force: true }
        );
      }
    },
    [commitSave]
  );

  // Pause viewport-wide backdrop-filter blurs ONLY while actively running -> locked 60FPS on phones/laptops!
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (runStatus === 'running') {
      document.documentElement.dataset.dinoActive = 'true';
    } else {
      delete document.documentElement.dataset.dinoActive;
    }
    return () => {
      delete document.documentElement.dataset.dinoActive;
    };
  }, [runStatus]);

  // Flush unsaved coins if user navigates away mid-run & clear FX timers
  useEffect(() => {
    return () => {
      if (answerFxTimerRef.current) clearTimeout(answerFxTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      const eng = engineRef.current;
      if (eng?.pendingCoins > 0) {
        const cur = loadDinoSave();
        persistDinoSave({
          ...cur,
          coins: cur.coins + eng.pendingCoins,
          bestDist: Math.max(cur.bestDist, Math.floor(eng.dist)),
          bestScore: Math.max(cur.bestScore, Math.floor(eng.score))
        });
      }
    };
  }, []);

  const spawnBurst = useCallback((eng, x, y, color, count = 6, spread = 110) => {
    const cap = Math.min(count, 8);
    for (let i = 0; i < cap; i += 1) {
      const ang = (Math.PI * 2 * i) / cap + Math.random() * 0.35;
      const spd = 45 + Math.random() * spread;
      eng.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color,
        size: 2.4 + Math.random() * 2,
        life: 0.32 + Math.random() * 0.14
      });
    }
    if (eng.particles.length > 14) {
      eng.particles.splice(0, eng.particles.length - 14);
    }
  }, []);

  const addPopup = useCallback((eng, x, y, text, color = '#fde047') => {
    // Keep popups high & clean (max 2 at once) so they NEVER block incoming obstacles!
    const safeY = Math.min(y, 132);
    eng.popups.push({ x: Math.max(85, Math.min(CANVAS_W - 85, x)), y: safeY, text, color, vy: -34, life: 0.85 });
    if (eng.popups.length > 2) eng.popups.shift();
  }, []);

  const drawExerciseForDino = useCallback(
    (kind = 'gate') => {
      if (answerFxTimerRef.current) clearTimeout(answerFxTimerRef.current);
      setAnswerFx(null);
      saltRef.current += 31;
      const seenPool = Array.from(new Set([...persistedSeen, ...sessionSeenRef.current]));
      const batch = getNextUniqueExerciseBatch({
        mode: 'mixed',
        langFilter,
        tier: Math.min(8, Math.max(1, tier, levelConfigRef.current.academicTier || 1)),
        count: 1,
        seenIds: seenPool,
        sessionSalt: saltRef.current,
        sourceBucket: 'game_dino_runner'
      });
      const ex = batch?.[0];
      if (!ex) return null;
      setSessionSeenIds((prev) => [...prev, ex.exerciseId]);
      return { kind, exercise: ex };
    },
    [langFilter, tier, persistedSeen]
  );

  const resetRunState = useCallback(
    (autoStart = true) => {
      safeSfx(playClickSound);
      if (engineRef.current.pendingCoins > 0) {
        flushRunToStorage(false);
      }
      const fresh = createInitialEngine(saveRef.current);
      fresh.nextStageBossDist = levelConfigRef.current.bossIntervalM || 280;
      engineRef.current = fresh;
      setSummaryDist(0);
      setSummaryScore(0);
      setSummaryCoins(0);
      setSummaryDodged(0);
      setKilledByMeta(null);
      setReviveUsed(0);
      setBossAlert(null);
      if (answerFxTimerRef.current) clearTimeout(answerFxTimerRef.current);
      setAnswerFx(null);
      setActiveChallenge(null);
      setRunStatus(autoStart ? 'running' : 'idle');
      syncLiveHudDom(fresh, saveRef.current.coins);
    },
    [flushRunToStorage, syncLiveHudDom]
  );

  const pauseRunCleanly = useCallback(() => {
    flushRunToStorage(false);
    setRunStatus('paused');
  }, [flushRunToStorage]);

  const executeJumpNow = useCallback(
    (eng) => {
      const curSave = saveRef.current;
      const allowed = computeMaxJumps(curSave.jumpLv);
      const canCoyote = eng.jumpsUsed === 0 && eng.coyoteSec > 0;
      if (!canCoyote && eng.jumpsUsed >= allowed) return false;

      const bonus = Math.min(180, (curSave.jumpLv - 1) * 20) + (computeDinoTotalBonuses(curSave).jumpBonus || 0);
      const mult = eng.jumpsUsed === 0 ? 1 : eng.jumpsUsed === 1 ? 0.94 : 0.9;
      eng.vy = -(615 + bonus) * mult;
      eng.jumpsUsed = canCoyote ? 1 : eng.jumpsUsed + 1;
      eng.coyoteSec = 0;
      eng.jumpBufferSec = 0;
      eng.ducking = false;
      eng.squashSec = 0.11;
      spawnBurst(eng, DINO_X + 20, eng.y - 4, eng.jumpsUsed >= 3 ? '#e879f9' : '#67e8f9', 5, 75);
      safeSfx(playClickSound);
      return true;
    },
    [spawnBurst]
  );

  const triggerJump = useCallback(() => {
    const st = runStatusRef.current;
    if (st === 'idle') {
      resetRunState(true);
      return;
    }
    if (st !== 'running') return;
    const eng = engineRef.current;
    if (!executeJumpNow(eng)) {
      eng.jumpBufferSec = 0.12;
    }
  }, [resetRunState, executeJumpNow]);

  const setDucking = useCallback((down) => {
    const eng = engineRef.current;
    eng.ducking = Boolean(down);
    if (down && eng.y < GROUND_Y - 2) {
      eng.vy = Math.max(eng.vy, 520);
    }
  }, []);

  const triggerAirDash = useCallback(() => {
    const st = runStatusRef.current;
    if (st === 'idle') {
      resetRunState(true);
      return;
    }
    if (st !== 'running') return;
    const eng = engineRef.current;
    if (eng.dashCd > 0 || eng.dashSec > 0) return;

    const bonuses = computeDinoTotalBonuses(saveRef.current);
    const cd = Math.max(1.2, computeDashCooldownSec(saveRef.current.dashLv) - (bonuses.dashCdReduction || 0));
    eng.dashSec = 0.45;
    eng.dashCd = cd;
    eng.vy = Math.min(0, eng.vy * 0.2);
    eng.ducking = false;
    eng.happySec = 0.65;
    spawnBurst(eng, DINO_X + 18, eng.y - 26, '#22d3ee', 8, 120);
    addPopup(eng, DINO_X + 46, 118, '⚡ LƯỚT XUNG KÍCH!', '#22d3ee');
    syncLiveHudDom(eng, saveRef.current.coins);
    safeSfx(playMatchSound);
  }, [resetRunState, spawnBurst, addPopup, syncLiveHudDom]);

  const jumpToWorkshop = useCallback(() => {
    safeSfx(playClickSound);
    if (runStatusRef.current === 'running') {
      pauseRunCleanly();
    } else {
      flushRunToStorage(false);
    }
    // Expand the Workshop cleanly when the player clicks the Workshop button
    setSectionFolded('dino_infinite_workshop', false);
    broadcastBulkFold('dino_workshop', false, ['dino_infinite_workshop']);
    setTimeout(() => {
      workshopAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [pauseRunCleanly, flushRunToStorage]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeChallenge) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (runStatusRef.current === 'crashed') {
          if (performance.now() - (engineRef.current.deadAtMs || 0) > 420) {
            resetRunState(true);
          }
          return;
        }
        triggerJump();
      } else if (e.key === 'Enter' || e.key === 'r' || e.key === 'R') {
        if (runStatusRef.current === 'crashed' || runStatusRef.current === 'idle') {
          e.preventDefault();
          resetRunState(true);
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setDucking(true);
      } else if (e.key === 'Shift' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        triggerAirDash();
      } else if (e.key === 'p' || e.key === 'P') {
        if (runStatusRef.current === 'running') pauseRunCleanly();
        else if (runStatusRef.current === 'paused') setRunStatus('running');
      }
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setDucking(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeChallenge, triggerJump, setDucking, triggerAirDash, pauseRunCleanly]);

  // Sync live DOM counters whenever save coins change outside a run
  useEffect(() => {
    syncLiveHudDom(engineRef.current, dinoSave.coins);
  }, [dinoSave.coins, dinoSave.shieldLv, syncLiveHudDom]);

  // Main Silky-Smooth 60FPS Physics & Zero-React-Render Loop!
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastIdlePaint = 0;
    let lastHudSync = 0;
    let lastStaticSignature = '';
    let emaFrameMs = 16.6;

    const tick = (now) => {
      // Zero wasted CPU/GPU when browser tab is hidden!
      if (typeof document !== 'undefined' && document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const rawMs = Math.max(1, now - lastTime);
      const dt = Math.min(0.036, Math.max(0.001, rawMs / 1000));
      lastTime = now;
      const eng = engineRef.current;
      const curSave = saveRef.current;
      const bonuses = computeDinoTotalBonuses(curSave);
      const species = getEffectiveSpecies(curSave.evoLv);
      const statusNow = runStatusRef.current;
      const running = statusNow === 'running';
      const isCalm = calmModeRef.current;
      let shouldRender = running;

      // Fast Adaptive DPR Auto-Guard: locks buttery 60 FPS even in 1080p/4K Fullscreen & budget laptops/phones!
      if (running && rawMs < 120) {
        emaFrameMs = emaFrameMs * 0.88 + rawMs * 0.12;
        if (emaFrameMs > 19.5 && adaptiveDprRef.current > 0.78) {
          adaptiveDprRef.current = Math.max(0.78, Number((adaptiveDprRef.current - 0.15).toFixed(2)));
          emaFrameMs = 16.5;
        } else if (emaFrameMs < 14.2 && adaptiveDprRef.current < (isFullscreenRef.current ? 1.3 : 1.45)) {
          adaptiveDprRef.current = Math.min(isFullscreenRef.current ? 1.3 : 1.45, Number((adaptiveDprRef.current + 0.05).toFixed(2)));
        }
      }

      if (statusNow === 'idle') {
        if (now - lastIdlePaint >= 50) {
          lastIdlePaint = now;
          eng.frameTick += 1;
          eng.scrollPx += 1.1;
          shouldRender = true;
        }
      } else if (!running) {
        if ((eng.fxSec || 0) > 0) {
          eng.fxSec = Math.max(0, eng.fxSec - dt);
          if (eng.fxSec <= 0) eng.fxKind = null;
          if (now - lastIdlePaint >= 33) {
            lastIdlePaint = now;
            eng.frameTick += 1;
            shouldRender = true;
          }
        }
        const sig = `${statusNow}_${eng.isDead ? 'dead' : 'ok'}_${curSave.evoLv}_${curSave.accessoryId}_${Math.floor(eng.dist)}_${eng.shields}_${isCalm}_${eng.fxKind || ''}_${eng.manualSceneIdx ?? -1}_${hellState.tierId}`;
        // Gentle 15 FPS KO dizzy-star spin when crashed so death looks lively!
        if (statusNow === 'crashed' && eng.isDead) {
          if (now - lastIdlePaint >= 66) {
            lastIdlePaint = now;
            eng.frameTick += 1;
            shouldRender = true;
          }
        } else if (sig !== lastStaticSignature) {
          lastStaticSignature = sig;
          shouldRender = true;
        }
      } else {
        lastStaticSignature = '';
      }

      if (running) {
        if ((eng.fxSec || 0) > 0) {
          eng.fxSec = Math.max(0, eng.fxSec - dt);
          if (eng.fxSec <= 0) eng.fxKind = null;
        }
        eng.turboSec = Math.max(0, eng.turboSec - dt);
        eng.feverSec = Math.max(0, eng.feverSec - dt);
        eng.magnetSec = Math.max(0, eng.magnetSec - dt);
        eng.dashSec = Math.max(0, eng.dashSec - dt);
        eng.dashCd = Math.max(0, eng.dashCd - dt);
        eng.happySec = Math.max(0, eng.happySec - dt);
        eng.coyoteSec = Math.max(0, eng.coyoteSec - dt);
        eng.jumpBufferSec = Math.max(0, eng.jumpBufferSec - dt);

        eng.speed = computeInfiniteSpeed(eng.dist, {
          turbo: eng.turboSec > 0,
          fever: eng.feverSec > 0,
          dash: eng.dashSec > 0,
          level100: levelConfigRef.current.level
        });
        const dx = eng.speed * dt;
        eng.scrollPx += dx;
        eng.dist += dx / 18;
        if (eng.squashSec > 0) eng.squashSec = Math.max(0, eng.squashSec - dt);
        if (eng.bossBeamSec > 0) eng.bossBeamSec = Math.max(0, eng.bossBeamSec - dt);
        if (eng.sceneBlend < 1) {
          eng.sceneBlend = Math.min(1, eng.sceneBlend + dt / 1.5);
          if (eng.sceneBlend >= 1) eng.prevScene = null;
        }

        const feverMult = eng.feverSec > 0 ? 2.0 : 1.0;
        const comboMult = 1 + Math.min(2.0, eng.combo * 0.1);
        eng.score += (dx / 10) * species.mult * bonuses.scoreMult * feverMult * comboMult * levelConfigRef.current.rewardMult;

        // Smooth 50-Scene Cross-Fade Transition every 160m (ZERO jarring cut!)
        const scNow = getSceneryAtDistance(eng.dist);
        if (scNow.sceneIdx !== eng.lastBiomeIdx) {
          const prevIdx = eng.lastBiomeIdx;
          eng.prevScene = DINO_SCENERY_SCENES[prevIdx] || null;
          eng.sceneBlend = 0;
          eng.lastBiomeIdx = scNow.sceneIdx;
          addPopup(eng, CANVAS_W / 2, 74, `${scNow.scene.emoji} Cảnh ${scNow.sceneNumber}/50: ${scNow.scene.name}`, '#fde047');
          safeSfx(playHintSound);
        }

        // Auto-repeating Endless 500m Coin Chest (queued in pendingCoins -> ZERO localStorage jank!)
        if (eng.dist >= eng.nextChestDist) {
          const coinBonus = Math.round(30 * computeCoinMultiplier(curSave.greedLv));
          eng.nextChestDist += 500;
          eng.coins += coinBonus;
          eng.pendingCoins += coinBonus;
          eng.score += 200;
          eng.happySec = 1.0;
          addPopup(eng, DINO_X + 75, 108, `🎁 RƯƠNG +${coinBonus}🪙`, '#fde047');
          spawnBurst(eng, DINO_X + 24, eng.y - 34, '#fde047', 8, 120);
          safeSfx(playVictorySound);
        }

        // Vertical Physics
        const wasOnGround = eng.y >= GROUND_Y - 1;
        const gravity = eng.dashSec > 0 ? 320 : eng.ducking ? 2650 : 1720;
        eng.vy += gravity * dt;
        eng.y += eng.vy * dt;

        if (eng.y >= GROUND_Y) {
          eng.y = GROUND_Y;
          eng.vy = 0;
          eng.jumpsUsed = 0;
          eng.coyoteSec = 0.095;
          if (!wasOnGround) {
            eng.squashSec = 0.15;
            spawnBurst(eng, DINO_X + 18, GROUND_Y - 2, getSceneryAtDistance(eng.dist).scene.turfTop, 4, 55);
          }
          if (eng.jumpBufferSec > 0) {
            executeJumpNow(eng);
          }
        } else if (wasOnGround && eng.jumpsUsed === 0) {
          eng.coyoteSec = 0.095;
        }

        // Spawn Live Hovering Cute Stage Boss at every segment (scaled to active 1..100 level!)
        if (!eng.activeBoss?.active && eng.dist >= eng.nextStageBossDist) {
          const lvCfg = levelConfigRef.current;
          eng.stageBossIdx += 1;
          eng.nextStageBossDist += lvCfg.bossIntervalM || 300;
          eng.activeBoss = DinoBossController.createEncounter(eng.stageBossIdx, lvCfg);
          setBossAlert({
            title: `${eng.activeBoss.meta.emoji} TRÙM CHẶN #${eng.stageBossIdx}: ${eng.activeBoss.meta.name}`,
            subtitle: `HP ${eng.activeBoss.maxHp} • Nhặt Cầu ⚡ hoặc giải Cổng Tri Thức để hạ gục Boss!`
          });
          setTimeout(() => setBossAlert(null), 3200);
          safeSfx(playHintSound);
        }

        // Boss Mini-Waves every 600m OR Procedural Fair Waves (pauses dense spam while Stage Boss fights!)
        if (eng.dist >= eng.nextBossDist) {
          eng.nextBossDist += BOSS_WAVE_INTERVAL_M;
          eng.bossWaveIdx += 1;
          const bossWave = buildBossMiniWave(eng.bossWaveIdx);
          eng.obstacles.push(...bossWave.obstacles);
          eng.collectibles.push(...bossWave.collectibles);
          eng.spawnCooldown = bossWave.cooldownSec;
          setBossAlert({ title: bossWave.title, subtitle: bossWave.subtitle });
          setTimeout(() => setBossAlert(null), 3600);
          safeSfx(playHintSound);
        } else {
          eng.spawnCooldown -= dt;
          if (eng.spawnCooldown <= 0) {
            const wave = pickNextObstacleWave(eng.dist, eng.speed, curSave.luckLv, Math.random, levelConfigRef.current.level);
            eng.obstacles.push(...wave.obstacles);
            eng.collectibles.push(...wave.collectibles);
            eng.spawnCooldown = eng.activeBoss?.active ? Math.max(1.35, wave.cooldownSec * 1.45) : wave.cooldownSec;
          }
        }

        // Collectibles (ZERO localStorage / setState / Array-filter GC calls here!)
        const baseMagnetR = 95 + (curSave.magnetLv - 1) * 48 + (bonuses.magnetRadiusBonus || 0);
        const activeMagnetR = eng.magnetSec > 0 || eng.feverSec > 0 ? 500 : baseMagnetR;
        const activeMagnetRSq = activeMagnetR * activeMagnetR;
        const dinoCx = DINO_X + 24;
        const dinoCy = eng.y - (eng.ducking ? 18 : 30);
        const coinMult = computeCoinMultiplier(curSave.greedLv) * bonuses.coinMult;
        const feverChargeBoost = (1 + (curSave.feverLv - 1) * 0.14) * bonuses.feverChargeMult;
        const maxShieldsCap = Math.min(4, 1 + Math.floor(curSave.shieldLv / 2));
        const itLvs = bonuses.itemLevels;

        for (const c of eng.collectibles) {
          if (c.taken) continue;
          c.x -= dx;
          const ddx = dinoCx - c.x;
          const ddy = dinoCy - c.y;
          const distSq = ddx * ddx + ddy * ddy;

          if (distSq < activeMagnetRSq) {
            const d = Math.max(12, Math.sqrt(distSq));
            const pull = eng.magnetSec > 0 || eng.feverSec > 0 ? 640 : 380;
            c.x += (ddx / d) * pull * dt;
            c.y += (ddy / d) * pull * dt;
          }

          if (distSq < 1156) { // 34^2
            c.taken = true;
            if (c.kind === 'coin') {
              const baseC = 2 + (itLvs.coin - 1);
              const gain = Math.max(1, Math.round(baseC * coinMult));
              eng.coins += gain;
              eng.pendingCoins += gain;
              eng.score += (18 + (itLvs.coin - 1) * 6) * species.mult * bonuses.scoreMult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 4 * feverChargeBoost);
              safeSfx(playMatchSound);
            } else if (c.kind === 'gem') {
              const baseG = 6 + (itLvs.gem - 1) * 3;
              const gain = Math.max(3, Math.round(baseG * coinMult));
              eng.coins += gain;
              eng.pendingCoins += gain;
              eng.score += (70 + (itLvs.gem - 1) * 25) * species.mult * bonuses.scoreMult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 11 * feverChargeBoost);
              eng.happySec = 0.65;
              addPopup(eng, DINO_X + 54, 118, `💎 +${gain}🪙`, '#38bdf8');
              spawnBurst(eng, c.x, c.y, '#38bdf8', 6, 100);
              safeSfx(playVictorySound);
            } else if (c.kind === 'star') {
              const gain = Math.max(2, Math.round(3 * coinMult));
              eng.coins += gain;
              eng.pendingCoins += gain;
              eng.score += (48 + (itLvs.star - 1) * 16) * species.mult * bonuses.scoreMult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + (18 + (itLvs.star - 1) * 4) * feverChargeBoost);
              spawnBurst(eng, c.x, c.y, '#fde047', 6, 95);
              safeSfx(playMatchSound);
            } else if (c.kind === 'shield') {
              eng.shields = Math.min(maxShieldsCap, eng.shields + 1);
              eng.score += 35 + (itLvs.shield - 1) * 20;
              eng.turboSec = Math.max(eng.turboSec, 0.4 + (itLvs.shield - 1) * 0.25);
              addPopup(eng, DINO_X + 54, 118, `🛡️ KHIÊN ×${eng.shields}`, '#34d399');
              spawnBurst(eng, c.x, c.y, '#34d399', 6, 95);
              safeSfx(playHintSound);
            } else if (c.kind === 'magnet') {
              const magDur = 8.0 + (itLvs.magnet - 1) * 1.1;
              eng.magnetSec = Math.max(eng.magnetSec, magDur);
              addPopup(eng, DINO_X + 64, 118, `🧲 NAM CHÂM ${magDur.toFixed(0)}s`, '#fb7185');
              safeSfx(playHintSound);
            } else if (c.kind === 'wing_boost') {
              const wingDur = 5.5 + (itLvs.wing_boost - 1) * 0.75 + (bonuses.extraInvulnSec || 0);
              eng.turboSec = Math.max(eng.turboSec, wingDur);
              eng.feverPct = Math.min(100, eng.feverPct + (24 + (itLvs.wing_boost - 1) * 5) * feverChargeBoost);
              eng.happySec = 1.8;
              addPopup(eng, DINO_X + 68, 112, `🪽 BẤT TỬ ${wingDur.toFixed(1)}s`, '#e879f9');
              spawnBurst(eng, c.x, c.y, '#e879f9', 8, 110);
              safeSfx(playVictorySound);
            }

            if (eng.feverPct >= 100 && eng.feverSec <= 0) {
              eng.feverPct = 0;
              eng.feverSec = computeFeverDurationSec(curSave.feverLv);
              eng.happySec = eng.feverSec;
              addPopup(eng, DINO_X + 82, 98, '🌈 SIÊU FEVER ×3!', '#fde047');
              spawnBurst(eng, dinoCx, dinoCy, '#fde047', 8, 130);
              safeSfx(playVictorySound);
            }
          }
        }
        compactInPlace(eng.collectibles, (c) => !c.taken && c.x > -60);

        // Obstacles & Fair Mortal Hitboxes (Fever multiplies score x2 without making Dino immortal!)
        const dLeft = DINO_X + 10;
        const dRight = DINO_X + (eng.ducking ? 48 : 38);
        const dBottom = eng.y - 4;
        const dTop = eng.y - (eng.ducking ? 29 : 50);
        const invincible = eng.turboSec > 0 || eng.dashSec > 0;
        let crashed = false;
        let killerObstacleType = null;

        for (const ob of eng.obstacles) {
          ob.x -= dx * (ob.speedFactor || 1.0);
          if (ob.bounceAnim > 0) ob.bounceAnim = Math.max(0, ob.bounceAnim - dt * 3);

          if (ob.kind === 'air_sine') {
            ob.yOffset = (ob.baseYOffset || 72) + Math.sin(eng.frameTick * 0.06 + (ob.phase || 0)) * (ob.amp || 12);
          } else if (ob.kind === 'meteor') {
            ob.yOffset = Math.max(0, (ob.yOffset || 0) - (ob.vy || 185) * dt);
          }

          const oLeft = ob.x + 6;
          const oRight = ob.x + ob.w - 6;
          const oBottom = GROUND_Y - (ob.yOffset || 0) - 3;
          const oTop = GROUND_Y - (ob.yOffset || 0) - ob.h + 6;

          const hit = dRight > oLeft && dLeft < oRight && dBottom > oTop && dTop < oBottom;
          if (hit) {
            if (ob.isTrampoline && (eng.vy >= -40 || dBottom <= oTop + 20)) {
              eng.vy = -785;
              eng.jumpsUsed = 1;
              eng.happySec = 1.0;
              ob.bounceAnim = 1;
              eng.score += 55 * species.mult * feverMult;
              eng.feverPct = Math.min(100, eng.feverPct + 10 * feverChargeBoost);
              addPopup(eng, DINO_X + 60, 114, '🍄 BẬT SIÊU CAO!', '#fb7185');
              spawnBurst(eng, ob.x + ob.w / 2, oTop, '#fb7185', 7, 110);
              safeSfx(playVictorySound);
              continue;
            }

            if (invincible) {
              const smashBonus = (50 + (curSave.dashLv - 1) * 15) * (eng.feverSec > 0 ? 2 : 1);
              eng.score += smashBonus;
              eng.combo += 1;
              eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
              eng.dodgedCount += 1;
              spawnBurst(eng, ob.x + ob.w / 2, (oTop + oBottom) / 2, '#fde047', 7, 120);
              ob.x = -999;
              safeSfx(playMatchSound);
            } else if (eng.shields > 0) {
              eng.shields -= 1;
              addPopup(eng, DINO_X + 54, 116, '🛡️ KHIÊN ĐỠ!', '#67e8f9');
              spawnBurst(eng, ob.x + ob.w / 2, (oTop + oBottom) / 2, '#67e8f9', 8, 120);
              ob.x = -999;
              safeSfx(playHintSound);
            } else {
              crashed = true;
              killerObstacleType = ob.type;
              break;
            }
          } else if (!ob.passed && oRight < dLeft) {
            ob.passed = true;
            eng.dodgedCount += 1;
            eng.combo += 1;
            eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
            eng.feverPct = Math.min(100, eng.feverPct + 4 * feverChargeBoost);
            if (eng.feverPct >= 100 && eng.feverSec <= 0) {
              eng.feverPct = 0;
              eng.feverSec = computeFeverDurationSec(curSave.feverLv);
              eng.happySec = eng.feverSec;
              addPopup(eng, DINO_X + 82, 98, '🌈 FEVER ×2 ĐIỂM!', '#fde047');
              safeSfx(playVictorySound);
            }
          }
        }
        compactInPlace(eng.obstacles, (ob) => ob.x > -110);

        // Update Live Cute Stage Boss Encounter (Projectiles + ⚡ Counter-Strike Orbs + Victory Loot!)
        if (!crashed && eng.activeBoss?.active) {
          const bossEv = DinoBossController.update(eng.activeBoss, dt, {
            dinoY: eng.y,
            dinoDucking: eng.ducking,
            invincible,
            shields: eng.shields,
            powerLv: (curSave.powerLv || 1) + (bonuses.extraBossDmg || 0),
            viewW: Math.max(680, Math.round(canvasBoxSizeRef.current.w || CANVAS_W))
          });
          if (bossEv) {
            if (bossEv.orbCollected || bossEv.bossDamaged > 0) {
              eng.bossBeamSec = 0.28;
              eng.score += 95 * bossEv.bossDamaged;
              addPopup(eng, eng.activeBoss.x, eng.activeBoss.y - 44, `⚡ -${bossEv.bossDamaged} HP`, '#38bdf8');
              spawnBurst(eng, eng.activeBoss.x, eng.activeBoss.y, '#fde047', 8, 130);
              safeSfx(playMatchSound);
            }
            if (bossEv.shieldBlocked) {
              eng.shields = Math.max(0, eng.shields - 1);
              addPopup(eng, DINO_X + 54, 116, '🛡️ KHIÊN CHẶN BOSS!', '#67e8f9');
              safeSfx(playHintSound);
            } else if (bossEv.hitPlayer) {
              crashed = true;
              killerObstacleType = 'meteor_fall';
            }
            if (bossEv.bossDefeated) {
              const lvCfg = levelConfigRef.current;
              const loot = Math.round(bossEv.rewardCoins * computeCoinMultiplier(curSave.greedLv) * lvCfg.coinMult);
              const invulnSec = 3.5 + ((curSave.armorLv || 1) - 1) * 0.45;
              eng.coins += loot;
              eng.pendingCoins += loot;
              eng.score += 650 * lvCfg.rewardMult;
              eng.turboSec = Math.max(eng.turboSec, invulnSec);
              eng.happySec = 2.4;
              spawnBurst(eng, eng.activeBoss.x, eng.activeBoss.y, '#fde047', 16, 175);
              spawnBurst(eng, eng.activeBoss.x, eng.activeBoss.y, '#f472b6', 12, 150);
              addPopup(eng, CANVAS_W / 2, 92, `👑 HẠ BOSS! +${loot} 🪙`, '#fde047');
              safeSfx(playVictorySound);
              commitSave((p) => ({ ...p, bossesDefeated: (p.bossesDefeated || 0) + 1 }));
              const nextProg = dinoLevelEngine.completeLevel(lvCfg.level, 3, Math.floor(eng.score));
              if (nextProg.currentLevel !== lvCfg.level) {
                setGameLevel(nextProg.currentLevel);
              }
              showAutoTip(`👑 Hạ gục ${eng.activeBoss.meta.emoji} ${eng.activeBoss.meta.name}! +${loot} 🪙 • Mở Cấp ${nextProg.currentLevel}/100!`, 3500);
            }
          }
        }

        for (const p of eng.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 280 * dt;
          p.life -= dt;
        }
        compactInPlace(eng.particles, (p) => p.life > 0);

        for (const pop of eng.popups) {
          pop.y += pop.vy * dt;
          pop.life -= dt;
        }
        compactInPlace(eng.popups, (pop) => pop.life > 0);

        // Knowledge Gate every 250m
        if (!crashed && eng.dist >= eng.nextGateDist) {
          eng.nextGateDist += GATE_INTERVAL_M;
          flushRunToStorage(false);
          const chal = drawExerciseForDino('gate');
          if (chal) {
            setRunStatus('gate');
            setActiveChallenge(chal);
            safeSfx(playHintSound);
          }
        }

        if (crashed) {
          safeSfx(playMismatchSound);
          eng.isDead = true;
          eng.deadAtMs = performance.now();
          eng.ducking = false;
          spawnBurst(eng, DINO_X + 24, eng.y - 26, '#fb7185', 8, 130);
          const killerMeta = getObstacleMetaById(killerObstacleType);
          setKilledByMeta(killerMeta);
          try {
            recordDinoCrashLog({
              distM: Math.floor(eng.dist),
              score: Math.floor(eng.score),
              level100: levelConfigRef.current.level,
              speed: Math.round(eng.speed),
              obstacle: killerMeta
            });
          } catch {}
          flushRunToStorage(true);
          setRunStatus('crashed');
        }

        eng.frameTick += 1;
        // Direct lightweight DOM text patch at ~10Hz -> 0 React re-renders during gameplay!
        if (now - lastHudSync >= 100 || crashed) {
          lastHudSync = now;
          syncLiveHudDom(eng, curSave.coins);
        }
      }

      if (shouldRender && canvasRef.current) {
        const fsNow = isFullscreenRef.current;
        const box = canvasBoxSizeRef.current;
        renderDinoFrame(canvasRef.current, eng, species, curSave.accessoryId, {
          calmMode: isCalm,
          mascotId: curSave.mascotId || 'dino',
          trailId: curSave.trailId || 'stardust',
          trailLv: curSave.trailLevels?.[curSave.trailId || 'stardust'] || 1,
          level100: levelConfigRef.current.level,
          isFullscreen: fsNow,
          hudTopInsetPx: fsNow ? 38 : 10,
          boxWidth: box.w,
          boxHeight: box.h,
          adaptiveDprCap: adaptiveDprRef.current
        });
      }

      // Zero-rerender imperative live race telemetry to Online Room peers & spectators (~1.3Hz)
      if (coStudyRoomRef.current?.isInRoom && !eng.isDead && now - lastOnlineSyncRef.current >= 750) {
        lastOnlineSyncRef.current = now;
        realtimeGameService.sendCoPlayTelemetry({
          kind: 'game',
          gameId: 'dino_runner',
          activityTitle: '🦖 Khủng Long Siêu Cute Pro',
          dist: Math.floor(eng.dist),
          score: Math.floor(eng.score),
          level: levelConfigRef.current.level,
          combo: eng.combo,
          streak: eng.combo,
          bossHp: eng.activeBoss?.active ? eng.activeBoss.hp : null,
          status: 'active'
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [drawExerciseForDino, executeJumpNow, flushRunToStorage, spawnBurst, addPopup, syncLiveHudDom]);

  const handleOpenReviveExercise = () => {
    if (reviveUsed >= MAX_REVIVES_PER_RUN) return;
    const chal = drawExerciseForDino('revive');
    if (chal) {
      safeSfx(playClickSound);
      setActiveChallenge(chal);
    }
  };

  const triggerAnswerFx = useCallback(
    (isCorrect, customLabel = '') => {
      if (answerFxTimerRef.current) clearTimeout(answerFxTimerRef.current);
      const durationMs = isCorrect ? 2800 : 1950;
      const durationSec = durationMs / 1000;
      const kind = isCorrect ? 'correct' : 'wrong';
      const label = customLabel || (isCorrect ? 'CHÍNH XÁC • VÂN MÂY CÁT TƯỜNG!' : 'BÁO ĐỘNG • TRẢ LỜI SAI!');

      setAnswerFx({ id: Date.now() + Math.random(), kind, label });
      const eng = engineRef.current;
      eng.fxKind = kind;
      eng.fxSec = durationSec;
      eng.fxMaxSec = durationSec;

      if (isCorrect) {
        eng.happySec = Math.max(eng.happySec || 0, 2.2);
        spawnBurst(eng, DINO_X + 26, eng.y - 34, '#fde047', 8, 125);
        spawnBurst(eng, DINO_X + 26, eng.y - 34, '#34d399', 6, 95);
      } else {
        safeSfx(playAlarmWrongSound);
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate([90, 45, 90, 45, 140]);
          }
        } catch {}
      }

      answerFxTimerRef.current = setTimeout(() => {
        setAnswerFx(null);
      }, durationMs);
    },
    [spawnBurst]
  );

  const handleExerciseAnswerResult = useCallback(
    ({ isCorrect }) => {
      triggerAnswerFx(
        Boolean(isCorrect),
        isCorrect ? 'CHÍNH XÁC • VÂN MÂY CÁT TƯỜNG!' : 'BÁO ĐỘNG • TRẢ LỜI SAI!'
      );
    },
    [triggerAnswerFx]
  );

  const handleExerciseComplete = useCallback(
    (result) => {
      const ok = (result?.correct || 0) >= 1;
      const kind = activeChallenge?.kind || 'gate';
      const exId = activeChallenge?.exercise?.exerciseId;
      setSolvedCount((v) => v + 1);
      setCorrectCount((v) => v + (ok ? 1 : 0));
      setActiveChallenge(null);

      try {
        const res = recordArenaSessionResult({
          mode: 'mixed',
          gameId: 'dino_runner',
          tier,
          solved: 1,
          correct: ok ? 1 : 0,
          sessionBestStreak: ok ? 1 : 0,
          exerciseIds: exId ? [exId] : []
        });
        if (res?.state) onStateUpdated?.(res);
      } catch {}

      if (ok) {
        safeSfx(playVictorySound);
        const curSave = saveRef.current;
        const coinBonus = Math.round(25 * computeCoinMultiplier(curSave.greedLv));
        const maxShieldsCap = Math.min(4, 1 + Math.floor(curSave.shieldLv / 2));
        const eng = engineRef.current;
        eng.isDead = false;
        eng.obstacles = [];
        eng.turboSec = Math.max(eng.turboSec, 2.0);
        eng.feverPct = Math.min(100, eng.feverPct + 28);
        eng.score += 180;
        eng.coins += coinBonus;
        eng.happySec = 2.0;
        if (curSave.shieldLv >= 3 && eng.shields < maxShieldsCap) {
          eng.shields += 1;
        }
        // Knowledge Gate mastery deals a devastating Knowledge Strike to any active Stage Boss!
        if (eng.activeBoss?.active) {
          const strike = DinoBossController.applyKnowledgeStrike(eng.activeBoss, curSave.powerLv || 1);
          eng.bossBeamSec = 0.4;
          if (strike.defeated) {
            const bossLoot = Math.round(strike.rewardCoins * computeCoinMultiplier(curSave.greedLv));
            eng.coins += bossLoot;
            eng.pendingCoins += bossLoot;
            commitSave((p) => ({ ...p, bossesDefeated: (p.bossesDefeated || 0) + 1 }));
            const nextProg = dinoLevelEngine.completeLevel(levelConfigRef.current.level, 3, Math.floor(eng.score));
            setGameLevel(nextProg.currentLevel);
          }
        }
        commitSave((p) => ({ ...p, coins: p.coins + coinBonus }));
        syncLiveHudDom(eng, curSave.coins + coinBonus);

        if (kind === 'revive') {
          setReviveUsed((r) => r + 1);
          setKilledByMeta(null);
          setBannerTip(`❤️‍🔥 Cứu mạng thành công (đã dùng 1/${MAX_REVIVES_PER_RUN} lượt)! +${coinBonus} 🪙 Xu & 2s an toàn!`);
          triggerAnswerFx(true, `CỨU MẠNG THÀNH CÔNG • +${coinBonus} XU!`);
        } else {
          setBannerTip(`⛩️ Vượt Cổng Tri Thức! +180 điểm, +${coinBonus} 🪙 Xu & 2s an toàn!`);
          triggerAnswerFx(true, `CHÍNH XÁC • VÂN MÂY +${coinBonus} XU!`);
          if (coStudyRoomRef.current?.isInRoom) {
            coStudyRoomRef.current.sendCoPlayGameAction('dino_runner', 'coop_boss_zap', { dist: Math.floor(eng.dist) }, { summary: `vượt Cổng Tri Thức tại ${Math.floor(eng.dist)}m & gửi Tia Sét tiếp sức!`, emoji: '⚡' });
          }
        }
        setRunStatus('running');
      } else {
        safeSfx(playMismatchSound);
        if (kind === 'revive') {
          setBannerTip('Chưa chính xác — hãy thử lại hoặc vào Xưởng Vô Cực ∞ nâng cấp Khủng Long nhé!');
          setRunStatus('crashed');
        } else {
          engineRef.current.obstacles = [];
          setBannerTip('Chưa mở rương cổng — tiếp tục chạy thận trọng nhé!');
          setRunStatus('running');
        }
      }
    },
    [activeChallenge, tier, onStateUpdated, commitSave, syncLiveHudDom, triggerAnswerFx]
  );

  const handleBuyUpgrade = (track) => {
    const curLv = dinoSave[track.key] || 1;
    const cost = getUpgradeCost(track, curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${cost} 🪙 Xu để nâng ${track.name} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      [track.key]: curLv + 1
    }));
    showAutoTip(`✨ Đã nâng ${track.name} lên Lv${curLv + 1} ∞!`);
  };

  const handleSelectMascot = (mascot) => {
    safeSfx(playClickSound);
    commitSave((prev) => ({ ...prev, mascotId: mascot.id }));
    showAutoTip(`✨ Đổi sang ${mascot.emoji} ${mascot.name} (Lv${dinoSave.mascotLevels?.[mascot.id] || 1})!`);
  };

  const handleUpgradeMascot = (mascot) => {
    const curLv = dinoSave.mascotLevels?.[mascot.id] || 1;
    const cost = getMascotUpgradeCost(curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${cost} 🪙 Xu để nâng ${mascot.emoji} ${mascot.shortName} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      mascotId: mascot.id,
      mascotLevels: { ...(prev.mascotLevels || {}), [mascot.id]: curLv + 1 }
    }));
    showAutoTip(`🚀 Nâng ${mascot.emoji} ${mascot.name} lên Lv${curLv + 1} • ${mascot.formatPassive(curLv + 1)}!`);
  };

  const handleSelectOrBuyAccessory = (acc) => {
    const owned = (dinoSave.ownedAccessories || ['none']).includes(acc.id);
    if (owned) {
      safeSfx(playClickSound);
      commitSave((prev) => ({ ...prev, accessoryId: acc.id }));
      showAutoTip(`🎀 Đã đeo ${acc.icon} ${acc.name} (Lv${dinoSave.accessoryLevels?.[acc.id] || 1})!`);
      return;
    }
    if (dinoSave.coins < acc.cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${acc.cost} 🪙 Xu để mở khóa ${acc.icon} ${acc.name}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - acc.cost,
      ownedAccessories: Array.from(new Set([...(prev.ownedAccessories || ['none']), acc.id])),
      accessoryId: acc.id
    }));
    showAutoTip(`👑 Mở khóa & đeo ${acc.icon} ${acc.name}!`);
  };

  const handleUpgradeAccessory = (acc) => {
    const curLv = dinoSave.accessoryLevels?.[acc.id] || 1;
    const cost = getAccessoryUpgradeCost(acc, curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${cost} 🪙 Xu để nâng ${acc.icon} ${acc.name} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      accessoryId: acc.id,
      ownedAccessories: Array.from(new Set([...(prev.ownedAccessories || ['none']), acc.id])),
      accessoryLevels: { ...(prev.accessoryLevels || {}), [acc.id]: curLv + 1 }
    }));
    showAutoTip(`✨ Nâng ${acc.icon} ${acc.name} lên Lv${curLv + 1} (${acc.formatEffect(curLv + 1)})!`);
  };

  const handleUpgradeCollectible = (item) => {
    const curLv = dinoSave.itemLevels?.[item.id] || 1;
    const cost = getCollectibleUpgradeCost(item.id, curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${cost} 🪙 Xu để nâng ${item.icon} ${item.name} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      itemLevels: { ...(prev.itemLevels || {}), [item.id]: curLv + 1 }
    }));
    showAutoTip(`💎 Nâng ${item.icon} ${item.name} lên Lv${curLv + 1}: ${formatCollectibleItemEffect(item.id, curLv + 1)}!`);
  };

  const handleSelectOrBuyTrail = (trail) => {
    const owned = (dinoSave.ownedTrails || ['stardust']).includes(trail.id);
    if (owned) {
      safeSfx(playClickSound);
      commitSave((prev) => ({ ...prev, trailId: trail.id }));
      showAutoTip(`🌈 Đã trang bị vệt ${trail.icon} ${trail.name} (Lv${dinoSave.trailLevels?.[trail.id] || 1})!`);
      return;
    }
    if (dinoSave.coins < trail.cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${trail.cost} 🪙 Xu để mở khóa vệt ${trail.icon} ${trail.name}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - trail.cost,
      ownedTrails: Array.from(new Set([...(prev.ownedTrails || ['stardust']), trail.id])),
      trailId: trail.id
    }));
    showAutoTip(`✨ Đã mở khóa & trang bị vệt ${trail.icon} ${trail.name}!`);
  };

  const handleUpgradeTrail = (trail) => {
    const curLv = dinoSave.trailLevels?.[trail.id] || 1;
    const cost = getTrailUpgradeCost(trail, curLv);
    if (dinoSave.coins < cost) {
      safeSfx(playMismatchSound);
      showAutoTip(`Cần ${cost} 🪙 Xu để nâng vệt ${trail.icon} ${trail.name} lên Lv${curLv + 1}!`);
      return;
    }
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      trailId: trail.id,
      ownedTrails: Array.from(new Set([...(prev.ownedTrails || ['stardust']), trail.id])),
      trailLevels: { ...(prev.trailLevels || {}), [trail.id]: curLv + 1 }
    }));
    showAutoTip(`⚡ Nâng vệt ${trail.icon} ${trail.name} lên Lv${curLv + 1} (${trail.formatEffect(curLv + 1)})!`);
  };

  const openMistakeNotebook = (defaultTab = 'questions') => {
    safeSfx(playClickSound);
    if (runStatusRef.current === 'running') pauseRunCleanly();
    setNotebookTab(defaultTab);
    setNotebookOpen(true);
  };

  const handleClaimMilestone = (ms) => {
    const already = (dinoSave.claimedMilestones || []).includes(ms.id);
    if (already || Math.max(dinoSave.bestDist, summaryDist) < ms.dist) return;
    safeSfx(playVictorySound);
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins + ms.rewardCoins,
      claimedMilestones: Array.from(new Set([...(prev.claimedMilestones || []), ms.id]))
    }));
    setBannerTip(`🎁 Nhận thưởng mốc ${ms.title}: +${ms.rewardCoins} 🪙 Xu!`);
  };

  const handleCanvasTouchStart = (e) => {
    if (e.touches?.[0]) touchStartYRef.current = e.touches[0].clientY;
  };
  const handleCanvasTouchMove = (e) => {
    if (touchStartYRef.current == null || !e.touches?.[0]) return;
    if (e.touches[0].clientY - touchStartYRef.current > 28) setDucking(true);
  };
  const handleCanvasTouchEnd = (e) => {
    if (touchStartYRef.current != null && e.changedTouches?.[0]) {
      if (e.changedTouches[0].clientY - touchStartYRef.current > 28) setDucking(false);
      else triggerJump();
    }
    touchStartYRef.current = null;
  };

  const challengePortal =
    activeChallenge?.exercise && typeof document !== 'undefined'
      ? createPortal(
          <div className="quiz-fit-backdrop fixed inset-0 z-[99980] bg-slate-950/92">
            <div
              className={`quiz-fit-modal-frame relative w-full max-w-2xl arena-pop-once space-y-2 my-auto rounded-[26px] p-1 ${
                answerFx?.kind === 'wrong' ? 'dino-alarm-shake' : ''
              }`}
            >
              <DinoAnswerFeedbackOverlay fx={answerFx} compact fullscreen />
              <div className="quiz-hide-short-landscape uni-ornate-frame rounded-2xl bg-gradient-to-r from-emerald-950/95 via-slate-900 to-cyan-950/95 border border-emerald-400/50 px-3 py-2 flex items-center justify-between gap-2 text-xs text-white">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg sm:text-xl shrink-0">{activeSpecies.emoji}</span>
                  <div className="min-w-0">
                    <div className="font-black text-emerald-300 text-[11px] sm:text-xs leading-snug truncate">
                      {activeChallenge.kind === 'revive'
                        ? '❤️‍🔥 Giải 1 Câu Đúng Để HỒI SINH VÔ CỰC!'
                        : '⛩️ Cổng Tri Thức Vô Cực — Giải Đúng Nhận Xu & Bất Tử 4.8s!'}
                    </div>
                    <div className="text-[10.5px] sm:text-[11px] text-slate-300 truncate">
                      Quãng đường: {summaryDist}m • Vòng ∞{activeBiomeInfo.loopCount} • Điểm: {summaryScore.toLocaleString()}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 font-black shrink-0 text-[10.5px]">
                  Cấp {tier}
                </span>
              </div>

              <SuperExerciseRunner
                key={activeChallenge?.exercise?.exerciseId || 'dino_ex'}
                exercises={activeExercises}
                title={activeChallenge?.kind === 'revive' ? '❤️‍🔥 Giải Cứu Khủng Long Vô Cực' : '⛩️ Cổng Tri Thức Vô Cực'}
                subtitle="Trả lời đúng để kích hoạt Bất Tử 4.8s, +35% Fever & nhận Xu nâng cấp!"
                tier={tier}
                stage={null}
                maxHearts={0}
                secondsPerQuestion={25}
                singleQuestionMode
                showAnswerFx={false}
                petStage={petEvo.stage}
                petAccessory={pet.equippedAccessory}
                onAnswerResult={handleExerciseAnswerResult}
                onComplete={handleExerciseComplete}
                onClose={() => {
                  setActiveChallenge(null);
                  setRunStatus(activeChallenge?.kind === 'revive' ? 'crashed' : 'running');
                }}
              />
            </div>
          </div>,
          portalTarget || document.body
        )
      : null;

  const unlockedObstaclesCount = useMemo(
    () => DINO_OBSTACLES.filter((o) => Math.max(dinoSave.bestDist, summaryDist) >= o.minDist).length,
    [dinoSave.bestDist, summaryDist]
  );

  return (
    <div
      className="space-y-3"
      data-dino-root="true"
      data-dino-running={runStatus === 'running' ? 'true' : 'false'}
      data-dino-storage-key={DINO_UPGRADE_STORAGE_KEY}
    >
      {challengePortal}

      <MistakeNotebookProModal
        isOpen={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        initialTab={notebookTab}
        portalTarget={portalTarget}
      />

      {/* Ultra-Clean Pro Studio Top Bar — ZERO redundant text, ZERO clipped buttons on any viewport! */}
      {!focusStage && (
        <>
        <GameTopBar
          compact
          badge={`DINO PRO • ×${(activeSpecies.mult * totalBonuses.scoreMult).toFixed(2)}Đ`}
          badgeCls="bg-emerald-500/25 text-emerald-200 border-emerald-400/45"
          title={`${activeMascotObj.emoji} ${activeMascotObj.name} Lv${totalBonuses.mascotLv}`}
          subtitle=""
          objective="Đường chạy đặc 100% mượt 60FPS • Tăng độ khó dần qua 8 giai đoạn • 50 cảnh & 42 chướng ngại!"
          accentGrad="from-emerald-950 via-slate-900 to-indigo-950"
          onClose={onClose}
          stats={[
            { label: 'Kỷ Lục', value: `${dinoSave.bestDist.toLocaleString()}m`, tone: 'border-cyan-400/35 text-cyan-200' },
            { label: 'Tiến Hóa', value: `${activeSpecies.emoji} Lv${dinoSave.evoLv}`, tone: 'border-emerald-400/35 text-emerald-200' }
          ]}
          rules={DINO_RULES}
          level100={{
            gameId: 'dino_runner',
            level: gameLevel,
            onSelectLevel: (nextLv) => {
              setGameLevel(nextLv);
              if (runStatusRef.current === 'running') {
                engineRef.current.nextStageBossDist = Math.floor(engineRef.current.dist) + dinoLevelEngine.getConfig(nextLv).bossIntervalM;
              }
            }
          }}
          rightExtra={
            <>
              <button
                type="button"
                data-dino-notebook-btn="true"
                onClick={() => openMistakeNotebook('questions')}
                className="arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-100 font-black text-xs shadow cursor-pointer whitespace-nowrap"
                title="Mở Sổ Tay Lỗi Sai, Phân Tích & Ghi Chú Học Lại"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Sổ Lỗi</span>
                {notebookSummary.activeCount > 0 && (
                  <span className="px-1.5 py-[1px] rounded-full bg-rose-500 text-white text-[9.5px] font-black">
                    {notebookSummary.activeCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={jumpToWorkshop}
                className="arena-tactile-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow cursor-pointer whitespace-nowrap"
              >
                <Wrench className="w-3.5 h-3.5 shrink-0" />
                <span>Xưởng ({dinoSave.coins.toLocaleString()})</span>
              </button>
            </>
          }
        />
        <CoPlayLiveActionBar
          gameId="dino_runner"
          modeBadge="🦖 ĐUA KHỦNG LONG & TIẾP SỨC LIVE"
          statusText="Đua quãng đường trực tiếp 60FPS — Gửi Khiên & Tia Sét hỗ trợ bạn đang chạy!"
          liveBanner={dinoCoopBanner}
          quickActions={[
            {
              id: 'dino_send_shield',
              emoji: '🛡️',
              label: 'Tặng +1 Khiên',
              tone: 'bg-cyan-400 text-slate-950 border-cyan-200',
              onClick: () => {
                coStudyRoom?.sendCoPlayGameAction('dino_runner', 'coop_shield', {}, { summary: 'tiếp sức +1 Khiên Bảo Vệ trên đường chạy!', emoji: '🛡️' });
                setDinoCoopBanner('🛡️ Đã gửi +1 Khiên tiếp sức cho bạn cùng phòng!');
              }
            },
            {
              id: 'dino_send_zap',
              emoji: '⚡',
              label: 'Phóng Sét Hỗ Trợ',
              tone: 'bg-amber-400 text-slate-950 border-amber-200',
              onClick: () => {
                coStudyRoom?.sendCoPlayGameAction('dino_runner', 'coop_boss_zap', {}, { summary: 'phóng Tia Sét +25% Fever đánh Boss!', emoji: '⚡' });
                setDinoCoopBanner('⚡ Đã phóng Tia Sét hỗ trợ cho đồng đội!');
              }
            }
          ]}
          choiceProposal={{
            title: 'Thử thách Đua Khủng Long Pro:',
            subtitle: 'Chọn mốc mục tiêu đua cùng bạn bè!',
            options: [
              { id: 'race_500', emoji: '🏁', label: 'Ai chạm 500m trước thắng!' },
              { id: 'race_1000', emoji: '🔥', label: 'Đua chạm 1,000m vượt Boss!' },
              { id: 'switch_mono', emoji: '🎲', label: 'Đổi sang Cờ Tỉ Phú PvP', action: { kind: 'launch_game', gameId: 'monopoly' } },
              { id: 'switch_tower', emoji: '🏰', label: 'Đổi sang Phá Tháp Co-op', action: { kind: 'launch_game', gameId: 'tower' } }
            ]
          }}
        />
        </>
      )}

      {bannerTip && (
        <div className="rounded-xl bg-emerald-950/90 border border-emerald-400/40 px-3 py-1.5 text-[11.5px] font-bold text-emerald-100 flex items-center justify-between gap-2">
          <span className="truncate">{bannerTip}</span>
          <button
            type="button"
            onClick={() => setBannerTip('')}
            className="text-slate-300 hover:text-white text-xs font-black cursor-pointer px-1 shrink-0"
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}

      {bossAlert && (
        <div className="rounded-2xl bg-gradient-to-r from-fuchsia-950 via-rose-950 to-amber-950 border border-amber-300/60 px-3.5 py-2 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-200">{bossAlert.title}</div>
            <div className="text-[11px] text-rose-100 font-semibold">{bossAlert.subtitle}</div>
          </div>
          <span className="px-2.5 py-0.5 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black shrink-0">
            SÓNG BOSS
          </span>
        </div>
      )}

      {/* SOLID OPAQUE 60FPS STAGE — 100% edge-to-edge full viewport in Fullscreen (ZERO wasted bars!) */}
      <div
        data-dino-stage="true"
        data-dino-fx-state={answerFx?.kind || 'none'}
        data-hell-active={hellState.isHellActive ? 'true' : 'false'}
        data-hell-tier={hellState.tierId}
        data-curse-fog={hellState.curses.includes('cursed_fog') ? 'true' : 'false'}
        className={`relative ${
          isFullscreen
            ? 'dino-stage-fullscreen'
            : 'rounded-[24px] p-2 sm:p-3 border-2 border-[#4f46e5] border-b-[5px] border-b-[#1e1b4b] shadow-2xl space-y-2'
        } bg-[#161a36] ${answerFx?.kind === 'wrong' ? 'dino-alarm-shake' : ''}`}
      >
        <DinoAnswerFeedbackOverlay fx={answerFx} fullscreen={isFullscreen} />

        {/* ULTRA-COMPACT SINGLE-ROW HUD (Left stats scroll smoothly, Right control buttons ALWAYS pinned!) */}
        <div
          data-dino-hud-bar="true"
          className={
            isFullscreen
              ? 'absolute top-[max(6px,env(safe-area-inset-top))] left-[max(8px,env(safe-area-inset-left))] right-[max(8px,env(safe-area-inset-right))] z-20 flex flex-nowrap items-center justify-between gap-1.5 pointer-events-none'
              : 'flex flex-nowrap items-center justify-between gap-1.5 text-[10.5px] sm:text-xs'
          }
        >
          {/* Left scrollable micro telemetry pills — compact on 390px phone so all 4 stats fit with crisp breathing room! */}
          <div className="dino-no-scrollbar flex flex-nowrap items-center gap-0.5 sm:gap-1 min-w-0 overflow-x-auto pointer-events-auto">
            <span className={`${isFullscreen ? 'dino-hud-pill text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full' : 'px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl bg-[#20194b] border border-cyan-300/45 text-[9.5px] sm:text-xs'} text-cyan-200 font-black tabular-nums whitespace-nowrap`}>
              🏁 <span ref={hudDistRef}>{`${summaryDist.toLocaleString()}m`}</span>
            </span>
            <span className={`${isFullscreen ? 'dino-hud-pill text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full' : 'px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl bg-[#20194b] border border-fuchsia-300/45 text-[9.5px] sm:text-xs'} text-fuchsia-200 font-black tabular-nums whitespace-nowrap`}>
              ⭐ <span ref={hudScoreRef}>{summaryScore.toLocaleString()}</span>
            </span>
            <span className={`${isFullscreen ? 'dino-hud-pill text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full' : 'px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl bg-[#20194b] border border-amber-300/45 text-[9.5px] sm:text-xs'} text-amber-200 font-black tabular-nums whitespace-nowrap`}>
              🪙 <span ref={hudCoinsRef}>{dinoSave.coins.toLocaleString()}</span>
            </span>
            <span className={`${isFullscreen ? 'dino-hud-pill text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-full' : 'px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl bg-[#20194b] border border-emerald-300/45 text-[9.5px] sm:text-xs'} text-emerald-200 font-black whitespace-nowrap`}>
              <span ref={hudShieldRef}>{`🛡️×${engineRef.current.shields}`}</span>
            </span>
            <span className={`hidden sm:inline-flex ${isFullscreen ? 'dino-hud-pill text-[10px] px-2 py-0.5 rounded-full' : 'px-2 py-1 rounded-xl bg-slate-900 border border-rose-400/35'} font-black whitespace-nowrap ${levelConfig.isHell ? 'text-rose-200' : 'text-indigo-200'}`}>
              {levelConfig.realm.emoji} Lv{gameLevel}/100
            </span>
            <span
              ref={hudGateRef}
              className={`hidden md:inline-flex ${isFullscreen ? 'dino-hud-pill text-[10px] px-2 py-0.5 rounded-full' : 'px-2 py-1 rounded-xl bg-slate-900 border border-white/15'} text-slate-200 font-bold whitespace-nowrap`}
            >
              {isFullscreen ? `⛩️ ${engineRef.current.nextGateDist}m` : `⛩️ Cổng: ${engineRef.current.nextGateDist}m`}
            </span>
            <span
              ref={hudBoostBadgeRef}
              style={{ display: 'none' }}
              className="px-2 py-0.5 rounded-full bg-fuchsia-600/80 border border-fuchsia-200/70 text-white font-black text-[10px] whitespace-nowrap"
            />
          </div>

          {/* Right PINNED compact FX icon toggles (NEVER clips off mobile portrait screen!) */}
          <div className="flex flex-nowrap items-center gap-1 shrink-0 pointer-events-auto">
            <div className={`hidden sm:flex items-center gap-1.5 ${isFullscreen ? 'dino-hud-pill px-2.5 py-0.5 rounded-full' : 'px-2 py-1 rounded-xl bg-[#20194b] border border-pink-300/45'}`}>
              <span ref={hudFeverTextRef} className="text-[10px] font-black text-pink-100 tabular-nums whitespace-nowrap">
                {isFullscreen ? '🌈 0%' : '🌈 Fever 0%'}
              </span>
              <div className={`${isFullscreen ? 'w-10 sm:w-14 h-1.5' : 'w-10 sm:w-14 h-2'} rounded-full bg-slate-900/90 border border-white/15 overflow-hidden`}>
                <div
                  ref={hudFeverBarRef}
                  className="h-full rounded-full bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-300"
                  style={{ width: '4%' }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                safeSfx(playClickSound);
                setCalmMode((v) => !v);
              }}
              className={`dino-fx-btn dino-fx-btn-dark inline-flex items-center justify-center ${isFullscreen ? 'w-7 h-7 rounded-full' : 'h-7 px-2 gap-1 rounded-xl'} text-[10.5px] font-bold cursor-pointer ${
                calmMode
                  ? 'border-emerald-400/70 text-emerald-200'
                  : 'text-slate-200'
              }`}
              title={calmMode ? 'Đang bật Nền Dịu Mắt — bấm để hiện đủ chi tiết' : 'Đang bật Nền Đầy Đủ — bấm để dịu mắt'}
              aria-label="Đổi chế độ nền dịu mắt"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              data-dino-focus-btn="true"
              onClick={() => {
                safeSfx(playClickSound);
                setFocusStage(!isFullscreen);
                toggleFullscreen();
              }}
              className={`dino-fx-btn inline-flex items-center justify-center gap-1 ${isFullscreen ? 'h-7 px-2 rounded-full' : 'h-7 px-2.5 rounded-xl'} text-[10.5px] font-black cursor-pointer whitespace-nowrap ${
                isFullscreen || focusStage
                  ? 'bg-[#34d399] border-[#d1fae5] text-[#052e16]'
                  : 'bg-[#38bdf8] border-[#e0f2fe] text-[#082f49]'
              }`}
              title={isFullscreen ? 'Thu nhỏ game về màn hình thường (Esc)' : 'Mở rộng game tối đa toàn màn hình'}
              aria-label={isFullscreen ? 'Thu nhỏ game' : 'Mở toàn màn hình'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className={isFullscreen ? 'hidden md:inline' : 'hidden sm:inline'}>{isFullscreen ? 'Thu Nhỏ' : 'Full Màn'}</span>
            </button>

            {runStatus === 'running' ? (
              <button
                type="button"
                onClick={pauseRunCleanly}
                className={`dino-fx-btn dino-fx-btn-dark inline-flex items-center justify-center ${isFullscreen ? 'w-7 h-7 rounded-full' : 'h-7 px-2 rounded-xl'} text-white font-bold cursor-pointer`}
                title="Tạm dừng"
                aria-label="Tạm dừng"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (runStatus === 'paused' ? setRunStatus('running') : resetRunState(true))}
                className={`dino-fx-btn inline-flex items-center justify-center gap-1 ${isFullscreen ? 'h-7 px-2 rounded-full' : 'h-7 px-2.5 rounded-xl'} bg-gradient-to-r from-emerald-400 to-cyan-400 border-emerald-100 text-slate-950 font-black cursor-pointer whitespace-nowrap text-[10.5px]`}
                title={runStatus === 'paused' ? 'Tiếp tục chạy' : 'Bắt đầu chạy vô cực'}
                aria-label={runStatus === 'paused' ? 'Tiếp tục chạy' : 'Chạy'}
              >
                <Play className="w-3.5 h-3.5" />
                {!isFullscreen && <span className="hidden sm:inline">{runStatus === 'paused' ? 'Tiếp' : 'Chạy'}</span>}
              </button>
            )}

            <button
              type="button"
              onClick={() => resetRunState(true)}
              className={`dino-fx-btn dino-fx-btn-dark inline-flex items-center justify-center ${isFullscreen ? 'w-7 h-7 rounded-full' : 'w-7 h-7 rounded-xl'} text-slate-200 cursor-pointer`}
              title="Chạy lượt mới"
              aria-label="Chạy lượt mới"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dedicated 100% SOLID Opaque Edge-to-Edge Responsive Canvas Box */}
        <div
          data-dino-canvas-box="true"
          className={
            isFullscreen
              ? 'select-none bg-[#56b4e9]'
              : 'relative h-[250px] sm:h-[320px] lg:h-[370px] w-full rounded-[18px] overflow-hidden border-[2.5px] border-[#38bdf8] bg-[#56b4e9] select-none shadow-lg'
          }
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button === 0 && runStatus === 'running') {
              triggerJump();
            }
          }}
          onTouchStart={handleCanvasTouchStart}
          onTouchMove={handleCanvasTouchMove}
          onTouchEnd={handleCanvasTouchEnd}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-full block cursor-pointer"
          />

          {/* Idle Start Overlay — 100% Solid Cute Card so Dino & Track shine underneath! */}
          {runStatus === 'idle' && (
            <div className="absolute inset-0 flex items-center justify-center p-3 pointer-events-none">
              <div className="pointer-events-auto rounded-[22px] bg-[#161a36]/95 border-2 border-[#38bdf8] border-b-[5px] border-b-[#0c4a6e] px-4 py-3 sm:px-6 sm:py-4 text-center shadow-2xl max-w-md">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#10b981] text-[9.5px] sm:text-[11px] font-black text-[#052e16] mb-1.5">
                  <span>{activeSpecies.emoji} {activeSpecies.name}</span>
                  <span>•</span>
                  <span>{activeAccessoryObj.icon} {activeAccessoryObj.name}</span>
                </div>
                <h3 className="text-xs sm:text-lg font-black text-white leading-tight">
                  50 Cảnh Nền Động • 54 Chướng Ngại (42 Chuẩn + 12 Địa Ngục)
                </h3>
                <p className="hidden sm:block text-xs text-[#bae6fd] mt-1">
                  Đường chạy đặc 100% tràn viền! Va chướng ngại sẽ{' '}
                  <strong className="text-rose-300">CHẾT</strong> — bấm <strong>Space / Chạy Lại</strong> để đua kỷ lục mới!
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetRunState(true);
                  }}
                  className="arena-tactile-btn mt-2 sm:mt-3 px-5 sm:px-7 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#34d399] hover:bg-[#6ee7b7] border-2 border-[#d1fae5] border-b-[4px] border-b-[#047857] text-[#052e16] font-black text-xs sm:text-base shadow cursor-pointer"
                >
                  🚀 Bắt Đầu Chạy Ngay
                </button>
              </div>
            </div>
          )}

          {/* Paused Overlay — 100% Solid Cute Card */}
          {runStatus === 'paused' && (
            <div className="absolute inset-0 flex items-center justify-center p-3 pointer-events-none">
              <div className="pointer-events-auto rounded-[22px] bg-[#161a36]/95 border-2 border-[#38bdf8] border-b-[5px] border-b-[#0c4a6e] px-4 py-3 sm:px-6 sm:py-4 text-center shadow-2xl space-y-2 sm:space-y-3">
                <div className="text-sm sm:text-xl font-black text-white leading-tight">
                  ⏸️ Tạm Dừng tại {summaryDist.toLocaleString()}m
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRunStatus('running')}
                    className="arena-tactile-btn px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#34d399] hover:bg-[#6ee7b7] border-2 border-[#d1fae5] border-b-[4px] border-b-[#047857] text-[#052e16] font-black text-xs sm:text-sm cursor-pointer"
                  >
                    ▶️ Tiếp Tục Chạy
                  </button>
                  <button
                    type="button"
                    onClick={() => resetRunState(true)}
                    className="arena-tactile-btn px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#334155] hover:bg-[#475569] border-2 border-[#94a3b8] border-b-[4px] border-b-[#0f172a] text-white font-black text-xs sm:text-sm cursor-pointer"
                  >
                    🔄 Chạy Lượt Mới
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Crashed / Game Over Overlay — 100% Solid High-Contrast Card so KO Dino stays visible! */}
          {runStatus === 'crashed' && !activeChallenge && (
            <div
              data-dino-gameover="true"
              className="absolute inset-0 flex items-center justify-center p-2.5 sm:p-4 pointer-events-none"
            >
              <div className="pointer-events-auto rounded-[22px] bg-[#161a36]/95 border-2 border-[#fb7185] border-b-[5px] border-b-[#881337] px-3.5 py-2.5 sm:px-6 sm:py-4 text-center shadow-2xl space-y-2 max-w-xl">
                <div className="text-xs sm:text-xl font-black text-[#fda4af] leading-tight">
                  💀 Khủng Long Đã Chết tại {summaryDist.toLocaleString()}m!
                  {killedByMeta ? ` (Va ${killedByMeta.icon} ${killedByMeta.name})` : ''}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-[9.5px] sm:text-xs text-white">
                  <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-[#0f1329] border border-[#38bdf8]">
                    Điểm: <strong className="text-[#7dd3fc]">{summaryScore.toLocaleString()}</strong>
                  </span>
                  <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-[#0f1329] border border-[#34d399]">
                    Kỷ lục: <strong className="text-[#6ee7b7]">{Math.max(dinoSave.bestDist, summaryDist).toLocaleString()}m</strong>
                  </span>
                  <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl bg-[#0f1329] border border-[#facc15]">
                    Xu: <strong className="text-[#fde047]">+{summaryCoins} 🪙</strong>
                  </span>
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-[#0f1329] border border-[#c084fc]">
                    Né được: <strong className="text-[#e9d5ff]">{summaryDodged}</strong> vật cản
                  </span>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 pt-0.5">
                  <button
                    type="button"
                    data-dino-restart-btn="true"
                    onClick={() => resetRunState(true)}
                    className="arena-tactile-btn px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#34d399] hover:bg-[#6ee7b7] border-2 border-[#d1fae5] border-b-[4px] border-b-[#047857] text-[#052e16] font-black text-[10.5px] sm:text-sm cursor-pointer shadow"
                  >
                    🔄 Chạy Lại Ngay (0m • Space)
                  </button>
                  {reviveUsed < MAX_REVIVES_PER_RUN ? (
                    <button
                      type="button"
                      data-dino-revive-btn="true"
                      onClick={handleOpenReviveExercise}
                      className="arena-tactile-btn px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-[#facc15] hover:bg-[#fde047] border-2 border-[#fef9c3] border-b-[4px] border-b-[#a16207] text-[#422006] font-black text-[10.5px] sm:text-sm cursor-pointer shadow"
                    >
                      🧠 Cứu Mạng (Còn {MAX_REVIVES_PER_RUN - reviveUsed}/{MAX_REVIVES_PER_RUN})
                    </button>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#4c0519] border border-[#fb7185] text-[#ffe4e6] font-bold text-[10px] sm:text-xs">
                      Hết lượt cứu (1/1) — Hãy Chạy Lại!
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openMistakeNotebook('crashes')}
                    className="arena-tactile-btn px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-rose-500/25 hover:bg-rose-500/40 border-2 border-rose-300/60 text-rose-100 font-black text-[10.5px] sm:text-sm cursor-pointer"
                  >
                    📓 Sổ Lỗi ({notebookSummary.activeCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isFullscreen) exitFullscreen();
                      jumpToWorkshop();
                    }}
                    className="hidden sm:inline-flex arena-tactile-btn px-3.5 py-2 rounded-2xl bg-[#334155] hover:bg-[#475569] border-2 border-[#94a3b8] border-b-[4px] border-b-[#0f172a] text-white font-black text-xs sm:text-sm cursor-pointer"
                  >
                    🔧 Xưởng ({dinoSave.coins.toLocaleString()} 🪙)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ARCADE CONTROLS: Floating translucent 2-Way D-Pad + Circular FX Buttons in Fullscreen, Compact Slim Bar in Normal! */}
        {isFullscreen ? (
          runStatus === 'running' || runStatus === 'paused' ? (
            <div className="absolute bottom-[max(10px,env(safe-area-inset-bottom))] left-[max(12px,env(safe-area-inset-left))] right-[max(12px,env(safe-area-inset-right))] z-20 flex items-end justify-between pointer-events-none">
              {/* Bottom-Left: Sleek 2-Way Directional Pad (Nút 2 Hướng ↑ / ↓) */}
              <div
                data-dino-dpad="true"
                className="dino-dpad-shell pointer-events-auto flex flex-col w-[56px] sm:w-[64px] rounded-[28px] overflow-hidden select-none"
                style={{ touchAction: 'none' }}
              >
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerJump();
                  }}
                  className="dino-dpad-btn h-[50px] sm:h-[58px] w-full flex flex-col items-center justify-center gap-0.5 text-cyan-200 hover:bg-cyan-400/20 active:bg-cyan-400/40 cursor-pointer"
                  aria-label={`Nhảy tối đa ${maxJumps} lần`}
                >
                  <ArrowUp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.8]" />
                  <span className="text-[9px] font-black leading-none text-cyan-300">×{maxJumps}</span>
                </button>
                <div className="h-[1px] w-full bg-white/15" />
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDucking(true);
                  }}
                  onPointerUp={() => setDucking(false)}
                  onPointerLeave={() => setDucking(false)}
                  onPointerCancel={() => setDucking(false)}
                  className="dino-dpad-btn h-[46px] sm:h-[54px] w-full flex items-center justify-center text-fuchsia-200 hover:bg-fuchsia-400/20 active:bg-fuchsia-400/40 cursor-pointer"
                  aria-label="Cúi né hoặc trượt"
                >
                  <ArrowDown className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.8]" />
                </button>
              </div>

              {/* Bottom-Right: Compact Glowing FX Action Buttons (Dash ⚡ + Mini Workshop 🔧) */}
              <div className="pointer-events-auto flex items-end gap-2 select-none" style={{ touchAction: 'none' }}>
                <button
                  type="button"
                  onClick={() => {
                    exitFullscreen();
                    jumpToWorkshop();
                  }}
                  className="dino-fx-btn w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-amber-300/70 bg-amber-500/25 text-amber-200 cursor-pointer"
                  title={`Mở Xưởng nâng cấp (${dinoSave.coins.toLocaleString()} xu)`}
                  aria-label="Mở Xưởng nâng cấp"
                >
                  <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                <button
                  ref={hudDashBtnRef}
                  data-dino-dash-btn="true"
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerAirDash();
                  }}
                  className="dino-fx-btn w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center border-rose-300/80 bg-gradient-to-br from-rose-500/85 to-orange-500/85 text-white shadow-lg cursor-pointer"
                  title="Lướt Xung Kích (Shift / E)"
                  aria-label="Lướt Xung Kích"
                >
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                  <span ref={hudDashLabelRef} className="text-[9.5px] font-black leading-none mt-0.5 tabular-nums">
                    ⚡
                  </span>
                </button>
              </div>
            </div>
          ) : null
        ) : (
          <div className="flex items-center justify-between gap-2 pr-10 sm:pr-12 lg:pr-0">
            {/* Compact Inline 2-Way Control Group (↑ Jump / ↓ Duck) */}
            <div
              data-dino-dpad="true"
              className="flex flex-1 items-center rounded-2xl overflow-hidden border-2 border-[#7dd3fc]/50 bg-[#0f1329] shadow"
              style={{ touchAction: 'none' }}
            >
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerJump();
                }}
                className="dino-dpad-btn flex-1 min-h-[42px] px-2.5 py-1.5 bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#082f49] font-black text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowUp className="w-4 h-4 shrink-0" />
                <span>Nhảy ×{maxJumps}</span>
              </button>
              <div className="w-[2px] h-7 bg-[#082f49]/40" />
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDucking(true);
                }}
                onPointerUp={() => setDucking(false)}
                onPointerLeave={() => setDucking(false)}
                onPointerCancel={() => setDucking(false)}
                className="dino-dpad-btn flex-1 min-h-[42px] px-2.5 py-1.5 bg-[#c084fc] hover:bg-[#d8b4fe] text-[#2e1065] font-black text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer select-none"
              >
                <ArrowDown className="w-4 h-4 shrink-0" />
                <span>Cúi Né</span>
              </button>
            </div>

            {/* Compact FX Action Buttons (Dash ⚡ + Workshop 🔧) */}
            <button
              ref={hudDashBtnRef}
              data-dino-dash-btn="true"
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                triggerAirDash();
              }}
              className="dino-fx-btn min-h-[42px] px-3 sm:px-4 rounded-2xl bg-[#fb7185] hover:bg-[#fda4af] border-[#ffe4e6] text-[#4c0519] font-black text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer select-none shrink-0"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span ref={hudDashLabelRef} className="tabular-nums whitespace-nowrap">Lướt ⚡</span>
            </button>

            <button
              type="button"
              onClick={jumpToWorkshop}
              className="dino-fx-btn min-h-[42px] px-2.5 sm:px-3.5 rounded-2xl bg-[#facc15] hover:bg-[#fde047] border-[#fef9c3] text-[#422006] font-black text-xs sm:text-sm flex items-center justify-center gap-1 cursor-pointer shrink-0"
              title={`Xưởng nâng cấp (${dinoSave.coins.toLocaleString()} xu)`}
            >
              <Wrench className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline tabular-nums">{dinoSave.coins} 🪙</span>
            </button>
          </div>
        )}

        {/* Compact 1-Tap Switcher: Classic V1 T-Rex + 5 Ultra-Cute Companion Beasts (hidden inside Fullscreen!) */}
        {!isFullscreen && (
          <div
            data-dino-mascot-bar="true"
            data-even-grid="true"
            className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 pt-0.5"
          >
            {DINO_MASCOTS.map((m) => {
              const selected = (dinoSave.mascotId || 'dino') === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-dino-mascot-btn={m.id}
                  onClick={() => handleSelectMascot(m)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer select-none transition ${
                    selected
                      ? 'bg-[#34d399] border-[#d1fae5] text-[#052e16] shadow-md'
                      : 'bg-[#0f1329] hover:bg-[#1e264a] border-white/15 text-slate-200'
                  }`}
                  title={`${m.name} (${m.title}) — ${m.perk}`}
                >
                  <span className="text-sm leading-none">{m.emoji}</span>
                  <span className="truncate">{m.shortName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* FOLDABLE SUPER WORKSHOP — Starts folded cleanly so screen stays 100% uncluttered while playing! */}
      <div ref={workshopAnchorRef}>
        <FoldableSection
          id="dino_infinite_workshop"
          scope="dino_workshop"
          accent="amber"
          defaultOpen={false}
          icon="🔧"
          title="Xưởng Tiến Hóa • 6 Phụ Kiện • 50 Cảnh Nền • 54 Chướng Ngại"
          subtitle="Bấm 'Mở' để nâng cấp không giới hạn (Lv1 → ∞), đeo phụ kiện & chuyển ngay 50 cảnh + 54 chướng ngại"
          badge="50 CẢNH • 54 VẬT CẢN"
          summaryChips={[
            `${activeSpecies.emoji} Lv${dinoSave.evoLv} ${activeSpecies.name}`,
            `${dinoSave.coins.toLocaleString()} 🪙 Xu`,
            `${unlockedObstaclesCount}/${DINO_OBSTACLES.length} Chướng ngại`,
            `Kỷ lục ${dinoSave.bestDist.toLocaleString()}m`
          ]}
        >
          <div className="space-y-4">
            {/* 4 EVEN Pro Workshop Sub-Tabs (Skills | Characters | Items+Accessories+Trails | Atlas+Milestones) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {[
                { id: 'upgrades', icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />, label: '⚡ 10 Kỹ Năng ∞', activeCls: 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-200' },
                { id: 'characters', icon: <Crown className="w-3.5 h-3.5 shrink-0" />, label: '🦖 6 Nhân Vật ∞', activeCls: 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 border-emerald-200' },
                { id: 'items', icon: <Gem className="w-3.5 h-3.5 shrink-0" />, label: '💎 Vật Phẩm & Đồ ∞', activeCls: 'bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white border-fuchsia-200' },
                { id: 'atlas', icon: <Gift className="w-3.5 h-3.5 shrink-0" />, label: '🗺️ 50 Cảnh & Mốc', activeCls: 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 border-cyan-200' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-dino-tab={t.id}
                  onClick={() => {
                    safeSfx(playClickSound);
                    setWorkshopTab(t.id);
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-2xl font-black text-[11px] sm:text-xs border flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
                    workshopTab === t.id
                      ? `${t.activeCls} shadow`
                      : 'bg-slate-900/80 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {t.icon}
                  <span className="truncate">{t.label}</span>
                </button>
              ))}
            </div>

            {workshopTab === 'upgrades' && (
              <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[...DINO_UPGRADE_TRACKS, ...DINO_CHARACTER_UPGRADES].map((tr) => {
                  const curLv = dinoSave[tr.key] || 1;
                  const cost = getUpgradeCost(tr, curLv);
                  const canAfford = dinoSave.coins >= cost;
                  return (
                    <div
                      key={tr.key}
                      className="rounded-2xl border border-white/15 bg-slate-950/85 p-3 flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xl">{tr.icon}</span>
                          <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/35 text-[10px] font-black text-cyan-200">
                            Lv{curLv} ∞
                          </span>
                        </div>
                        <div className="text-xs font-black text-white leading-snug">{tr.name}</div>
                        <div className="px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-200 leading-snug">
                          {tr.formatEffect(curLv)}
                        </div>
                        <div className="text-[9.5px] font-bold text-amber-300/90 leading-snug">
                          → Lv{curLv + 1}: {tr.formatEffect(curLv + 1)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBuyUpgrade(tr)}
                        className={`arena-tactile-btn w-full min-h-[36px] py-1.5 rounded-xl font-black text-[11px] transition cursor-pointer ${
                          canAfford
                            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110'
                            : 'bg-slate-900 border border-white/15 text-slate-400'
                        }`}
                      >
                        ⬆️ Nâng ({cost.toLocaleString()} 🪙)
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {workshopTab === 'characters' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-black text-emerald-200">
                    🦖 Nâng Cấp Riêng Từng Nhân Vật (6 Linh Thú • Lv1 → ∞)
                  </span>
                  <span className="text-[11px] font-bold text-cyan-200">
                    Tổng thưởng hiện tại: ×{(activeSpecies.mult * totalBonuses.scoreMult).toFixed(2)} Điểm • ×{(computeCoinMultiplier(dinoSave.greedLv) * totalBonuses.coinMult).toFixed(2)} Xu
                  </span>
                </div>
                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {DINO_MASCOTS.map((m) => {
                    const selected = (dinoSave.mascotId || 'dino') === m.id;
                    const mLv = dinoSave.mascotLevels?.[m.id] || 1;
                    const cost = getMascotUpgradeCost(mLv);
                    const canAfford = dinoSave.coins >= cost;
                    return (
                      <div
                        key={m.id}
                        data-dino-char-card={m.id}
                        className={`rounded-2xl border p-3 flex flex-col justify-between gap-2.5 ${
                          selected
                            ? 'bg-emerald-950/50 border-emerald-400/70 shadow-lg'
                            : 'bg-slate-950/80 border-white/15'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-2xl shrink-0">
                                {m.emoji}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-black text-white truncate">{m.name}</div>
                                <div className="text-[10px] font-bold text-amber-300 truncate">{m.passiveName}</div>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-[10px] font-black text-cyan-200 shrink-0">
                              Lv{mLv} ∞
                            </span>
                          </div>
                          <div className="px-2 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[10.5px] font-bold text-emerald-200">
                            Hiện tại: {m.formatPassive(mLv)}
                          </div>
                          <div className="text-[10px] font-bold text-amber-200">
                            → Lv{mLv + 1}: {m.formatPassive(mLv + 1)}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectMascot(m)}
                            className={`min-h-[36px] py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                              selected
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {selected ? '✓ Đang Chọn' : 'Chọn Chạy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpgradeMascot(m)}
                            className={`arena-tactile-btn min-h-[36px] py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                              canAfford
                                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950'
                                : 'bg-slate-900 border border-white/15 text-slate-400'
                            }`}
                          >
                            ⬆️ Lv{mLv + 1} ({cost}🪙)
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {workshopTab === 'items' && (
              <div className="space-y-4">
                {/* 6 In-Run Collectible / Power-Up Upgrades */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-cyan-200">
                    💎 Nâng Cấp 6 Vật Phẩm Trên Đường Chạy (Lv1 → ∞)
                  </div>
                  <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
                    {DINO_COLLECTIBLES.map((item) => {
                      const lv = dinoSave.itemLevels?.[item.id] || 1;
                      const cost = getCollectibleUpgradeCost(item.id, lv);
                      const canAfford = dinoSave.coins >= cost;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/15 bg-slate-950/85 p-2.5 flex flex-col justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xl">{item.icon}</span>
                              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 text-[9.5px] font-black">Lv{lv}</span>
                            </div>
                            <div className="text-[11px] font-black text-white leading-tight">{item.name}</div>
                            <div className="text-[9.5px] font-bold text-emerald-300 leading-snug">{formatCollectibleItemEffect(item.id, lv)}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUpgradeCollectible(item)}
                            className={`arena-tactile-btn w-full py-1.5 rounded-xl text-[10px] font-black cursor-pointer ${
                              canAfford ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950' : 'bg-slate-900 border border-white/10 text-slate-400'
                            }`}
                          >
                            ⬆️ {cost} 🪙
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 6 Wearable Accessories — Unlock + Infinite Upgrade */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-pink-200">
                    🎀 6 Phụ Kiện Kawaii (Mở Khóa &amp; Nâng Cấp Lv1 → ∞)
                  </div>
                  <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
                    {DINO_ACCESSORIES.map((acc) => {
                      const owned = (dinoSave.ownedAccessories || ['none']).includes(acc.id);
                      const equipped = dinoSave.accessoryId === acc.id;
                      const lv = dinoSave.accessoryLevels?.[acc.id] || 1;
                      const upgCost = getAccessoryUpgradeCost(acc, lv);
                      return (
                        <div
                          key={acc.id}
                          className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-2 ${
                            equipped ? 'bg-fuchsia-950/60 border-fuchsia-300' : 'bg-slate-950/80 border-white/15'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xl">{acc.icon}</span>
                              {owned && <span className="px-1.5 py-0.5 rounded bg-fuchsia-500/25 text-fuchsia-200 text-[9.5px] font-black">Lv{lv}</span>}
                            </div>
                            <div className="text-[11px] font-black text-white leading-tight">{acc.name}</div>
                            <div className="text-[9.5px] font-bold text-amber-200 leading-snug">{acc.formatEffect(lv)}</div>
                          </div>
                          <div className="space-y-1">
                            <button
                              type="button"
                              onClick={() => handleSelectOrBuyAccessory(acc)}
                              className={`w-full py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                                equipped ? 'bg-fuchsia-400 text-slate-950' : owned ? 'bg-cyan-500/20 text-cyan-200' : 'bg-amber-400 text-slate-950'
                              }`}
                            >
                              {equipped ? '✨ Đang Đeo' : owned ? 'Đeo Ngay' : `Mở ${acc.cost} 🪙`}
                            </button>
                            {owned && (
                              <button
                                type="button"
                                onClick={() => handleUpgradeAccessory(acc)}
                                className={`w-full py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                                  dinoSave.coins >= upgCost ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200' : 'bg-slate-900 text-slate-500'
                                }`}
                              >
                                ⬆️ Lv{lv + 1} ({upgCost}🪙)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 6 Zero-Lag Running Trails — Unlock + Infinite Upgrade */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-amber-200">
                    🌈 6 Vệt Chạy Hiệu Ứng 60FPS (Mở Khóa &amp; Nâng Cấp Lv1 → ∞)
                  </div>
                  <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-6 gap-2">
                    {DINO_TRAILS.map((tr) => {
                      const owned = (dinoSave.ownedTrails || ['stardust']).includes(tr.id);
                      const equipped = (dinoSave.trailId || 'stardust') === tr.id;
                      const lv = dinoSave.trailLevels?.[tr.id] || 1;
                      const upgCost = getTrailUpgradeCost(tr, lv);
                      return (
                        <div
                          key={tr.id}
                          className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-2 ${
                            equipped ? 'bg-indigo-950/65 border-cyan-300' : 'bg-slate-950/80 border-white/15'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xl">{tr.icon}</span>
                              {owned && <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[9.5px] font-black">Lv{lv}</span>}
                            </div>
                            <div className="text-[11px] font-black text-white leading-tight">{tr.name}</div>
                            <div className="text-[9.5px] font-bold text-emerald-300 leading-snug">{tr.formatEffect(lv)}</div>
                          </div>
                          <div className="space-y-1">
                            <button
                              type="button"
                              onClick={() => handleSelectOrBuyTrail(tr)}
                              className={`w-full py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                                equipped ? 'bg-cyan-400 text-slate-950' : owned ? 'bg-white/10 text-cyan-200' : 'bg-amber-400 text-slate-950'
                              }`}
                            >
                              {equipped ? '✨ Đang Dùng' : owned ? 'Trang Bị' : `Mở ${tr.cost} 🪙`}
                            </button>
                            {owned && (
                              <button
                                type="button"
                                onClick={() => handleUpgradeTrail(tr)}
                                className={`w-full py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                                  dinoSave.coins >= upgCost ? 'bg-amber-400/25 border border-amber-300/60 text-amber-200' : 'bg-slate-900 text-slate-500'
                                }`}
                              >
                                ⬆️ Lv{lv + 1} ({upgCost}🪙)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {workshopTab === 'atlas' && (
              <div className="space-y-4">
                {/* 4 EVEN Distance Milestone Chests */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-amber-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="w-4 h-4" /> 4 Rương Mốc Vô Cực (+ Rương mỗi 500m khi chạy)
                    </span>
                    <span className="text-slate-400">Giai đoạn: {activeDiffPhase.emoji} {activeDiffPhase.name}</span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                    {DINO_MILESTONES.map((ms) => {
                      const reached = Math.max(dinoSave.bestDist, summaryDist) >= ms.dist;
                      const claimed = (dinoSave.claimedMilestones || []).includes(ms.id);
                      return (
                        <div
                          key={ms.id}
                          className={`rounded-2xl border p-2.5 flex flex-col justify-between gap-2 ${
                            claimed
                              ? 'bg-emerald-950/45 border-emerald-400/35'
                              : reached
                                ? 'bg-amber-950/55 border-amber-300/60'
                                : 'bg-slate-950/75 border-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-black">
                            <span className="text-white truncate">{ms.icon} {ms.title}</span>
                            <span className="text-amber-300 shrink-0">+{ms.rewardCoins}🪙</span>
                          </div>
                          <button
                            type="button"
                            disabled={!reached || claimed}
                            onClick={() => handleClaimMilestone(ms)}
                            className={`w-full py-1.5 rounded-xl text-[11px] font-black ${
                              claimed
                                ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                                : reached
                                  ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 cursor-pointer'
                                  : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {claimed ? '✅ Đã Nhận' : reached ? '🎁 Nhận Ngay' : `🔒 ${ms.dist.toLocaleString()}m`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-black text-cyan-200">
                      🌄 50 Cảnh Nền Động (Bấm để xem/chạy ngay cảnh đó • Tự đổi mỗi {SCENERY_SPAN_M}m)
                    </div>
                    {selectedSceneIdx !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSceneIdx(null);
                          engineRef.current.manualSceneIdx = null;
                          setBannerTip('🔄 Đã bật lại tự động xoay vòng cả 50 cảnh nền theo quãng đường!');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-300/50 text-[10px] font-black text-cyan-100 cursor-pointer"
                      >
                        🔄 Tự Đổi Theo Quãng Đường
                      </button>
                    )}
                  </div>
                  <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 max-h-56 overflow-y-auto pr-1">
                    {DINO_SCENERY_SCENES.map((sc) => {
                      const activeIdx = selectedSceneIdx !== null ? selectedSceneIdx : getSceneryAtDistance(summaryDist).sceneIdx;
                      const activeSc = activeIdx === sc.index - 1;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          data-dino-scene-pick={sc.index}
                          onClick={() => {
                            safeSfx(playClickSound);
                            const nextIdx = sc.index - 1;
                            setSelectedSceneIdx(nextIdx);
                            engineRef.current.prevScene = getSceneryAtDistance(summaryDist).scene;
                            engineRef.current.manualSceneIdx = nextIdx;
                            engineRef.current.sceneBlend = runStatus === 'running' ? 0 : 1;
                            setBannerTip(`${sc.emoji} Đang hiển thị Cảnh ${sc.index}/50: ${sc.name}!`);
                          }}
                          className={`rounded-2xl border p-2 flex items-center gap-2 text-left cursor-pointer transition ${
                            activeSc ? 'bg-[#1e3a5f] border-cyan-300 ring-1 ring-cyan-300/60' : 'bg-[#141830] border-white/15 hover:border-cyan-400/50'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0 border border-white/30"
                            style={{ background: `linear-gradient(135deg, ${sc.skyTop}, ${sc.skyBottom})` }}
                          >
                            {sc.emoji}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-black text-white truncate">#{sc.index} {sc.name}</div>
                            <div className="text-[9.5px] text-slate-300">{(sc.index - 1) * SCENERY_SPAN_M}m+</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-black text-rose-200">
                    ⚡ {DINO_OBSTACLES.length + DINO_HELL_SUPER_OBSTACLES.length} Chướng Ngại ({DINO_OBSTACLES.length} Chuẩn + {DINO_HELL_SUPER_OBSTACLES.length} Siêu Địa Ngục 💀 • {unlockedObstaclesCount}/{DINO_OBSTACLES.length} chuẩn đã gặp)
                  </div>
                  <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-1">
                    {[...DINO_OBSTACLES, ...DINO_HELL_SUPER_OBSTACLES].map((ob) => {
                      const isHellOb = Boolean(ob.isSuperHell);
                      const seen = isHellOb ? hellState.isHellActive : Math.max(dinoSave.bestDist, summaryDist) >= ob.minDist;
                      return (
                        <div
                          key={ob.id}
                          className={`rounded-2xl border p-2.5 ${
                            isHellOb
                              ? 'bg-[#2a0d1a] border-rose-400/55'
                              : seen
                                ? 'bg-[#181d3a] border-white/20'
                                : 'bg-[#11152c] border-white/10 opacity-85'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-black text-white truncate">
                              {ob.icon} {ob.name}
                            </span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded shrink-0 ${isHellOb ? 'bg-rose-600/80 text-white' : 'bg-white/10 text-cyan-200'}`}>
                              {isHellOb ? 'ĐỊA NGỤC' : `${ob.minDist}m+`}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-300 mt-1 leading-snug">{ob.hint}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </FoldableSection>
      </div>
    </div>
  );
}
