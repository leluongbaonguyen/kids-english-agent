import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Volume1,
  VolumeX,
  Gauge,
  Link2,
  Unlink2,
  Play,
  Sliders,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Timer,
  Zap
} from 'lucide-react';
import {
  getVoiceSettings,
  saveVoiceSettings,
  subscribeVoiceSettings,
  subscribeSpeechCountdown,
  getCountdownState,
  skipPreSpeechDelay,
  stopSpeaking,
  updateMasterAudioControls,
  speakWord,
  speakChineseWord,
  SPEED_PRESETS,
  VOLUME_PRESETS,
  DELAY_PRESETS
} from '../services/nativeSpeechEngine.js';

function getSpeedLabel(rate) {
  if (rate <= 0.6) return '🐢 Rùa Con Siêu Chậm';
  if (rate <= 0.8) return '🦥 Chậm Rãi Đánh Vần';
  if (rate <= 0.96) return '🚶 Chuẩn Bé Học Tập';
  if (rate <= 1.1) return '🏃 Tốc Độ Bản Ngữ';
  return '🚀 Siêu Tốc Phản Xạ';
}

function getVolumeIcon(vol) {
  if (vol <= 0.01) return <VolumeX className="h-4 w-4 text-rose-400" />;
  if (vol <= 0.55) return <Volume1 className="h-4 w-4 text-amber-300" />;
  return <Volume2 className="h-4 w-4 text-emerald-300" />;
}

/**
 * GLOBAL ULTRA-DETAILED SPEED & VOLUME SLIDERS BAR
 * Synchronizes speed (0.40x–1.50x) and volume (0%–100%) in real time across EVERY vocabulary item in the app.
 */
export default function GlobalSpeechControlBar({
  langMode = 'en', // 'en' | 'zh' | 'both'
  variant = 'banner', // 'banner' | 'compact'
  onOpenStudio = null,
  className = ''
}) {
  const [settings, setSettings] = useState(getVoiceSettings);
  const [countdown, setCountdown] = useState(getCountdownState);
  const [collapsed, setCollapsed] = useState(false);
  const lastNonZeroVolRef = useRef(0.9);

  useEffect(() => {
    const unsubSettings = subscribeVoiceSettings((next) => setSettings(next));
    const unsubCd = subscribeSpeechCountdown((cd) => setCountdown(cd));
    return () => {
      unsubSettings();
      unsubCd();
    };
  }, []);

  const isZh = langMode === 'zh';
  const syncBoth = settings.syncGlobalSpeech !== false;
  const activeRate = Number(isZh && !syncBoth ? (settings.zhRate ?? settings.rate ?? 0.9) : (settings.rate ?? 0.92));
  const activeVol = Number(isZh && !syncBoth ? (settings.zhVolume ?? settings.volume ?? 1.0) : (settings.volume ?? 1.0));
  const activeDelayMs = Number(settings.startDelayMs ?? 2000);
  const volPercent = Math.round(activeVol * 100);

  if (activeVol > 0.05) {
    lastNonZeroVolRef.current = activeVol;
  }

  const handleRateChange = (newRate) => {
    updateMasterAudioControls({ rate: newRate, lang: langMode, syncBoth });
  };

  const handleVolumeChange = (newVol) => {
    updateMasterAudioControls({ volume: newVol, lang: langMode, syncBoth });
  };

  const handleDelayChange = (newDelayMs) => {
    updateMasterAudioControls({ delayMs: newDelayMs });
  };

  const handleToggleMute = () => {
    if (activeVol > 0.01) {
      lastNonZeroVolRef.current = activeVol;
      handleVolumeChange(0);
    } else {
      handleVolumeChange(lastNonZeroVolRef.current || 1.0);
    }
  };

  const handlePreviewSample = () => {
    if (isZh) {
      speakChineseWord('你好！现在我们来练习标准汉语发音！', '', {
        rate: activeRate,
        volume: activeVol,
        zhMode: 'natural'
      });
    } else {
      speakWord('Hello! Let us practice crystal clear English vocabulary together!', {
        rate: activeRate,
        volume: activeVol
      });
    }
  };

  if (variant === 'compact') {
    return (
      <div className={`space-y-3 p-3 rounded-2xl bg-slate-900/90 border border-white/10 text-xs ${className}`}>
        {/* Compact Speed Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-pink-300 flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5" />
              <span>Tốc Độ Đọc:</span>
            </span>
            <span className="font-mono-code font-black text-white bg-pink-500/20 px-2 py-0.5 rounded-lg border border-pink-400/35">
              {activeRate.toFixed(2)}x
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleRateChange(Math.max(0.4, activeRate - 0.05))}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Giảm 0.05x"
            >
              <Minus className="h-3 w-3" />
            </button>
            <input
              type="range"
              min="0.4"
              max="1.5"
              step="0.05"
              value={activeRate}
              onChange={(e) => handleRateChange(parseFloat(e.target.value))}
              className="w-full accent-pink-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <button
              type="button"
              onClick={() => handleRateChange(Math.min(1.5, activeRate + 0.05))}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Tăng 0.05x"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Compact Volume Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-emerald-300 flex items-center gap-1.5">
              {getVolumeIcon(activeVol)}
              <span>Âm Lượng Đọc:</span>
            </span>
            <span className="font-mono-code font-black text-white bg-emerald-500/20 px-2 py-0.5 rounded-lg border border-emerald-400/35">
              {volPercent}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title={activeVol <= 0.01 ? 'Bật tiếng' : 'Tắt tiếng'}
            >
              {activeVol <= 0.01 ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-300" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={activeVol}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <button
              type="button"
              onClick={() => handleVolumeChange(Math.min(1.0, activeVol + 0.1))}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Tăng 10%"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Compact Pre-Speech Delay Slider */}
        <div className="space-y-1.5 pt-1 border-t border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-amber-300 flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" />
              <span>Chờ Trước Khi Đọc:</span>
            </span>
            <span className="font-mono-code font-black text-white bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-400/35">
              {(activeDelayMs / 1000).toFixed(1)}s
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {DELAY_PRESETS.map((dp) => {
              const active = Math.abs(activeDelayMs - dp.value) <= 200;
              return (
                <button
                  key={dp.value}
                  type="button"
                  onClick={() => handleDelayChange(dp.value)}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-400/50'
                  }`}
                  title={dp.title}
                >
                  {dp.icon} {dp.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-3xl border border-indigo-500/35 bg-gradient-to-br from-slate-950 via-slate-900/95 to-indigo-950/35 p-3.5 sm:p-4 shadow-xl space-y-3 ${className}`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-pink-500/20 to-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-[11px] font-black flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5 text-pink-300" />
            <span>Bảng Điều Chỉnh Tốc Độ &amp; Âm Lượng Toàn Bộ Từ Vựng</span>
          </span>

          <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono-code font-black text-pink-300">
            ⚡ {activeRate.toFixed(2)}x
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono-code font-black text-emerald-300">
            {volPercent === 0 ? '🔇 0%' : `🔊 ${volPercent}%`}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono-code font-black text-amber-300">
            ⏳ {(activeDelayMs / 1000).toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => saveVoiceSettings({ syncGlobalSpeech: !syncBoth })}
            className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer transition flex items-center gap-1 ${
              syncBoth
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45'
                : 'bg-slate-900 text-amber-200 border-amber-400/40'
            }`}
            title="Bật để áp dụng đồng bộ tốc độ & âm lượng cho CẢ Từ vựng Tiếng Anh & Tiếng Trung"
          >
            {syncBoth ? <Link2 className="h-3 w-3" /> : <Unlink2 className="h-3 w-3" />}
            <span>{syncBoth ? 'Đồng Bộ Cả Anh + Trung' : `Riêng ${isZh ? 'Tiếng Trung' : 'Tiếng Anh'}`}</span>
          </button>

          <button
            type="button"
            onClick={handlePreviewSample}
            className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:brightness-110 text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shadow"
            title="Nghe thử mẫu giọng theo tốc độ & âm lượng hiện tại"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Nghe Thử</span>
          </button>

          {onOpenStudio && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-indigo-400/35 text-[11px] font-black cursor-pointer"
            >
              🎛️ Studio
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title={collapsed ? 'Mở thanh trượt chi tiết' : 'Thu gọn thanh trượt'}
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Twin Ultra-Detailed Sliders Grid */}
      {!collapsed && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          {/* 1. SPEED SLIDER PANEL */}
          <div className="p-3 rounded-2xl bg-slate-950/90 border border-pink-500/25 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-white">
                <Gauge className="h-4 w-4 text-pink-400" />
                <span>1. Thanh Trượt Tốc Độ Đọc:</span>
                <span className="text-pink-300 font-mono-code text-sm">{activeRate.toFixed(2)}x</span>
              </div>
              <span className="text-[10px] font-bold text-pink-200/90 bg-pink-500/15 px-2 py-0.5 rounded-full border border-pink-400/30">
                {getSpeedLabel(activeRate)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRateChange(Math.max(0.4, activeRate - 0.05))}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-pink-600/30 border border-slate-700 text-[11px] font-black text-slate-200 cursor-pointer"
                title="Chậm hơn 0.05x"
              >
                -0.05
              </button>
              <span className="text-[10px] font-mono-code text-slate-400">0.4x</span>
              <input
                type="range"
                min="0.4"
                max="1.5"
                step="0.05"
                value={activeRate}
                onChange={(e) => handleRateChange(parseFloat(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer h-2.5 bg-slate-800 rounded-lg"
                aria-label="Thanh trượt tốc độ đọc từ vựng"
              />
              <span className="text-[10px] font-mono-code text-slate-400">1.5x</span>
              <button
                type="button"
                onClick={() => handleRateChange(Math.min(1.5, activeRate + 0.05))}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-pink-600/30 border border-slate-700 text-[11px] font-black text-slate-200 cursor-pointer"
                title="Nhanh hơn 0.05x"
              >
                +0.05
              </button>
            </div>

            <div className="grid grid-cols-3 xs:grid-cols-5 gap-1">
              {SPEED_PRESETS.map((sp) => {
                const active = Math.abs(activeRate - sp.value) < 0.035;
                return (
                  <button
                    key={sp.value}
                    type="button"
                    onClick={() => handleRateChange(sp.value)}
                    className={`py-1 px-1 rounded-xl border text-[10px] font-black cursor-pointer transition flex items-center justify-center gap-1 ${
                      active
                        ? 'bg-pink-500 text-white border-pink-300 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-pink-400/50'
                    }`}
                    title={`${sp.label} — ${sp.desc}`}
                  >
                    <span>{sp.icon}</span>
                    <span className="font-mono-code">{sp.value}x</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. VOLUME SLIDER PANEL */}
          <div className="p-3 rounded-2xl bg-slate-950/90 border border-emerald-500/25 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-white">
                {getVolumeIcon(activeVol)}
                <span>2. Thanh Trượt Âm Lượng Đọc:</span>
                <span className="text-emerald-300 font-mono-code text-sm">{volPercent}%</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-200/90 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-400/30">
                {volPercent === 0
                  ? '🔇 Đã Tắt Tiếng'
                  : volPercent <= 40
                    ? '🔈 Êm Dịu'
                    : volPercent <= 80
                      ? '🔊 Chuẩn Rõ'
                      : '🔥 Studio Cực Đại'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMute}
                className={`p-1.5 rounded-lg border cursor-pointer transition ${
                  volPercent === 0
                    ? 'bg-rose-500/25 border-rose-400/60 text-rose-200'
                    : 'bg-slate-900 hover:bg-emerald-600/25 border-slate-700 text-emerald-300'
                }`}
                title={volPercent === 0 ? 'Bật lại âm lượng' : 'Tắt tiếng nhanh (Mute)'}
              >
                {volPercent === 0 ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => handleVolumeChange(Math.max(0.0, activeVol - 0.05))}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-emerald-600/30 border border-slate-700 text-[11px] font-black text-slate-200 cursor-pointer"
                title="Giảm 5%"
              >
                -5%
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={activeVol}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer h-2.5 bg-slate-800 rounded-lg"
                aria-label="Thanh trượt âm lượng đọc từ vựng"
              />
              <button
                type="button"
                onClick={() => handleVolumeChange(Math.min(1.0, activeVol + 0.05))}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-emerald-600/30 border border-slate-700 text-[11px] font-black text-slate-200 cursor-pointer"
                title="Tăng 5%"
              >
                +5%
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {VOLUME_PRESETS.map((vp) => {
                const active = Math.abs(activeVol - vp.value) < 0.04;
                return (
                  <button
                    key={vp.value}
                    type="button"
                    onClick={() => handleVolumeChange(vp.value)}
                    className={`py-1 px-1 rounded-xl border text-[10px] font-black cursor-pointer transition flex items-center justify-center gap-0.5 ${
                      active
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-emerald-400/50'
                    }`}
                    title={`${vp.title} (${vp.label})`}
                  >
                    <span>{vp.icon}</span>
                    <span className="font-mono-code">{vp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. PRE-SPEECH DELAY SLIDER & COUNTDOWN (SPAN FULL 2 COLS ON DESKTOP) */}
          <div className="lg:col-span-2 p-3 rounded-2xl bg-slate-950/90 border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <Timer className="h-4 w-4 text-amber-400" />
              <div className="text-xs font-black text-white">
                3. Cơ Chế Chờ Trước Khi Đọc:{' '}
                <span className="text-amber-300 font-mono-code">{(activeDelayMs / 1000).toFixed(1)} giây</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-md">
              <span className="text-[10px] font-mono-code text-slate-400">0s</span>
              <input
                type="range"
                min="0"
                max="5000"
                step="500"
                value={activeDelayMs}
                onChange={(e) => handleDelayChange(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                aria-label="Thanh trượt thời gian chờ trước khi đọc"
              />
              <span className="text-[10px] font-mono-code text-slate-400">5s</span>
            </div>

            <div className="flex items-center gap-1 flex-wrap shrink-0">
              {DELAY_PRESETS.map((dp) => {
                const active = Math.abs(activeDelayMs - dp.value) <= 200;
                return (
                  <button
                    key={dp.value}
                    type="button"
                    onClick={() => handleDelayChange(dp.value)}
                    className={`px-2 py-1 rounded-xl text-[10px] font-black border cursor-pointer transition ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-amber-400/50'
                    }`}
                    title={dp.title}
                  >
                    {dp.icon} {dp.label}
                  </button>
                );
              })}
            </div>
          </div>

          {countdown.remainingMs > 0 && (
            <div className="lg:col-span-2 p-2.5 rounded-2xl bg-amber-950/50 border border-amber-400/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-black text-amber-200">
                ⏳ Chuẩn bị đọc "{countdown.word}" sau{' '}
                <strong className="font-mono-code text-white">
                  {(countdown.remainingMs / 1000).toFixed(1)}s
                </strong>
                ...
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={skipPreSpeechDelay}
                  className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-black cursor-pointer flex items-center gap-1"
                >
                  <Zap className="h-3 w-3" />
                  <span>Đọc Ngay</span>
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="px-2.5 py-1 rounded-xl bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[11px] font-black cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
