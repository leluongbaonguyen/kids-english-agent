/**
 * Clipboard & vocabulary formatting helpers with legacy execCommand fallback.
 */

export async function copyTextToClipboard(text) {
  const value = String(text ?? '').trim();
  if (!value) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback (e.g. non-HTTPS contexts)
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export function formatVocabText(item, mode = 'word') {
  if (!item) return '';
  const word = String(item.word || '').trim();
  if (!word) return '';
  if (mode === 'word') return word;

  const ipa = String(item.ipa || '').trim();
  const meaning = String(item.meaning || item.meaning_vi || '').trim();
  if (mode === 'pair') {
    return meaning ? `${word} - ${meaning}` : word;
  }

  // 'full' mode: word (ipa) - meaning + bilingual example
  const head = [word, ipa, meaning ? `— ${meaning}` : ''].filter(Boolean).join(' ');
  const example = String(item.example || item.sentence || '').trim();
  const exampleVi = String(item.exampleVi || item.sentenceVi || '').trim();
  if (!example) return head;
  const exLine = exampleVi ? `Ví dụ: "${example}" (${exampleVi})` : `Ví dụ: "${example}"`;
  return `${head}\n${exLine}`;
}

export function formatVocabListText(list, mode = 'pair') {
  if (!Array.isArray(list) || list.length === 0) return '';
  return list
    .map((item) => formatVocabText(item, mode))
    .filter(Boolean)
    .join('\n');
}
