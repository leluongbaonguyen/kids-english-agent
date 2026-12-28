import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Volume2, Play, Square, Search, Sparkles, CheckCircle2, RotateCw, BookOpen } from 'lucide-react';
import {
  ENGLISH_ALPHABET_26,
  ENGLISH_VOWEL_DIGRAPHS,
  CHINESE_PINYIN_INITIALS_23,
  CHINESE_PINYIN_FINALS_24,
  CHINESE_WHOLE_SYLLABLES_16,
  CHINESE_TONES_5,
  CHINESE_ZHUYIN_BOPOMOFO_37,
  CHINESE_BASIC_STROKES_8
} from '../data/bilingualAlphabetData.js';
import { speakWord, speakChineseWord, stopSpeaking } from '../services/nativeSpeechEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { playClickSound, playMatchSound, playMismatchSound } from '../utils/gameAudio.js';

export default function BilingualAlphabetMasterPanel({ addToast, onNavigateTab }) {
  const [langTab, setLangTab] = useState('en'); // 'en' | 'zh' | 'quiz'
  const [zhSection, setZhSection] = useState('initials'); // 'initials' | 'finals' | 'whole' | 'tones' | 'zhuyin' | 'strokes'
  const [enFilter, setEnFilter] = useState('all'); // 'all' | 'vowel' | 'consonant'
  const [searchText, setSearchText] = useState('');
  const [slowMode, setSlowMode] = useState(false);

  const [selectedEn, setSelectedEn] = useState(ENGLISH_ALPHABET_26[0]);
  const [selectedZh, setSelectedZh] = useState(CHINESE_PINYIN_INITIALS_23[0]);
  const [isAutoReading, setIsAutoReading] = useState(false);
  const autoTimerRef = useRef(null);

  const [quizItem, setQuizItem] = useState(null);
  const [quizPicked, setQuizPicked] = useState(null);
  const [quizStats, setQuizStats] = useState({ correct: 0, total: 0 });

  useEffect(() => () => {
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
  }, []);

  const stopAutoRead = useCallback(() => {
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    autoTimerRef.current = null;
    setIsAutoReading(false);
    stopSpeaking();
  }, []);

  const startAutoReadEn = useCallback(() => {
    if (isAutoReading) {
      stopAutoRead();
      return;
    }
    setIsAutoReading(true);
    let idx = 0;
    const step = () => {
      if (idx >= ENGLISH_ALPHABET_26.length) {
        setIsAutoReading(false);
        addToast?.('🎉 Đã đọc xong trọn bộ 26 chữ cái Tiếng Anh A–Z!', 'success');
        return;
      }
      const item = ENGLISH_ALPHABET_26[idx];
      setSelectedEn(item);
      speakWord(`${item.upper}. ${item.examples[0].word}`, { slow: slowMode, delayMs: 0 });
      idx += 1;
      autoTimerRef.current = setTimeout(step, slowMode ? 2600 : 1900);
    };
    step();
  }, [isAutoReading, slowMode, stopAutoRead, addToast]);

  const startAutoReadZh = useCallback(() => {
    if (isAutoReading) {
      stopAutoRead();
      return;
    }
    setIsAutoReading(true);
    const list = zhSection === 'finals' ? CHINESE_PINYIN_FINALS_24 : CHINESE_PINYIN_INITIALS_23;
    let idx = 0;
    const step = () => {
      if (idx >= list.length) {
        setIsAutoReading(false);
        addToast?.('🎉 Đã đọc xong trọn bộ bảng Pinyin!', 'success');
        return;
      }
      const item = list[idx];
      setSelectedZh(item);
      speakChineseWord(item.hanzi, item.meaning, { slow: slowMode, delayMs: 0 });
      idx += 1;
      autoTimerRef.current = setTimeout(step, slowMode ? 2500 : 1800);
    };
    step();
  }, [isAutoReading, zhSection, slowMode, stopAutoRead, addToast]);

  const filteredEn = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return ENGLISH_ALPHABET_26.filter((l) => {
      if (enFilter === 'vowel' && l.type !== 'vowel' && l.type !== 'semi-vowel') return false;
      if (enFilter === 'consonant' && l.type === 'vowel') return false;
      if (!q) return true;
      return (
        l.lower.includes(q) ||
        l.nameVi.toLowerCase().includes(q) ||
        l.examples.some((ex) => ex.word.toLowerCase().includes(q) || ex.vi.toLowerCase().includes(q))
      );
    });
  }, [enFilter, searchText]);

  const generateAlphabetQuiz = useCallback((mode = 'en') => {
    setQuizPicked(null);
    if (mode === 'zh') {
      const pool = CHINESE_PINYIN_INITIALS_23;
      const ans = pool[Math.floor(Math.random() * pool.length)];
      const distractors = pool.filter((x) => x.sym !== ans.sym).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [ans, ...distractors].sort(() => Math.random() - 0.5);
      setQuizItem({ mode: 'zh', ans, options });
      speakChineseWord(ans.hanzi, ans.meaning, { slow: false, delayMs: 100 });
    } else {
      const pool = ENGLISH_ALPHABET_26;
      const ans = pool[Math.floor(Math.random() * pool.length)];
      const distractors = pool.filter((x) => x.upper !== ans.upper).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [ans, ...distractors].sort(() => Math.random() - 0.5);
      setQuizItem({ mode: 'en', ans, options });
      speakWord(ans.upper, { slow: false, delayMs: 100 });
    }
  }, []);

  const handleAnswerAlphabetQuiz = (opt) => {
    if (!quizItem || quizPicked) return;
    const pickedKey = quizItem.mode === 'en' ? opt.upper : opt.sym;
    const ansKey = quizItem.mode === 'en' ? quizItem.ans.upper : quizItem.ans.sym;
    setQuizPicked(pickedKey);
    const ok = pickedKey === ansKey;
    setQuizStats((p) => ({ correct: p.correct + (ok ? 1 : 0), total: p.total + 1 }));
    if (ok) {
      playMatchSound();
      awardLearningStars(2, 'alphabet_quiz', ansKey);
      addToast?.(`🎯 Chuẩn xác "${ansKey}"! (+2 ⭐)`, 'success');
    } else {
      playMismatchSound();
    }
  };

  return (
    <div data-bilingual-alphabet-panel="true" className="space-y-4 animate-fadeIn">
      {/* Header & Switcher */}
      <section className="studio-surface rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/50 text-pink-100 text-[10.5px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-pink-300" />
              <span>Miễn Phí · Mở Sẵn Cho Mọi Học Viên</span>
            </div>
            <h2 className="text-base sm:text-xl font-black text-white font-heading">
              BẢNG CHỮ CÁI TIẾNG ANH (A–Z) &amp; TIẾNG TRUNG (PINYIN · CHÚ ÂM · 8 NÉT)
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setSlowMode((s) => !s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                slowMode ? 'rose-btn-primary' : 'bg-white/10 border-pink-300/35 text-pink-100'
              }`}
            >
              🐢 {slowMode ? 'Đọc Chậm: BẬT' : 'Đọc Chuẩn'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            data-alphabet-tab-en="true"
            onClick={() => { stopAutoRead(); setLangTab('en'); }}
            className={`py-2.5 px-3 rounded-2xl text-xs font-black border cursor-pointer transition ${
              langTab === 'en' ? 'rose-btn-primary' : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100'
            }`}
          >
            🇬🇧 Tiếng Anh (26 A–Z)
          </button>
          <button
            type="button"
            data-alphabet-tab-zh="true"
            onClick={() => { stopAutoRead(); setLangTab('zh'); }}
            className={`py-2.5 px-3 rounded-2xl text-xs font-black border cursor-pointer transition ${
              langTab === 'zh' ? 'rose-btn-primary' : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100'
            }`}
          >
            🇨🇳 Tiếng Trung (Pinyin &amp; Chú Âm)
          </button>
          <button
            type="button"
            data-alphabet-tab-quiz="true"
            onClick={() => {
              stopAutoRead();
              setLangTab('quiz');
              generateAlphabetQuiz('en');
            }}
            className={`py-2.5 px-3 rounded-2xl text-xs font-black border cursor-pointer transition ${
              langTab === 'quiz' ? 'rose-btn-primary' : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100'
            }`}
          >
            🎧 Quiz Nhận Diện (+2⭐)
          </button>
        </div>
      </section>

      {/* ENGLISH ALPHABET (26 A-Z + 12 DIGRAPHS) */}
      {langTab === 'en' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left 7 Cols: 26 Letter Interactive Grid */}
            <section className="lg:col-span-7 studio-surface rounded-3xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-pink-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Tìm chữ cái hoặc từ ví dụ..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950/70 border border-pink-300/35 text-xs text-white placeholder-slate-400"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'all', label: 'Tất cả (26)' },
                    { id: 'vowel', label: 'Nguyên âm' },
                    { id: 'consonant', label: 'Phụ âm' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setEnFilter(f.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer ${
                        enFilter === f.id ? 'bg-pink-500/35 border-pink-300 text-white' : 'bg-white/5 border-white/15 text-pink-100/80'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={startAutoReadEn}
                    className={`px-3 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer inline-flex items-center gap-1 ${
                      isAutoReading ? 'bg-rose-500 text-white border-rose-300' : 'rose-btn-soft'
                    }`}
                  >
                    {isAutoReading ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isAutoReading ? 'Dừng' : 'Đọc A→Z'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-2">
                {filteredEn.map((item) => {
                  const active = selectedEn?.upper === item.upper;
                  return (
                    <button
                      key={item.upper}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSelectedEn(item);
                        speakWord(`${item.upper}. ${item.examples[0].word}`, { slow: slowMode, delayMs: 0 });
                      }}
                      className={`p-2.5 rounded-2xl border text-center cursor-pointer transition active:scale-95 ${
                        active
                          ? 'rose-btn-primary scale-[1.03]'
                          : item.type === 'vowel'
                            ? 'bg-pink-500/18 border-pink-300/50 text-white hover:border-pink-200'
                            : 'bg-[#1a1033]/75 border-pink-300/25 text-white hover:border-pink-300/65'
                      }`}
                    >
                      <div className="text-lg font-black font-heading leading-none">
                        {item.upper}<span className="text-sm opacity-85 ml-0.5">{item.lower}</span>
                      </div>
                      <div className="text-[9.5px] font-mono-code opacity-90 mt-1">{item.nameIpa}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right 5 Cols: Rich Spotlight Detail Card */}
            {selectedEn && (
              <section className="lg:col-span-5 studio-surface rounded-3xl p-4 sm:p-5 space-y-3.5 sticky top-20">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl rose-btn-primary flex items-center justify-center text-3xl font-black font-heading shrink-0">
                      {selectedEn.upper}{selectedEn.lower}
                    </div>
                    <div>
                      <div className="text-[10.5px] font-black text-pink-200 uppercase">
                        Chữ #{selectedEn.order}/26 • {selectedEn.type === 'vowel' ? 'Nguyên âm' : selectedEn.type === 'semi-vowel' ? 'Bán nguyên âm' : 'Phụ âm'}
                      </div>
                      <div className="text-lg font-black text-white font-mono-code">
                        {selectedEn.nameIpa} <span className="text-pink-200 text-sm">("{selectedEn.nameVi}")</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakWord(selectedEn.upper, { slow: slowMode, delayMs: 0 })}
                    className="p-2.5 rounded-xl rose-btn-soft cursor-pointer"
                    title="Nghe phát âm tên chữ"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-black text-pink-200">🔊 Âm Phonics thường gặp:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEn.phonics.map((ph, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => speakWord(ph.word, { slow: slowMode, delayMs: 0 })}
                        className="px-2.5 py-1 rounded-xl bg-pink-500/18 border border-pink-300/40 text-[11px] font-bold text-white cursor-pointer hover:bg-pink-500/30"
                      >
                        {ph.ipa} ({ph.vi}) · {ph.word}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.05] border border-pink-300/25 space-y-1.5 text-xs text-slate-100">
                  <div><strong className="text-pink-200">👄 Khẩu hình miệng:</strong> {selectedEn.mouth}</div>
                  <div><strong className="text-pink-200">✍️ Cách viết:</strong> {selectedEn.stroke}</div>
                  <div className="text-rose-200"><strong>⚠️ Lỗi hay mắc:</strong> {selectedEn.trap}</div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-black text-pink-200">📚 3 Từ vựng mẫu (bấm nghe):</div>
                  <div className="grid grid-cols-3 gap-2">
                    {selectedEn.examples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        onClick={() => speakWord(ex.word, { slow: slowMode, delayMs: 0 })}
                        className="p-2 rounded-xl bg-[#1a1033]/80 hover:bg-pink-500/25 border border-pink-300/30 text-center cursor-pointer transition"
                      >
                        <div className="text-xs font-black text-white">{ex.word}</div>
                        <div className="text-[9.5px] font-mono-code text-pink-200">{ex.ipa}</div>
                        <div className="text-[10px] text-slate-300 truncate">{ex.vi}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* 12 Essential English Digraphs */}
          <section className="studio-surface rounded-3xl p-4 space-y-3">
            <h3 className="text-xs sm:text-sm font-black text-white">✨ 12 Tổ Hợp Chữ Cái Ghép Quan Trọng Nhất (Digraphs)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {ENGLISH_VOWEL_DIGRAPHS.map((d) => (
                <button
                  key={d.pair}
                  type="button"
                  onClick={() => speakWord(d.example, { slow: slowMode, delayMs: 0 })}
                  className="p-2.5 rounded-2xl bg-[#1a1033]/75 hover:bg-pink-500/22 border border-pink-300/30 text-left cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-white">{d.pair}</span>
                    <span className="text-[10px] font-mono-code text-pink-200">{d.ipa}</span>
                  </div>
                  <div className="text-[10px] text-pink-100/85 mt-0.5 truncate">{d.vi}</div>
                  <div className="text-[10px] text-slate-300 font-bold mt-1">VD: {d.example} ({d.meaning})</div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* CHINESE ALPHABET: PINYIN 23+24+16 + 5 TONES + 37 ZHUYIN + 8 STROKES */}
      {langTab === 'zh' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'initials', label: '23 Thanh Mẫu' },
                { id: 'finals', label: '24 Vận Mẫu' },
                { id: 'whole', label: '16 Âm Đọc Thẳng' },
                { id: 'tones', label: '5 Thanh Điệu' },
                { id: 'zhuyin', label: '37 Chú Âm (ㄅㄆㄇ)' },
                { id: 'strokes', label: '8 Nét Cơ Bản' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { stopAutoRead(); setZhSection(s.id); }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                    zhSection === s.id ? 'rose-btn-primary' : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {(zhSection === 'initials' || zhSection === 'finals') && (
              <button
                type="button"
                onClick={startAutoReadZh}
                className="rose-btn-soft px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              >
                {isAutoReading ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isAutoReading ? 'Dừng đọc' : 'Đọc tuần tự'}</span>
              </button>
            )}
          </div>

          {(zhSection === 'initials' || zhSection === 'finals') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 studio-surface rounded-3xl p-4 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                {(zhSection === 'initials' ? CHINESE_PINYIN_INITIALS_23 : CHINESE_PINYIN_FINALS_24).map((item) => {
                  const active = selectedZh?.sym === item.sym;
                  return (
                    <button
                      key={item.sym}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSelectedZh(item);
                        speakChineseWord(item.hanzi, item.meaning, { slow: slowMode, delayMs: 0 });
                      }}
                      className={`p-2.5 rounded-2xl border text-center cursor-pointer transition ${
                        active ? 'rose-btn-primary' : 'bg-[#1a1033]/75 border-pink-300/30 text-white hover:border-pink-200'
                      }`}
                    >
                      <div className="text-lg font-black leading-none">{item.sym}</div>
                      <div className="text-xs text-pink-200 mt-1">{item.hanzi}</div>
                      <div className="text-[9.5px] opacity-85">{item.ipa}</div>
                    </button>
                  );
                })}
              </div>

              {selectedZh && (
                <section className="lg:col-span-4 studio-surface rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-14 h-14 rounded-2xl rose-btn-primary flex items-center justify-center text-2xl font-black">
                        {selectedZh.sym}
                      </span>
                      <div>
                        <div className="text-[10.5px] font-black text-pink-200">{selectedZh.group}</div>
                        <div className="text-lg font-black text-white">{selectedZh.hanzi} · {selectedZh.pinyin}</div>
                        <div className="text-xs text-slate-300">{selectedZh.meaning}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChineseWord(selectedZh.hanzi, selectedZh.meaning, { slow: slowMode, delayMs: 0 })}
                      className="p-2.5 rounded-xl rose-btn-soft cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/[0.05] border border-pink-300/25 space-y-1.5 text-xs text-slate-100">
                    <div><strong className="text-pink-200">IPA Quốc tế:</strong> <span className="font-mono-code">{selectedZh.ipa}</span></div>
                    <div><strong className="text-pink-200">Đọc bồi tiếng Việt:</strong> {selectedZh.vi}</div>
                    {selectedZh.aspirated !== undefined && (
                      <div><strong className="text-pink-200">Bật hơi:</strong> {selectedZh.aspirated ? '💨 CÓ (bật mạnh luồng hơi)' : 'Nhẹ nhàng (không bật hơi)'}</div>
                    )}
                    <div><strong className="text-pink-200">Khẩu hình:</strong> {selectedZh.mouth}</div>
                  </div>
                </section>
              )}
            </div>
          )}

          {zhSection === 'whole' && (
            <section className="studio-surface rounded-3xl p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {CHINESE_WHOLE_SYLLABLES_16.map((w) => (
                <button
                  key={w.syl}
                  type="button"
                  onClick={() => speakChineseWord(w.hanzi, w.meaning, { slow: slowMode, delayMs: 0 })}
                  className="p-3 rounded-2xl bg-[#1a1033]/75 hover:bg-pink-500/25 border border-pink-300/35 text-center cursor-pointer transition"
                >
                  <div className="text-base font-black text-white">{w.syl}</div>
                  <div className="text-lg text-pink-200 mt-0.5">{w.hanzi}</div>
                  <div className="text-[10px] text-slate-300">{w.meaning}</div>
                  <div className="text-[9px] text-pink-200/80 mt-0.5">{w.vi}</div>
                </button>
              ))}
            </section>
          )}

          {zhSection === 'tones' && (
            <section className="studio-surface rounded-3xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {CHINESE_TONES_5.map((t) => (
                <button
                  key={t.tone}
                  type="button"
                  onClick={() => speakChineseWord(t.hanzi, t.meaning, { slow: slowMode, delayMs: 0 })}
                  className="p-4 rounded-2xl bg-[#1a1033]/75 hover:bg-pink-500/22 border border-pink-300/35 text-center space-y-2 cursor-pointer transition"
                >
                  <div className="text-xs font-black text-pink-200">{t.name}</div>
                  <svg viewBox="0 0 80 60" className="w-20 h-14 mx-auto">
                    <line x1="6" y1="14" x2="74" y2="14" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                    <line x1="6" y1="34" x2="74" y2="34" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                    <line x1="6" y1="52" x2="74" y2="52" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                    <path d={t.path} fill="none" stroke="#f472b6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="text-xl font-black text-white">{t.hanzi} · {t.sample}</div>
                  <div className="text-[11px] font-bold text-pink-100">{t.meaning} ({t.pitch})</div>
                  <div className="text-[10px] text-slate-300">{t.vi}</div>
                </button>
              ))}
            </section>
          )}

          {zhSection === 'zhuyin' && (
            <section className="studio-surface rounded-3xl p-4 space-y-3">
              <div className="text-xs text-pink-100 font-bold">
                🇹🇼 Đầy đủ <strong>37 ký hiệu Chú Âm Đài Loan (Bopomofo 注音符号)</strong> đối chiếu 1–1 sang Pinyin &amp; đọc bồi Tiếng Việt:
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-10 gap-2">
                {CHINESE_ZHUYIN_BOPOMOFO_37.map((item) => (
                  <button
                    key={item.z}
                    type="button"
                    onClick={() => speakChineseWord(item.hanzi, item.py, { slow: slowMode, delayMs: 0 })}
                    className="p-2 rounded-2xl bg-[#1a1033]/75 hover:bg-pink-500/25 border border-pink-300/35 text-center cursor-pointer transition"
                  >
                    <div className="text-xl font-black text-white leading-none">{item.z}</div>
                    <div className="text-[10.5px] font-mono-code font-bold text-pink-200 mt-1">{item.py}</div>
                    <div className="text-[9px] text-slate-300 truncate">{item.vi}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {zhSection === 'strokes' && (
            <section className="studio-surface rounded-3xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-pink-100 font-bold">
                  🖌️ <strong>8 Nét Bút Thuận Cơ Bản (永字八法)</strong> — Nền tảng viết chuẩn mọi chữ Hán:
                </div>
                {onNavigateTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('chinese_writing')}
                    className="rose-btn-soft px-3 py-1.5 rounded-xl text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Mở Studio Tập Viết 214 Bộ Thủ →</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CHINESE_BASIC_STROKES_8.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => speakChineseWord(st.sample, st.meaning, { slow: slowMode, delayMs: 0 })}
                    className="p-3.5 rounded-2xl bg-[#1a1033]/75 hover:bg-pink-500/22 border border-pink-300/35 text-center space-y-1.5 cursor-pointer transition"
                  >
                    <svg viewBox="0 0 80 70" className="w-16 h-14 mx-auto bg-white/[0.04] rounded-xl border border-pink-300/25">
                      <line x1="40" y1="0" x2="40" y2="70" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                      <line x1="0" y1="35" x2="80" y2="35" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 3" />
                      <path d={st.path} fill="none" stroke="#f9a8d4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="text-xs font-black text-white">{st.name}</div>
                    <div className="text-[10.5px] text-pink-200 font-bold">{st.dir}</div>
                    <div className="text-[10px] text-slate-300">Chữ mẫu: <strong className="text-white">{st.sample}</strong> ({st.meaning})</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* RECOGNITION MINI-QUIZ */}
      {langTab === 'quiz' && quizItem && (
        <section className="studio-surface rounded-3xl p-5 max-w-xl mx-auto text-center space-y-4">
          <div className="flex items-center justify-between text-xs font-black">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => generateAlphabetQuiz('en')}
                className={`px-3 py-1 rounded-xl border cursor-pointer ${quizItem.mode === 'en' ? 'rose-btn-primary' : 'bg-white/5 border-pink-300/30 text-pink-100'}`}
              >
                🇬🇧 Anh A–Z
              </button>
              <button
                type="button"
                onClick={() => generateAlphabetQuiz('zh')}
                className={`px-3 py-1 rounded-xl border cursor-pointer ${quizItem.mode === 'zh' ? 'rose-btn-primary' : 'bg-white/5 border-pink-300/30 text-pink-100'}`}
              >
                🇨🇳 Pinyin
              </button>
            </div>
            <span className="text-pink-200 font-mono-code">Điểm: {quizStats.correct}/{quizStats.total}</span>
          </div>

          <button
            type="button"
            onClick={() =>
              quizItem.mode === 'en'
                ? speakWord(quizItem.ans.upper, { slow: slowMode, delayMs: 0 })
                : speakChineseWord(quizItem.ans.hanzi, quizItem.ans.meaning, { slow: slowMode, delayMs: 0 })
            }
            className="mx-auto px-6 py-3.5 rounded-2xl rose-btn-primary text-sm font-black inline-flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
            <span>Nghe Lại Âm Vừa Phát</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            {quizItem.options.map((opt) => {
              const key = quizItem.mode === 'en' ? opt.upper : opt.sym;
              const ansKey = quizItem.mode === 'en' ? quizItem.ans.upper : quizItem.ans.sym;
              const isPicked = quizPicked === key;
              const isCorrect = key === ansKey;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={Boolean(quizPicked)}
                  onClick={() => handleAnswerAlphabetQuiz(opt)}
                  className={`p-4 rounded-2xl border text-center cursor-pointer transition ${
                    quizPicked
                      ? isCorrect
                        ? 'bg-emerald-500/30 border-emerald-400 text-white'
                        : isPicked
                          ? 'bg-rose-500/30 border-rose-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      : 'bg-[#1a1033]/80 border-pink-300/35 text-white hover:border-pink-200'
                  }`}
                >
                  <div className="text-2xl font-black">
                    {quizItem.mode === 'en' ? `${opt.upper}${opt.lower}` : opt.sym}
                  </div>
                  <div className="text-[11px] text-pink-200 mt-1">
                    {quizItem.mode === 'en' ? opt.nameIpa : `${opt.hanzi} · ${opt.meaning}`}
                  </div>
                </button>
              );
            })}
          </div>

          {quizPicked && (
            <button
              type="button"
              onClick={() => generateAlphabetQuiz(quizItem.mode)}
              className="rose-btn-soft px-5 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>Câu Tiếp Theo →</span>
            </button>
          )}
        </section>
      )}
    </div>
  );
}
