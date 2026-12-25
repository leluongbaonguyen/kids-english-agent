import React, { useMemo, useState } from 'react';
import { Search, X, Volume2, ArrowUpRight } from 'lucide-react';
import {
  MONOPOLY_GRAND_REALMS,
  MONOPOLY_GRAND_DISTRICTS,
  REALM_SIZE
} from '../../constants/monopolyGrand300Board.js';
import { speakEnglishInstant, speakChineseWord } from '../../services/nativeSpeechEngine.js';
import CountryMiniFlag from './CountryMiniFlag.jsx';

const FILTER_OPTIONS = [
  { id: 'all', label: 'Tất cả 300' },
  { id: 'property', label: '🏡 Đất (160)' },
  { id: 'obstacle', label: '⚠️ Ải (40)' },
  { id: 'station', label: '🚄 Ga (10)' },
  { id: 'shrine', label: '💎 Bảo Bối (10)' },
  { id: 'card', label: '🃏 Thẻ (40)' },
  { id: 'corner', label: '🏁 Cổng/Góc (40)' },
  { id: 'mine', label: '⭐ Của Bạn' },
  { id: 'rival', label: '🤖 Của AI' }
];

const LEVEL_ICONS = ['', '🏠', '🏨', '🏰'];

function safeSpeak(fn, text) {
  try {
    if (text) fn?.(text);
  } catch {
    // Ignore blocked speech synthesis
  }
}

function matchesFilter(tile, filterId, ownership) {
  if (filterId === 'all') return true;
  if (filterId === 'property') return tile.type === 'property';
  if (filterId === 'obstacle') return tile.type === 'obstacle';
  if (filterId === 'station') return tile.type === 'station';
  if (filterId === 'shrine') return tile.type === 'shrine';
  if (filterId === 'card') return tile.type === 'chance' || tile.type === 'chest';
  if (filterId === 'corner') return ['go', 'gate', 'island', 'park', 'portal'].includes(tile.type);
  if (filterId === 'mine') return ownership[tile.id]?.owner === 'player';
  if (filterId === 'rival') return ownership[tile.id]?.owner === 'ai';
  return true;
}

function matchesQuery(tile, q, realms = MONOPOLY_GRAND_REALMS) {
  if (!q) return true;
  const rIdx = tile.realmIdx ?? tile.rowIdx ?? 0;
  const realm = realms[rIdx];
  const hay = [
    `#${tile.id}`,
    String(tile.id),
    tile.name,
    tile.short,
    tile.city,
    tile.country,
    tile.capital,
    tile.continent,
    tile.language,
    tile.specialty,
    tile.en,
    tile.zh,
    tile.pinyin,
    realm?.name,
    realm?.short
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

/**
 * Interactive Visual Atlas & Searchable Catalog (supports 300-Tile Realms & 4x30 World 120 Countries).
 * Strictly zero GPU blur and lightweight `content-visibility: auto` rows.
 */
export default function MonopolyGrandAtlasView({
  viewMode = 'atlas', // 'atlas' | 'list'
  tiles = [],
  realms = MONOPOLY_GRAND_REALMS,
  districts = MONOPOLY_GRAND_DISTRICTS,
  ownership = {},
  playerPos = 0,
  aiPos = 0,
  selectedTileId = 0,
  petEmoji = '🐣',
  rival = { emoji: '🐱', name: 'AI' },
  modeLabels = {},
  onSelectTile,
  onJumpToRealm
}) {
  const [filterId, setFilterId] = useState('all');
  const [query, setQuery] = useState('');
  const [realmFilter, setRealmFilter] = useState('all'); // 'all' | 0..9

  const totalCount = tiles.length || 300;
  const normQuery = query.trim().toLowerCase();
  const hasNarrowing = filterId !== 'all' || Boolean(normQuery) || realmFilter !== 'all';

  const matchedIds = useMemo(() => {
    const set = new Set();
    for (const t of tiles) {
      const rIdx = t.realmIdx ?? t.rowIdx ?? 0;
      if (realmFilter !== 'all' && rIdx !== Number(realmFilter)) continue;
      if (!matchesFilter(t, filterId, ownership)) continue;
      if (!matchesQuery(t, normQuery, realms)) continue;
      set.add(t.id);
    }
    return set;
  }, [tiles, filterId, ownership, normQuery, realmFilter, realms]);

  const filteredList = useMemo(
    () => tiles.filter((t) => matchedIds.has(t.id)),
    [tiles, matchedIds]
  );

  return (
    <div className="arena-panel-accent rounded-3xl p-2.5 sm:p-3.5 space-y-2.5 w-full">
      {/* Search + Realm Select + Result Count */}
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Tìm trong ${totalCount} ô: #12, Việt Nam, Tokyo, Pháp, Paris...`}
            className="w-full min-h-[36px] pl-8 pr-8 py-1.5 rounded-xl bg-slate-950/90 border border-white/15 focus:border-cyan-300 outline-none text-xs text-white placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer p-0.5"
              aria-label="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <select
            value={realmFilter}
            onChange={(e) => setRealmFilter(e.target.value)}
            aria-label="Lọc theo vùng"
            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs font-bold text-slate-100 outline-none cursor-pointer"
          >
            <option value="all">🌍 Cả {realms.length} Vùng ({totalCount} ô)</option>
            {realms.map((rm) => (
              <option key={rm.id} value={rm.index}>
                {rm.code} {rm.emoji} {rm.short} (#{rm.startId}–#{rm.endId})
              </option>
            ))}
          </select>
          <span className="px-2.5 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/45 text-[11px] font-black text-amber-200 whitespace-nowrap">
            {matchedIds.size}/{totalCount}
          </span>
        </div>
      </div>

      {/* Type Filter Chips */}
      <div className="flex flex-wrap gap-1">
        {FILTER_OPTIONS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterId(f.id)}
            className={`px-2 py-1 rounded-lg border text-[10px] font-black cursor-pointer ${
              filterId === f.id
                ? 'bg-cyan-400 text-slate-950 border-white'
                : 'bg-slate-950/75 text-slate-300 border-white/12 hover:bg-white/10'
            }`}
          >
            {f.label}
          </button>
        ))}
        {hasNarrowing && (
          <button
            type="button"
            onClick={() => { setFilterId('all'); setQuery(''); setRealmFilter('all'); }}
            className="px-2 py-1 rounded-lg border border-rose-400/40 bg-rose-500/20 text-[10px] font-black text-rose-200 cursor-pointer"
          >
            Đặt lại lọc
          </button>
        )}
      </div>

      {/* MODE A: FULL 300-TILE VISUAL ATLAS (10 Realms × 30 mini-tiles) */}
      {viewMode === 'atlas' ? (
        <div className="space-y-2.5 max-h-[min(560px,calc(100dvh-310px))] overflow-y-auto pr-1">
          {realms.map((rm) => {
            if (realmFilter !== 'all' && Number(realmFilter) !== rm.index) return null;
            const realmTiles = tiles.slice(rm.startId, rm.startId + REALM_SIZE);
            const realmMatchCount = realmTiles.reduce((acc, t) => acc + (matchedIds.has(t.id) ? 1 : 0), 0);
            if (hasNarrowing && realmMatchCount === 0) return null;

            const playerHere = Math.floor(playerPos / REALM_SIZE) === rm.index;
            const aiHere = Math.floor(aiPos / REALM_SIZE) === rm.index;
            const pOwned = realmTiles.filter((t) => ownership[t.id]?.owner === 'player').length;
            const aOwned = realmTiles.filter((t) => ownership[t.id]?.owner === 'ai').length;

            return (
              <div
                key={rm.id}
                className="monopoly-atlas-row rounded-2xl bg-slate-950/85 border border-white/12 overflow-hidden"
              >
                <div className={`px-2.5 py-1.5 bg-gradient-to-r ${rm.courtyard || 'from-slate-900 via-indigo-950/60 to-slate-950'} border-b border-white/10 flex flex-wrap items-center justify-between gap-1.5`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`px-1.5 py-0.5 rounded-md bg-gradient-to-r ${rm.grad} text-slate-950 text-[9.5px] font-black shrink-0`}>
                      {rm.code}
                    </span>
                    <span className="text-sm shrink-0">{rm.emoji}</span>
                    <span className="text-xs font-black text-white truncate">{rm.name}</span>
                    <span className="text-[10px] text-slate-400 font-bold shrink-0">#{rm.startId}–#{rm.endId}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black shrink-0">
                    {playerHere && (
                      <span className="px-1.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 border border-white">
                        {petEmoji} Bạn (#{playerPos})
                      </span>
                    )}
                    {aiHere && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white border border-rose-200">
                        {rival.emoji} (#{aiPos})
                      </span>
                    )}
                    {(pOwned > 0 || aOwned > 0) && (
                      <span className="text-slate-300">
                        <span className="text-cyan-300">{pOwned}</span>/<span className="text-rose-300">{aOwned}</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onJumpToRealm?.(rm.index)}
                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-950 text-[10px] font-black text-amber-200 border border-white/15 cursor-pointer"
                    >
                      <span>Bàn 3D</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="monopoly-atlas-grid p-1.5 gap-1">
                  {realmTiles.map((t) => {
                    const isMatch = matchedIds.has(t.id);
                    const own = ownership[t.id];
                    const dist = t.district ? districts[t.district] : null;
                    const isSel = selectedTileId === t.id;
                    const hasP = playerPos === t.id;
                    const hasA = aiPos === t.id;

                    let bg = 'bg-slate-900/95 border-white/10';
                    if (['go', 'gate', 'island', 'park', 'portal'].includes(t.type)) bg = 'bg-indigo-950/95 border-amber-300/45';
                    else if (t.type === 'obstacle') bg = 'bg-rose-950/90 border-rose-400/50';
                    else if (t.type === 'station') bg = 'bg-sky-950/90 border-sky-300/55';
                    else if (t.type === 'shrine') bg = 'bg-emerald-950/90 border-emerald-300/55';
                    else if (t.type === 'chance') bg = 'bg-fuchsia-950/85 border-fuchsia-400/45';
                    else if (t.type === 'chest') bg = 'bg-amber-950/85 border-amber-400/45';
                    else if (own?.owner === 'player') bg = 'bg-cyan-900/90 border-cyan-300';
                    else if (own?.owner === 'ai') bg = 'bg-rose-900/90 border-rose-400';

                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelectTile?.(t.id)}
                        title={`#${t.id} ${t.name}${t.price ? ` ($${t.price})` : ''}${t.en ? ` • ${t.en} / ${t.zh}` : ''}`}
                        className={`relative rounded-md border p-0.5 flex flex-col items-center justify-between min-h-[38px] cursor-pointer ${bg} ${
                          isSel ? 'ring-2 ring-amber-300 z-10' : ''
                        } ${hasNarrowing && !isMatch ? 'opacity-20' : ''}`}
                      >
                        {dist ? (
                          <span className={`w-full h-[3px] rounded-sm bg-gradient-to-r ${dist.bar}`} />
                        ) : (
                          <span className="h-[3px]" />
                        )}
                        {t.country && t.type === 'property' ? (
                          <CountryMiniFlag country={t.country} className="w-5 h-3.5 rounded-[2px]" />
                        ) : (
                          <span className="text-[11px] leading-none">{t.emoji}</span>
                        )}
                        <span className="text-[7px] font-black text-slate-300 leading-none">
                          {own?.level > 0 ? LEVEL_ICONS[own.level] : t.id}
                        </span>
                        {(hasP || hasA) && (
                          <span className="pointer-events-none absolute -top-1 -right-1 flex items-center">
                            {hasP && <span className="w-2.5 h-2.5 rounded-full bg-cyan-300 border border-white shadow" />}
                            {hasA && <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white shadow -ml-1" />}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {matchedIds.size === 0 && (
            <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-6 text-center text-xs text-slate-300">
              Không tìm thấy ô cờ nào khớp từ khóa. Thử bấm <strong>Đặt lại lọc</strong>!
            </div>
          )}
        </div>
      ) : (
        /* MODE B: SEARCHABLE DETAILED CATALOG OF ALL 300 TILES */
        <div className="space-y-1.5 max-h-[min(560px,calc(100dvh-310px))] overflow-y-auto pr-1">
          {filteredList.map((t) => {
            const rIdx = t.realmIdx ?? t.rowIdx ?? 0;
            const rm = realms[rIdx];
            const dist = t.district ? districts[t.district] : null;
            const own = ownership[t.id];
            const isSel = selectedTileId === t.id;
            return (
              <div
                key={t.id}
                onClick={() => onSelectTile?.(t.id)}
                className={`monopoly-atlas-row rounded-xl border px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 cursor-pointer ${
                  isSel ? 'bg-indigo-950/90 border-amber-300' : 'bg-slate-950/85 border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-white/10 text-amber-200 shrink-0 mt-0.5">
                    #{t.id}
                  </span>
                  {t.country && t.type === 'property' ? (
                    <CountryMiniFlag country={t.country} className="w-6 h-4 rounded-sm shrink-0 mt-1" />
                  ) : (
                    <span className="text-xl leading-none shrink-0 mt-0.5">{t.emoji}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-black text-white">{t.name}</span>
                      <span className="text-[9.5px] font-bold text-slate-400">
                        {rm?.code} {dist ? `• ${dist.name}` : `• ${rm?.short}`}
                        {t.country ? ` (${t.country})` : ''}
                      </span>
                      {own && (
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                          own.owner === 'player' ? 'bg-cyan-400 text-slate-950' : 'bg-rose-500 text-white'
                        }`}>
                          {own.owner === 'player' ? 'Bạn' : rival.emoji} Lv{own.level}
                        </span>
                      )}
                    </div>
                    {t.en && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10.5px]">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); safeSpeak(speakEnglishInstant, t.en); }}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 font-bold cursor-pointer hover:bg-sky-500/35"
                        >
                          <Volume2 className="w-2.5 h-2.5" /> {t.en}
                        </button>
                        {t.zh && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); safeSpeak(speakChineseWord, t.zh); }}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 font-bold cursor-pointer hover:bg-rose-500/35"
                          >
                            <Volume2 className="w-2.5 h-2.5" /> {t.zh} <span className="text-slate-300 font-normal">({t.pinyin})</span>
                          </button>
                        )}
                      </div>
                    )}
                    <p className="text-[10.5px] text-slate-300 mt-0.5 leading-snug">
                      {t.capital ? `🏛️ Thủ đô ${t.capital} • 🗣️ ${t.language} — ` : ''}
                      {t.specialty || t.fact || t.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
                  {t.type === 'property' && (
                    <div className="text-right">
                      <div className="font-black text-amber-300">${t.price}</div>
                      <div className="text-[9px] text-slate-400">Thuê ${t.baseRent}</div>
                    </div>
                  )}
                  {t.mode && (
                    <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 font-black text-[9px]">
                      {modeLabels[t.mode] || t.mode}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onSelectTile?.(t.id); onJumpToRealm?.(rIdx); }}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-amber-400 hover:text-slate-950 font-black text-amber-200 cursor-pointer"
                  >
                    Tới Hàng/Vùng
                  </button>
                </div>
              </div>
            );
          })}
          {filteredList.length === 0 && (
            <div className="rounded-2xl bg-slate-950/80 border border-white/10 p-6 text-center text-xs text-slate-300">
              Không có ô nào khớp bộ lọc hiện tại.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
