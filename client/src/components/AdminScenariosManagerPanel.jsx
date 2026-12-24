import { useState, useEffect, useCallback } from 'react';
import { Database, Plus, Search, Trash2, RefreshCw, Terminal } from 'lucide-react';
import { adminApi } from '../services/adminApi.js';

export default function AdminScenariosManagerPanel({ addToast }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    themeId: 'delivery_rider',
    hskLevel: 3,
    titleZh: '',
    titleVi: '',
    titleEn: '',
    settingVi: '',
    imageUrl: ''
  });

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listScenarios({ q: appliedQ, page, limit: 12 });
      if (res?.ok) {
        setItems(Array.isArray(res.items) ? res.items : []);
        setTotal(Number(res.total) || 0);
        setTotalPages(Number(res.totalPages) || 1);
      }
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Lỗi tải CSDL tình huống'}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedQ, page, addToast]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.titleZh.trim() || !form.titleVi.trim()) {
      addToast?.('⚠️ Nhập đủ tiêu đề Tiếng Trung và Tiếng Việt.', 'warning');
      return;
    }
    try {
      const res = await adminApi.saveScenario({
        ...form,
        turns: [
          {
            step: 1,
            speaker: 'Nhân vật A',
            speakerRole: 'Người giao tiếp',
            zh: form.titleZh.trim(),
            pinyin: '',
            vi: form.titleVi.trim(),
            en: form.titleEn.trim() || form.titleVi.trim(),
            tokens: [{ zh: form.titleZh.trim(), pinyin: '', vi: form.titleVi.trim(), hsk: Number(form.hskLevel) || 3 }],
            choices: [
              { key: 'A', zh: '好的，我们冷静确认一下。', pinyin: 'Hǎo de, wǒmen lěngjìng quèrèn yíxià.', vi: 'Vâng, chúng ta bình tĩnh xác nhận nhé.', isBest: true, isAcceptable: true, feedback: '🌟 Phản hồi lịch sự và hợp lý!' },
              { key: 'B', zh: '麻烦您再说一遍。', pinyin: 'Máfan nín zài shuō yíbiàn.', vi: 'Phiền bạn nói lại một lần nữa.', isBest: false, isAcceptable: true, feedback: 'Khá lịch sự.' },
              { key: 'C', zh: '今天天气不错。', pinyin: 'Jīntiān tiānqì búcuò.', vi: 'Hôm nay thời tiết đẹp.', isBest: false, isAcceptable: false, feedback: 'Lạc đề.' }
            ]
          }
        ]
      });
      if (res?.ok) {
        addToast?.('✅ Đã thêm tình huống mới vào CSDL SQLite!', 'success');
        setShowAdd(false);
        setForm({ themeId: 'delivery_rider', hskLevel: 3, titleZh: '', titleVi: '', titleEn: '', settingVi: '', imageUrl: '' });
        loadList();
      }
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Lỗi lưu tình huống'}`, 'error');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Xóa tình huống "${item.titleVi}" (${item.id}) khỏi SQLite?`)) return;
    try {
      const res = await adminApi.deleteScenario(item.id);
      if (res?.ok) {
        addToast?.(`🗑️ Đã xóa ${item.id} khỏi SQLite.`, 'info');
        loadList();
      }
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Lỗi xóa tình huống'}`, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-slate-900/90 border border-amber-400/35 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-black text-amber-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-300" />
              <span>Quản Lý CSDL SQLite 1,000 Tình Huống Đời Sống ({total.toLocaleString('vi-VN')} bài)</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Toàn bộ dữ liệu lưu trực tiếp trong bảng SQLite <code className="text-cyan-300">daily_scenarios</code> (0 KB nhúng cứng trong code giao diện).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Tình Huống SQL</span>
            </button>
            <button
              type="button"
              onClick={loadList}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Tải lại từ SQLite"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CLI Reference Box */}
        <div className="rounded-2xl bg-slate-950/90 border border-cyan-400/25 p-3 text-[11px] font-mono-code text-cyan-200 space-y-1">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
            <Terminal className="w-3.5 h-3.5" />
            <span>Lệnh truy xuất CSDL SQLite trực tiếp:</span>
          </div>
          <div>• npm run db:scenarios -- stats</div>
          <div>• npm run db:scenarios -- list --theme=delivery_rider --limit=10</div>
          <div>• npm run db:scenarios -- get scn_0001</div>
          <div>• npm run db:scenarios -- sql &quot;SELECT theme_id, COUNT(*) FROM daily_scenarios GROUP BY theme_id&quot;</div>
        </div>

        {showAdd && (
          <form onSubmit={handleSave} className="rounded-2xl bg-slate-950 border border-amber-300/35 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={form.titleZh}
              onChange={(e) => setForm((f) => ({ ...f, titleZh: e.target.value }))}
              placeholder="Tiêu đề Tiếng Trung (VD: 超市扫码遇到故障)..."
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={form.titleVi}
              onChange={(e) => setForm((f) => ({ ...f, titleVi: e.target.value }))}
              placeholder="Tiêu đề Tiếng Việt..."
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={form.settingVi}
              onChange={(e) => setForm((f) => ({ ...f, settingVi: e.target.value }))}
              placeholder="Bối cảnh (VD: Quầy thu ngân siêu thị)..."
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              placeholder="Link ảnh HTTPS bối cảnh (tùy chọn)..."
              className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Hủy</button>
              <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer">Lưu vào SQLite</button>
            </div>
          </form>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setAppliedQ(q);
                  setPage(1);
                }
              }}
              placeholder="Tìm trong 1,000 tình huống SQLite..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setAppliedQ(q);
              setPage(1);
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-black cursor-pointer"
          >
            Truy vấn
          </button>
        </div>

        {loading ? (
          <div className="text-center py-6 text-xs text-slate-400">Đang truy vấn SQLite...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {items.map((item) => (
              <div key={item.id} className="rounded-2xl bg-slate-950/90 border border-white/10 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-code">
                    <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 font-black">#{item.seq} • {item.code}</span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-black">HSK {item.hskLevel}</span>
                    <span className="text-slate-400 truncate">{item.themeLabel}</span>
                  </div>
                  <div className="text-xs font-black text-white truncate mt-1">{item.titleZh}</div>
                  <div className="text-[11px] text-slate-300 truncate">{item.titleVi}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 shrink-0 cursor-pointer"
                  title="Xóa tình huống"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded-xl bg-slate-800 text-xs text-white disabled:opacity-40 cursor-pointer">← Trước</button>
            <span className="text-xs text-amber-200 font-bold">Trang {page}/{totalPages}</span>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded-xl bg-slate-800 text-xs text-white disabled:opacity-40 cursor-pointer">Sau →</button>
          </div>
        )}
      </div>
    </div>
  );
}
