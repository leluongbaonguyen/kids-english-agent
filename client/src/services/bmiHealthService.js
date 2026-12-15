/**
 * bmiHealthService.js — Comprehensive BMI, Calorie (BMR/TDEE), Macro, Weight-Loss Roadmap
 * & Full History Engine with Instant Cross-Device Cloud Sync (via userStateVault.js)
 */

import { pushCloudVaultChanges } from './userStateVault.js';
import { getTodayDateStr } from './learningProgressHub.js';

export const BMI_STORAGE_KEY = 'kids_daily_planner_bmi_v1';
export const BMI_UPDATED_EVENT = 'kids-bmi-health-updated';

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Ít vận động', desc: 'Ngồi làm việc/học tập, ít tập thể dục', factor: 1.2, icon: '🪑' },
  { id: 'light', label: 'Nhẹ nhàng', desc: 'Tập nhẹ hoặc đi bộ 1–3 buổi/tuần', factor: 1.375, icon: '🚶' },
  { id: 'moderate', label: 'Trung bình', desc: 'Tập luyện vừa phải 3–5 buổi/tuần', factor: 1.55, icon: '🏃' },
  { id: 'active', label: 'Năng động', desc: 'Tập cường độ cao 6–7 buổi/tuần', factor: 1.725, icon: '🔥' },
  { id: 'very_active', label: 'Rất năng động', desc: 'Tập nặng 2 buổi/ngày hoặc lao động nặng', factor: 1.9, icon: '⚡' }
];

export const WEIGHT_GOALS = [
  { id: 'lose_fast', label: 'Giảm nhanh an toàn', rateKgPerWeek: -0.75, dailyDelta: -825, icon: '🚀', badge: 'text-rose-300 bg-rose-500/20 border-rose-400/40' },
  { id: 'lose_standard', label: 'Giảm cân chuẩn (Khuyên dùng)', rateKgPerWeek: -0.5, dailyDelta: -550, icon: '🎯', badge: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/40' },
  { id: 'lose_mild', label: 'Giảm nhẹ bền vững', rateKgPerWeek: -0.25, dailyDelta: -275, icon: '🌿', badge: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/40' },
  { id: 'maintain', label: 'Giữ cân & Săn chắc', rateKgPerWeek: 0, dailyDelta: 0, icon: '⚖️', badge: 'text-amber-300 bg-amber-500/20 border-amber-400/40' },
  { id: 'gain_mild', label: 'Tăng cơ nhẹ', rateKgPerWeek: 0.25, dailyDelta: 275, icon: '💪', badge: 'text-indigo-300 bg-indigo-500/20 border-indigo-400/40' },
  { id: 'gain_standard', label: 'Tăng cân chuẩn', rateKgPerWeek: 0.5, dailyDelta: 550, icon: '✨', badge: 'text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-400/40' }
];

export const MACRO_PRESETS = [
  { id: 'balanced', label: 'Cân bằng', proteinPct: 30, carbPct: 40, fatPct: 30, desc: 'Dễ duy trì lâu dài' },
  { id: 'eat_clean', label: 'Eat Clean', proteinPct: 30, carbPct: 45, fatPct: 25, desc: 'Đủ năng lượng học & làm' },
  { id: 'high_protein', label: 'Giữ cơ đốt mỡ', proteinPct: 40, carbPct: 35, fatPct: 25, desc: 'Tối ưu no lâu & giữ cơ' },
  { id: 'low_carb', label: 'Low-Carb', proteinPct: 35, carbPct: 25, fatPct: 40, desc: 'Hạn chế tinh bột nhanh' }
];

export const VIET_FOOD_LIBRARY = [
  { id: 'rice_1bowl', name: 'Cơm trắng (1 chén vừa)', kcal: 200, protein: 4, carb: 44, fat: 0.4, icon: '🍚', meal: 'lunch' },
  { id: 'brown_rice', name: 'Cơm gạo lứt (1 chén)', kcal: 170, protein: 4, carb: 36, fat: 1.5, icon: '🌾', meal: 'lunch' },
  { id: 'chicken_breast', name: 'Ức gà luộc/áp chảo (150g)', kcal: 245, protein: 46, carb: 0, fat: 5.5, icon: '🍗', meal: 'lunch' },
  { id: 'boiled_egg', name: 'Trứng gà luộc (1 quả)', kcal: 75, protein: 6.3, carb: 0.6, fat: 5.2, icon: '🥚', meal: 'breakfast' },
  { id: 'sweet_potato', name: 'Khoai lang luộc (1 củ 150g)', kcal: 130, protein: 2.5, carb: 30, fat: 0.2, icon: '🍠', meal: 'breakfast' },
  { id: 'oatmeal', name: 'Yến mạch nấu chín (1 tô)', kcal: 165, protein: 6, carb: 28, fat: 3.5, icon: '🥣', meal: 'breakfast' },
  { id: 'pho_bo', name: 'Phở bò tái (1 tô vừa)', kcal: 420, protein: 26, carb: 52, fat: 11, icon: '🍜', meal: 'breakfast' },
  { id: 'banh_mi_egg', name: 'Bánh mì ốp la 2 trứng', kcal: 390, protein: 18, carb: 42, fat: 16, icon: '🥖', meal: 'breakfast' },
  { id: 'salmon', name: 'Cá hồi áp chảo (150g)', kcal: 310, protein: 30, carb: 0, fat: 20, icon: '🐟', meal: 'dinner' },
  { id: 'shrimp', name: 'Tôm hấp/luộc (150g)', kcal: 150, protein: 32, carb: 1, fat: 1.5, icon: '🦐', meal: 'dinner' },
  { id: 'tofu', name: 'Đậu hũ non/trắng (150g)', kcal: 115, protein: 12, carb: 3, fat: 6.5, icon: '🧈', meal: 'dinner' },
  { id: 'beef_lean', name: 'Thịt bò nạc xào (120g)', kcal: 240, protein: 31, carb: 2, fat: 11, icon: '🥩', meal: 'lunch' },
  { id: 'boiled_veggies', name: 'Rau củ luộc hỗn hợp (200g)', kcal: 70, protein: 4, carb: 13, fat: 0.5, icon: '🥦', meal: 'dinner' },
  { id: 'salad_bowl', name: 'Salad trộn dầu giấm (1 đĩa)', kcal: 120, protein: 4, carb: 12, fat: 6.5, icon: '🥗', meal: 'dinner' },
  { id: 'canh_chua', name: 'Canh chua cá / canh rau (1 tô)', kcal: 135, protein: 11, carb: 14, fat: 3.5, icon: '🍲', meal: 'lunch' },
  { id: 'bun_cha', name: 'Bún chả / Bún thịt nướng (1 phần)', kcal: 510, protein: 28, carb: 58, fat: 17, icon: '🥢', meal: 'lunch' },
  { id: 'com_tam', name: 'Cơm tấm sườn bì (1 đĩa)', kcal: 620, protein: 32, carb: 70, fat: 22, icon: '🍛', meal: 'lunch' },
  { id: 'yogurt_unsweet', name: 'Sữa chua không đường (1 hộp)', kcal: 65, protein: 4.5, carb: 6, fat: 2.5, icon: '🥛', meal: 'snack' },
  { id: 'milk_unsweet', name: 'Sữa tươi không đường (220ml)', kcal: 130, protein: 7, carb: 10, fat: 7, icon: '🧃', meal: 'snack' },
  { id: 'apple', name: 'Táo tươi (1 quả vừa)', kcal: 85, protein: 0.4, carb: 22, fat: 0.3, icon: '🍎', meal: 'snack' },
  { id: 'banana', name: 'Chuối chín (1 quả vừa)', kcal: 105, protein: 1.3, carb: 27, fat: 0.4, icon: '🍌', meal: 'snack' },
  { id: 'guava', name: 'Ổi tươi (1 quả 150g)', kcal: 95, protein: 3.5, carb: 20, fat: 1.2, icon: '🍐', meal: 'snack' },
  { id: 'coffee_black', name: 'Cà phê đen đá không đường', kcal: 10, protein: 0.2, carb: 1, fat: 0, icon: '☕', meal: 'snack' },
  { id: 'milk_tea', name: 'Trà sữa ít đường (1 ly M)', kcal: 290, protein: 3, carb: 48, fat: 9, icon: '🧋', meal: 'snack' }
];

export const EXERCISE_LIBRARY = [
  { id: 'walk_brisk', name: 'Đi bộ nhanh', met: 4.3, icon: '🚶' },
  { id: 'jogging', name: 'Chạy bộ nhẹ', met: 7.5, icon: '🏃' },
  { id: 'running', name: 'Chạy bộ nhanh', met: 9.8, icon: '💨' },
  { id: 'jump_rope', name: 'Nhảy dây', met: 11.0, icon: '🪢' },
  { id: 'cycling', name: 'Đạp xe vừa phải', met: 6.8, icon: '🚴' },
  { id: 'swimming', name: 'Bơi lội', met: 8.0, icon: '🏊' },
  { id: 'hiit', name: 'Cardio / HIIT đốt mỡ', met: 9.2, icon: '🔥' },
  { id: 'gym_weights', name: 'Tập Gym / Tạ', met: 5.5, icon: '🏋️' },
  { id: 'yoga', name: 'Yoga / Pilates', met: 3.2, icon: '🧘' },
  { id: 'badminton', name: 'Cầu lông', met: 5.8, icon: '🏸' },
  { id: 'dance', name: 'Nhảy Aerobic / Zumba', met: 6.5, icon: '💃' },
  { id: 'plank_core', name: 'Plank & Tập bụng', met: 4.5, icon: '⭐' }
];

export const DEFAULT_BMI_STATE = {
  profile: {
    gender: 'female', // 'female' | 'male'
    age: 26,
    heightCm: 160,
    weightKg: 58,
    targetWeightKg: 52,
    neckCm: 0,
    chestCm: 0,
    waistCm: 72,
    hipCm: 0,
    armCm: 0,
    thighCm: 0,
    activityId: 'light',
    goalId: 'lose_standard',
    macroPresetId: 'balanced',
    updatedAt: 0
  },
  // Array of historical check-ins sorted newest-first or by date/ts
  checkIns: [],
  // Map: { 'YYYY-MM-DD': { meals: [...], exercises: [...] } }
  dailyLogs: {}
};

function hasWindow() {
  return typeof window !== 'undefined';
}

export function getBmiState() {
  if (!hasWindow()) return structuredClone(DEFAULT_BMI_STATE);
  try {
    const raw = window.localStorage.getItem(BMI_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_BMI_STATE);
    const parsed = JSON.parse(raw);
    return {
      profile: {
        ...DEFAULT_BMI_STATE.profile,
        ...(parsed?.profile && typeof parsed.profile === 'object' ? parsed.profile : {})
      },
      checkIns: Array.isArray(parsed?.checkIns) ? parsed.checkIns : [],
      dailyLogs: parsed?.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {}
    };
  } catch {
    return structuredClone(DEFAULT_BMI_STATE);
  }
}

function persistBmiState(nextState) {
  if (!hasWindow()) return nextState;
  try {
    window.localStorage.setItem(BMI_STORAGE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new CustomEvent(BMI_UPDATED_EVENT, { detail: { state: nextState } }));
    window.dispatchEvent(new CustomEvent('kids-daily-planner-updated', { detail: { source: 'bmi_health' } }));
    // Push immediately to cloud (<1s across all devices)
    pushCloudVaultChanges({ keepalive: false }).catch(() => {});
  } catch {}
  return nextState;
}

export function saveBmiProfile(partialProfile) {
  const state = getBmiState();
  const next = {
    ...state,
    profile: {
      ...state.profile,
      ...partialProfile,
      updatedAt: Date.now()
    }
  };
  return persistBmiState(next);
}

export function addBmiCheckIn({ date, weightKg, heightCm, waistCm = 0, note = '' }) {
  const state = getBmiState();
  const w = Number(weightKg) || state.profile.weightKg;
  const h = Number(heightCm) || state.profile.heightCm;
  const wst = Number(waistCm) || 0;
  const hM = h / 100;
  const bmi = hM > 0 ? Number((w / (hM * hM)).toFixed(1)) : 0;
  const sexNum = state.profile.gender === 'male' ? 1 : 0;
  const bodyFatPct = bmi > 0
    ? Math.max(5, Math.min(60, Number((1.2 * bmi + 0.23 * (Number(state.profile.age) || 25) - 10.8 * sexNum - 5.4).toFixed(1))))
    : 0;

  const entry = {
    id: `bmi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: date || getTodayDateStr(),
    ts: Date.now(),
    weightKg: Number(w.toFixed(1)),
    heightCm: Number(h.toFixed(1)),
    waistCm: wst > 0 ? Number(wst.toFixed(1)) : 0,
    bmi,
    bodyFatPct,
    note: String(note || '').trim().slice(0, 180)
  };

  const nextCheckIns = [entry, ...state.checkIns]
    .sort((a, b) => (b.date !== a.date ? b.date.localeCompare(a.date) : (b.ts || 0) - (a.ts || 0)))
    .slice(0, 365);

  const next = {
    ...state,
    profile: {
      ...state.profile,
      weightKg: entry.weightKg,
      heightCm: entry.heightCm,
      waistCm: entry.waistCm > 0 ? entry.waistCm : state.profile.waistCm,
      updatedAt: Date.now()
    },
    checkIns: nextCheckIns
  };
  return persistBmiState(next);
}

export function deleteBmiCheckIn(id) {
  const state = getBmiState();
  const next = {
    ...state,
    checkIns: state.checkIns.filter((c) => c.id !== id)
  };
  return persistBmiState(next);
}

export function addMealLog(dateStr, meal) {
  const key = dateStr || getTodayDateStr();
  const state = getBmiState();
  const day = state.dailyLogs[key] || { meals: [], exercises: [] };
  const entry = {
    id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ts: Date.now(),
    mealType: meal.mealType || 'lunch', // breakfast | lunch | dinner | snack
    name: String(meal.name || 'Món ăn').trim().slice(0, 100),
    kcal: Math.max(0, Math.round(Number(meal.kcal) || 0)),
    protein: Math.max(0, Number((Number(meal.protein) || 0).toFixed(1))),
    carb: Math.max(0, Number((Number(meal.carb) || 0).toFixed(1))),
    fat: Math.max(0, Number((Number(meal.fat) || 0).toFixed(1))),
    icon: meal.icon || '🍽️'
  };
  const next = {
    ...state,
    dailyLogs: {
      ...state.dailyLogs,
      [key]: {
        ...day,
        meals: [entry, ...(day.meals || [])]
      }
    }
  };
  return persistBmiState(next);
}

export function deleteMealLog(dateStr, mealId) {
  const key = dateStr || getTodayDateStr();
  const state = getBmiState();
  const day = state.dailyLogs[key];
  if (!day) return state;
  const next = {
    ...state,
    dailyLogs: {
      ...state.dailyLogs,
      [key]: {
        ...day,
        meals: (day.meals || []).filter((m) => m.id !== mealId)
      }
    }
  };
  return persistBmiState(next);
}

export function addExerciseLog(dateStr, exercise) {
  const key = dateStr || getTodayDateStr();
  const state = getBmiState();
  const day = state.dailyLogs[key] || { meals: [], exercises: [] };
  const minutes = Math.max(1, Math.round(Number(exercise.minutes) || 20));
  const met = Number(exercise.met) || 4.5;
  const weightKg = Number(state.profile.weightKg) || 58;
  const autoKcal = Math.round(met * weightKg * (minutes / 60));
  const entry = {
    id: `ex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ts: Date.now(),
    name: String(exercise.name || 'Vận động').trim().slice(0, 100),
    minutes,
    kcalBurned: exercise.kcalBurned !== undefined && Number(exercise.kcalBurned) > 0
      ? Math.round(Number(exercise.kcalBurned))
      : autoKcal,
    icon: exercise.icon || '🏃'
  };
  const next = {
    ...state,
    dailyLogs: {
      ...state.dailyLogs,
      [key]: {
        ...day,
        exercises: [entry, ...(day.exercises || [])]
      }
    }
  };
  return persistBmiState(next);
}

export function deleteExerciseLog(dateStr, exId) {
  const key = dateStr || getTodayDateStr();
  const state = getBmiState();
  const day = state.dailyLogs[key];
  if (!day) return state;
  const next = {
    ...state,
    dailyLogs: {
      ...state.dailyLogs,
      [key]: {
        ...day,
        exercises: (day.exercises || []).filter((e) => e.id !== exId)
      }
    }
  };
  return persistBmiState(next);
}

export function subscribeBmiUpdates(callback) {
  if (!hasWindow() || typeof callback !== 'function') return () => {};
  const refresh = () => callback(getBmiState());
  const onVault = (ev) => {
    const detail = ev?.detail;
    if (detail?.kind === 'cloud_delta' && Array.isArray(detail.keys) && detail.keys.includes(BMI_STORAGE_KEY)) {
      refresh();
    }
  };
  const onPlanner = (ev) => {
    if (ev?.detail?.source === 'bmi_health') return;
    if (ev?.detail?.source === 'cloud_sync' && Array.isArray(ev?.detail?.keys) && ev.detail.keys.includes(BMI_STORAGE_KEY)) {
      refresh();
    }
  };
  const onStorage = (e) => {
    if (e.key === BMI_STORAGE_KEY) refresh();
  };
  window.addEventListener(BMI_UPDATED_EVENT, refresh);
  window.addEventListener('kids-daily-planner-updated', onPlanner);
  window.addEventListener('kids-account-switched', refresh);
  window.addEventListener('kids-vault-updated', onVault);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(BMI_UPDATED_EVENT, refresh);
    window.removeEventListener('kids-daily-planner-updated', onPlanner);
    window.removeEventListener('kids-account-switched', refresh);
    window.removeEventListener('kids-vault-updated', onVault);
    window.removeEventListener('storage', onStorage);
  };
}

export function classifyBmiAsia(bmi) {
  if (bmi < 18.5) {
    return {
      code: 'underweight',
      label: 'Thiếu cân',
      color: 'text-sky-300',
      badge: 'bg-sky-500/20 border-sky-400/45 text-sky-200',
      advice: 'Cần tăng nhẹ lượng calo từ đạm tốt & tinh bột lành mạnh kết hợp tập kháng lực.'
    };
  }
  if (bmi < 23.0) {
    return {
      code: 'normal',
      label: 'Cân đối chuẩn (WHO Châu Á)',
      color: 'text-emerald-300',
      badge: 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200',
      advice: 'Chỉ số rất đẹp! Hãy duy trì ăn uống cân bằng, ngủ đủ giấc và vận động đều đặn.'
    };
  }
  if (bmi < 25.0) {
    return {
      code: 'overweight',
      label: 'Thừa cân nhẹ (Tiền béo phì)',
      color: 'text-amber-300',
      badge: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
      advice: 'Chỉ cần thâm hụt nhẹ 300–500 kcal/ngày và đi bộ nhanh 30 phút là sớm về chuẩn.'
    };
  }
  if (bmi < 30.0) {
    return {
      code: 'obese_1',
      label: 'Béo phì độ I',
      color: 'text-orange-300',
      badge: 'bg-orange-500/20 border-orange-400/45 text-orange-200',
      advice: 'Nên áp dụng lộ trình giảm 0.5 kg/tuần, ưu tiên rau xanh, đạm nạc và hạn chế đường.'
    };
  }
  return {
    code: 'obese_2',
    label: 'Béo phì độ II',
    color: 'text-rose-300',
    badge: 'bg-rose-500/20 border-rose-400/45 text-rose-200',
    advice: 'Ưu tiên giảm cân bền vững 0.5–0.75 kg/tuần, tập khớp nhẹ nhàng (đi bộ, bơi) và theo dõi sức khỏe định kỳ.'
  };
}

export function computeBmiMetrics(profile) {
  const gender = profile.gender === 'male' ? 'male' : 'female';
  const age = Math.max(8, Math.min(100, Number(profile.age) || 26));
  const heightCm = Math.max(100, Math.min(230, Number(profile.heightCm) || 160));
  const weightKg = Math.max(25, Math.min(250, Number(profile.weightKg) || 58));
  const targetWeightKg = Math.max(25, Math.min(250, Number(profile.targetWeightKg) || 52));
  const waistCm = Number(profile.waistCm) || 0;

  const hM = heightCm / 100;
  const bmi = Number((weightKg / (hM * hM)).toFixed(1));
  const targetBmi = Number((targetWeightKg / (hM * hM)).toFixed(1));
  const category = classifyBmiAsia(bmi);

  // Ideal weight range (WHO Asia BMI 18.5 - 22.9)
  const idealMinKg = Number((18.5 * hM * hM).toFixed(1));
  const idealMaxKg = Number((22.9 * hM * hM).toFixed(1));
  const idealMidKg = Number((21.0 * hM * hM).toFixed(1));

  // BMR: Mifflin-St Jeor Equation
  const bmr = Math.round(
    10 * weightKg + 6.25 * heightCm - 5 * age + (gender === 'male' ? 5 : -161)
  );

  const activity = ACTIVITY_LEVELS.find((a) => a.id === profile.activityId) || ACTIVITY_LEVELS[1];
  const tdee = Math.round(bmr * activity.factor);

  const goal = WEIGHT_GOALS.find((g) => g.id === profile.goalId) || WEIGHT_GOALS[1];
  const minSafeKcal = gender === 'male' ? 1500 : 1200;
  const rawTargetKcal = tdee + goal.dailyDelta;
  const isClampedToSafeMin = rawTargetKcal < minSafeKcal;
  const targetKcal = Math.max(minSafeKcal, rawTargetKcal);
  const actualDailyDelta = targetKcal - tdee;
  const actualRateKgPerWeek = Number(((actualDailyDelta * 7) / 7700).toFixed(2));

  // Body fat % (US Navy when neck+waist(+hip for female) available, else Deurenberg)
  const neckCm = Number(profile.neckCm) || 0;
  const hipCm = Number(profile.hipCm) || 0;
  let bodyFatPct = 0;
  let bodyFatMethod = 'Deurenberg';
  if (gender === 'male' && waistCm > neckCm + 5 && neckCm >= 25) {
    const navy = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
    if (Number.isFinite(navy) && navy >= 3 && navy <= 65) {
      bodyFatPct = Number(navy.toFixed(1));
      bodyFatMethod = 'US Navy';
    }
  } else if (gender === 'female' && waistCm + hipCm > neckCm + 10 && neckCm >= 22 && hipCm >= 60) {
    const navy = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.22100 * Math.log10(heightCm)) - 450;
    if (Number.isFinite(navy) && navy >= 8 && navy <= 68) {
      bodyFatPct = Number(navy.toFixed(1));
      bodyFatMethod = 'US Navy';
    }
  }
  if (!bodyFatPct) {
    const sexNum = gender === 'male' ? 1 : 0;
    bodyFatPct = Math.max(5, Math.min(60, Number((1.2 * bmi + 0.23 * age - 10.8 * sexNum - 5.4).toFixed(1))));
  }
  const fatMassKg = Number(((weightKg * bodyFatPct) / 100).toFixed(1));
  const leanMassKg = Number((weightKg - fatMassKg).toFixed(1));

  // Waist-to-Height Ratio (WHtR)
  const whtr = waistCm > 0 ? Number((waistCm / heightCm).toFixed(2)) : 0;
  const whtrLabel = whtr === 0
    ? 'Chưa nhập'
    : whtr < 0.43
      ? 'Mảnh mai'
      : whtr < 0.50
        ? 'Rất chuẩn (<0.50)'
        : whtr < 0.58
          ? 'Hơi cao (Mỡ bụng)'
          : 'Cao — cần giảm mỡ bụng';

  // Water recommendation (ml)
  const waterGoalMl = Math.round((weightKg * 35 + (activity.factor - 1.2) * 500) / 50) * 50;

  // Macro breakdown
  const macroPreset = MACRO_PRESETS.find((m) => m.id === profile.macroPresetId) || MACRO_PRESETS[0];
  const macros = {
    preset: macroPreset,
    proteinG: Math.round((targetKcal * (macroPreset.proteinPct / 100)) / 4),
    carbG: Math.round((targetKcal * (macroPreset.carbPct / 100)) / 4),
    fatG: Math.round((targetKcal * (macroPreset.fatPct / 100)) / 9),
    proteinKcal: Math.round(targetKcal * (macroPreset.proteinPct / 100)),
    carbKcal: Math.round(targetKcal * (macroPreset.carbPct / 100)),
    fatKcal: Math.round(targetKcal * (macroPreset.fatPct / 100))
  };

  // Meal distribution (25% / 35% / 25% / 15%)
  const mealPlan = [
    {
      key: 'breakfast',
      title: 'Bữa Sáng',
      icon: '🌅',
      pct: 25,
      kcal: Math.round(targetKcal * 0.25),
      suggestion: 'Yến mạch + 1 trứng luộc + táo, hoặc khoai lang + sữa không đường.'
    },
    {
      key: 'lunch',
      title: 'Bữa Trưa',
      icon: '☀️',
      pct: 35,
      kcal: Math.round(targetKcal * 0.35),
      suggestion: '1 chén cơm gạo lứt + 150g ức gà/cá/bò nạc + nhiều rau luộc & canh.'
    },
    {
      key: 'dinner',
      title: 'Bữa Tối',
      icon: '🌙',
      pct: 25,
      kcal: Math.round(targetKcal * 0.25),
      suggestion: 'Ưu tiên đạm nhẹ (tôm/cá hồi/đậu hũ) + salad/rau xanh, giảm tinh bột.'
    },
    {
      key: 'snack',
      title: 'Bữa Phụ',
      icon: '🍓',
      pct: 15,
      kcal: Math.round(targetKcal * 0.15),
      suggestion: 'Sữa chua không đường, ổi, táo hoặc 1 nắm nhỏ hạt không muối.'
    }
  ];

  // Time to reach target weight & weekly forecast
  const diffKg = Number((targetWeightKg - weightKg).toFixed(1));
  const needsChange = Math.abs(diffKg) >= 0.2;
  const sameDirection = (diffKg < 0 && actualRateKgPerWeek < 0) || (diffKg > 0 && actualRateKgPerWeek > 0);
  const weeksToGoal = needsChange && sameDirection
    ? Math.min(104, Math.ceil(Math.abs(diffKg) / Math.abs(actualRateKgPerWeek)))
    : 0;

  let etaDateStr = '';
  const weeklyForecast = [];
  if (weeksToGoal > 0) {
    const start = new Date();
    const eta = new Date(start.getTime() + weeksToGoal * 7 * 86400000);
    etaDateStr = `${String(eta.getDate()).padStart(2, '0')}/${String(eta.getMonth() + 1).padStart(2, '0')}/${eta.getFullYear()}`;
    const maxRows = Math.min(weeksToGoal, 24);
    for (let w = 0; w <= maxRows; w += 1) {
      const d = new Date(start.getTime() + w * 7 * 86400000);
      const projected = w === weeksToGoal
        ? targetWeightKg
        : Number((weightKg + actualRateKgPerWeek * w).toFixed(1));
      const clamped = diffKg < 0 ? Math.max(targetWeightKg, projected) : Math.min(targetWeightKg, projected);
      weeklyForecast.push({
        week: w,
        dateLabel: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        weightKg: clamped,
        bmi: Number((clamped / (hM * hM)).toFixed(1)),
        deltaKg: Number((clamped - weightKg).toFixed(1))
      });
    }
  }

  return {
    bmi,
    targetBmi,
    category,
    idealMinKg,
    idealMaxKg,
    idealMidKg,
    bmr,
    tdee,
    activity,
    goal,
    minSafeKcal,
    isClampedToSafeMin,
    targetKcal,
    actualDailyDelta,
    actualRateKgPerWeek,
    bodyFatPct,
    bodyFatMethod,
    fatMassKg,
    leanMassKg,
    whtr,
    whtrLabel,
    waterGoalMl,
    macros,
    mealPlan,
    diffKg,
    weeksToGoal,
    etaDateStr,
    weeklyForecast
  };
}

function classifyZoneLevel(fatPct, idealMax) {
  if (fatPct < idealMax * 0.65) {
    return { level: 'lean', label: 'Ít mỡ / Săn chắc', color: '#38bdf8', glow: 'rgba(56,189,248,0.65)', badge: 'bg-sky-500/20 text-sky-200 border-sky-400/45' };
  }
  if (fatPct <= idealMax) {
    return { level: 'ideal', label: 'Chuẩn đẹp', color: '#34d399', glow: 'rgba(52,211,153,0.65)', badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45' };
  }
  if (fatPct <= idealMax * 1.25) {
    return { level: 'mild', label: 'Hơi tích mỡ', color: '#fbbf24', glow: 'rgba(251,191,36,0.7)', badge: 'bg-amber-500/20 text-amber-200 border-amber-400/45' };
  }
  if (fatPct <= idealMax * 1.55) {
    return { level: 'moderate', label: 'Tích mỡ rõ', color: '#fb923c', glow: 'rgba(251,146,60,0.75)', badge: 'bg-orange-500/20 text-orange-200 border-orange-400/45' };
  }
  return { level: 'high', label: 'Tập trung mỡ cao', color: '#fb7185', glow: 'rgba(251,113,133,0.8)', badge: 'bg-rose-500/20 text-rose-200 border-rose-400/45' };
}

/**
 * Estimate 6-zone regional fat distribution based on gender physiology, total body fat %,
 * and optional tape measurements (neck, chest, waist, hip, arm, thigh).
 */
export function computeRegionalBodyFat(profile, metrics) {
  const isMale = profile.gender === 'male';
  const h = Math.max(120, Number(profile.heightCm) || 160);
  const bf = Number(metrics?.bodyFatPct) || 20;
  const totalFatKg = Number(metrics?.fatMassKg) || 10;

  // Baseline physiological distribution ratios (sum = 1.0)
  const share = isMale
    ? { neck: 0.06, chest: 0.16, waist: 0.34, hip: 0.14, arms: 0.11, thighs: 0.19 }
    : { neck: 0.05, chest: 0.14, waist: 0.24, hip: 0.22, arms: 0.11, thighs: 0.24 };

  // Ideal circumference midpoints proportional to height (cm)
  const ideal = isMale
    ? { neck: h * 0.215, chest: h * 0.56, waist: h * 0.45, hip: h * 0.53, arms: h * 0.195, thighs: h * 0.31 }
    : { neck: h * 0.195, chest: h * 0.53, waist: h * 0.42, hip: h * 0.56, arms: h * 0.165, thighs: h * 0.315 };

  const adjustPct = (baseMultiplier, measured, idealMid, idealMaxPct) => {
    let pct = bf * baseMultiplier;
    if (measured > 0 && idealMid > 0) {
      const ratio = measured / idealMid;
      pct = pct * 0.55 + (idealMaxPct * ratio) * 0.45;
    }
    return Math.max(3, Math.min(62, Number(pct.toFixed(1))));
  };

  const zones = [
    {
      id: 'neck',
      name: 'Mặt & Cổ',
      icon: '😊',
      measuredCm: Number(profile.neckCm) || 0,
      idealRange: `${Math.round(ideal.neck * 0.92)}–${Math.round(ideal.neck * 1.05)} cm`,
      idealMaxPct: isMale ? 15 : 21,
      fatPct: adjustPct(0.72, Number(profile.neckCm), ideal.neck, isMale ? 15 : 21),
      fatKg: Number((totalFatKg * share.neck).toFixed(2)),
      exercises: ['Bài tập nâng cằm (Chin Lifts) 15 lần × 3 hiệp', 'Xoay cổ thư giãn & Mewing giữ lưỡi đúng vị trí', 'Cardio nhẹ giảm giữ nước vùng mặt'],
      tip: 'Giảm muối & đồ ăn mặn buổi tối, uống đủ nước và ngủ đủ 7–8 tiếng giúp gọn mặt cực nhanh.'
    },
    {
      id: 'chest',
      name: 'Vai, Ngực & Lưng trên',
      icon: '💪',
      measuredCm: Number(profile.chestCm) || 0,
      idealRange: `${Math.round(ideal.chest * 0.94)}–${Math.round(ideal.chest * 1.06)} cm`,
      idealMaxPct: isMale ? 17 : 24,
      fatPct: adjustPct(isMale ? 0.95 : 0.88, Number(profile.chestCm), ideal.chest, isMale ? 17 : 24),
      fatKg: Number((totalFatKg * share.chest).toFixed(2)),
      exercises: ['Chống đẩy (Push-up) 10–15 lần × 3 hiệp', 'Superman giữ lưng trên 30 giây × 3 hiệp', 'Kéo dây kháng lực mở ngực (Band Pull-Apart)'],
      tip: 'Giữ thẳng lưng khi ngồi học/làm việc và bổ sung đủ đạm giúp vai ngực & lưng săn chắc rõ rệt.'
    },
    {
      id: 'waist',
      name: 'Bụng, Eo & Mỡ nội tạng',
      icon: '🎯',
      measuredCm: Number(profile.waistCm) || 0,
      idealRange: `${Math.round(ideal.waist * 0.90)}–${Math.round(ideal.waist * 1.06)} cm`,
      idealMaxPct: isMale ? 19 : 25,
      fatPct: adjustPct(isMale ? 1.28 : 1.08, Number(profile.waistCm), ideal.waist, isMale ? 19 : 25),
      fatKg: Number((totalFatKg * share.waist).toFixed(2)),
      exercises: ['Plank chuẩn 45–60 giây × 3 hiệp', 'Dead Bug / Đạp xe trên không 20 lần × 3 hiệp', 'Đi bộ nhanh hoặc HIIT 20–30 phút/ngày'],
      tip: 'Bụng là vùng nhạy cảm nhất với đường & stress. Hạn chế trà sữa/nước ngọt và ưu tiên chất xơ rau xanh.'
    },
    {
      id: 'arms',
      name: 'Bắp tay & Cánh tay',
      icon: '✨',
      measuredCm: Number(profile.armCm) || 0,
      idealRange: `${Math.round(ideal.arms * 0.92)}–${Math.round(ideal.arms * 1.08)} cm`,
      idealMaxPct: isMale ? 16 : 24,
      fatPct: adjustPct(isMale ? 0.82 : 0.96, Number(profile.armCm), ideal.arms, isMale ? 16 : 24),
      fatKg: Number((totalFatKg * share.arms).toFixed(2)),
      exercises: ['Tricep Dips với ghế 12 lần × 3 hiệp', 'Xoay tay vòng tròn (Arm Circles) 60 giây', 'Nâng tạ nhẹ / chai nước 15 lần × 3 hiệp'],
      tip: 'Kết hợp thâm hụt calo toàn thân cùng tập cơ tay sau (triceps) giúp bắp tay thon gọn, không bị chảy xệ.'
    },
    {
      id: 'hip',
      name: 'Hông, Mông & Eo dưới',
      icon: '🍑',
      measuredCm: Number(profile.hipCm) || 0,
      idealRange: `${Math.round(ideal.hip * 0.94)}–${Math.round(ideal.hip * 1.06)} cm`,
      idealMaxPct: isMale ? 18 : 28,
      fatPct: adjustPct(isMale ? 0.92 : 1.22, Number(profile.hipCm), ideal.hip, isMale ? 18 : 28),
      fatKg: Number((totalFatKg * share.hip).toFixed(2)),
      exercises: ['Glute Bridge (Nâng hông) 15 lần × 3 hiệp', 'Donkey Kicks 15 lần mỗi chân', 'Squat chuẩn 15 lần × 3 hiệp'],
      tip: 'Đứng dậy đi lại 3–5 phút mỗi 1 giờ ngồi để tránh tích mỡ hông đùi và tăng tuần hoàn.'
    },
    {
      id: 'thighs',
      name: 'Đùi & Bắp chân',
      icon: '🦵',
      measuredCm: Number(profile.thighCm) || 0,
      idealRange: `${Math.round(ideal.thighs * 0.92)}–${Math.round(ideal.thighs * 1.06)} cm`,
      idealMaxPct: isMale ? 17 : 27,
      fatPct: adjustPct(isMale ? 0.86 : 1.18, Number(profile.thighCm), ideal.thighs, isMale ? 17 : 27),
      fatKg: Number((totalFatKg * share.thighs).toFixed(2)),
      exercises: ['Lunges chùng chân 12 lần mỗi bên × 3 hiệp', 'Sumo Squat ép đùi trong 15 lần × 3 hiệp', 'Giãn cơ chân & nâng chân sau khi tập'],
      tip: 'Uống nhiều nước, đạp xe/đi bộ đều đặn và giãn cơ 5 phút mỗi tối giúp đùi thon gọn, săn chắc.'
    }
  ];

  const enriched = zones.map((z) => ({
    ...z,
    ...classifyZoneLevel(z.fatPct, z.idealMaxPct),
    sharePct: Math.round(share[z.id] * 100)
  }));

  const topFocusZone = [...enriched].sort((a, b) => (b.fatPct / b.idealMaxPct) - (a.fatPct / a.idealMaxPct))[0];
  return { zones: enriched, topFocusZone };
}
