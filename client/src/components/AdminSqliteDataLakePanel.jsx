import { useState, useEffect, useCallback } from 'react';
import {
  Database,
  UploadCloud,
  RefreshCw,
  Sparkles,
  Search,
  Trash2,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  HardDrive,
  ShieldCheck,
  Zap,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import {
  querySqliteDataset,
  pushDatasetToServerSqlite,
  pushAllDatasetsToServerSqlite,
  clearSqliteClientCache
} from '../services/sqliteDataClient.js';

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminSqliteDataLakePanel({ addToast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [migrating, setMigrating] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [progress, setProgress] = useState(null);

  // Live SQLite Browser & CRUD state
  const [selectedKey, setSelectedKey] = useState('vocab_en');
  const [browseQuery, setBrowseQuery] = useState('');
  const [browsePage, setBrowsePage] = useState(1);
  const [browseRes, setBrowseRes] = useState(null);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [newRecForm, setNewRecForm] = useState({ recordId: '', title: '', level: 'L1', category: 'general', payloadExtra: '' });
  const [savingRec, setSavingRec] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSqliteStats();
      if (res?.ok) setStats(res);
    } catch (err) {
      addToast?.(err?.message || 'Không thể tải thống kê MySQLite.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const loadBrowse = useCallback(async (dsKey, q = '', page = 1) => {
    setBrowseLoading(true);
    try {
      const res = await querySqliteDataset(dsKey, { q, page, limit: 15, compact: true });
      setBrowseRes(res);
    } catch {
      setBrowseRes(null);
    } finally {
      setBrowseLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadBrowse(selectedKey, browseQuery, browsePage);
  }, [selectedKey, browsePage, loadBrowse]);

  const handleMigrateAll = async () => {
    setMigrating(true);
    setProgress({ datasetIndex: 0, datasetTotal: 10, label: 'Đang chuẩn bị đẩy toàn bộ 10 kho dữ liệu...', pct: 0 });
    try {
      const results = await pushAllDatasetsToServerSqlite({
        onProgress: (p) => setProgress(p)
      });
      const totalRows = results.reduce((s, r) => s + (r.totalRows || 0), 0);
      addToast?.(`🚀 Đã đẩy thành công ${totalRows.toLocaleString()} bản ghi (10 kho) lên MySQLite Production!`, 'success');
      await loadStats();
      await loadBrowse(selectedKey, browseQuery, 1);
    } catch (err) {
      addToast?.(`❌ Lỗi đồng bộ MySQLite: ${err?.message || 'Unknown'}`, 'error');
    } finally {
      setMigrating(false);
      setProgress(null);
    }
  };

  const handleMigrateSingle = async (datasetKey) => {
    setMigrating(true);
    try {
      const res = await pushDatasetToServerSqlite(datasetKey, {
        onProgress: (p) => setProgress({ ...p, datasetIndex: 1, datasetTotal: 1 })
      });
      addToast?.(`✅ Đã đồng bộ kho "${datasetKey}" (${res.totalRows.toLocaleString()} bản ghi) lên MySQLite!`, 'success');
      await loadStats();
      if (datasetKey === selectedKey) await loadBrowse(selectedKey, browseQuery, 1);
    } catch (err) {
      addToast?.(`❌ Lỗi đẩy kho ${datasetKey}: ${err?.message || 'Unknown'}`, 'error');
    } finally {
      setMigrating(false);
      setProgress(null);
    }
  };

  const handleOptimizeSpace = async () => {
    setOptimizing(true);
    try {
      const res = await adminApi.optimizeSqliteStorage();
      await clearSqliteClientCache();
      addToast?.(
        `🧹 Đã tối ưu không gian MySQLite (PRAGMA optimize) & làm mới Edge Cache (${formatBytes(res?.dbSizeBytes)})!`,
        'success'
      );
      await loadStats();
    } catch (err) {
      addToast?.(err?.message || 'Tối ưu MySQLite thất bại.', 'error');
    } finally {
      setOptimizing(false);
    }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    if (!newRecForm.recordId.trim() || !newRecForm.title.trim()) {
      addToast?.('Vui lòng nhập Mã bản ghi và Tiêu đề.', 'warning');
      return;
    }
    setSavingRec(true);
    try {
      let extraObj = {};
      if (newRecForm.payloadExtra.trim()) {
        try {
          extraObj = JSON.parse(newRecForm.payloadExtra);
        } catch {
          extraObj = { note: newRecForm.payloadExtra.trim() };
        }
      }
      await adminApi.upsertSqliteRecord({
        datasetKey: selectedKey,
        record: {
          recordId: newRecForm.recordId.trim(),
          title: newRecForm.title.trim(),
          level: newRecForm.level.trim(),
          category: newRecForm.category.trim(),
          payload: {
            id: newRecForm.recordId.trim(),
            title: newRecForm.title.trim(),
            word: newRecForm.title.trim(),
            level: newRecForm.level.trim(),
            category: newRecForm.category.trim(),
            ...extraObj
          }
        }
      });
      addToast?.(`✅ Đã lưu bản ghi "${newRecForm.recordId.trim()}" trực tiếp vào MySQLite!`, 'success');
      setNewRecForm({ recordId: '', title: '', level: 'L1', category: 'general', payloadExtra: '' });
      await loadStats();
      await loadBrowse(selectedKey, browseQuery, 1);
    } catch (err) {
      addToast?.(err?.message || 'Lưu bản ghi thất bại.', 'error');
    } finally {
      setSavingRec(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    try {
      await adminApi.deleteSqliteRecord(selectedKey, recordId);
      addToast?.(`🗑️ Đã xóa bản ghi "${recordId}" khỏi MySQLite.`, 'info');
      await loadStats();
      await loadBrowse(selectedKey, browseQuery, browsePage);
    } catch (err) {
      addToast?.(err?.message || 'Xóa bản ghi thất bại.', 'error');
    }
  };

  const edge = stats?.edgeScale || {};
  const datasets = stats?.datasets || [];
  const coreTables = stats?.coreTables || {};

  return (
    <div data-admin-sqlite-panel="true" className="space-y-4 text-white">
      {/* Header Banner */}
      <div className="rounded-3xl border border-cyan-400/45 bg-gradient-to-r from-[#13183b] via-[#1c1342] to-[#12203b] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-300/50 text-cyan-200 text-[10.5px] font-black uppercase">
            <Database className="w-3.5 h-3.5" />
            <span>MySQLite Data Lake · Edge Scale Shield 2.000+ User (v131)</span>
          </div>
          <h2 className="text-base sm:text-xl font-black text-white">
            Kho Dữ Liệu MySQLite Toàn Hệ Thống &amp; Tối Ưu Tải Đỉnh
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Chuyển toàn bộ từ vựng, từ điển HSK, đề thi, giáo trình, video, 2.000 bài tập &amp; voucher sang bảng SQLite có chỉ mục B-tree + Cloudflare Edge PoP Cache + IndexedDB trình duyệt, không còn phụ thuộc dữ liệu set cứng trong code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-sqlite-migrate-all-btn="true"
            disabled={migrating}
            onClick={handleMigrateAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 text-slate-950 font-black text-xs shadow-lg cursor-pointer disabled:opacity-50"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{migrating ? 'Đang đẩy lên MySQLite...' : '🚀 Đẩy Toàn Bộ 10 Kho Lên MySQLite'}</span>
          </button>

          <button
            type="button"
            data-sqlite-optimize-btn="true"
            disabled={optimizing || migrating}
            onClick={handleOptimizeSpace}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-100 font-black text-xs cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{optimizing ? 'Đang tối ưu...' : '🧹 Tối Ưu Không Gian SQLite'}</span>
          </button>

          <button
            type="button"
            onClick={loadStats}
            disabled={loading}
            className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
            title="Làm mới thống kê"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Live Streaming Migration Progress Bar */}
      {progress && (
        <div className="rounded-2xl border border-emerald-400/60 bg-emerald-950/60 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-black text-emerald-100">
            <span>
              ⚡ Đang đẩy kho {progress.datasetIndex}/{progress.datasetTotal}: {progress.label || progress.datasetKey}
            </span>
            <span>
              {progress.sent || 0}/{progress.total || 0} bản ghi ({progress.pct || 0}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-emerald-400/35">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 transition-all duration-150"
              style={{ width: `${Math.max(4, progress.pct || 0)}%` }}
            />
          </div>
        </div>
      )}

      {/* 4 Even KPI Cards (2x2 on mobile, 4x1 on desktop) */}
      <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-cyan-400/35 bg-[#151538] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
            <HardDrive className="w-3.5 h-3.5" />
            <span>Dung Lượng MySQLite</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-white">
            {formatBytes(stats?.dbSizeBytes || 0)}
          </div>
          <div className="text-[10.5px] text-slate-300">
            Hạn mức 10 GB · {(stats?.totalCatalogRows || 0).toLocaleString()} dòng danh mục
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-400/35 bg-[#132236] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-200">
            <Zap className="w-3.5 h-3.5" />
            <span>Hiệu Suất Edge Cache</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-emerald-300">
            {edge.cacheHitRatioPct ?? 100}%
          </div>
          <div className="text-[10.5px] text-slate-300">
            RAM: {edge.ramHits || 0} · PoP: {edge.edgePopHits || 0} · Gộp: {edge.coalescedHits || 0}
          </div>
        </div>

        <div className="rounded-2xl border border-pink-400/35 bg-[#24133a] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-200">
            <Database className="w-3.5 h-3.5" />
            <span>Kho Đã Trên SQLite</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-white">
            {stats?.seededDatasetCount || 0} / {stats?.totalDatasets || 10}
          </div>
          <div className="text-[10.5px] text-slate-300">
            + {(coreTables.daily_scenarios || 0).toLocaleString()} tình huống &amp; {(coreTables.exercise_templates_2000 || 0).toLocaleString()} bài mẫu
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/35 bg-[#251a2e] p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Chống Quá Tải 2.000+ User</span>
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-300">
            RAM {formatBytes(edge.ramBytes || 0)} / 10 MB
          </div>
          <div className="text-[10.5px] text-slate-300">
            Slot DO: R {edge.activeDoSlots?.read || 0}/28 · W {edge.activeDoSlots?.write || 0}/10 · Shed: {edge.shed503Count || 0}
          </div>
        </div>
      </div>

      {/* 10 Datasets Matrix (Even 2-col grid) */}
      <div className="rounded-3xl border border-white/15 bg-[#12112e] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-black text-white flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-cyan-300" />
            <span>10 Kho Dữ Liệu Học Tập Chuẩn Hóa Trên MySQLite</span>
          </h3>
          <span className="text-[11px] text-slate-300">
            Phiên bản toàn cục: <strong className="text-cyan-300">rev #{stats?.globalRevision || 0}</strong> · {stats?.blobs?.length || 0} metadata blobs
          </span>
        </div>

        <div data-even-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {datasets.map((ds) => (
            <div
              key={ds.key}
              className={`rounded-2xl border p-3 flex items-center justify-between gap-2.5 ${
                ds.seeded
                  ? 'border-emerald-400/40 bg-emerald-950/20'
                  : 'border-amber-400/35 bg-amber-950/15'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ds.seeded ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  )}
                  <span className="text-xs font-black text-white truncate">{ds.label}</span>
                </div>
                <div className="text-[10.5px] text-slate-300 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-cyan-300">{ds.key}</span>
                  <span>• {ds.totalRows.toLocaleString()} dòng</span>
                  <span>• {ds.chunkCount} chunks</span>
                  <span>• {formatBytes(ds.byteSize)}</span>
                  <span>• rev #{ds.revision}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedKey(ds.key);
                    setBrowsePage(1);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10.5px] font-bold text-cyan-200 cursor-pointer"
                >
                  Xem SQL
                </button>
                <button
                  type="button"
                  disabled={migrating}
                  onClick={() => handleMigrateSingle(ds.key)}
                  className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-[10.5px] font-black cursor-pointer disabled:opacity-40"
                >
                  {ds.seeded ? 'Đồng bộ' : 'Đẩy ngay'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live SQLite Paginated Browser & Quick Admin Record Upsert */}
      <div className="rounded-3xl border border-pink-400/35 bg-[#151032] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-black text-white">🔍 Trình Duyệt &amp; Thêm/Xóa Trực Tiếp Trên MySQLite</h3>
            <select
              value={selectedKey}
              onChange={(e) => {
                setSelectedKey(e.target.value);
                setBrowsePage(1);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-400/45 text-xs font-bold text-cyan-200"
            >
              {datasets.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.key} ({d.totalRows})
                </option>
              ))}
            </select>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBrowsePage(1);
              loadBrowse(selectedKey, browseQuery, 1);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={browseQuery}
              onChange={(e) => setBrowseQuery(e.target.value)}
              placeholder="Tìm nhanh trong SQLite..."
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/20 text-xs text-white w-48 sm:w-64"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black cursor-pointer inline-flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Tìm</span>
            </button>
          </form>
        </div>

        {/* Compact Add/Upsert Form */}
        <form onSubmit={handleAddRecord} className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-slate-950/70 p-2.5 rounded-2xl border border-white/10">
          <input
            type="text"
            value={newRecForm.recordId}
            onChange={(e) => setNewRecForm((p) => ({ ...p, recordId: e.target.value }))}
            placeholder="Mã ID (VD: custom_01)"
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
          />
          <input
            type="text"
            value={newRecForm.title}
            onChange={(e) => setNewRecForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Tiêu đề / Từ vựng *"
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white md:col-span-2"
          />
          <input
            type="text"
            value={newRecForm.level}
            onChange={(e) => setNewRecForm((p) => ({ ...p, level: e.target.value }))}
            placeholder="Cấp độ (L1/HSK1)"
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
          />
          <input
            type="text"
            value={newRecForm.payloadExtra}
            onChange={(e) => setNewRecForm((p) => ({ ...p, payloadExtra: e.target.value }))}
            placeholder='JSON bổ sung ({"meaning":"..."})'
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white"
          />
          <button
            type="submit"
            disabled={savingRec}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 text-xs font-black cursor-pointer inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{savingRec ? 'Đang lưu...' : 'Lưu SQLite'}</span>
          </button>
        </form>

        {/* Results List */}
        {browseLoading ? (
          <div className="p-4 text-center text-xs text-slate-300">Đang truy vấn MySQLite...</div>
        ) : !browseRes?.items?.length ? (
          <div className="p-4 text-center text-xs text-amber-200 bg-amber-950/20 rounded-2xl border border-amber-400/25">
            Kho <strong>{selectedKey}</strong> chưa có bản ghi nào trên MySQLite Production — bấm nút <strong>&quot;🚀 Đẩy Toàn Bộ 10 Kho Lên MySQLite&quot;</strong> ở trên để nạp tức thì!
          </div>
        ) : (
          <div className="space-y-1.5">
            {browseRes.items.map((row) => (
              <div
                key={row.recordId}
                className="rounded-xl border border-white/10 bg-slate-950/65 px-3 py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[10.5px] text-cyan-300 shrink-0">#{row.seq} {row.recordId}</span>
                  <span className="font-bold text-white truncate">{row.title}</span>
                  {row.level && (
                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-[10px] font-bold">{row.level}</span>
                  )}
                  {row.category && (
                    <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-200 text-[10px] font-bold">{row.category}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRecord(row.recordId)}
                  className="p-1 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer shrink-0"
                  title="Xóa bản ghi khỏi MySQLite"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300">
              <span>
                Trang {browseRes.page}/{browseRes.totalPages} · Tổng {(browseRes.total || 0).toLocaleString()} dòng (rev #{browseRes.revision})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={browsePage <= 1}
                  onClick={() => setBrowsePage((p) => Math.max(1, p - 1))}
                  className="px-2 py-1 rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={browsePage >= (browseRes.totalPages || 1)}
                  onClick={() => setBrowsePage((p) => p + 1)}
                  className="px-2 py-1 rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
