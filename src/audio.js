
const AUDIO_STORAGE_KEY = 'gdg_river_quest_audio_v1';

const AUDIO_FILES = {
  bgm_welcome: 'b5598e7325df461b85b922401d4c3c3c',
  bgm_stage1: '7402a0638df74db8a4ca67d36f08e0a6',
  bgm_stage2: '0dba8a7cc5424a34918db19b3eed6bf9',
  bgm_stage3: '65bfa96ac78548f9868cda15e45d5e2f',
  bgm_victory: 'dbe94d90b2634378af13f9e96287cda5',
  sfx_jump: 'b5e803fb4e1742668453d230e7d89ab2',
  sfx_land: 'abc984888ac2430f884027748a771740',
  sfx_coin: '21072968b26b4e06bf10d2a771054601',
  sfx_star: '5cf3c715e7e24fb6a9aa5dce5cd59f5e',
  sfx_chest: '8af6a0d6ab4e42d1acd8c11377b4a9aa',
  sfx_correct: 'eba917d355114de3b1440f7ef2b9f193',
  sfx_wrong: '6789e65695af49c3a5148fc0c476949f',
  sfx_unlock: '0dab17ee78864039a0d670695f99fc65',
  sfx_splash: '05f80f99e6f9467687b8fd1cba409b36',
  sfx_stage_clear: 'ce0aeaa33b01436aa01b4237025012ee',
};

const audioProbe = document.createElement('audio');
const USE_OGG = Boolean(
  audioProbe.canPlayType &&
  audioProbe.canPlayType('audio/ogg; codecs="vorbis"')
);

function getUrl(id) {
  const file = AUDIO_FILES[id];
  if (!file) return '';

  const extension = USE_OGG ? 'ogg' : 'mp3';

  return new URL(
    `../assets/${file}.${extension}`,
    import.meta.url
  ).href;
}

export function createAudioManager() {
  let settings = {
    musicOn: true,
    sfxOn: true,
    musicVol: 0.55,
    sfxVol: 0.75,
    muted: false,
  };

  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw) settings = { ...settings, ...JSON.parse(raw) };
  } catch (_) {}

  settings.musicVol = Math.max(0, Math.min(1, Number(settings.musicVol) || 0));
  settings.sfxVol = Math.max(0, Math.min(1, Number(settings.sfxVol) || 0));

  let unlocked = false;
  let currentBgmId = null;
  let currentBgmEl = null;
  let lastError = null;

  const cache = new Map();

  function save() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  function reportError(error, id) {
    lastError = {
      id,
      message: error?.message || String(error || 'تعذر تشغيل الصوت'),
    };
    return false;
  }

  function startCurrentMusic() {
    if (!currentBgmEl) return Promise.resolve(false);

    if (settings.muted || !settings.musicOn || settings.musicVol <= 0) {
      currentBgmEl.pause();
      currentBgmEl.volume = 0;
      return Promise.resolve(true);
    }

    currentBgmEl.volume = settings.musicVol;

    if (!unlocked) return Promise.resolve(false);

    try {
      const result = currentBgmEl.play();

      return result?.then
        ? result.then(() => {
            lastError = null;
            return true;
          }).catch(err => reportError(err, currentBgmId))
        : Promise.resolve(true);
    } catch (err) {
      return Promise.resolve(reportError(err, currentBgmId));
    }
  }

  function unlock() {
    unlocked = true;
    return startCurrentMusic();
  }

  const onGesture = () => {
    if (!unlocked) unlock();
    else if (currentBgmEl?.paused) startCurrentMusic();
  };

  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  function playMusic(id, loop = true) {
    if (currentBgmId === id && currentBgmEl) {
      return startCurrentMusic();
    }

    if (currentBgmEl) {
      currentBgmEl.pause();
      currentBgmEl.currentTime = 0;
    }

    currentBgmId = id;

    const url = getUrl(id);

    if (!url) {
      lastError = { id, message: 'لم يتم العثور على ملف الموسيقى.' };
      return Promise.resolve(false);
    }

    let el = cache.get(id);

    if (!el) {
      el = new Audio(url);
      el.preload = 'auto';

      el.addEventListener('error', () => {
        reportError(el.error || 'خطأ في تحميل الملف', id);
      });

      cache.set(id, el);
    }

    el.loop = loop;
    currentBgmEl = el;

    return startCurrentMusic();
  }

  function playSfx(id) {
    if (!unlocked || settings.muted || !settings.sfxOn || settings.sfxVol <= 0) {
      return Promise.resolve(false);
    }

    const url = getUrl(id);

    if (!url) {
      lastError = { id, message: 'لم يتم العثور على ملف المؤثر الصوتي.' };
      return Promise.resolve(false);
    }

    try {
      const el = new Audio(url);
      el.volume = settings.sfxVol;

      const result = el.play();

      return result?.then
        ? result.then(() => true).catch(err => reportError(err, id))
        : Promise.resolve(true);
    } catch (err) {
      return Promise.resolve(reportError(err, id));
    }
  }

  function applySettings() {
    if (settings.muted || !settings.musicOn) {
      if (currentBgmEl) currentBgmEl.pause();
    } else {
      startCurrentMusic();
    }
  }

  return {
    getSettings: () => ({ ...settings }),

    getLastError: () => lastError ? { ...lastError } : null,

    setMusicOn(v) {
      settings.musicOn = Boolean(v);
      save();
      applySettings();
    },

    setSfxOn(v) {
      settings.sfxOn = Boolean(v);
      save();
    },

    setMusicVol(v) {
      settings.musicVol = Math.max(0, Math.min(1, Number(v) || 0));
      save();
      applySettings();
    },

    setSfxVol(v) {
      settings.sfxVol = Math.max(0, Math.min(1, Number(v) || 0));
      save();
    },

    toggleMute() {
      settings.muted = !settings.muted;
      save();
      applySettings();
      return settings.muted;
    },

    unlock,
    playMusic,
    playSfx,

    destroy() {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);

      for (const el of cache.values()) {
        el.pause();
        el.currentTime = 0;
      }

      cache.clear();
      currentBgmEl = null;
    },
  };
}

