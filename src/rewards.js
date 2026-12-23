// Pure reward system: characters/skins, achievements, badges, and profile state helpers.

export const CHARACTER_SKINS = [
  {
    id: 'explorer',
    name: 'المستكشف الكلاسيكي',
    role: 'مغامر النهر',
    unlockHint: 'متاح من البداية',
    costCoins: 0,
    colors: { shirt: 0xe6dcc3, pants: 0x2e7d78, hair: 0x5a3825, lens: 0x52b788, accent: 0x38bdf8, pack: 0x7d4c2a },
    swatch: '#2e7d78',
  },
  {
    id: 'devfest_blue',
    name: 'مطور DevFest',
    role: 'مهندس سحابي',
    unlockHint: 'متاح من البداية',
    costCoins: 0,
    colors: { shirt: 0x4285f4, pants: 0x1e293b, hair: 0x2b1d12, lens: 0xfbbc04, accent: 0xea4335, pack: 0x1d4ed8 },
    swatch: '#4285f4',
  },
  {
    id: 'alaqsa_emerald',
    name: 'حارس الأقصى',
    role: 'بطل الجامعة',
    unlockHint: 'متاح من البداية',
    costCoins: 0,
    colors: { shirt: 0xf8fafc, pants: 0x007a3d, hair: 0x1c1917, lens: 0x34a853, accent: 0xce1126, pack: 0x166534 },
    swatch: '#007a3d',
  },
  {
    id: 'cyber_gold',
    name: 'الرائد الذهبي',
    role: 'زي قابل للفتح',
    unlockHint: 'افتحه بـ 50 عملة ذهبية',
    costCoins: 50,
    colors: { shirt: 0xf59e0b, pants: 0x312e81, hair: 0x451a03, lens: 0x38bdf8, accent: 0xfde047, pack: 0xb45309 },
    swatch: '#f59e0b',
  },
  {
    id: 'crimson_coder',
    name: 'مبرمج النخبة',
    role: 'زي قابل للفتح',
    unlockHint: 'افتحه بـ 100 عملة ذهبية',
    costCoins: 100,
    colors: { shirt: 0xdc2626, pants: 0x0f172a, hair: 0x27272a, lens: 0x22d3ee, accent: 0xfacc15, pack: 0x991b1b },
    swatch: '#dc2626',
  },
];

export const ACHIEVEMENTS = [
  { id: 'first_crossing', title: 'العبور الأول', desc: 'أكمل المرحلة الأولى بنجاح', icon: '🌊', badge: 'مستكشف النهر' },
  { id: 'smart_explorer', title: 'المستكشف الذكي', desc: 'أجب عن 5 أسئلة تقنية بشكل صحيح', icon: '🧠', badge: 'عقل تقني' },
  { id: 'treasure_hunter', title: 'صياد الكنوز', desc: 'افتح 3 صناديق كنز خلال المغامرة', icon: '💎', badge: 'باحث الكنوز' },
  { id: 'fast_thinker', title: 'سريع البديهة', desc: 'أجب عن سؤال في أقل من 6 ثوانٍ', icon: '⚡', badge: 'برق البرمجة' },
  { id: 'code_master', title: 'سيد الكود', desc: 'اجمع 300 نقطة أو أكثر', icon: '💻', badge: 'سيد الكود' },
  { id: 'river_champion', title: 'بطل النهر', desc: 'أكمل المراحل الثلاث ووصل لجامعة الأقصى', icon: '🏆', badge: 'بطل DevFest 2026' },
];

export function createDefaultProfile() {
  return {
    nickname: '',
    skinId: 'explorer',
    unlockedSkins: ['explorer', 'devfest_blue', 'alaqsa_emerald'],
    coins: 0,
    stars: 0,
    chestsOpened: 0,
    correctAnswers: 0,
    bestScore: 0,
    highestStage: 1,
    fastAnswer: false,
    wonGame: false,
    achievements: [],
  };
}

export function evaluateAchievements(profile, runStats = {}) {
  const earned = new Set(profile.achievements || []);
  const newlyUnlocked = [];
  const grant = (id) => {
    if (!earned.has(id)) {
      earned.add(id);
      const a = ACHIEVEMENTS.find(x => x.id === id);
      if (a) newlyUnlocked.push(a);
    }
  };

  if ((profile.highestStage || 1) >= 2 || runStats.completedStage1) grant('first_crossing');
  if ((profile.correctAnswers || 0) >= 5) grant('smart_explorer');
  if ((profile.chestsOpened || 0) >= 3) grant('treasure_hunter');
  if (profile.fastAnswer || runStats.fastAnswer) grant('fast_thinker');
  if ((profile.bestScore || 0) >= 300 || (runStats.score || 0) >= 300) grant('code_master');
  if (profile.wonGame || runStats.wonGame) grant('river_champion');

  return { achievements: [...earned], newlyUnlocked };
}

export function getSkinById(id) {
  return CHARACTER_SKINS.find(s => s.id === id) || CHARACTER_SKINS[0];
}

export function tryUnlockSkin(profile, skinId) {
  const skin = CHARACTER_SKINS.find(s => s.id === skinId);
  if (!skin) return false;
  if (profile.unlockedSkins.includes(skinId)) return true;
  if (profile.coins >= skin.costCoins) {
    profile.coins -= skin.costCoins;
    profile.unlockedSkins.push(skinId);
    profile.skinId = skinId;
    return true;
  }
  return false;
}
