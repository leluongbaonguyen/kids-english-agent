import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyTextToClipboard, formatVocabText, formatVocabListText } from '../utils/clipboardHelper.js';

/**
 * Reusable copy button for vocabulary words, full card study notes, or word lists.
 */
export default function CopyVocabButton({
  item,
  list,
  text,
  mode = 'word',
  label,
  copiedLabel = 'Đã chép!',
  className = '',
  iconClassName = 'h-3.5 w-3.5',
  title,
  addToast,
  stopPropagation = true,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e) => {
    if (stopPropagation) e.stopPropagation();

    let payload = '';
    if (text) {
      payload = String(text).trim();
    } else if (Array.isArray(list) && list.length > 0) {
      payload = formatVocabListText(list, mode === 'word' ? 'pair' : mode);
    } else if (item) {
      payload = formatVocabText(item, mode);
    }

    if (!payload) return;
    const ok = await copyTextToClipboard(payload);
    if (!ok) {
      addToast?.('Không thể truy cập clipboard trên trình duyệt này.', 'warning');
      return;
    }

    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);

    if (addToast) {
      if (Array.isArray(list) && list.length > 0) {
        addToast(`📋 Đã sao chép ${list.length} từ vựng vào bộ nhớ tạm!`, 'success');
      } else if (mode === 'full') {
        addToast(`📋 Đã sao chép đầy đủ thẻ từ "${item?.word || payload}"!`, 'success');
      } else {
        addToast(`📋 Đã sao chép từ: "${item?.word || payload}"`, 'success');
      }
    }
  };

  const defaultTitle = Array.isArray(list)
    ? `Sao chép ${list.length} từ vựng`
    : mode === 'full'
    ? 'Sao chép từ vựng, IPA, nghĩa & ví dụ'
    : `Sao chép "${item?.word || text || 'từ vựng'}"`;

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={title || defaultTitle}
      className={
        className ||
        `inline-flex items-center justify-center gap-1 rounded-xl border transition active:scale-95 cursor-pointer ${
          copied
            ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-300'
            : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-cyan-600/30 hover:border-cyan-400/60 hover:text-cyan-200'
        } ${label ? 'px-2.5 py-1 text-[11px] font-bold' : 'p-1.5'}`
      }
    >
      {copied ? (
        <Check className={`${iconClassName} text-emerald-400 shrink-0`} />
      ) : (
        <Copy className={`${iconClassName} shrink-0`} />
      )}
      {label && <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}
