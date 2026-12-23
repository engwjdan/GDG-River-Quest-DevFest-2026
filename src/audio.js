// Audio manager with autoplay-safe unlock, retry-on-gesture, and observable playback errors.
const AUDIO_STORAGE_KEY = 'gdg_river_quest_audio_v1';

export function createAudioManager() {
  let settings = { musicOn: true, sfxOn: true, musicVol: 0.55, sfxVol: 0.75, muted: false };
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw) settings = { ...settings, ...JSON.parse(raw) };
  } catch (_) {}
  settings.musicVol = Math.max(0, Math.min(1, Number(settings.musicVol) || 0));
  settings.sfxVol = Math.max(0, Math.min(1, Number(settings.sfxVol) || 0));

  let unlocked = false, currentBgmId = null, currentBgmEl = null, lastError = null;
  const cache = new Map();
  function save() { try { localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings)); } catch (_) {} }
  function getUrl(id) {
    try { const a = window.lib && window.lib.getAsset ? window.lib.getAsset(id) : null; return a && a.url ? a.url : ''; }
    catch (_) { return ''; }
  }
  function reportError(error, id) {
    lastError = { id, message: error && error.message ? error.message : String(error || 'تعذر تشغيل الصوت') };
    return false;
  }
  function startCurrentMusic() {
    if (!currentBgmEl) return Promise.resolve(false);
    if (settings.muted || !settings.musicOn || settings.musicVol <= 0) {
      currentBgmEl.pause(); currentBgmEl.volume = 0; return Promise.resolve(true);
    }
    currentBgmEl.volume = settings.musicVol;
    if (!unlocked) return Promise.resolve(false);
    try {
      const result = currentBgmEl.play();
      return result && typeof result.then === 'function'
        ? result.then(() => { lastError = null; return true; }).catch(err => reportError(err, currentBgmId))
        : Promise.resolve(true);
    } catch (err) { return Promise.resolve(reportError(err, currentBgmId)); }
  }
  function unlock() {
    unlocked = true;
    return startCurrentMusic();
  }
  const onGesture = () => { if (!unlocked) unlock(); else if (currentBgmEl && currentBgmEl.paused) startCurrentMusic(); };
  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  function playMusic(id, loop = true) {
    if (currentBgmId === id && currentBgmEl) return startCurrentMusic();
    if (currentBgmEl) { currentBgmEl.pause(); currentBgmEl.currentTime = 0; }
    currentBgmId = id;
    const url = getUrl(id);
    if (!url) { lastError = { id, message: 'لم يتم العثور على ملف الصوت أو رابطه.' }; return Promise.resolve(false); }
    let el = cache.get(id);
    if (!el) {
      el = new Audio(url); el.preload = 'auto'; el.crossOrigin = 'anonymous';
      el.addEventListener('error', () => reportError(el.error || 'خطأ في تحميل الملف', id));
      cache.set(id, el);
    }
    el.loop = loop; currentBgmEl = el;
    return startCurrentMusic();
  }
  function playSfx(id) {
    if (!unlocked || settings.muted || !settings.sfxOn || settings.sfxVol <= 0) return Promise.resolve(false);
    const url = getUrl(id);
    if (!url) { lastError = { id, message: 'لم يتم العثور على ملف المؤثر الصوتي.' }; return Promise.resolve(false); }
    try {
      const el = new Audio(url); el.crossOrigin = 'anonymous'; el.volume = settings.sfxVol;
      const result = el.play();
      return result && typeof result.then === 'function'
        ? result.then(() => true).catch(err => reportError(err, id))
        : Promise.resolve(true);
    } catch (err) { return Promise.resolve(reportError(err, id)); }
  }
  function applySettings() { if (settings.muted || !settings.musicOn) { if (currentBgmEl) currentBgmEl.pause(); } else startCurrentMusic(); }
  return {
    getSettings: () => ({ ...settings }),
    getLastError: () => lastError ? { ...lastError } : null,
    setMusicOn(v) { settings.musicOn = Boolean(v); save(); applySettings(); },
    setSfxOn(v) { settings.sfxOn = Boolean(v); save(); },
    setMusicVol(v) { settings.musicVol = Math.max(0, Math.min(1, Number(v) || 0)); save(); applySettings(); },
    setSfxVol(v) { settings.sfxVol = Math.max(0, Math.min(1, Number(v) || 0)); save(); },
    toggleMute() { settings.muted = !settings.muted; save(); applySettings(); return settings.muted; },
    unlock, playMusic, playSfx,
    destroy() {
      window.removeEventListener('pointerdown', onGesture); window.removeEventListener('keydown', onGesture);
      for (const el of cache.values()) { el.pause(); el.currentTime = 0; }
      cache.clear(); currentBgmEl = null;
    },
  };
}
