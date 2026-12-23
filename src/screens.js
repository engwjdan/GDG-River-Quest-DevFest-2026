// Arabic RTL UI screens, HUD, Question Popup, Pause, Profile, Achievements,
// Global Leaderboard, DevFest Projector Mode, Audio Settings, Game-Over & Victory Celebration.
import { CHARACTER_SKINS, ACHIEVEMENTS, tryUnlockSkin } from './rewards.js';
import { getCompetitionStatusInfo, formatCountdown } from './competition.js';

const CSS = `
.rq-wrap{position:absolute;inset:0;direction:rtl;font-family:'Cairo','Tajawal',system-ui,sans-serif;color:#f8fafc;pointer-events:none;z-index:10}
.rq-screen{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;background:linear-gradient(180deg,rgba(15,23,42,.82),rgba(15,23,42,.92));backdrop-filter:blur(10px);pointer-events:auto;overflow-y:auto}
.rq-card{width:100%;max-width:580px;background:rgba(30,41,59,.88);border:1px solid rgba(255,255,255,.16);border-radius:28px;padding:26px;box-shadow:0 20px 50px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:16px}
.rq-title{font-size:34px;font-weight:800;margin:0;text-align:center;color:#fff}
.rq-sub{font-size:19px;color:#cbd5e1;margin:0;text-align:center}
.rq-btn{min-height:60px;border:none;border-radius:18px;font:700 22px/1.2 inherit;color:#fff;cursor:pointer;padding:14px 22px;transition:transform .12s;display:flex;align-items:center;justify-content:center;gap:10px}
.rq-btn:active{transform:scale(.96)}
.rq-primary{background:linear-gradient(135deg,#4285f4,#2563eb);box-shadow:0 8px 22px rgba(37,99,235,.4)}
.rq-green{background:linear-gradient(135deg,#34a853,#16a34a)}
.rq-gold{background:linear-gradient(135deg,#f59e0b,#d97706)}
.rq-ghost{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2)}
.rq-danger{background:linear-gradient(135deg,#ef4444,#b91c1c)}
.rq-row{display:flex;gap:12px;flex-wrap:wrap}
.rq-row>*{flex:1;min-width:140px}
.rq-input{width:100%;box-sizing:border-box;padding:16px 18px;border-radius:16px;border:2px solid rgba(255,255,255,.22);background:rgba(15,23,42,.8);color:#fff;font:700 22px inherit;text-align:center;outline:none}
.rq-input:focus{border-color:#38bdf8}
.rq-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.rq-item{background:rgba(15,23,42,.65);border:2px solid rgba(255,255,255,.12);border-radius:18px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;cursor:pointer}
.rq-item.active{border-color:#38bdf8;background:rgba(14,165,233,.2)}
.rq-hud{position:absolute;top:14px;left:14px;right:14px;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none}
.rq-pill{pointer-events:auto;background:rgba(15,23,42,.74);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:8px 14px;font:700 18px inherit;display:flex;align-items:center;gap:10px;white-space:nowrap}
.rq-pause-btn{pointer-events:auto;width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(15,23,42,.8);color:#fff;font-size:22px;cursor:pointer}
.rq-toast{position:absolute;top:86px;left:50%;transform:translateX(-50%);background:rgba(16,185,129,.92);color:#fff;padding:10px 22px;border-radius:999px;font:700 20px inherit;box-shadow:0 8px 24px rgba(0,0,0,.3);pointer-events:none;transition:opacity .3s}
.rq-choice{min-height:58px;border:2px solid rgba(255,255,255,.18);border-radius:16px;background:rgba(15,23,42,.75);color:#fff;font:600 20px/1.3 inherit;padding:12px 16px;text-align:right;cursor:pointer}
.rq-choice.ok{background:rgba(22,163,74,.85);border-color:#4ade80}
.rq-choice.bad{background:rgba(220,38,38,.85);border-color:#f87171}
.rq-confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.rq-lb-row{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:16px;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.12);transition:transform .3s ease,background .3s ease}
.rq-lb-row.r1{background:linear-gradient(135deg,rgba(234,179,8,.28),rgba(15,23,42,.85));border-color:#facc15}
.rq-lb-row.r2{background:linear-gradient(135deg,rgba(148,163,184,.26),rgba(15,23,42,.85));border-color:#cbd5e1}
.rq-lb-row.r3{background:linear-gradient(135deg,rgba(217,119,6,.26),rgba(15,23,42,.85));border-color:#f59e0b}
.rq-switch{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:16px;background:rgba(15,23,42,.65);border:1px solid rgba(255,255,255,.12);font-size:19px;font-weight:700}
.rq-slider{width:100%;accent-color:#38bdf8;height:10px;cursor:pointer}
`;

export function createScreens(root, actions) {
  const style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'rq-wrap';
  root.appendChild(wrap);

 const gdgUrl = new URL('../assets/44dfa3f28cf747dea77426d1e48d9a72.webp', import.meta.url).href;
const dfUrl = new URL('../assets/7aaa0428c5204d6dbd3cdc9c788ea1c8.webp', import.meta.url).href;

  let toastTimer = null;

  function showToast(text, color = 'rgba(16,185,129,.92)') {
    const old = wrap.querySelector('.rq-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'rq-toast';
    t.style.background = color;
    t.textContent = text;
    wrap.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 2200);
  }

  function clearScreen() {
    wrap.innerHTML = '';
  }

  function showWelcome(profile, compState = {}) {
    clearScreen();
    const stInfo = getCompetitionStatusInfo(compState.status || 'active');
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <div style="display:flex;justify-content:center;align-items:center;gap:16px;background:#fff;border-radius:20px;padding:12px 18px">
          ${gdgUrl ? `<img crossorigin="anonymous" src="${gdgUrl}" style="height:40px;width:auto" alt="GDG">` : ''}
          ${dfUrl ? `<img crossorigin="anonymous" src="${dfUrl}" style="height:44px;width:auto" alt="DevFest">` : ''}
        </div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
          <span style="padding:4px 12px;border-radius:999px;font-size:14px;font-weight:700;background:rgba(15,23,42,.8);border:1px solid ${stInfo.color};color:${stInfo.color}">● ${stInfo.text}</span>
          <span style="padding:4px 12px;border-radius:999px;font-size:14px;font-weight:700;background:rgba(15,23,42,.8);border:1px solid rgba(255,255,255,.2);color:#cbd5e1">${compState.synced ? '☁️ متزامن سحابياً' : '📱 حفظ محلي'}</span>
        </div>
        <h1 class="rq-title">مغامرة عبور النهر 🌊</h1>
        <p class="rq-sub">GDG on Campus – جامعة الأقصى • DevFest 2026</p>
        ${profile.nickname ? `<p class="rq-sub" style="color:#38bdf8;font-weight:700">أهلاً يا ${profile.nickname}!</p>` : ''}
        <button class="rq-btn rq-primary" id="btnStart">ابدأ المغامرة 🚀</button>
        <div class="rq-row">
          <button class="rq-btn rq-green" id="btnStages">المراحل 🗺️</button>
          <button class="rq-btn rq-gold" id="btnLB">المتصدرون 🏆</button>
          <button class="rq-btn rq-ghost" id="btnProj">وضع العرض 📽️</button>
        </div>
        <div class="rq-row">
          <button class="rq-btn rq-ghost" id="btnChars">الشخصيات 🎨</button>
          <button class="rq-btn rq-ghost" id="btnProfile">ملفي 👤</button>
        </div>
        <div class="rq-row">
          <button class="rq-btn rq-ghost" id="btnAch">الإنجازات 🎖️</button>
          <button class="rq-btn rq-ghost" id="btnAudio">الصوت 🔊</button>
          <button class="rq-btn rq-ghost" id="btnHelp">التعليمات ❓</button>
        </div>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnStart').onclick = () => actions.onStartFlow();
    scr.querySelector('#btnStages').onclick = () => actions.onOpenStageSelect();
    scr.querySelector('#btnLB').onclick = () => actions.onOpenLeaderboard();
    scr.querySelector('#btnProj').onclick = () => actions.onOpenProjector();
    scr.querySelector('#btnChars').onclick = () => actions.onOpenCharacters();
    scr.querySelector('#btnProfile').onclick = () => actions.onOpenProfile();
    scr.querySelector('#btnAch').onclick = () => actions.onOpenAchievements();
    scr.querySelector('#btnAudio').onclick = () => actions.onOpenAudio();
    scr.querySelector('#btnHelp').onclick = () => actions.onOpenHelp();
  }

  function showStageSelect(profile, onSelectStage) {
    clearScreen();
    const highest = profile.highestStage || 1;
    const list = [
      { num: 1, title: 'المرحلة 1: البداية', desc: 'نهر هادئ ومنصات واسعة', icon: '🌊' },
      { num: 2, title: 'المرحلة 2: التحدي', desc: 'منصات متحركة وعوائق', icon: '🌉' },
      { num: 3, title: 'المرحلة 3: العبور الأخير', desc: 'منصات تنهار ومكافآت خاصة', icon: '🏛️' },
    ];
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">اختيار المرحلة 🗺️</h2>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${list.map(s => {
            const unlocked = highest >= s.num;
            return `<button class="rq-btn ${unlocked ? 'rq-primary' : 'rq-ghost'}" data-st="${s.num}" ${unlocked ? '' : 'disabled style="opacity:0.5;cursor:not-allowed"'}>
              <span style="font-size:26px">${s.icon}</span>
              <span style="flex:1;text-align:right">
                <div>${s.title} ${unlocked ? '' : '🔒'}</div>
                <div style="font-size:14px;font-weight:500;opacity:0.85">${s.desc}</div>
              </span>
            </button>`;
          }).join('')}
        </div>
        <button class="rq-btn rq-ghost" id="btnBack">رجوع ⬅</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelectorAll('[data-st]').forEach(btn => {
      btn.onclick = () => onSelectStage(Number(btn.dataset.st));
    });
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showRegister(profile) {
    clearScreen();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <div style="display:flex;justify-content:center;align-items:center;gap:16px;background:#fff;border-radius:20px;padding:12px 18px">
          <img src="${gdgUrl}" style="height:40px;width:auto" alt="GDG">
          <img src="${dfUrl}" style="height:44px;width:auto" alt="DevFest">
        </div>
        <h2 class="rq-title">تسجيل اللاعب</h2>
        <p class="rq-sub">أدخل اسمك أو لقبك للمنافسة في الحدث</p>
        <input class="rq-input" id="nickInput" maxlength="24" placeholder="مثال: بطل الكود" value="${profile.nickname || ''}">
        <button class="rq-btn rq-primary" id="btnNext">التالي: اختيار الشخصية ➡</button>
        <button class="rq-btn rq-ghost" id="btnBack">رجوع</button>
      </div>`;
    wrap.appendChild(scr);
    const inp = scr.querySelector('#nickInput');
    scr.querySelector('#btnNext').onclick = () => {
      const name = inp.value.trim() || 'مغامر الأقصى';
      actions.onSaveNickname(name);
    };
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showCharacters(profile, fromPlayFlow = false) {
    clearScreen();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    const items = CHARACTER_SKINS.map(s => {
      const unlocked = profile.unlockedSkins.includes(s.id);
      const active = profile.skinId === s.id;
      return `
        <div class="rq-item ${active ? 'active' : ''}" data-id="${s.id}">
          <div style="width:48px;height:48px;border-radius:50%;background:${s.swatch};border:3px solid #fff"></div>
          <div style="font-weight:800;font-size:18px">${s.name}</div>
          <div style="font-size:14px;color:#94a3b8">${unlocked ? s.role : `🔒 ${s.costCoins} عملة`}</div>
        </div>`;
    }).join('');
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">اختر شخصيتك</h2>
        <p class="rq-sub">رصيدك الحالي: 🪙 ${profile.coins} عملة ذهبية</p>
        <div class="rq-grid">${items}</div>
        <button class="rq-btn rq-green" id="btnGo">${fromPlayFlow ? 'انطلق للعب! 🎮' : 'حفظ وعودة ✔'}</button>
        <button class="rq-btn rq-ghost" id="btnBack">رجوع</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelectorAll('.rq-item').forEach(el => {
      el.onclick = () => {
        const id = el.dataset.id;
        if (profile.unlockedSkins.includes(id)) {
          actions.onSelectSkin(id);
          showCharacters(profile, fromPlayFlow);
        } else if (tryUnlockSkin(profile, id)) {
          actions.onSelectSkin(id);
          showToast('🎉 تم فتح زي جديد!');
          showCharacters(profile, fromPlayFlow);
        } else {
          showToast('تحتاج لمزيد من العملات الذهبية 🪙', 'rgba(239,68,68,.92)');
        }
      };
    });
    scr.querySelector('#btnGo').onclick = () => fromPlayFlow ? actions.onLaunchStage(1) : actions.onBackHome();
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showHelp() {
    clearScreen();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">طريقة اللعب</h2>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:19px;line-height:1.6">
          <div>🕹️ <b>الحركة:</b> عصا التحكم أسفل اليسار أو مفاتيح WASD / الأسهم.</div>
          <div>▲ <b>القفز:</b> الزر الأزرق أسفل اليمين أو مفتاح Space.</div>
          <div>🌉 <b>الجسور المغلقة:</b> أجب عن السؤال التقني لفتح الجسر والعبور!</div>
          <div>🪙 <b>المكافآت:</b> اجمع العملات والنجوم وافتح صناديق الكنز لزيادة نقاطك وفتح أزياء جديدة.</div>
          <div>🛡️ <b>القدرات:</b> التقط الدرع للحماية من العوائق، والبرق ⚡ لمضاعفة النقاط!</div>
          <div>🏁 <b>الهدف:</b> اعبر المراحل الثلاث للوصول إلى الضفة الأخرى بأمان!</div>
        </div>
        <button class="rq-btn rq-primary" id="btnBack">فهمت! ⬅</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showProfile(profile) {
    clearScreen();
    const earned = ACHIEVEMENTS.filter(a => (profile.achievements || []).includes(a.id));
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">ملف اللاعب 👤</h2>
        <p class="rq-sub" style="font-size:24px;color:#38bdf8;font-weight:800">${profile.nickname || 'مغامر الأقصى'}</p>
        <div class="rq-grid">
          <div class="rq-item"><div>🏆 أفضل نتيجة</div><b>${profile.bestScore}</b></div>
          <div class="rq-item"><div>🪙 العملات</div><b>${profile.coins}</b></div>
          <div class="rq-item"><div>⭐ النجوم</div><b>${profile.stars}</b></div>
          <div class="rq-item"><div>💎 الصناديق</div><b>${profile.chestsOpened}</b></div>
        </div>
        <div style="font-weight:700;font-size:18px">الشارات المكتسبة (${earned.length}/${ACHIEVEMENTS.length}):</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${earned.length ? earned.map(a => `<span style="background:rgba(56,189,248,.2);border:1px solid #38bdf8;padding:6px 12px;border-radius:999px;font-size:15px">${a.icon} ${a.badge}</span>`).join('') : '<span style="color:#94a3b8">لم تكتسب شارات بعد</span>'}
        </div>
        <button class="rq-btn rq-primary" id="btnBack">عودة للقائمة</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showAchievements(profile) {
    clearScreen();
    const set = new Set(profile.achievements || []);
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">الإنجازات 🏆</h2>
        <div style="display:flex;flex-direction:column;gap:10px;max-height:540px;overflow-y:auto">
          ${ACHIEVEMENTS.map(a => {
            const ok = set.has(a.id);
            return `<div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:${ok ? 'rgba(22,163,74,.22)' : 'rgba(15,23,42,.6)'};border:1px solid ${ok ? '#4ade80' : 'rgba(255,255,255,.12)'}">
              <div style="font-size:32px">${a.icon}</div>
              <div style="flex:1">
                <div style="font-weight:800;font-size:18px">${a.title} ${ok ? '✔' : '🔒'}</div>
                <div style="font-size:14px;color:#cbd5e1">${a.desc}</div>
              </div>
            </div>`;
          }).join('')}
        </div>
        <button class="rq-btn rq-primary" id="btnBack">عودة</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  let hudRefs = null;
  function showHUD(state) {
    clearScreen();
    const hud = document.createElement('div');
    hud.className = 'rq-hud';
    hud.innerHTML = `
      <div class="rq-pill">
        <span id="hLives">❤️❤️❤️</span>
        <span id="hScore">🏆 0</span>
        <span id="hCoins">🪙 0</span>
        <span id="hStars">⭐ 0</span>
        <span id="hBuffs" style="color:#38bdf8"></span>
      </div>
      <div class="rq-pill" id="hStage">المرحلة 1 <span id="hTime" style="color:#38bdf8">00:00</span></div>
      <div class="rq-pill" id="hClues" style="color:#fde68a">🗝️ الأدلة 0/5</div>
      <button class="rq-pause-btn" id="btnPause" aria-label="إيقاف مؤقت">⏸</button>`;
    wrap.appendChild(hud);
    hud.querySelector('#btnPause').onclick = () => actions.onPause();
    hudRefs = {
      lives: hud.querySelector('#hLives'),
      score: hud.querySelector('#hScore'),
      coins: hud.querySelector('#hCoins'),
      stars: hud.querySelector('#hStars'),
      buffs: hud.querySelector('#hBuffs'),
      stage: hud.querySelector('#hStage'),
      clues: hud.querySelector('#hClues'),
    };
    updateHUD(state);
  }

  function updateHUD(state) {
    if (!hudRefs) return;
    hudRefs.lives.textContent = '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, 3 - state.lives));
    hudRefs.score.textContent = `🏆 ${state.score}`;
    hudRefs.coins.textContent = `🪙 ${state.coins}`;
    hudRefs.stars.textContent = `⭐ ${state.stars}`;
    const b = [];
    if (state.hasShield) b.push('🛡️');
    if ((state.doubleTimer || 0) > 0) b.push(`⚡${Math.ceil(state.doubleTimer)}ث`);
    hudRefs.buffs.textContent = b.join(' ');
    hudRefs.stage.innerHTML = `المرحلة ${state.stage}/3 <span style="color:#38bdf8">${formatCountdown(state.stageElapsed || 0)}</span>`;
    if (hudRefs.clues) hudRefs.clues.textContent = `🗝️ الأدلة ${state.storyProgress || 0}/${state.storyTotal || 5}`;
  }

  function showQuestion(qObj, titleLabel, onDone) {
    const startMs = performance.now();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <div style="text-align:center;color:#38bdf8;font-weight:800;font-size:18px">${titleLabel}</div>
        <h2 class="rq-title" style="font-size:25px;line-height:1.4">${qObj.q}</h2>
        <div id="qChoices" style="display:flex;flex-direction:column;gap:10px"></div>
        <div id="qExp" style="display:none;padding:12px;border-radius:14px;background:rgba(15,23,42,.75);font-size:17px;line-height:1.5"></div>
        <button class="rq-btn rq-primary" id="qCont" style="display:none">متابعة ⬅</button>
      </div>`;
    wrap.appendChild(scr);

    const choicesBox = scr.querySelector('#qChoices');
    const expBox = scr.querySelector('#qExp');
    const contBtn = scr.querySelector('#qCont');
    let answered = false;

    qObj.choices.forEach((txt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'rq-choice';
      btn.textContent = txt;
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = idx === qObj.correct;
        const elapsedSec = (performance.now() - startMs) / 1000;
        btn.classList.add(ok ? 'ok' : 'bad');
        if (!ok) choicesBox.children[qObj.correct].classList.add('ok');
        expBox.style.display = 'block';
        expBox.innerHTML = `<b>${ok ? '✅ إجابة صحيحة!' : '❌ إجابة خاطئة!'}</b><br>${qObj.explanation}`;
        contBtn.style.display = 'flex';
        contBtn.onclick = () => { scr.remove(); onDone(ok, elapsedSec); };
      };
      choicesBox.appendChild(btn);
    });
  }

  function showPause(onResume, onRestart, onQuit) {
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">إيقاف مؤقت ⏸</h2>
        <button class="rq-btn rq-primary" id="pRes">استئناف اللعب ▶</button>
        <button class="rq-btn rq-gold" id="pRest">إعادة المرحلة 🔄</button>
        <button class="rq-btn rq-ghost" id="pAudio">إعدادات الصوت 🔊</button>
        <button class="rq-btn rq-ghost" id="pHelp">التعليمات ❓</button>
        <button class="rq-btn rq-danger" id="pQuit">القائمة الرئيسية 🏠</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#pRes').onclick = () => { scr.remove(); onResume(); };
    scr.querySelector('#pRest').onclick = () => { scr.remove(); onRestart(); };
    scr.querySelector('#pAudio').onclick = () => { scr.remove(); actions.onOpenAudio(() => showPause(onResume, onRestart, onQuit)); };
    scr.querySelector('#pHelp').onclick = () => { scr.remove(); actions.onOpenHelp(); };
    scr.querySelector('#pQuit').onclick = () => { scr.remove(); onQuit(); };
  }

  function showAudioSettings(audio, onBack) {
    clearScreen();
    const s = audio.getSettings();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">إعدادات الصوت 🔊</h2>
        <div class="rq-switch">
          <span>🎵 الموسيقى الخلفية</span>
          <button class="rq-btn ${s.musicOn ? 'rq-green' : 'rq-ghost'}" id="togMusic" style="min-height:44px;padding:8px 18px;font-size:17px">${s.musicOn ? 'تشغيل' : 'إيقاف'}</button>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:16px;margin-bottom:6px"><span>مستوى الموسيقى</span><b id="mVal">${Math.round(s.musicVol * 100)}%</b></div>
          <input class="rq-slider" id="mSlider" type="range" min="0" max="100" value="${Math.round(s.musicVol * 100)}">
        </div>
        <div class="rq-switch">
          <span>✨ المؤثرات الصوتية</span>
          <button class="rq-btn ${s.sfxOn ? 'rq-green' : 'rq-ghost'}" id="togSfx" style="min-height:44px;padding:8px 18px;font-size:17px">${s.sfxOn ? 'تشغيل' : 'إيقاف'}</button>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:16px;margin-bottom:6px"><span>مستوى المؤثرات</span><b id="sVal">${Math.round(s.sfxVol * 100)}%</b></div>
          <input class="rq-slider" id="sSlider" type="range" min="0" max="100" value="${Math.round(s.sfxVol * 100)}">
        </div>
        <div class="rq-row">
          <button class="rq-btn ${s.muted ? 'rq-danger' : 'rq-gold'}" id="btnMute">${s.muted ? 'إلغاء الكتم 🔊' : 'كتم الكل 🔇'}</button>
          <button class="rq-btn rq-ghost" id="btnTestSfx">اختبار الصوت 🔔</button>
        </div>
        <div id="audioStatus" style="font-size:14px;color:#cbd5e1;text-align:center;min-height:22px">اضغط اختبار الصوت بعد السماح للمتصفح بتشغيل الصوت.</div>
        <button class="rq-btn rq-primary" id="btnBack">عودة ⬅</button>
      </div>`;
    wrap.appendChild(scr);

    scr.querySelector('#togMusic').onclick = () => {
      audio.setMusicOn(!audio.getSettings().musicOn);
      showAudioSettings(audio, onBack);
    };
    scr.querySelector('#togSfx').onclick = () => {
      audio.setSfxOn(!audio.getSettings().sfxOn);
      showAudioSettings(audio, onBack);
    };
    scr.querySelector('#mSlider').oninput = (e) => {
      const v = Number(e.target.value) / 100;
      audio.setMusicVol(v);
      scr.querySelector('#mVal').textContent = `${e.target.value}%`;
    };
    scr.querySelector('#sSlider').oninput = (e) => {
      const v = Number(e.target.value) / 100;
      audio.setSfxVol(v);
      scr.querySelector('#sVal').textContent = `${e.target.value}%`;
    };
    scr.querySelector('#btnMute').onclick = () => {
      audio.toggleMute();
      showAudioSettings(audio, onBack);
    };
    scr.querySelector('#btnTestSfx').onclick = async () => {
      const status = scr.querySelector('#audioStatus');
      status.textContent = 'جارٍ اختبار الصوت…';
      await audio.unlock();
      const played = await audio.playSfx('sfx_coin');
      const err = audio.getLastError && audio.getLastError();
      status.textContent = played ? '✅ المؤثر الصوتي يعمل.' : `⚠️ تعذر تشغيل الصوت: ${err?.message || 'تحقق من تحميل ملف الصوت وإعدادات الجهاز.'}`;
    };
    scr.querySelector('#btnBack').onclick = () => onBack ? onBack() : actions.onBackHome();
  }

  function renderLeaderboardRows(entries) {
    if (!entries.length) {
      return `<div style="text-align:center;padding:24px;color:#94a3b8;font-size:18px">لا توجد نتائج مسجلة بعد على لوحة المتصدرين العالمية.<br>سجّل نقاطك لتكون الأول!</div>`;
    }
    const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
    return entries.map(e => `
      <div class="rq-lb-row ${e.rank <= 3 ? 'r' + e.rank : ''}">
        <div style="font-size:24px;font-weight:800;min-width:38px;text-align:center">${medals[e.rank] || e.rank}</div>
        <div style="width:40px;height:40px;border-radius:50%;background:#334155;display:flex;align-items:center;justify-content:center;font-weight:800;overflow:hidden">
          ${e.avatar ? `<img src="${e.avatar}" style="width:100%;height:100%;object-fit:cover">` : (e.nickname[0] || '؟')}
        </div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:800;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.nickname} ${e.isCurrentUser ? '(أنت)' : ''}</div>
        </div>
        <div style="font-weight:900;font-size:20px;color:#fde047">${e.score}</div>
      </div>`).join('');
  }

  function showLeaderboard(lbData, profile, onRefresh) {
    clearScreen();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title">لوحة المتصدرين 🏆 (Top 10)</h2>
        <div style="display:flex;justify-content:space-between;font-size:15px;color:#cbd5e1">
          <span>${lbData.synced ? '☁️ بيانات حقيقية متزامنة' : '📱 تعذر الاتصال بالخادم — محفوظ محلياً'}</span>
          <span>أفضل نتيجة لك: <b>${profile.bestScore}</b></span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:480px;overflow-y:auto">
          ${renderLeaderboardRows(lbData.entries || [])}
        </div>
        <div class="rq-row">
          <button class="rq-btn rq-gold" id="btnRef">تحديث 🔄</button>
          <button class="rq-btn rq-primary" id="btnBack">عودة ⬅</button>
        </div>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnRef').onclick = onRefresh;
    scr.querySelector('#btnBack').onclick = () => actions.onBackHome();
  }

  function showProjector(lbData, compState, onRefresh) {
    clearScreen();
    const stInfo = getCompetitionStatusInfo(compState.status || 'active');
    const champ = lbData.entries && lbData.entries[0];
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.style.background = 'radial-gradient(circle at top, #1e3a8a, #0f172a 70%)';
    scr.innerHTML = `
      <div class="rq-card" style="max-width:680px;border-color:rgba(56,189,248,.4)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;background:#fff;border-radius:18px;padding:10px 18px;color:#0f172a">
          <div style="display:flex;align-items:center;gap:10px">
            ${gdgUrl ? `<img crossorigin="anonymous" src="${gdgUrl}" style="height:34px;width:auto" alt="GDG">` : ''}
            ${dfUrl ? `<img crossorigin="anonymous" src="${dfUrl}" style="height:38px;width:auto" alt="DevFest">` : ''}
          </div>
          <div style="font-weight:800;font-size:16px">GDG on Campus – Al-Aqsa • 2026</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="padding:6px 16px;border-radius:999px;font-weight:800;font-size:18px;background:rgba(15,23,42,.85);border:2px solid ${stInfo.color};color:${stInfo.color}">● ${stInfo.text}</span>
          <div style="font-size:32px;font-weight:900;color:#38bdf8;font-variant-numeric:tabular-nums" id="projTimer">⏱ ${formatCountdown(compState.remainingSec || 2700)}</div>
        </div>
        ${champ ? `<div style="text-align:center;padding:12px;border-radius:18px;background:linear-gradient(135deg,rgba(234,179,8,.25),rgba(37,99,235,.25));border:1px solid #facc15;font-size:20px;font-weight:800">👑 المتصدر الحالي: ${champ.nickname} — ${champ.score} نقطة</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;max-height:460px;overflow-y:auto">
          ${renderLeaderboardRows(lbData.entries || [])}
        </div>
        <div class="rq-row">
          <button class="rq-btn rq-gold" id="pRef">تحديث النتائج 🔄</button>
          <button class="rq-btn rq-ghost" id="pExit">خروج من وضع العرض ✖</button>
        </div>
      </div>`;
    wrap.appendChild(scr);
    const timerEl = scr.querySelector('#projTimer');
    const iv = setInterval(() => {
      if (!document.body.contains(scr)) { clearInterval(iv); return; }
      timerEl.textContent = `⏱ ${formatCountdown(compState.remainingSec || 0)}`;
    }, 1000);
    scr.querySelector('#pRef').onclick = onRefresh;
    scr.querySelector('#pExit').onclick = () => { clearInterval(iv); actions.onBackHome(); };
  }

  function showGameOver(stats, onRetry, onHome) {
    clearScreen();
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.innerHTML = `
      <div class="rq-card">
        <h2 class="rq-title" style="color:#f87171">انتهت المحاولات 🌊</h2>
        <p class="rq-sub">لا تستسلم! حاول عبور النهر من جديد</p>
        <div class="rq-grid">
          <div class="rq-item"><div>🏆 النقاط</div><b>${stats.score}</b></div>
          <div class="rq-item"><div>🪙 العملات</div><b>${stats.coins}</b></div>
        </div>
        <button class="rq-btn rq-primary" id="btnRetry">إعادة المحاولة 🔄</button>
        <button class="rq-btn rq-ghost" id="btnHome">القائمة الرئيسية 🏠</button>
      </div>`;
    wrap.appendChild(scr);
    scr.querySelector('#btnRetry').onclick = onRetry;
    scr.querySelector('#btnHome').onclick = onHome;
  }

  function showVictory(stats, newlyUnlocked, onReplay, onHome) {
    clearScreen();
    // Transparent top-bottom overlay so the 3D Al-Aqsa University, waving Palestinian flag & fireworks shine!
    const scr = document.createElement('div');
    scr.className = 'rq-screen';
    scr.style.background = 'linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.88) 58%)';
    scr.style.justifyContent = 'flex-end';
    scr.innerHTML = `
      <div class="rq-confetti" id="confettiBox"></div>
      <div class="rq-card" style="position:relative;z-index:2">
        <div style="display:flex;justify-content:center;gap:14px;background:#fff;border-radius:16px;padding:8px 14px">
          ${gdgUrl ? `<img crossorigin="anonymous" src="${gdgUrl}" style="height:30px;width:auto" alt="GDG">` : ''}
          ${dfUrl ? `<img crossorigin="anonymous" src="${dfUrl}" style="height:34px;width:auto" alt="DevFest">` : ''}
        </div>
        <h1 class="rq-title" style="color:#fde047;font-size:30px">مبروك! لقد عبرت النهر بنجاح! 🎉</h1>
        <p class="rq-sub" style="color:#fff;font-size:21px;font-weight:700">"من غزة نعبر التحديات... وبالعلم نصنع المستقبل"</p>
        <div class="rq-grid">
          <div class="rq-item"><div>🏆 النتيجة النهائية</div><b>${stats.score}</b></div>
          <div class="rq-item"><div>🪙 العملات</div><b>${stats.coins}</b></div>
          <div class="rq-item"><div>⭐ النجوم</div><b>${stats.stars}</b></div>
          <div class="rq-item"><div>💎 الصناديق</div><b>${stats.chests}</b></div>
        </div>
        ${newlyUnlocked.length ? `<div style="text-align:center;color:#4ade80;font-weight:700">🏅 إنجازات جديدة: ${newlyUnlocked.map(a => a.title).join(' • ')}</div>` : ''}
        <div class="rq-row">
          <button class="rq-btn rq-primary" id="vShare">مشاركة النتيجة 📤</button>
          <button class="rq-btn rq-green" id="vReplay">العب مجدداً 🔄</button>
          <button class="rq-btn rq-ghost" id="vHome">القائمة الرئيسية 🏠</button>
        </div>
      </div>`;
    wrap.appendChild(scr);

    // Lightweight CSS confetti pieces
    const box = scr.querySelector('#confettiBox');
    const cols = ['#ea4335', '#4285f4', '#34a853', '#fbbc04', '#ffffff', '#007a3d'];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('div');
      p.style.cssText = `position:absolute;top:-10px;left:${Math.random() * 100}%;width:10px;height:16px;background:${cols[i % cols.length]};border-radius:2px;transform:rotate(${Math.random() * 360}deg);transition:transform 3.5s linear, top 3.5s linear`;
      box.appendChild(p);
      requestAnimationFrame(() => {
        p.style.top = '105%';
        p.style.transform = `rotate(${360 + Math.random() * 360}deg)`;
      });
    }

    scr.querySelector('#vShare').onclick = () => actions.onShareVictory && actions.onShareVictory(stats);
    scr.querySelector('#vReplay').onclick = onReplay;
    scr.querySelector('#vHome').onclick = onHome;
  }

  return {
    showWelcome, showStageSelect, showRegister, showCharacters, showHelp, showProfile, showAchievements,
    showHUD, updateHUD, showQuestion, showPause, showGameOver, showVictory,
    showAudioSettings, showLeaderboard, showProjector, showToast,
    destroy() { wrap.remove(); style.remove(); },
  };
}
