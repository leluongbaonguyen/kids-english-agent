/**
 * gameHellModeEngine.js — Unified All-Game Hell & Nightmare Difficulty Engine (v84)
 *
 * Powers ALL 9 games (Dino Runner, Monopoly, Maze, Tower, Treasure, Brain Show,
 * Knowledge Garden, Pet Sanctuary, Memory Match) with:
 * - 6 Nightmare / Hell Difficulty Tiers (Tiêu Chuẩn -> TẬN THẾ ĐỊA NGỤC ×6.0!)
 * - 6 Stackable Curse / Super Modifiers (Sương Mù, Cơn Lốc Giờ, Nhật Thực Máu, Song Sát...)
 * - 12 Terrifying Hell Super Obstacles for Dino Runner (`DINO_HELL_SUPER_OBSTACLES`)
 * - 16 Game-Specific Super Hazards across the other 8 games
 * - Deterministic pure JS (zero DOM deps in calculations; safe `localStorage` persistence).
 */

export const HELL_MODE_STORAGE_KEY = 'kids_game_hell_mode_v1';
export const HELL_MODE_UPDATED_EVENT = 'kids-game-hell-mode-updated';

export const GAME_HELL_TIERS = Object.freeze([
  {
    id: 'standard',
    rank: 0,
    name: 'Tiêu Chuẩn',
    shortName: 'Chuẩn',
    emoji: '🌱',
    speedMult: 1.0,
    timerMult: 1.0,
    hazardMult: 1.0,
    rewardMult: 1.0,
    hellObstacles: false,
    accentHex: '#34d399',
    badgeCls: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200',
    descVi: 'Nhịp độ bình thường, phù hợp khởi động và làm quen luật chơi.'
  },
  {
    id: 'brutal',
    rank: 1,
    name: 'Khắc Nghiệt',
    shortName: 'Gắt',
    emoji: '⚡',
    speedMult: 1.2,
    timerMult: 0.82,
    hazardMult: 1.25,
    rewardMult: 1.5,
    hellObstacles: false,
    accentHex: '#fbbf24',
    badgeCls: 'bg-amber-500/25 border-amber-400/55 text-amber-200',
    descVi: 'Tốc độ +20%, giảm 18% thời gian suy nghĩ, chướng ngại dày hơn.'
  },
  {
    id: 'hell',
    rank: 2,
    name: 'ĐỊA NGỤC',
    shortName: 'Địa Ngục',
    emoji: '🔥',
    speedMult: 1.42,
    timerMult: 0.68,
    hazardMult: 1.55,
    rewardMult: 2.2,
    hellObstacles: true,
    accentHex: '#f97316',
    badgeCls: 'bg-orange-600/30 border-orange-400/65 text-orange-100',
    descVi: 'Mở khóa 12 Siêu Chướng Ngại Địa Ngục, tốc độ +42%, thời gian siết chặt!'
  },
  {
    id: 'blood_moon',
    rank: 3,
    name: 'HUYẾT NGUYỆT',
    shortName: 'Huyết Nguyệt',
    emoji: '🩸',
    speedMult: 1.62,
    timerMult: 0.56,
    hazardMult: 1.85,
    rewardMult: 3.2,
    hellObstacles: true,
    accentHex: '#e11d48',
    badgeCls: 'bg-rose-700/35 border-rose-400/75 text-rose-100',
    descVi: 'Ánh trăng đỏ rực, bẫy liên hoàn +85%, áp lực phản xạ cực độ!'
  },
  {
    id: 'abyss',
    rank: 4,
    name: 'VỰC THẲM VÔ CỰC',
    shortName: 'Vực Thẳm',
    emoji: '☠️',
    speedMult: 1.82,
    timerMult: 0.46,
    hazardMult: 2.15,
    rewardMult: 4.5,
    hellObstacles: true,
    accentHex: '#a855f7',
    badgeCls: 'bg-purple-900/50 border-purple-400/80 text-purple-100',
    descVi: 'Bóng tối phủ viền, siêu chướng ngại dày đặc gấp đôi, chỉ dành cho huyền thoại!'
  },
  {
    id: 'apocalypse',
    rank: 5,
    name: 'TẬN THẾ ĐỊA NGỤC',
    shortName: 'Tận Thế',
    emoji: '💀',
    speedMult: 2.05,
    timerMult: 0.38,
    hazardMult: 2.5,
    rewardMult: 6.0,
    hellObstacles: true,
    accentHex: '#dc2626',
    badgeCls: 'bg-red-950/90 border-red-400 text-red-100',
    descVi: 'CỰC HẠN ĐÁNG SỢ: tốc độ ×2.05, đếm ngược chỉ còn 38%, thưởng ×6.0!'
  }
]);

export const GAME_CURSE_MODIFIERS = Object.freeze([
  {
    id: 'cursed_fog',
    name: 'Sương Mù Đen',
    emoji: '🌫️',
    bonusMult: 0.35,
    descVi: 'Ám viền bóng tối sâu quanh khung game, tăng độ hồi hộp.'
  },
  {
    id: 'speed_surge',
    name: 'Cơn Lốc Thời Gian',
    emoji: '⏳',
    bonusMult: 0.45,
    descVi: 'Rút thêm 25% thời gian đếm ngược & tăng nhịp chuyển cảnh.'
  },
  {
    id: 'mirror_trap',
    name: 'Ảo Ảnh Huyết Quang',
    emoji: '🪞',
    bonusMult: 0.4,
    descVi: 'Đổi sắc viền huyết nguyệt tương phản gắt gây nhiễu thị giác.'
  },
  {
    id: 'one_hit_doom',
    name: 'Nhất Kích Đoạt Mệnh',
    emoji: '🗡️',
    bonusMult: 0.85,
    descVi: 'Phạt cực nặng khi sai 1 nhịp — phần thưởng cộng lớn.'
  },
  {
    id: 'shadow_blind',
    name: 'Nhật Thực Đen',
    emoji: '🌑',
    bonusMult: 0.5,
    descVi: 'Hạ độ sáng góc màn hình, bắt buộc tập trung tuyệt đối.'
  },
  {
    id: 'double_hazard',
    name: 'Song Sát Chướng Ngại',
    emoji: '⛓️',
    bonusMult: 0.65,
    descVi: 'Đẩy mật độ Siêu Chướng Ngại lên mức dày đặc đáng sợ!'
  }
]);

/**
 * 12 Brand-New Terrifying Hell Super Obstacles for Dino Runner
 * (Kept in a separate export so `DINO_EXTRA_OBSTACLE_COUNT === 30` remains intact!)
 */
export const DINO_HELL_SUPER_OBSTACLES = Object.freeze([
  {
    id: 'reaper_scythe',
    name: 'Lưỡi Hái Tử Thần',
    icon: '🪓',
    kind: 'duck_beam',
    minDist: 0,
    w: 68,
    h: 34,
    speedFactor: 1.24,
    isSuperHell: true,
    hint: 'CÚI / TRƯỢT GẤP dưới lưỡi hái đỏ rực quét ngang!',
    color: '#dc2626'
  },
  {
    id: 'hell_gate_portal',
    name: 'Cổng Địa Ngục Rực Lửa',
    icon: '⛩️',
    kind: 'tall_ground',
    minDist: 0,
    w: 48,
    h: 82,
    speedFactor: 1.05,
    isSuperHell: true,
    hint: 'Trụ đá đen hắc diệm cực cao — NHẢY ĐÔI sớm!',
    color: '#991b1b'
  },
  {
    id: 'cursed_skull_meteor',
    name: 'Đầu Lâu Hắc Ám Rơi',
    icon: '💀',
    kind: 'meteor_fall',
    minDist: 0,
    w: 44,
    h: 44,
    speedFactor: 1.28,
    isSuperHell: true,
    hint: 'Nhìn vòng ngắm đỏ trên mặt đất — nhảy tránh hoặc Lướt ⚡!',
    color: '#f97316'
  },
  {
    id: 'shadow_demon_wing',
    name: 'Ác Ma Bóng Đêm',
    icon: '🦇',
    kind: 'air_sine',
    minDist: 0,
    w: 58,
    h: 38,
    speedFactor: 1.22,
    isSuperHell: true,
    hint: 'Ác ma dơi mắt đỏ lao lượn sóng — canh điểm rơi để trượt/nhảy!',
    color: '#7e22ce'
  },
  {
    id: 'lava_geyser_spike',
    name: 'Gai Dung Nham Phun Trào',
    icon: '🌋',
    kind: 'ground',
    minDist: 0,
    w: 52,
    h: 54,
    speedFactor: 1.08,
    isSuperHell: true,
    hint: 'Cụm gai hắc thạch rỉ magma nóng rực — nhảy dứt khoát!',
    color: '#ea580c'
  },
  {
    id: 'sawblade_inferno',
    name: 'Cưa Máu Xoay Tốc Độ',
    icon: '⚙️',
    kind: 'rolling',
    minDist: 0,
    w: 48,
    h: 48,
    speedFactor: 1.32,
    isSuperHell: true,
    hint: 'Bánh cưa thép đỏ xoay cuồng lao cực nhanh — nhảy trước 1 nhịp!',
    color: '#e11d48'
  },
  {
    id: 'void_eye_beam',
    name: 'Nhãn Thần Hư Không',
    icon: '👁️',
    kind: 'air_zap',
    minDist: 0,
    w: 50,
    h: 50,
    speedFactor: 1.18,
    isSuperHell: true,
    hint: 'Con mắt vực thẳm bắn tia tím xuống đất — cúi hoặc bật nhảy xa!',
    color: '#9333ea'
  },
  {
    id: 'bone_cage_prison',
    name: 'Lồng Xương Bẫy Hồn',
    icon: '🦴',
    kind: 'tall_ground',
    minDist: 0,
    w: 50,
    h: 76,
    speedFactor: 1.04,
    isSuperHell: true,
    hint: 'Lồng xương khổng lồ chặn kín đường — bắt buộc NHẢY ĐÔI!',
    color: '#e2e8f0'
  },
  {
    id: 'phantom_train',
    name: 'Chuyến Tàu Ma Tốc Hành',
    icon: '🚂',
    kind: 'rolling',
    minDist: 0,
    w: 72,
    h: 48,
    speedFactor: 1.36,
    isSuperHell: true,
    hint: 'Đoàn tàu u linh lao với tốc độ tử thần — Lướt ⚡ hoặc nhảy cao!',
    color: '#06b6d4'
  },
  {
    id: 'blood_lightning_pillar',
    name: 'Cột Sét Huyết Nguyệt',
    icon: '⚡',
    kind: 'tall_ground',
    minDist: 0,
    w: 38,
    h: 86,
    speedFactor: 1.15,
    isSuperHell: true,
    hint: 'Cột sét đỏ đánh thẳng xuống đường — căn đúng khoảng cách!',
    color: '#ef4444'
  },
  {
    id: 'chain_guillotine',
    name: 'Xích Sắt Máy Chém',
    icon: '⛓️',
    kind: 'duck_beam',
    minDist: 0,
    w: 70,
    h: 36,
    speedFactor: 1.2,
    isSuperHell: true,
    hint: 'Khối sắt treo xích hạ thấp — GIỮ CÚI / TRƯỢT thật sát đất!',
    color: '#64748b'
  },
  {
    id: 'abyss_mimic_chest',
    name: 'Rương Ma Hút Hồn',
    icon: '👹',
    kind: 'ground',
    minDist: 0,
    w: 54,
    h: 50,
    speedFactor: 1.1,
    isSuperHell: true,
    hint: 'Rương quái răng nhọn phát ánh tím — nhảy cao tránh hàm răng!',
    color: '#be123c'
  }
]);

export const GAME_SUPER_HAZARDS_MAP = Object.freeze({
  dino_runner: DINO_HELL_SUPER_OBSTACLES.slice(0, 6).map((o) => ({
    id: o.id, name: o.name, icon: o.icon, counterVi: o.hint
  })),
  tower: [
    { id: 'tw_wraith', name: 'Oan Hồn Canh Tháp', icon: '👻', counterVi: 'Boss tăng máu & đếm ngược rút mạnh — trả lời chuẩn liên tiếp!' },
    { id: 'tw_inferno', name: 'Hỏa Ngục Phản Đòn', icon: '🔥', counterVi: 'Sai 1 câu mất nhiều máu hơn — kiểm tra kỹ từ khóa trước khi chốt.' }
  ],
  maze: [
    { id: 'mz_eye', name: 'Nhãn Quỷ Khóa Cổng', icon: '👁️', counterVi: 'Tầm nhìn sương mù thu hẹp — ghi nhớ ngã rẽ ngay khi mở bản đồ.' },
    { id: 'mz_fog', name: 'Độc Vụ Cổ Mộ', icon: '🌫️', counterVi: 'Số cổng thử thách tăng dày đặc ở chế độ Địa Ngục.' }
  ],
  treasure: [
    { id: 'tr_curse', name: 'Lời Nguyền Rương Ma', icon: '💀', counterVi: 'Tăng bẫy giả & yêu cầu chìa khóa chuẩn xác hơn.' },
    { id: 'tr_quicksand', name: 'Cát Lún Huyết Nguyệt', icon: '⏳', counterVi: 'Thời gian giải mã rút ngắn cực gắt — đọc lướt nhanh!' }
  ],
  monopoly: [
    { id: 'mn_tax', name: 'Thuế Huyết Nguyệt 300%', icon: '🩸', counterVi: 'Tiền thuê tăng vọt — ưu tiên trả lời đúng để miễn/giảm thuế.' },
    { id: 'mn_reaper', name: 'Pháp Sư Phá Sản', icon: '☠️', counterVi: 'Đối thủ AI tăng tốc gom đất và ép đấu giá gắt hơn.' }
  ],
  brain_sprint: [
    { id: 'bs_flash', name: 'Bão Chớp Mù Đen', icon: '⚡', counterVi: 'Ghi nhớ siêu nhanh khi khung câu chớp rút ngắn.' },
    { id: 'bs_clock', name: 'Đồng Hồ Tử Thần', icon: '⏰', counterVi: 'Thời gian còn 38%–68% ở mức Địa Ngục → Tận Thế!' }
  ],
  garden: [
    { id: 'gd_drought', name: 'Hạn Hán Hắc Ám', icon: '🥀', counterVi: 'Cần trả lời đúng nhiều câu hơn mỗi lượt tưới để hồi sinh cây.' },
    { id: 'gd_locust', name: 'Bầy Sâu Bóng Đêm', icon: '🐛', counterVi: 'Chuẩn bị kiến thức vững trước khi bấm Thu Hoạch Địa Ngục!' }
  ],
  pet: [
    { id: 'pt_storm', name: 'Bão Sét Khủng Hoảng', icon: '🌩️', counterVi: 'Mỗi phiên luyện thú tăng câu hỏi tốc độ cao.' },
    { id: 'pt_phantom', name: 'Ảo Ảnh Thú Dữ', icon: '👹', counterVi: 'Sai nhiều sẽ mất nhịp combo thưởng EXP khổng lồ.' }
  ],
  memory_match: [
    { id: 'mm_void', name: 'Lá Bài Hư Không', icon: '🃏', counterVi: 'Thời gian lật bài rút ngắn khắc nghiệt — nhớ theo cặp tọa độ!' },
    { id: 'mm_ghost', name: 'Bóng Ma Thời Gian', icon: '👻', counterVi: 'Lưới thẻ dày + áp lực huyết nguyệt nhân thưởng ×6.0!' }
  ],
  pvz_defense: [
    { id: 'pvz_blood_wave', name: 'Đợt Sóng Huyết Nguyệt', icon: '🩸', counterVi: 'Zombie tràn nhanh hơn & dày đặc hơn — ưu tiên cây Băng & Bom 3×3!' },
    { id: 'pvz_garg_rush', name: 'Khổng Lồ Hủy Diệt', icon: '👹', counterVi: 'Trả lời đúng câu hỏi khi trồng để giảm -25 Nắng & tăng +35% Máu!' }
  ]
});

function readHellStore() {
  try {
    if (typeof localStorage === 'undefined') return { globalTier: 'standard', curses: [], perGameTier: {} };
    const parsed = JSON.parse(localStorage.getItem(HELL_MODE_STORAGE_KEY) || '{}');
    return {
      globalTier: typeof parsed?.globalTier === 'string' ? parsed.globalTier : 'standard',
      curses: Array.isArray(parsed?.curses) ? parsed.curses : [],
      perGameTier: parsed?.perGameTier && typeof parsed.perGameTier === 'object' ? parsed.perGameTier : {}
    };
  } catch {
    return { globalTier: 'standard', curses: [], perGameTier: {} };
  }
}

function writeHellStore(data) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HELL_MODE_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HELL_MODE_UPDATED_EVENT, { detail: data }));
  }
}

export function getHellTierMeta(tierId = 'standard') {
  return GAME_HELL_TIERS.find((t) => t.id === tierId) || GAME_HELL_TIERS[0];
}

export function getGameHellState(gameId = '') {
  const store = readHellStore();
  const resolvedId = (gameId && store.perGameTier[gameId]) || store.globalTier || 'standard';
  const tier = getHellTierMeta(resolvedId);
  const activeCurses = GAME_CURSE_MODIFIERS.filter((c) => store.curses.includes(c.id));
  const curseBonus = activeCurses.reduce((sum, c) => sum + c.bonusMult, 0);
  const hasSpeedSurge = activeCurses.some((c) => c.id === 'speed_surge');
  const hasDoubleHazard = activeCurses.some((c) => c.id === 'double_hazard');

  const finalSpeedMult = Number((tier.speedMult * (hasSpeedSurge ? 1.15 : 1.0)).toFixed(2));
  const finalTimerMult = Number(Math.max(0.28, tier.timerMult * (hasSpeedSurge ? 0.75 : 1.0)).toFixed(2));
  const finalHazardMult = Number((tier.hazardMult * (hasDoubleHazard ? 1.4 : 1.0)).toFixed(2));
  const finalRewardMult = Number((tier.rewardMult + curseBonus).toFixed(2));

  return {
    gameId,
    tierId: tier.id,
    tier,
    curses: activeCurses.map((c) => c.id),
    activeCurseMetas: activeCurses,
    isHellActive: tier.rank >= 2,
    isExtremeScary: tier.rank >= 3,
    hellObstaclesEnabled: tier.hellObstacles || hasDoubleHazard,
    speedMult: finalSpeedMult,
    timerMult: finalTimerMult,
    hazardMult: finalHazardMult,
    rewardMult: finalRewardMult,
    superHazards: GAME_SUPER_HAZARDS_MAP[gameId] || GAME_SUPER_HAZARDS_MAP.dino_runner
  };
}

export function setGameHellTier(tierId = 'standard', gameId = '') {
  const meta = getHellTierMeta(tierId);
  const store = readHellStore();
  if (gameId) {
    store.perGameTier = { ...store.perGameTier, [gameId]: meta.id };
  }
  store.globalTier = meta.id;
  writeHellStore(store);
  return getGameHellState(gameId);
}

export function toggleGameCurseModifier(curseId, gameId = '') {
  if (!GAME_CURSE_MODIFIERS.some((c) => c.id === curseId)) return getGameHellState(gameId);
  const store = readHellStore();
  const has = store.curses.includes(curseId);
  store.curses = has ? store.curses.filter((x) => x !== curseId) : [...store.curses, curseId];
  writeHellStore(store);
  return getGameHellState(gameId);
}

export function computeHellAdjustedTimer(baseSec = 20, gameId = '', minSec = 5) {
  const st = getGameHellState(gameId);
  return Math.max(minSec, Math.round(Number(baseSec || 20) * st.timerMult));
}

export function subscribeGameHellUpdates(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback();
  window.addEventListener(HELL_MODE_UPDATED_EVENT, handler);
  window.addEventListener('kids-account-switched', handler);
  window.addEventListener('kids-vault-restored', handler);
  return () => {
    window.removeEventListener(HELL_MODE_UPDATED_EVENT, handler);
    window.removeEventListener('kids-account-switched', handler);
    window.removeEventListener('kids-vault-restored', handler);
  };
}
