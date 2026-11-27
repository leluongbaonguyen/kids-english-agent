import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakFunnyExample } from '../services/nativeSpeechEngine.js';
import CopyVocabButton from './CopyVocabButton.jsx';

/**
 * Reusable card displaying a word's witty/humorous bilingual cartoon example + expressive audio button.
 */
export default function FunnyExampleCard({ item, info, compact = false, addToast, className = '' }) {
  const funnyEx = info?.funnyExample || item?.funnyExample;
  const funnyVi = info?.funnyExampleVi || item?.funnyExampleVi;
  const funnyNote = info?.funnyNote || item?.funnyNote;

  if (!funnyEx) return null;

  const fullText = funnyVi ? `${funnyEx}\n(${funnyVi})` : funnyEx;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-2xl bg-gradient-to-br from-pink-950/65 via-purple-950/55 to-amber-950/45 border border-pink-400/40 ${
        compact ? 'p-2.5 space-y-1 text-[11px]' : 'p-3 sm:p-3.5 space-y-1.5 text-xs'
      } text-left shadow-inner ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-pink-300 flex items-center gap-1">
          <span>🤣</span>
          <span>Ví Dụ Hóm Hỉnh Vui Nhộn</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakFunnyExample({ funnyExample: funnyEx, funnyExampleVi: funnyVi, word: item?.word });
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-pink-500/25 hover:bg-pink-500 text-pink-100 border border-pink-400/50 text-[10px] font-black transition active:scale-95 cursor-pointer"
            title="Nghe giọng đọc rõ truyền cảm (Anh → Việt)"
          >
            <Volume2 className="h-3 w-3 shrink-0" />
            <span>Nghe Vui</span>
          </button>
          <CopyVocabButton
            text={fullText}
            addToast={addToast}
            className="p-1 rounded-lg bg-slate-900/70 hover:bg-cyan-600/40 border border-slate-700 text-slate-300 hover:text-cyan-200 transition cursor-pointer"
            iconClassName="h-3 w-3"
            title="Sao chép ví dụ hóm hỉnh"
          />
        </div>
      </div>

      <p className={`font-bold text-white leading-snug ${compact ? 'text-[11px]' : 'text-xs sm:text-sm'}`}>
        "{funnyEx}"
      </p>

      {funnyVi && (
        <p className={`text-amber-200 font-semibold italic leading-snug ${compact ? 'text-[10px]' : 'text-[11px] sm:text-xs'}`}>
          ↪️ {funnyVi}
        </p>
      )}

      {funnyNote && !compact && (
        <p className="text-[10.5px] text-pink-200/90 bg-black/25 px-2.5 py-1 rounded-xl border border-pink-400/20 leading-snug">
          {funnyNote}
        </p>
      )}
    </div>
  );
}
