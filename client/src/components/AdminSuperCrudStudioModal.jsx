import { useState, useEffect, useCallback } from 'react';
import { X, Sliders, Database, Users, CheckCircle2, RefreshCw, Sparkles, Radio } from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import { refreshLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

export default function AdminSuperCrudStudioModal({ isOpen, onClose, addToast }) {
  const [activeSubTab, setActiveSubTab] = useState('modules');
  const [snap, setSnap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLive = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await adminApi.getFullSync();
      setSnap(data);
    } catch (err) {
      setErrorMsg(err.message || 'Cần đăng nhập tài khoản Super Admin để thao tác trực tiếp.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) fetchLive();
  }, [isOpen, fetchLive]);

  if (!isOpen) return null;

  const handleToggleModule = async (mod) => {
    try {
      await adminApi.updateModule(mod.moduleKey, { enabled: !mod.enabled });
      await fetchLive();
      await refreshLiveSystemSnapshot(true);
      addToast?.(`${!mod.enabled ? '🟢 Đã BẬT' : '🔴 Đã TẮT'} phân hệ "${mod.label}" live!`, 'success');
    } catch (err) {
      addToast?.(`❌ ${err.message}`, 'error');
    }
  };

  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999945]"
      backdropClassName="bg-slate-950/80 backdrop-blur-md"
    >
      <div
        className="viewport-modal-panel relative w-full max-w-4xl max-h-[88dvh] rounded-3xl bg-slate-900 border-2 border-purple-500/45 overflow-hidden flex flex-col text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-slate-950/75 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shrink-0">
              <Sliders className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black font-heading text-white truncate">
                🛠️ ADMIN SUPER LIVE STUDIO V9.0
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Kết nối trực tiếp Cloudflare SQLite Durable Object • Rev #{snap?.revision || '—'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
            <span>Đóng</span>
          </button>
        </div>

        <div className="p-4 border-b border-white/10 grid grid-cols-3 gap-2 shrink-0">
          {[
            { id: 'modules', label: 'Phân Hệ Live', icon: Radio },
            { id: 'users', label: 'Tài Khoản SQLite', icon: Users },
            { id: 'status', label: 'Trạng Thái DB', icon: Database }
          ].map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  activeSubTab === tab.id ? 'bg-purple-600 text-white shadow' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                <IconComp className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 custom-scrollbar">
          {errorMsg ? (
            <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-center space-y-2">
              <div className="text-sm font-black text-rose-200">🔒 {errorMsg}</div>
              <p className="text-xs text-slate-400">Đăng nhập bằng tài khoản Quản Trị Viên để điều khiển hệ thống trực tiếp.</p>
            </div>
          ) : loading && !snap ? (
            <div className="py-12 text-center text-xs text-slate-400">⏳ Đang kết nối Cloudflare SQLite Live...</div>
          ) : (
            <>
              {activeSubTab === 'modules' && (
                <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {(snap?.modules || []).map((mod) => (
                    <button
                      key={mod.moduleKey}
                      type="button"
                      disabled={mod.moduleKey === 'home'}
                      onClick={() => handleToggleModule(mod)}
                      className={`p-3 rounded-2xl border text-center space-y-1 cursor-pointer transition ${
                        mod.enabled ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-rose-950/20 border-rose-500/40'
                      }`}
                    >
                      <div className="text-xs font-black text-white">{mod.label}</div>
                      <div className={`text-[10px] font-black ${mod.enabled ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {mod.enabled ? '🟢 ĐANG BẬT' : '🔴 ĐANG TẮT'}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {activeSubTab === 'users' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(snap?.users || []).map((u) => (
                    <div key={u.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-1">
                      <div className="font-black text-white text-sm">{u.displayName}</div>
                      <div className="text-[11px] font-mono-code text-slate-400">@{u.username} • {u.role.toUpperCase()} • {u.stars}⭐</div>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === 'status' && (
                <div className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/35 text-center space-y-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 text-emerald-300 font-black">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>100% ONLINE • {snap?.storageEngine}</span>
                  </div>
                  <div className="font-mono-code text-slate-300">
                    Rev #{snap?.revision} • Edge Latency: {snap?.edgeLatencyMs}ms • Users: {snap?.users?.length || 0} • Live Vocab Overrides: {snap?.vocabOverrides?.length || 0} • Live HSK Overrides: {snap?.chineseOverrides?.length || 0}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-3 border-t border-white/10 bg-slate-950/75 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <span className="flex items-center gap-1.5 font-mono-code text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Live SQLite Studio V9.0
          </span>
          <button
            type="button"
            onClick={fetchLive}
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Đồng Bộ Ngay</span>
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
