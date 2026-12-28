import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ArrowRight, Volume2, X } from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { ROUTE_MAP } from './PageLocationBar.jsx';
import { speakWord, speakChineseWord } from '../services/nativeSpeechEngine.js';
import { openGlobalMistakeNotebook } from '../services/mistakeNotebookService.js';
import {
  normalizeSearchText as normalizeQuery,
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  isModuleEnabled
} from '../services/liveSystemConfig.js';

const MODULE_COMMANDS = [
  { id: 'home', icon: '🏠', title: 'Trung Tâm Học Tập', subtitle: 'Bảng điều khiển chính & nhiệm vụ hôm nay', group: 'Phân hệ chính' },
  { id: 'flashcards', icon: '🇬🇧', title: 'Kho Từ Vựng Anh 3D', subtitle: '1,500+ từ vựng 3D, IPA & phát âm chuẩn', group: 'Tiếng Anh' },
  { id: 'detailed_path', icon: '🗺️', title: 'Lộ Trình 6 Cấp Độ (L1–L6)', subtitle: 'Lộ trình từ khởi động đến hội nhập quốc tế', group: 'Tiếng Anh' },
  { id: 'poster', icon: '📚', title: 'Khóa Học & 18 Poster', subtitle: 'Bài học trực quan kèm hoạt động tương tác', group: 'Tiếng Anh' },
  { id: 'chinese_dict', icon: '🀄', title: 'Từ Điển Trung & HSK 3.0', subtitle: '2,310+ từ vựng, giáo trình & 100 đề thi HSK', group: 'Tiếng Trung' },
  { id: 'chinese_writing', icon: '✍️', title: 'Studio Tập Viết Chữ Hán', subtitle: 'Luyện thứ tự nét từng chữ & 214 bộ thủ', group: 'Tiếng Trung' },
  { id: 'daily_scenarios', icon: '🎭', title: '1,000 Tình Huống Giao Tiếp Đời Sống', subtitle: '20 chủ đề hằng ngày lưu CSDL SQLite, kèm từ điển & nét viết', group: 'Tiếng Trung' },
  { id: 'super_arena', icon: '🧠', title: 'Siêu Trí Tuệ & 8 Siêu Game 3D', subtitle: '26,000+ bài tập chuẩn cấu trúc, Cờ Tỉ Phú & BXH', group: 'Trò chơi & Thực hành' },
  { id: 'memory_game', icon: '🧩', title: 'Đấu Trường Lật Thẻ 3D', subtitle: '10 màn chiến dịch & đấu PvP online', group: 'Trò chơi & Thực hành' },
  { id: 'co_study', icon: '🤝', title: 'Học & Chơi 2 Máy P2P', subtitle: 'Kết nối bạn học thời gian thực qua Edge Relay', group: 'Trò chơi & Thực hành' },
  { id: 'video_academy', icon: '🎬', title: 'Học Viện Video Song Ngữ HD', subtitle: '100 video bài giảng Anh – Trung mới nhất', group: 'Học liệu & Lý thuyết' },
  { id: 'video_composer', icon: '✍️', title: 'Dịch Thuật Video AI & Soạn Giáo Trình', subtitle: 'Tự động trích xuất & dịch phụ đề YouTube/MP4, Whisper AI & xuất Word', group: 'Học liệu & Lý thuyết' },
  { id: 'phonetics', icon: '🗣️', title: 'Bảng 44 Âm IPA & Pinyin', subtitle: 'Khẩu hình phát âm & thanh điệu chuẩn', group: 'Học liệu & Lý thuyết' },
  { id: 'english_theory', icon: '📘', title: 'Lý Thuyết Tiếng Anh A0–C2', subtitle: 'Bách khoa ngữ pháp & chiến lược IELTS', group: 'Học liệu & Lý thuyết' },
  { id: 'english_exams', icon: '🏛️', title: '1,500 Đề Thi IELTS · TOEIC (Topic) · VSTEP', subtitle: '500 IELTS · 500 TOEIC/Topic · 500 VSTEP kèm Audio, Biểu đồ & AI chấm nói', group: 'Tiếng Anh' },
  { id: 'exam_guide', icon: '📘', title: 'Cẩm Nang & Bộ Quy Tắc Cấu Trúc Đề Thi', subtitle: 'Giải thích siêu chi tiết từ số 0: HSK 1–9, IELTS, TOEIC, VSTEP, quy đổi điểm & luật phòng thi', group: 'Học liệu & Lý thuyết' },
  { id: 'chinese_theory', icon: '📕', title: 'Lý Thuyết Tiếng Trung HSK 1–9', subtitle: 'Ngữ pháp, chiết tự & ngữ dụng HSK 3.0', group: 'Học liệu & Lý thuyết' },
  { id: 'daily_planner', icon: '📅', title: 'Kế Hoạch Hằng Ngày & Báo Thức', subtitle: 'Lịch trình học, ăn uống & chuông nhắc cute', group: 'Phân hệ chính' }
];

export default function GlobalCommandPalette({
  isOpen,
  onClose,
  onNavigateTab,
  onOpenLongman,
  onOpenUserProfile,
  onOpenVault,
  onOpenEcoSleep,
  canUseDailyPlanner = false,
  canAccessSystemOps = false
}) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [vocabMatches, setVocabMatches] = useState([]);
  const [loadingVocab, setLoadingVocab] = useState(false);
  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());
  const inputRef = useRef(null);
  const vocabCacheRef = useRef({ en: null, zh: null });

  useEffect(() => subscribeLiveSystemConfig(setLiveSnap), []);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setVocabMatches([]);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  // Lazy-load bilingual vocabulary index ONLY when user types >= 2 characters (Zero Boot Footprint!)
  useEffect(() => {
    if (!isOpen) return;
    const clean = normalizeQuery(query);
    if (clean.length < 2) {
      setVocabMatches([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoadingVocab(true);
      try {
        if (!vocabCacheRef.current.en) {
          const mod = await import('../constants/kidsVocabularyDatabase.js');
          vocabCacheRef.current.en = mod.VOCABULARY_DATABASE || [];
        }
        if (!vocabCacheRef.current.zh) {
          const modZh = await import('../constants/chineseDictionaryDatabase.js');
          vocabCacheRef.current.zh = modZh.CHINESE_DICTIONARY_DATABASE || [];
        }
        if (cancelled) return;

        const rawLower = query.trim().toLowerCase();
        const enHits = (vocabCacheRef.current.en || [])
          .filter((v) =>
            String(v.word || '').toLowerCase().includes(rawLower) ||
            normalizeQuery(v.meaning).includes(clean)
          )
          .slice(0, 5)
          .map((v) => ({
            kind: 'en_word',
            id: `en_${v.id || v.word}`,
            icon: '🇬🇧',
            title: v.word,
            subtitle: `${v.ipa || ''} • ${v.meaning || ''}`,
            badge: v.level || 'EN',
            raw: v
          }));

        const zhHits = (vocabCacheRef.current.zh || [])
          .filter((z) =>
            String(z.hanzi || '').includes(query.trim()) ||
            normalizeQuery(z.pinyin).includes(clean) ||
            normalizeQuery(z.meaning).includes(clean) ||
            normalizeQuery(z.hanViet).includes(clean)
          )
          .slice(0, 5)
          .map((z) => ({
            kind: 'zh_word',
            id: `zh_${z.id || z.hanzi}`,
            icon: '🀄',
            title: `${z.hanzi} (${z.pinyin || ''})`,
            subtitle: `${z.hanViet ? `[${z.hanViet}] ` : ''}${z.meaning || ''}`,
            badge: `HSK ${z.hsk || 1}`,
            raw: z
          }));

        setVocabMatches([...enHits, ...zhHits]);
      } catch {
        if (!cancelled) setVocabMatches([]);
      } finally {
        if (!cancelled) setLoadingVocab(false);
      }
    }, 160);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, query]);

  const quickActions = useMemo(() => [
    {
      kind: 'action',
      id: 'act_error_clinic',
      icon: '🩺',
      title: 'Trung Tâm Phân Tích & Chữa Lỗi Toàn Hệ Thống',
      subtitle: 'Gom lỗi sai đáp án 6 tầng, lỗi phát âm Anh–Trung, phác đồ chữa & tải file .md',
      badge: 'Chữa Lỗi AI',
      run: () => openGlobalMistakeNotebook({ tab: 'overview', source: 'all' })
    },
    {
      kind: 'action',
      id: 'act_pronunciation_clinic',
      icon: '🎙️',
      title: 'Phòng Chữa Phát Âm & Khẩu Hình (EN / ZH)',
      subtitle: 'Sửa âm đuôi, th, uốn lưỡi zh/ch/sh, thanh điệu, âm mũi -n/-ng & thu âm chấm ngay',
      badge: 'Phát Âm',
      run: () => openGlobalMistakeNotebook({ tab: 'pronunciation', source: 'all' })
    },
    {
      kind: 'action',
      id: 'act_longman',
      icon: '📖',
      title: 'Từ Điển Song Ngữ Anh – Trung – Việt & AI',
      subtitle: 'Tra 1,500 EN + 2,329 ZH + API trực tuyến + AI kiểm duyệt & quản lý',
      badge: 'Từ Điển AI',
      run: () => onOpenLongman?.()
    },
    {
      kind: 'action',
      id: 'act_google_translate',
      icon: '🌐',
      title: 'Dịch Đa Ngôn Ngữ (Armenia hy ↔ Việt vi • Google Dịch)',
      subtitle: 'Dịch AI 15 ngôn ngữ, từ điển bỏ túi Armenia–Việt & mở nhanh Google Dịch',
      badge: 'Dịch AI',
      run: () => {
        window.dispatchEvent(
          new CustomEvent('kids-open-bilingual-dict', {
            detail: { term: '', tab: 'translate', sl: 'hy', tl: 'vi' }
          })
        );
      }
    },
    {
      kind: 'action',
      id: 'act_profile',
      icon: '👤',
      title: 'Hồ Sơ Tài Khoản & Bảo Mật',
      subtitle: 'Đổi mật khẩu, xem huy hiệu, điểm danh & chuyển tài khoản',
      badge: 'Tài khoản',
      run: () => onOpenUserProfile?.()
    },
    {
      kind: 'action',
      id: 'act_update',
      icon: '🔄',
      title: 'Kiểm Tra & Cập Nhật Ứng Dụng Mới Nhất',
      subtitle: 'Tải đồng bộ phiên bản giao diện, bài học & đề thi mới nhất',
      badge: 'Cập Nhật',
      run: () => window.dispatchEvent(new CustomEvent('kids-open-app-update'))
    },
    {
      kind: 'action',
      id: 'act_vault',
      icon: '🛡️',
      title: 'Trung Tâm Sao Lưu & Vault Trạng Thái',
      subtitle: 'Kiểm tra bộ nhớ IndexedDB, xuất/nhập bản sao lưu an toàn',
      badge: 'Vault',
      systemOpsOnly: true,
      run: () => onOpenVault?.()
    },
    {
      kind: 'action',
      id: 'act_eco',
      icon: '⚡',
      title: 'Quản Lý Hiệu Năng & Eco Sleep',
      subtitle: 'Tối ưu FPS, pin và đồ họa 3D cho thiết bị hiện tại',
      badge: 'Hiệu năng',
      systemOpsOnly: true,
      run: () => onOpenEcoSleep?.()
    }
  ], [onOpenLongman, onOpenUserProfile, onOpenVault, onOpenEcoSleep]);

  const allItems = useMemo(() => {
    const clean = normalizeQuery(query);
    const modItems = MODULE_COMMANDS.filter((m) => {
      if (m.id === 'daily_planner' && !canUseDailyPlanner) return false;
      if (!isModuleEnabled(m.id, liveSnap)) return false;
      if (!clean) return true;
      const slug = ROUTE_MAP[m.id]?.slug || '';
      return (
        normalizeQuery(m.title).includes(clean) ||
        normalizeQuery(m.subtitle).includes(clean) ||
        normalizeQuery(m.group).includes(clean) ||
        slug.includes(clean)
      );
    }).map((m) => ({
      kind: 'module',
      id: `mod_${m.id}`,
      tabId: m.id,
      icon: m.icon,
      title: m.title,
      subtitle: m.subtitle,
      badge: m.group
    }));

    const actItems = quickActions.filter((a) => {
      if (a.systemOpsOnly && !canAccessSystemOps) return false;
      if (!clean) return true;
      return normalizeQuery(a.title).includes(clean) || normalizeQuery(a.subtitle).includes(clean);
    });

    return [...vocabMatches, ...modItems, ...actItems];
  }, [query, vocabMatches, quickActions, canUseDailyPlanner, canAccessSystemOps, liveSnap]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, vocabMatches.length]);

  const executeItem = (item) => {
    if (!item) return;
    if (item.kind === 'module') {
      onNavigateTab?.(item.tabId);
      onClose?.();
      return;
    }
    if (item.kind === 'action') {
      item.run?.();
      onClose?.();
      return;
    }
    if (item.kind === 'en_word') {
      try { speakWord(item.raw.word); } catch {}
      onNavigateTab?.('flashcards');
      onClose?.();
      return;
    }
    if (item.kind === 'zh_word') {
      try { speakChineseWord(item.raw.hanzi); } catch {}
      onNavigateTab?.('chinese_dict');
      onClose?.();
    }
  };

  if (!isOpen) return null;

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999960]"
      ariaLabel="Tìm kiếm nhanh toàn hệ thống"
      backdropClassName="bg-slate-950/80 "
      paddingClassName="pt-8 px-2.5 sm:p-5 items-start sm:items-center"
    >
      <div className="w-full max-w-2xl rounded-3xl border border-cyan-400/35 bg-[#0d1126]/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col max-h-[82dvh] text-left">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-slate-950/60">
          <Search className="w-5 h-5 text-cyan-300 shrink-0" />
          <input
            ref={inputRef}
            data-autofocus="true"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(allItems.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && allItems[selectedIdx]) {
                e.preventDefault();
                executeItem(allItems[selectedIdx]);
              }
            }}
            placeholder={
              canAccessSystemOps
                ? 'Tìm phân hệ, từ vựng Anh/Trung HSK, giao diện, cài đặt...'
                : 'Tìm phân hệ, từ vựng Anh/Trung HSK, bài học, cập nhật...'
            }
            className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none font-semibold"
          />
          {loadingVocab && (
            <span className="text-[11px] font-bold text-cyan-300 animate-pulse shrink-0">Đang tra từ...</span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm nhanh"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-1">
          {allItems.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="text-3xl">🔍</div>
              <p className="text-sm font-bold text-slate-300">Không tìm thấy kết quả phù hợp cho "{query}"</p>
              <p className="text-xs text-slate-400">Thử gõ tên từ tiếng Anh, chữ Hán/Pinyin, hoặc tên phân hệ học tập.</p>
            </div>
          ) : (
            allItems.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/20 to-pink-500/20 border border-cyan-300/45 shadow-md'
                      : 'border border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-slate-900/90 border border-white/10 flex items-center justify-center text-lg shrink-0">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-300/90 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(item.kind === 'en_word' || item.kind === 'zh_word') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.kind === 'en_word') speakWord(item.raw.word);
                          else speakChineseWord(item.raw.hanzi);
                        }}
                        title="Nghe phát âm"
                        className="p-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/30 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-bold text-slate-200 border border-white/10">
                      {item.badge}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 transition ${active ? 'text-cyan-300 translate-x-0.5' : 'text-slate-500'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Legend */}
        <div className="px-4 py-2.5 border-t border-white/10 bg-slate-950/75 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-slate-400">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200">↑↓</kbd> Di chuyển</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200">Enter</kbd> Mở ngay</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200">Esc</kbd> Đóng</span>
          </div>
          <span className="text-cyan-300/90 font-black">✨ Command Center</span>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
