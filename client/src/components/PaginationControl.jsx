import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { scrollToTop, scrollToVocabCards } from '../utils/scrollHelper.js';

export default function PaginationControl({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 12,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [12, 24, 48, 96],
  itemLabel = 'mục',
  scrollTarget = null
}) {
  if (totalPages <= 1 && totalItems <= pageSize) return null;

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handlePageClick = (e, newPg) => {
    if (newPg === currentPage || newPg < 1 || newPg > totalPages) return;
    if (typeof onPageChange === 'function') {
      onPageChange(newPg);
    }
    // Also scroll parent scrollable container if inside a modal
    const scrollParent = e?.currentTarget?.closest ? e.currentTarget.closest('.overflow-y-auto') : null;
    if (scrollParent) {
      scrollToTop(true, scrollParent);
    } else {
      scrollToVocabCards(scrollTarget || 'vocab-cards-top', 85);
    }
  };

  const handlePageSizeChange = (newSize) => {
    if (typeof onPageSizeChange === 'function') {
      onPageSizeChange(newSize);
    }
    const scrollParent = typeof document !== 'undefined' ? document.querySelector('.overflow-y-auto') : null;
    if (scrollParent) {
      scrollToTop(true, scrollParent);
    } else {
      scrollToVocabCards(scrollTarget || 'vocab-cards-top', 85);
    }
  };

  // Generate page numbers with ellipses
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        end = 4;
      } else if (currentPage >= totalPages - 2) {
        start = totalPages - 3;
      }

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 py-2.5 sm:py-3 px-3 sm:px-4 rounded-2xl bg-slate-900/92 border border-slate-800 shadow-lg text-white text-xs select-none">
      
      {/* ITEMS COUNT SUMMARY */}
      <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-2 text-slate-300 font-bold">
        <span className="whitespace-nowrap text-[11px] sm:text-xs">
          <span className="hidden sm:inline">Hiển thị </span>
          <strong className="text-cyan-300 font-mono-code">{startItem}–{endItem}</strong> / <strong className="text-amber-300 font-mono-code">{totalItems}</strong> {itemLabel}
        </span>

        {/* Optional Page Size Selector */}
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline text-[11px] text-slate-400 font-bold">Cỡ trang:</span>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              aria-label="Số mục mỗi trang"
              className="bg-slate-950 border border-slate-700 text-cyan-300 font-bold rounded-xl px-2 py-1 text-xs cursor-pointer focus:outline-none"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / trang
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* PAGE BUTTONS (Compact crisp 1-row bar on mobile, full page pills on sm+) */}
      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-1.5 py-0.5">
        <div className="flex items-center gap-1.5">
          {/* First Page */}
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={(e) => handlePageClick(e, 1)}
            title="Trang đầu"
            aria-label="Trang đầu"
            className="h-9 w-9 sm:h-8 sm:w-8 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>

          {/* Previous Page */}
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={(e) => handlePageClick(e, currentPage - 1)}
            title="Trang trước"
            aria-label="Trang trước"
            className="h-9 w-9 sm:h-8 sm:w-8 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Compact Page Indicator */}
        <span className="sm:hidden px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/35 font-mono-code text-xs font-black text-cyan-200 whitespace-nowrap">
          Trang {currentPage} / {totalPages}
        </span>

        {/* Desktop / Tablet Numbered Page Pills */}
        <div className="hidden sm:flex items-center gap-1.5">
          {getPageNumbers().map((pg, idx) => {
            if (pg === '...') {
              return (
                <span key={`dots-${idx}`} className="px-2 py-1 text-slate-500 font-mono-code">
                  ...
                </span>
              );
            }

            const isActive = pg === currentPage;
            return (
              <button
                key={pg}
                type="button"
                onClick={(e) => handlePageClick(e, pg)}
                className={`min-w-[32px] h-8 px-2.5 rounded-xl font-black text-xs transition cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md scale-105 border border-cyan-300'
                    : 'bg-slate-800/80 text-slate-300 border border-slate-700/80 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {pg}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Next Page */}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={(e) => handlePageClick(e, currentPage + 1)}
            title="Trang sau"
            aria-label="Trang sau"
            className="h-9 w-9 sm:h-8 sm:w-8 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Last Page */}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={(e) => handlePageClick(e, totalPages)}
            title="Trang cuối"
            aria-label="Trang cuối"
            className="h-9 w-9 sm:h-8 sm:w-8 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shrink-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
