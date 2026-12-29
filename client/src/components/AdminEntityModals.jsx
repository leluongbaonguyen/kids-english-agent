import { X, Save } from 'lucide-react';
import { COURSE_LEVELS_LIGHT as COURSE_LEVELS } from '../constants/courseMetadataLight.js';
import { LEARNER_STAGES_CATALOG, THEORY_MODES_META, sanitizeLearnerStage } from '../services/learnerStageEngine.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

function ModalFrame({ title, subtitle, accent = 'border-purple-500/50', onClose, onSubmit, submitLabel = 'Lưu Lên Hệ Thống Thật', isSaving = false, children }) {
  return (
    <ViewportModalPortal
      onClose={onClose}
      zIndexClass="z-[999940]"
      backdropClassName="bg-slate-950/85 "
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`viewport-modal-panel w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-3xl border-2 ${accent} bg-slate-900 text-white shadow-2xl`}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-slate-950/75">
          <div className="min-w-0 text-center sm:text-left flex-1">
            <h3 className="text-base sm:text-lg font-black font-heading text-white leading-snug">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
            <span>Đóng</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4 text-xs">
          {children}
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-center sm:justify-end gap-2.5 px-5 py-3.5 border-t border-white/10 bg-slate-950/75">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
          >
            Hủy Bỏ
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-50 text-white font-black text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? 'Đang lưu SQLite...' : submitLabel}</span>
          </button>
        </div>
      </form>
    </ViewportModalPortal>
  );
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700/90 text-white font-semibold focus:outline-none focus:border-cyan-400 text-xs';
const labelCls = 'block text-[11px] font-black text-slate-300 mb-1 uppercase tracking-wide';

export function AdminEntityModals({
  modalType,
  editingItem,
  isSaving,
  onClose,
  // Form states & setters
  formVocab, setFormVocab, onSubmitVocab,
  formChinese, setFormChinese, onSubmitChinese,
  formVideo, setFormVideo, onSubmitVideo,
  formUser, setFormUser, onSubmitUser,
  formLesson, setFormLesson, onSubmitLesson,
  formHomework, setFormHomework, onSubmitHomework,
  formAgeGroup, setFormAgeGroup, onSubmitAgeGroup,
  formFlag, setFormFlag, onSubmitFlag,
  formAgent, setFormAgent, onSubmitAgent,
  formRelease, setFormRelease, onSubmitRelease
}) {
  if (!modalType) return null;

  if (modalType === 'vocab') {
    return (
      <ModalFrame
        title={editingItem ? '✏️ Chỉnh Sửa Từ Vựng Tiếng Anh 3D (Live)' : '➕ Thêm Từ Vựng Tiếng Anh 3D Mới'}
        subtitle="Thay đổi sẽ được lưu trực tiếp lên Cloudflare SQLite và đồng bộ ngay tới mọi học viên."
        accent="border-cyan-500/60"
        onClose={onClose}
        onSubmit={onSubmitVocab}
        isSaving={isSaving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Từ Tiếng Anh *</label>
            <input type="text" required value={formVocab.word} onChange={(e) => setFormVocab({ ...formVocab, word: e.target.value })} placeholder="VD: Butterfly" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Nghĩa Tiếng Việt *</label>
            <input type="text" required value={formVocab.meaning} onChange={(e) => setFormVocab({ ...formVocab, meaning: e.target.value })} placeholder="VD: Con bướm" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Phiên Âm IPA</label>
            <input type="text" value={formVocab.ipa} onChange={(e) => setFormVocab({ ...formVocab, ipa: e.target.value })} placeholder="/ˈbʌt.ə.flaɪ/" className={`${inputCls} font-mono-code text-cyan-300`} />
          </div>
          <div>
            <label className={labelCls}>Phiên Âm Việt Bồi</label>
            <input type="text" value={formVocab.vietnamesePhonetic} onChange={(e) => setFormVocab({ ...formVocab, vietnamesePhonetic: e.target.value })} placeholder="bát-tơ-phlai" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cấp Độ (Level)</label>
            <select value={formVocab.level} onChange={(e) => setFormVocab({ ...formVocab, level: e.target.value })} className={inputCls}>
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>{lvl.id} — {lvl.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Nhóm Độ Tuổi</label>
            <select value={formVocab.ageGroup} onChange={(e) => setFormVocab({ ...formVocab, ageGroup: e.target.value })} className={inputCls}>
              <option value="3-6">3–6 tuổi (Mầm non)</option>
              <option value="7-10">7–10 tuổi (Tiểu học)</option>
              <option value="11-15">11–15 tuổi (THCS)</option>
              <option value="16+">16+ (Chuyên sâu)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Biểu Tượng / Emoji</label>
            <input type="text" value={formVocab.image} onChange={(e) => setFormVocab({ ...formVocab, image: e.target.value })} className={`${inputCls} text-center text-lg`} />
          </div>
          <div>
            <label className={labelCls}>Chủ Đề / Category</label>
            <input type="text" value={formVocab.category} onChange={(e) => setFormVocab({ ...formVocab, category: e.target.value })} placeholder="VD: Animals, L1-U02" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Câu Ví Dụ Tiếng Anh</label>
            <input type="text" value={formVocab.example} onChange={(e) => setFormVocab({ ...formVocab, example: e.target.value })} placeholder="The colorful butterfly flies over the garden." className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Dịch Ví Dụ Tiếng Việt</label>
            <input type="text" value={formVocab.exampleVi} onChange={(e) => setFormVocab({ ...formVocab, exampleVi: e.target.value })} placeholder="Chú bướm sặc sỡ bay qua khu vườn." className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'chinese') {
    return (
      <ModalFrame
        title={editingItem ? '✏️ Chỉnh Sửa Từ Điển Tiếng Trung HSK (Live)' : '➕ Thêm Từ Tiếng Trung HSK Mới'}
        subtitle="Đồng bộ trực tiếp vào Từ Điển 2,310+ Từ Tiếng Trung trên mọi thiết bị học viên."
        accent="border-rose-500/60"
        onClose={onClose}
        onSubmit={onSubmitChinese}
        isSaving={isSaving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Chữ Hán Giản Thể *</label>
            <input type="text" required value={formChinese.hanzi} onChange={(e) => setFormChinese({ ...formChinese, hanzi: e.target.value })} placeholder="VD: 梦想" className={`${inputCls} text-base font-black`} />
          </div>
          <div>
            <label className={labelCls}>Chữ Phồn Thể</label>
            <input type="text" value={formChinese.traditional} onChange={(e) => setFormChinese({ ...formChinese, traditional: e.target.value })} placeholder="VD: 夢想" className={`${inputCls} text-base`} />
          </div>
          <div>
            <label className={labelCls}>Phiên Âm Pinyin *</label>
            <input type="text" required value={formChinese.pinyin} onChange={(e) => setFormChinese({ ...formChinese, pinyin: e.target.value })} placeholder="mèngxiǎng" className={`${inputCls} font-mono-code text-amber-300`} />
          </div>
          <div>
            <label className={labelCls}>Âm Hán–Việt</label>
            <input type="text" value={formChinese.hanViet} onChange={(e) => setFormChinese({ ...formChinese, hanViet: e.target.value })} placeholder="MỘNG TƯỞNG" className={`${inputCls} uppercase text-rose-300`} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Nghĩa Tiếng Việt *</label>
            <input type="text" required value={formChinese.meaning} onChange={(e) => setFormChinese({ ...formChinese, meaning: e.target.value })} placeholder="Ước mơ, khát vọng" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cấp Độ HSK (1–6)</label>
            <select value={formChinese.hsk} onChange={(e) => setFormChinese({ ...formChinese, hsk: Number(e.target.value) })} className={inputCls}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>HSK {n}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Số Nét Chữ</label>
            <input type="number" min="1" max="50" value={formChinese.strokes} onChange={(e) => setFormChinese({ ...formChinese, strokes: Number(e.target.value) })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Câu Ví Dụ Chữ Hán</label>
            <input type="text" value={formChinese.exampleZh} onChange={(e) => setFormChinese({ ...formChinese, exampleZh: e.target.value })} placeholder="我的梦想是去中国留学。" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Pinyin Câu Ví Dụ</label>
            <input type="text" value={formChinese.examplePinyin} onChange={(e) => setFormChinese({ ...formChinese, examplePinyin: e.target.value })} placeholder="Wǒ de mèngxiǎng shì qù Zhōngguó liúxué." className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Dịch Nghĩa Câu Ví Dụ</label>
            <input type="text" value={formChinese.exampleVi} onChange={(e) => setFormChinese({ ...formChinese, exampleVi: e.target.value })} placeholder="Ước mơ của tôi là đi du học Trung Quốc." className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'video') {
    return (
      <ModalFrame
        title={editingItem ? '✏️ Chỉnh Sửa Video Bài Giảng (Live)' : '🎬 Xuất Bản Video Bài Giảng YouTube Mới'}
        subtitle="Hỗ trợ dán trực tiếp link YouTube (youtube.com/watch?v=..., youtu.be/...) hoặc mã ID 11 ký tự."
        accent="border-fuchsia-500/60"
        onClose={onClose}
        onSubmit={onSubmitVideo}
        isSaving={isSaving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelCls}>Tiêu Đề Video Bài Giảng *</label>
            <input type="text" required value={formVideo.title} onChange={(e) => setFormVideo({ ...formVideo, title: e.target.value })} placeholder="VD: Luyện Phát Âm 44 Âm IPA Chuẩn Anh-Mỹ" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Link YouTube hoặc Video ID (11 ký tự) *</label>
            <input type="text" required value={formVideo.youtubeId} onChange={(e) => setFormVideo({ ...formVideo, youtubeId: e.target.value })} placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" className={`${inputCls} font-mono-code text-cyan-300`} />
          </div>
          <div>
            <label className={labelCls}>Ngôn Ngữ</label>
            <select value={formVideo.lang} onChange={(e) => setFormVideo({ ...formVideo, lang: e.target.value })} className={inputCls}>
              <option value="en">🇬🇧 Tiếng Anh</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Chuyên Đề</label>
            <input type="text" value={formVideo.category} onChange={(e) => setFormVideo({ ...formVideo, category: e.target.value })} placeholder="Phát âm IPA / HSK 1–3 / Giao tiếp" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Trình Độ</label>
            <input type="text" value={formVideo.level} onChange={(e) => setFormVideo({ ...formVideo, level: e.target.value })} placeholder="A1–B2 / HSK 1–4" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Thời Lượng & Kênh</label>
            <input type="text" value={formVideo.duration} onChange={(e) => setFormVideo({ ...formVideo, duration: e.target.value })} placeholder="12:30" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Tóm Tắt Nội Dung Bài Giảng</label>
            <textarea rows="3" value={formVideo.summary} onChange={(e) => setFormVideo({ ...formVideo, summary: e.target.value })} placeholder="Mô tả mục tiêu học tập & trọng tâm kiến thức trong video..." className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'user') {
    const expiryDateVal = formUser.expiresAt ? String(formUser.expiresAt).slice(0, 10) : '';
    const activeStageId = sanitizeLearnerStage(formUser.learnerStage, formUser.age, formUser.ageGroup);
    const activeTheoryMode =
      formUser.stagePermissions?.theoryMode ||
      (activeStageId === 'stage_1_kids' ? 'kids_alphabet_only' : 'full_theory');
    return (
      <ModalFrame
        title={editingItem ? '✏️ Chỉnh Sửa Tài Khoản Người Dùng (Live)' : '➕ Tạo & Cấp Tài Khoản Học Viên Mới'}
        subtitle="Phân rõ 4 Cấp Độ Học Tập ngay khi cấp tài khoản · Mật khẩu mã hóa PBKDF2-SHA256 trên Cloudflare SQLite."
        accent="border-cyan-500/60"
        onClose={onClose}
        onSubmit={onSubmitUser}
        isSaving={isSaving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* V132: EXPLICIT 4-STAGE LEARNER CLASSIFICATION AT ACCOUNT PROVISIONING */}
          <div className="sm:col-span-2 p-3 rounded-2xl bg-slate-950/85 border border-pink-400/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <label className="text-[11px] font-black text-pink-200 uppercase tracking-wide">
                🎓 Phân Cấp 4 Độ Tuổi / Mục Tiêu Học Tập (Giao Diện &amp; Kiến Thức Riêng) *
              </label>
              <span className="text-[10px] font-bold text-amber-300">
                Cấp 2–4 mở Full Lý Thuyết · Cấp 1 khóa an toàn theo PH/Admin
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LEARNER_STAGES_CATALOG.map((st) => {
                const picked = activeStageId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      setFormUser({
                        ...formUser,
                        learnerStage: st.id,
                        age: st.defaultAge,
                        ageGroup: st.defaultAgeGroup,
                        level: formUser.level && editingItem ? formUser.level : st.defaultLevel,
                        stagePermissions: {
                          ...(formUser.stagePermissions || {}),
                          theoryMode: st.defaultTheoryMode,
                          allowConnectedSpeech: st.id !== 'stage_1_kids',
                          allowWritingStudio: st.id !== 'stage_1_kids',
                          allowExams: st.id !== 'stage_1_kids',
                          allowScenarios: st.id !== 'stage_1_kids',
                          allowStudyAbroad: st.id === 'stage_3_hs_uni' || st.id === 'stage_4_pro_abroad',
                          allowVideoComposer: st.id === 'stage_3_hs_uni' || st.id === 'stage_4_pro_abroad'
                        }
                      })
                    }
                    className={`p-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
                      picked
                        ? 'border-pink-400 bg-pink-500/20 text-white shadow'
                        : 'border-white/10 bg-slate-900/75 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <div className="text-xs font-black flex items-center justify-between gap-1">
                      <span>{st.icon} {st.label}</span>
                      {picked && <span className="text-[10px] text-amber-300">✓ Đang chọn</span>}
                    </div>
                    <div className="text-[10px] opacity-85 mt-0.5 leading-snug">
                      {st.fullTheoryByDefault
                        ? '✅ Mở Full Lý Thuyết A0–C2 & HSK 1–9 · Không gian chuẩn độ tuổi'
                        : '🛡️ Chỉ mở Bảng Chữ Cái & Kiến thức đúng tuổi · PH/Admin kiểm soát'}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeStageId === 'stage_1_kids' && (
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <label className="block text-[10.5px] font-black text-amber-200">
                  🛡️ Quyền Lý Thuyết Cho Tài Khoản Cấp 1 (1 Tuổi → Lớp 5):
                </label>
                <select
                  value={activeTheoryMode}
                  onChange={(e) =>
                    setFormUser({
                      ...formUser,
                      stagePermissions: {
                        ...(formUser.stagePermissions || {}),
                        theoryMode: e.target.value
                      }
                    })
                  }
                  className={inputCls}
                >
                  {THEORY_MODES_META.map((m) => (
                    <option key={m.id} value={m.id}>{m.icon} {m.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div>
            <label className={labelCls}>Username *</label>
            <input type="text" required value={formUser.username || ''} onChange={(e) => setFormUser({ ...formUser, username: e.target.value })} placeholder="VD: nguyen_an" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tên Hiển Thị *</label>
            <input type="text" required value={formUser.displayName || ''} onChange={(e) => setFormUser({ ...formUser, displayName: e.target.value })} placeholder="VD: Nguyễn Minh An" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email Đăng Nhập *</label>
            <input type="email" required value={formUser.email || ''} onChange={(e) => setFormUser({ ...formUser, email: e.target.value })} placeholder="an@kidsenglish.edu.vn" className={`${inputCls} font-mono-code`} />
          </div>
          <div>
            <label className={labelCls}>
              {editingItem ? 'Đặt Lại Mật Khẩu (Trống = giữ nguyên)' : 'Mật Khẩu Tạm (Trống = tự sinh 10 ký tự)'}
            </label>
            <input
              type="password"
              autoComplete="new-password"
              value={formUser.password || ''}
              onChange={(e) => setFormUser({ ...formUser, password: e.target.value })}
              placeholder={editingItem ? '•••••••• (trống để giữ nguyên)' : 'Để trống để tự sinh mạnh...'}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Vai Trò Hệ Thống (RBAC)</label>
            <select value={formUser.role || 'student'} onChange={(e) => setFormUser({ ...formUser, role: e.target.value })} className={inputCls}>
              <option value="student">Student (Học Viên)</option>
              <option value="parent">Parent (Phụ Huynh)</option>
              <option value="teacher">Teacher (Giảng Viên)</option>
              <option value="admin">Super Admin (Toàn Quyền)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Trạng Thái Tài Khoản</label>
            <select value={formUser.status || 'active'} onChange={(e) => setFormUser({ ...formUser, status: e.target.value })} className={inputCls}>
              <option value="active">✅ Đang Hoạt Động (Active)</option>
              <option value="suspended">⛔ Tạm Khóa (Suspended)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Giới Hạn Thiết Bị Cùng Lúc (1–20)</label>
            <input
              type="number"
              min="1"
              max="20"
              value={formUser.maxDevices ?? 5}
              onChange={(e) => setFormUser({ ...formUser, maxDevices: Math.max(1, Math.min(20, Number(e.target.value) || 5)) })}
              className={`${inputCls} font-mono-code text-cyan-300`}
            />
          </div>
          <div>
            <label className={labelCls}>Lớp / Nhóm Học</label>
            <input type="text" value={formUser.className || ''} onChange={(e) => setFormUser({ ...formUser, className: e.target.value })} placeholder="VD: Lớp 3A / HSK 1" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cấp Độ (Level)</label>
            <select value={formUser.level || 'L1'} onChange={(e) => setFormUser({ ...formUser, level: e.target.value })} className={inputCls}>
              {['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Mã PIN Khóa Phụ Huynh (Ẩn)</label>
            <input
              type="password"
              autoComplete="off"
              value={formUser.pinCode || ''}
              onChange={(e) => setFormUser({ ...formUser, pinCode: e.target.value })}
              placeholder={editingItem ? '•••• (trống để giữ nguyên)' : 'Tùy chọn...'}
              className={`${inputCls} font-mono-code text-rose-300`}
            />
          </div>
          <div>
            <label className={labelCls}>Sao Thưởng ⭐</label>
            <input type="number" min="0" value={formUser.stars ?? 0} onChange={(e) => setFormUser({ ...formUser, stars: Number(e.target.value) })} className={`${inputCls} font-mono-code text-amber-300`} />
          </div>
          <div>
            <label className={labelCls}>Chuỗi Ngày Học 🔥</label>
            <input type="number" min="0" value={formUser.streak ?? 0} onChange={(e) => setFormUser({ ...formUser, streak: Number(e.target.value) })} className={`${inputCls} font-mono-code text-emerald-300`} />
          </div>
          <div>
            <label className={labelCls}>SĐT Phụ Huynh Liên Hệ</label>
            <input type="text" value={formUser.parentPhone || ''} onChange={(e) => setFormUser({ ...formUser, parentPhone: e.target.value })} placeholder="0901234567" className={`${inputCls} font-mono-code`} />
          </div>
          <div>
            <label className={labelCls}>Ngày Hết Hạn (Tùy chọn)</label>
            <input
              type="date"
              value={expiryDateVal}
              onChange={(e) => setFormUser({ ...formUser, expiresAt: e.target.value ? `${e.target.value}T23:59:59.000Z` : '' })}
              className={`${inputCls} font-mono-code`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/35 text-xs text-amber-100 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={formUser.mustChangePassword !== undefined ? Boolean(formUser.mustChangePassword) : !editingItem}
                onChange={(e) => setFormUser({ ...formUser, mustChangePassword: e.target.checked })}
                className="accent-amber-400 w-4 h-4"
              />
              <span>🔐 Bắt buộc học viên đổi mật khẩu ở lần đăng nhập đầu tiên / kế tiếp</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Ghi Chú Quản Trị</label>
            <textarea rows="2" value={formUser.notes || ''} onChange={(e) => setFormUser({ ...formUser, notes: e.target.value })} placeholder="Ghi chú nội bộ về học viên, học phí, lịch học..." className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'lesson') {
    return (
      <ModalFrame title={editingItem ? '✏️ Chỉnh Sửa Unit Giáo Trình' : '➕ Tạo Unit Giáo Trình Mới'} accent="border-purple-500/60" onClose={onClose} onSubmit={onSubmitLesson} isSaving={isSaving}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Mã Unit *</label>
            <input type="text" required value={formLesson.unitId} onChange={(e) => setFormLesson({ ...formLesson, unitId: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cấp Độ (Level)</label>
            <select value={formLesson.level} onChange={(e) => setFormLesson({ ...formLesson, level: e.target.value })} className={inputCls}>
              {COURSE_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.id} — {l.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Tên Unit Bài Học *</label>
            <input type="text" required value={formLesson.title} onChange={(e) => setFormLesson({ ...formLesson, title: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Độ Tuổi</label>
            <input type="text" value={formLesson.ageGroup} onChange={(e) => setFormLesson({ ...formLesson, ageGroup: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Trạng Thái Xuất Bản</label>
            <select value={formLesson.status} onChange={(e) => setFormLesson({ ...formLesson, status: e.target.value })} className={inputCls}>
              <option value="PUBLISHED">PUBLISHED (Đang Mở)</option>
              <option value="DRAFT">DRAFT (Bản Nháp)</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Số Lượng Từ</label>
            <input type="number" min="1" value={formLesson.wordCount} onChange={(e) => setFormLesson({ ...formLesson, wordCount: Number(e.target.value) })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Điểm Đạt (%)</label>
            <input type="number" min="50" max="100" value={formLesson.passingScore} onChange={(e) => setFormLesson({ ...formLesson, passingScore: Number(e.target.value) })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Mô Tả Sư Phạm</label>
            <textarea rows="2" value={formLesson.description || ''} onChange={(e) => setFormLesson({ ...formLesson, description: e.target.value })} className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'homework') {
    return (
      <ModalFrame title={editingItem ? '✏️ Chấm Điểm & Nhận Xét Bài Tập' : '➕ Giao Bài Tập Mới Cho Học Viên'} accent="border-indigo-500/60" onClose={onClose} onSubmit={onSubmitHomework} isSaving={isSaving}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Học Viên *</label>
            <input type="text" required value={formHomework.studentName} onChange={(e) => setFormHomework({ ...formHomework, studentName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cấp Độ</label>
            <select value={formHomework.level} onChange={(e) => setFormHomework({ ...formHomework, level: e.target.value })} className={inputCls}>
              {['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'HSK1', 'HSK2', 'HSK3'].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Yêu Cầu Đề Bài *</label>
            <input type="text" required value={formHomework.assignment} onChange={(e) => setFormHomework({ ...formHomework, assignment: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Điểm Chấm (0–100)</label>
            <input type="number" min="0" max="100" value={formHomework.score} onChange={(e) => setFormHomework({ ...formHomework, score: Number(e.target.value) })} className={`${inputCls} font-mono-code text-amber-300`} />
          </div>
          <div>
            <label className={labelCls}>Trạng Thái</label>
            <select value={formHomework.status} onChange={(e) => setFormHomework({ ...formHomework, status: e.target.value })} className={inputCls}>
              <option value="pending">⏳ Chờ Chấm</option>
              <option value="graded">✅ Đã Chấm Điểm</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Nhận Xét Của Giảng Viên / Phụ Huynh</label>
            <textarea rows="3" value={formHomework.feedback} onChange={(e) => setFormHomework({ ...formHomework, feedback: e.target.value })} className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'age_group') {
    return (
      <ModalFrame title={editingItem ? '✏️ Chỉnh Sửa Nhóm Độ Tuổi' : '➕ Thêm Nhóm Độ Tuổi Mới'} accent="border-amber-500/60" onClose={onClose} onSubmit={onSubmitAgeGroup} isSaving={isSaving}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Mã Nhóm (VD: 3-6) *</label>
            <input type="text" required value={formAgeGroup.code} onChange={(e) => setFormAgeGroup({ ...formAgeGroup, code: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Biểu Tượng</label>
            <input type="text" value={formAgeGroup.icon} onChange={(e) => setFormAgeGroup({ ...formAgeGroup, icon: e.target.value })} className={`${inputCls} text-center text-lg`} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Tên Hiển Thị *</label>
            <input type="text" required value={formAgeGroup.label} onChange={(e) => setFormAgeGroup({ ...formAgeGroup, label: e.target.value })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Trọng Tâm Phương Pháp</label>
            <textarea rows="2" value={formAgeGroup.focus} onChange={(e) => setFormAgeGroup({ ...formAgeGroup, focus: e.target.value })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Mục Tiêu Số Từ Vựng</label>
            <input type="number" min="20" value={formAgeGroup.wordTarget} onChange={(e) => setFormAgeGroup({ ...formAgeGroup, wordTarget: Number(e.target.value) })} className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'flag') {
    return (
      <ModalFrame title={editingItem ? '✏️ Chỉnh Sửa Feature Flag' : '🚩 Tạo Feature Flag Mới'} accent="border-emerald-500/60" onClose={onClose} onSubmit={onSubmitFlag} isSaving={isSaving}>
        <div className="space-y-3">
          <div>
            <label className={labelCls}>Mã Flag Key (VIẾT HOA) *</label>
            <input type="text" required value={formFlag.key} onChange={(e) => setFormFlag({ ...formFlag, key: e.target.value })} placeholder="ENABLE_NEW_FEATURE" className={`${inputCls} font-mono-code uppercase`} />
          </div>
          <div>
            <label className={labelCls}>Tên Tính Năng *</label>
            <input type="text" required value={formFlag.name} onChange={(e) => setFormFlag({ ...formFlag, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Mô Tả Chức Năng</label>
            <input type="text" value={formFlag.description || ''} onChange={(e) => setFormFlag({ ...formFlag, description: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tỷ Lệ Rollout (%)</label>
              <input type="number" min="0" max="100" value={formFlag.rollout} onChange={(e) => setFormFlag({ ...formFlag, rollout: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Trạng Thái</label>
              <select value={formFlag.enabled ? '1' : '0'} onChange={(e) => setFormFlag({ ...formFlag, enabled: e.target.value === '1' })} className={inputCls}>
                <option value="1">🟢 Đang Bật</option>
                <option value="0">🔴 Đang Tắt</option>
              </select>
            </div>
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'agent') {
    return (
      <ModalFrame title={editingItem ? '✏️ Chỉnh Sửa AI Agent Persona' : '🤖 Tạo AI Agent Persona Mới'} accent="border-purple-500/60" onClose={onClose} onSubmit={onSubmitAgent} isSaving={isSaving}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Tên Agent *</label>
            <input type="text" required value={formAgent.name} onChange={(e) => setFormAgent({ ...formAgent, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Nhiệm Vụ / Vai Trò *</label>
            <input type="text" required value={formAgent.role} onChange={(e) => setFormAgent({ ...formAgent, role: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tốc Độ Đọc (0.5–1.5)</label>
            <input type="number" step="0.05" min="0.5" max="1.5" value={formAgent.speed} onChange={(e) => setFormAgent({ ...formAgent, speed: parseFloat(e.target.value) || 0.9 })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Cao Độ Giọng (0.5–1.5)</label>
            <input type="number" step="0.05" min="0.5" max="1.5" value={formAgent.pitch} onChange={(e) => setFormAgent({ ...formAgent, pitch: parseFloat(e.target.value) || 1.0 })} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Chỉ Dẫn Hành Vi (System Prompt)</label>
            <textarea rows="3" value={formAgent.systemPrompt || ''} onChange={(e) => setFormAgent({ ...formAgent, systemPrompt: e.target.value })} className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  if (modalType === 'release') {
    return (
      <ModalFrame title="🚀 Tạo Bản Snapshot Phát Hành Mới" subtitle="Tự động lưu ảnh chụp toàn bộ cấu hình & trạng thái phân hệ để có thể Rollback 1 chạm bất kỳ lúc nào." accent="border-emerald-500/60" onClose={onClose} onSubmit={onSubmitRelease} isSaving={isSaving}>
        <div className="space-y-3">
          <div>
            <label className={labelCls}>Mã Phiên Bản (Version) *</label>
            <input type="text" required value={formRelease.version} onChange={(e) => setFormRelease({ ...formRelease, version: e.target.value })} placeholder="VD: V9.1.0-STABLE" className={`${inputCls} font-mono-code`} />
          </div>
          <div>
            <label className={labelCls}>Mô Tả Thay Đổi (Change Set) *</label>
            <textarea rows="3" required value={formRelease.change_set} onChange={(e) => setFormRelease({ ...formRelease, change_set: e.target.value })} placeholder="Ghi rõ các thay đổi cấu hình, nội dung hoặc phân hệ..." className={inputCls} />
          </div>
        </div>
      </ModalFrame>
    );
  }

  return null;
}
