/**
 * GDG River Quest — DevFest 2026
 * 3D river-crossing educational adventure for GDG on Campus – Al-Aqsa University.
 * Includes 3 stages, 90 Arabic-first tech questions, unlockable bridges, moving platforms/obstacles,
 * collectible coins/stars/chests, achievements, unlockable skins, Arabic RTL screens, and cinematic victory.
 */
import { createWorld, THREE } from './src/world.js';
import { createInput } from './src/input.js';
import {
  createPlayer, stepPlayer, stepPlatforms, stepCrumblyPlatforms, stepObstacles,
  checkObstacleHit, surfaceAt, DEFAULT_PHYS,
} from './src/physics.js';
import { getStageData, getPlatforms, DEFAULT_SPAWN } from './src/level.js';
import { pickQuestion, getStoryQuestion, getFinalPuzzle, getStoryClueCount } from './src/questions.js';
import { createDefaultProfile, evaluateAchievements, getSkinById } from './src/rewards.js';
import { createScreens } from './src/screens.js';
import { createAudioManager } from './src/audio.js';
import { fetchTopLeaderboard, submitVerifiedScore } from './src/competition.js';

const STORAGE_KEY = 'gdg_river_quest_profile_v1';
let current = null;

function physFromConfig(cfg) {
  return { ...DEFAULT_PHYS, ...(cfg.physics || {}) };
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...createDefaultProfile(), ...JSON.parse(raw) };
  } catch (_) {}
  return createDefaultProfile();
}

function saveProfile(profile) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch (_) {}
  try {
    if (window.lib && typeof lib.saveUserGameState === 'function') {
      Promise.resolve(lib.saveUserGameState(profile)).catch(() => {});
    }
  } catch (_) {}
}

function run(mode) {
  if (current) current.destroy();
  const cfg = window.gameConfig || (window.gameConfig = {});
  document.body.style.cssText = 'margin:0;height:100%;overflow:hidden;background:#000';
  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;inset:0;overflow:hidden;user-select:none;-webkit-user-select:none';
  document.body.appendChild(root);

  const world = createWorld(root);

  if (window.lib && lib.showGameParameters) {
    lib.showGameParameters({
      name: 'River Quest',
      params: {
        'Move speed': { key: 'physics.moveSpeed', type: 'slider', min: 3, max: 10, step: 0.5 },
        'Jump power': { key: 'physics.jumpSpeed', type: 'slider', min: 6, max: 13, step: 0.5 },
        'Gravity': { key: 'physics.gravity', type: 'slider', min: 12, max: 40, step: 1 },
        'Competition status': {
          key: 'competition.status', type: 'dropdown',
          options: [
            { label: 'Active (مباشر)', value: 'active' },
            { label: 'Waiting (انتظار)', value: 'waiting' },
            { label: 'Paused (متوقف)', value: 'paused' },
            { label: 'Finished (انتهت)', value: 'finished' },
          ],
        },
        'Duration (min)': { key: 'competition.durationMinutes', type: 'slider', min: 15, max: 60, step: 5 },
      },
    });
  }

  if (mode === 'edit') {
    const platforms = getPlatforms(cfg);
    world.setPlatforms(platforms);
    const edit = startEdit(world, platforms);
    let raf = 0, last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.11, (now - last) / 1000); last = now;
      edit.update(dt);
      world.render(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    current = { destroy() { cancelAnimationFrame(raf); edit.destroy(); world.destroy(); root.remove(); } };
    return;
  }

  // Play Mode: Full Arabic RTL Screens + 3-Stage Adventure + Audio + Global Leaderboard
  const profile = loadProfile();
  world.setPlayerSkin(getSkinById(profile.skinId).colors);
  const audio = createAudioManager();
  audio.playMusic('bgm_welcome');

  const compCfg = cfg.competition || {};
  const compState = {
    status: compCfg.status || 'active',
    remainingSec: (compCfg.durationMinutes || 45) * 60,
    synced: false,
  };

  // Restore cloud state if available & newer
  try {
    if (window.lib && typeof lib.getUserGameState === 'function') {
      Promise.resolve(lib.getUserGameState()).then(res => {
        if (res && res.success !== false) {
          compState.synced = true;
          if (res.state && typeof res.state === 'object') {
            profile.bestScore = Math.max(profile.bestScore, res.state.bestScore || 0);
            profile.coins = Math.max(profile.coins, res.state.coins || 0);
            profile.stars = Math.max(profile.stars, res.state.stars || 0);
            profile.highestStage = Math.max(profile.highestStage, res.state.highestStage || 1);
            if (res.state.nickname && !profile.nickname) profile.nickname = res.state.nickname;
            saveProfile(profile);
          }
        }
      }).catch(() => {});
    }
  } catch (_) {}

  let playSession = null;
  let paused = false;
  let cinematicVictory = false;
  let simTime = 0;

  const showStagePreview = (stageNum) => {
    const st = getStageData(stageNum, cfg);
    world.setStageTheme(st);
    world.setPlatforms(st.platforms);
    world.setPickups(st.pickups);
    world.setObstacles(st.obstacles);
    world.player.position.set(st.spawn.x, st.spawn.y, st.spawn.z);
    world.camera.position.set(0, 7, 18);
    world.camera.lookAt(0, 2.35, 5);
  };
  showStagePreview(1);

  const screens = createScreens(root, {
    onStartFlow() {
      if (!profile.nickname) screens.showRegister(profile);
      else screens.showCharacters(profile, true);
    },
    onSaveNickname(name) {
      profile.nickname = name;
      saveProfile(profile);
      screens.showCharacters(profile, true);
    },
    onSelectSkin(skinId) {
      profile.skinId = skinId;
      saveProfile(profile);
      world.setPlayerSkin(getSkinById(skinId).colors);
    },
    onOpenCharacters() { screens.showCharacters(profile, false); },
    onOpenStageSelect() {
      screens.showStageSelect(profile, (stageNum) => {
        if (!profile.nickname) { profile.nickname = 'مغامر الأقصى'; saveProfile(profile); }
        this.onLaunchStage(stageNum);
      });
    },
    onOpenProfile() { screens.showProfile(profile); },
    onOpenAchievements() { screens.showAchievements(profile); },
    onOpenHelp() { screens.showHelp(); },
    onBackHome() {
      if (playSession) { playSession.destroy(); playSession = null; }
      cinematicVictory = false;
      paused = false;
      showStagePreview(1);
      audio.playMusic('bgm_welcome');
      screens.showWelcome(profile, compState);
    },
    onOpenAudio(onBack) {
      screens.showAudioSettings(audio, onBack);
    },
    async onOpenLeaderboard() {
      const lb = await fetchTopLeaderboard();
      compState.synced = lb.synced;
      screens.showLeaderboard(lb, profile, () => this.onOpenLeaderboard());
    },
    async onOpenProjector() {
      const lb = await fetchTopLeaderboard();
      compState.synced = lb.synced;
      screens.showProjector(lb, compState, () => this.onOpenProjector());
    },
    onShareVictory(stats) {
      if (!window.lib || typeof lib.share !== 'function') {
        screens.showToast('المشاركة غير مدعومة في هذا المتصفح', 'rgba(245,158,11,.92)');
        return;
      }
      const c = document.createElement('canvas');
      c.width = 720; c.height = 1080;
      const ctx = c.getContext('2d');
      world.render(0);
      ctx.drawImage(world.renderer.domElement, 0, 0, 720, 1080);
      const grad = ctx.createLinearGradient(0, 0, 0, 320);
      grad.addColorStop(0, 'rgba(15,23,42,0.88)');
      grad.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 320);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 36px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GDG River Quest • DevFest 2026', 360, 64);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillText(`${profile.nickname || 'بطل النهر'} — 🏆 ${stats.score} نقطة`, 360, 118);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('من غزة نعبر التحديات... وبالعلم نصنع المستقبل', 360, 165);
      Promise.resolve(lib.share({
        image: c,
        title: 'GDG River Quest: DevFest 2026',
        description: `حققت ${stats.score} نقطة في مغامرة عبور النهر!`,
        text: `عبرت النهر في GDG River Quest – DevFest 2026 بنتيجة ${stats.score} نقطة!`,
      })).catch(() => {});
    },
    onLaunchStage(stageNum) {
      if (playSession) playSession.destroy();
      cinematicVictory = false;
      paused = false;
      playSession = createPlaySession(stageNum, {
        score: 0, coins: 0, stars: 0, chests: 0, lives: 3, usedQ: new Set(),
      });
    },
    onPause() {
      if (!playSession || paused) return;
      paused = true;
      screens.showPause(
        () => { paused = false; },
        () => {
          const stNum = playSession.stageNum;
          const keep = { ...playSession.runStats, lives: 3 };
          playSession.destroy();
          paused = false;
          playSession = createPlaySession(stNum, keep);
        },
        () => {
          if (playSession) { playSession.destroy(); playSession = null; }
          paused = false;
          showStagePreview(1);
          audio.playMusic('bgm_welcome');
          screens.showWelcome(profile, compState);
        }
      );
    },
  });

  screens.showWelcome(profile, compState);

  function createPlaySession(stageNum, runStats) {
    const st = getStageData(stageNum, cfg);
    world.setStageTheme(st);
    world.setPlatforms(st.platforms);
    world.setPickups(st.pickups);
    world.setObstacles(st.obstacles);
    world.syncBridgeLocks(st.platforms);
    audio.playMusic(`bgm_stage${stageNum}`);

    const input = createInput(root);
    let safe = { ...st.spawn };
    const pl = createPlayer(st.spawn);
    let sinkTimer = 0, squash = 0, invuln = 0, stageElapsed = 0;
    let hasShield = Boolean(runStats.hasShield), doubleTimer = 0;
    world.setShield(hasShield);
    const camPos = new THREE.Vector3(pl.x, pl.y + 6, pl.z + 9);
    const haptic = (e) => { try { lib.haptics.play(e); } catch (_) {} };
    const openedGates = new Set();
    const completedStoryStations = new Set();
    let storyProgress = 0;
    let finalPuzzleSolved = false;
    let finalPuzzlePending = false;

    const hudState = () => ({
      lives: runStats.lives,
      score: runStats.score,
      coins: runStats.coins,
      stars: runStats.stars,
      hasShield,
      doubleTimer,
      stageElapsed,
      stage: stageNum,
      storyProgress,
      storyTotal: getStoryClueCount(stageNum),
    });
    screens.showHUD(hudState());
    screens.showToast(`${st.name} — ${st.subtitle}`, 'rgba(37,99,235,0.9)');

    function loseLife() {
      runStats.lives -= 1;
      haptic('error');
      screens.updateHUD(hudState());
      if (runStats.lives <= 0) {
        paused = true;
        profile.bestScore = Math.max(profile.bestScore, runStats.score);
        saveProfile(profile);
        submitVerifiedScore(runStats.score, profile.lastSubmittedScore || 0).then(res => {
          if (res.submitted) {
            profile.lastSubmittedScore = Math.max(profile.lastSubmittedScore || 0, runStats.score);
            compState.synced = true;
            saveProfile(profile);
          }
        }).catch(() => {});
        screens.showGameOver(
          runStats,
          () => {
            playSession.destroy();
            paused = false;
            playSession = createPlaySession(stageNum, { ...runStats, lives: 3 });
          },
          () => {
            playSession.destroy();
            playSession = null;
            paused = false;
            showStagePreview(1);
            audio.playMusic('bgm_welcome');
            screens.showWelcome(profile, compState);
          }
        );
      } else {
        Object.assign(pl, createPlayer(safe));
        pl.y += 0.02;
        invuln = 1.2;
      }
    }

    function triggerQuestion(titleLabel, onResult, questionOverride = null) {
      paused = true;
      const qObj = questionOverride || pickQuestion(stageNum, runStats.usedQ);
      if (!qObj.story && !qObj.storyFinal) runStats.usedQ.add(qObj.id);
      screens.showQuestion(qObj, titleLabel, (ok, elapsedSec) => {
        paused = false;
        if (ok) {
          profile.correctAnswers += 1;
          if (elapsedSec < 6) { profile.fastAnswer = true; runStats.fastAnswer = true; }
          runStats.score += doubleTimer > 0 ? 100 : 50;
          haptic('success');
          audio.playSfx('sfx_correct');
        } else {
          runStats.score = Math.max(0, runStats.score - 15);
          haptic('warning');
          audio.playSfx('sfx_wrong');
        }
        screens.updateHUD(hudState());
        onResult(ok);
      });
    }

    return {
      stageNum,
      runStats,
      update(dt) {
        simTime += dt;
        const prevSecElapsed = Math.floor(stageElapsed);
        stageElapsed += dt;
        if (Math.floor(stageElapsed) !== prevSecElapsed) screens.updateHUD(hudState());
        invuln = Math.max(0, invuln - dt);
        if (doubleTimer > 0) {
          const prevSec = Math.ceil(doubleTimer);
          doubleTimer = Math.max(0, doubleTimer - dt);
          if (Math.ceil(doubleTimer) !== prevSec) screens.updateHUD(hudState());
        }
        stepPlatforms(st.platforms, simTime);
        for (const p of st.platforms) { if (p.move) world.syncPlatform(p); }
        stepCrumblyPlatforms(st.platforms, pl, dt);
        world.syncCrumblyPlatforms(st.platforms, simTime);
        stepObstacles(st.obstacles, simTime);
        world.syncObstacles(st.obstacles, dt);
        world.syncPickups(st.pickups, dt);

        const phys = physFromConfig(window.gameConfig || cfg);
        const inp = input.read();
        const ev = stepPlayer(pl, { mx: inp.x, mz: inp.y, jump: inp.jump }, st.platforms, dt, phys);

        if (ev.jumped) { squash = -0.25; audio.playSfx('sfx_jump'); world.spawnDust(pl.x, pl.y, pl.z); }
        if (ev.landed) {
          squash = 0.3; haptic('tap'); audio.playSfx('sfx_land'); world.spawnDust(pl.x, pl.y, pl.z);
          const p = ev.platform;
          if (p) {
            if (p.checkpoint) {
              safe = { x: p.x, y: p.h, z: p.z };
              screens.showToast('✔ تم حفظ نقطة التقدم!');
            } else if (!p.move) {
              safe = { x: p.x, y: p.h, z: p.kind === 'bank' || p.kind === 'bridge' ? pl.z : p.z };
            }
            // Discover connected story clues at islands along the river.
            if (p.storyStation && !completedStoryStations.has(p.id)) {
              const clue = getStoryQuestion(stageNum, storyProgress);
              if (clue) {
                triggerQuestion(`🧩 دليل ${storyProgress + 1} من ${getStoryClueCount(stageNum)} — ${st.name}`, (ok) => {
                  if (ok) {
                    completedStoryStations.add(p.id);
                    storyProgress += 1;
                    screens.updateHUD(hudState());
                    screens.showToast(`🗝️ حصلت على دليل جديد (${storyProgress}/${getStoryClueCount(stageNum)})`);
                    if (p.gateFor && !openedGates.has(p.gateFor)) {
                      const bridge = st.platforms.find(b => b.id === p.gateFor);
                      if (bridge) { bridge.locked = false; openedGates.add(p.gateFor); world.syncBridgeLocks(st.platforms); audio.playSfx('sfx_unlock'); }
                    }
                  } else screens.showToast('لم تحفظ الدليل بعد؛ حاول مرة أخرى عند العودة إلى الجزيرة.', 'rgba(239,68,68,.92)');
                }, clue);
              }
            } else if (p.gateFor && !openedGates.has(p.gateFor)) {
              const bridge = st.platforms.find(b => b.id === p.gateFor);
              if (bridge && bridge.locked) {
                triggerQuestion('🌉 أجب لفتح الجسر!', (ok) => {
                  if (ok) { bridge.locked = false; openedGates.add(p.gateFor); world.syncBridgeLocks(st.platforms); audio.playSfx('sfx_unlock'); screens.showToast('🔓 تم فتح الجسر! يمكنك العبور'); }
                  else screens.showToast('حاول الإجابة على سؤال آخر لفتح الجسر', 'rgba(239,68,68,.92)');
                });
              }
            }
            // Final synthesis puzzle is required before completing the stage.
            if (p.goal && !finalPuzzleSolved && !finalPuzzlePending) {
              if (storyProgress < getStoryClueCount(stageNum)) {
                screens.showToast(`اجمع الأدلة أولاً: ${storyProgress}/${getStoryClueCount(stageNum)} 🗝️`, 'rgba(239,68,68,.92)');
              } else {
                finalPuzzlePending = true;
                triggerQuestion('🏆 اللغز النهائي — اربط الأدلة التي جمعتها!', (ok) => {
                  finalPuzzlePending = false;
                  if (ok) {
                    finalPuzzleSolved = true;
                    // Briefly step off and land again so the existing stage-completion flow runs unchanged.
                    pl.z = p.z + 2.2; pl.y = p.h + 0.03; pl.grounded = false;
                  } else screens.showToast('لم يُحل اللغز بعد. راجع الأدلة وحاول مجدداً!', 'rgba(239,68,68,.92)');
                }, getFinalPuzzle(stageNum));
              }
            }
            // Goal reached after solving the final puzzle.
            if (p.goal && finalPuzzleSolved) {
              const speedBonus = stageElapsed <= 45 ? 50 : 0;
              if (speedBonus) { runStats.score += speedBonus; screens.showToast('⚡ مكافأة السرعة +50 نقطة!'); }
              if (stageNum < 3) {
                profile.highestStage = Math.max(profile.highestStage, stageNum + 1);
                if (stageNum === 1) runStats.completedStage1 = true;
                runStats.score += 100;
                audio.playSfx('sfx_stage_clear');
                saveProfile(profile);
                playSession.destroy();
                playSession = createPlaySession(stageNum + 1, { ...runStats, lives: Math.min(3, runStats.lives + 1) });
                return;
              } else {
                // Stage 3 Complete -> Cinematic Victory Celebration!
                runStats.score += 200;
                runStats.wonGame = true;
                profile.wonGame = true;
                profile.bestScore = Math.max(profile.bestScore, runStats.score);
                const res = evaluateAchievements(profile, runStats);
                profile.achievements = res.achievements;
                saveProfile(profile);
                submitVerifiedScore(runStats.score, profile.lastSubmittedScore || 0).then(lbRes => {
                  if (lbRes.submitted) {
                    profile.lastSubmittedScore = Math.max(profile.lastSubmittedScore || 0, runStats.score);
                    compState.synced = true;
                    saveProfile(profile);
                  }
                }).catch(() => {});

                cinematicVictory = true;
                paused = true;
                world.launchVictoryEffects(p.z);
                haptic('success');
                audio.playMusic('bgm_victory', false);
                screens.showVictory(
                  runStats,
                  res.newlyUnlocked,
                  () => {
                    playSession.destroy();
                    cinematicVictory = false;
                    paused = false;
                    playSession = createPlaySession(1, { score: 0, coins: 0, stars: 0, chests: 0, lives: 3, usedQ: new Set() });
                  },
                  () => {
                    playSession.destroy();
                    playSession = null;
                    cinematicVictory = false;
                    paused = false;
                    showStagePreview(1);
                    audio.playMusic('bgm_welcome');
                    screens.showWelcome(profile, compState);
                  }
                );
                return;
              }
            }
          }
        }

        // Pickups (coins, stars, shield, double, treasure chests)
        for (const pk of st.pickups) {
          if (pk.collected) continue;
          if (Math.hypot(pl.x - pk.x, pl.z - pk.z) < 1.05 && Math.abs(pl.y + 0.6 - pk.y) < 1.2) {
            pk.collected = true;
            haptic('tap');
            const mult = doubleTimer > 0 ? 2 : 1;
            if (pk.type === 'coin') {
              runStats.coins += 10; profile.coins += 10; runStats.score += 20 * mult;
              audio.playSfx('sfx_coin');
            } else if (pk.type === 'star') {
              runStats.stars += 1; profile.stars += 1; runStats.score += 40 * mult;
              audio.playSfx('sfx_star');
            } else if (pk.type === 'shield') {
              hasShield = true; runStats.hasShield = true; world.setShield(true);
              audio.playSfx('sfx_unlock');
              screens.showToast('🛡️ درع حماية مفعّل!');
            } else if (pk.type === 'double') {
              doubleTimer = 12;
              audio.playSfx('sfx_star');
              screens.showToast('⚡ مضاعف النقاط 2x لمدة 12 ثانية!');
            } else if (pk.type === 'chest') {
              runStats.chests += 1; profile.chestsOpened += 1;
              audio.playSfx('sfx_chest');
              triggerQuestion('💎 صندوق كنز! أجب لمكافأة إضافية', (ok) => {
                if (ok) {
                  runStats.coins += 25; profile.coins += 25; runStats.score += 80 * (doubleTimer > 0 ? 2 : 1);
                  screens.showToast('💎 مكافأة الكنز: +25 عملة!');
                }
                screens.updateHUD(hudState());
              });
            }
            screens.updateHUD(hudState());
          }
        }

        // Moving obstacle hit
        if (invuln <= 0 && checkObstacleHit(pl, st.obstacles, phys.radius)) {
          if (hasShield) {
            hasShield = false; runStats.hasShield = false; world.setShield(false);
            invuln = 1.5;
            audio.playSfx('sfx_unlock');
            screens.showToast('🛡️ الدرع حماك من العائق!');
            screens.updateHUD(hudState());
          } else {
            loseLife();
            return;
          }
        }

        if (ev.fell) { sinkTimer = 0.7; haptic('error'); audio.playSfx('sfx_splash'); world.spawnSplash(pl.x, 0.1, pl.z); }
        if (pl.inWater) {
          sinkTimer -= dt; pl.y -= dt * 1.5;
          if (sinkTimer <= 0) { loseLife(); return; }
        }

        squash += (0 - squash) * Math.min(1, dt * 10);
        world.player.position.set(pl.x, pl.y, pl.z);
        world.player.rotation.y = pl.facing;
        world.player.scale.set(1 + squash * 0.35, 1 - squash * 0.7, 1 + squash * 0.35);

        const speed = Math.hypot(pl.vx, pl.vz);
        world.animatePlayer({ speed, vy: pl.vy, grounded: pl.grounded, inWater: pl.inWater, victory: false }, dt);

        const top = surfaceAt(st.platforms, pl.x, pl.z, 0);
        world.shadow.visible = top > -Infinity && !pl.inWater;
        if (world.shadow.visible) world.shadow.position.set(pl.x, top + 0.02, pl.z);

        const target = new THREE.Vector3(pl.x, Math.max(pl.y, 1) + 6, pl.z + 9);
        camPos.lerp(target, Math.min(1, dt * 4));
        world.camera.position.copy(camPos);
        world.camera.lookAt(pl.x, Math.max(pl.y, 1) + 1.35, pl.z - 4);
      },
      destroy() { input.destroy(); },
    };
  }

  let raf = 0, last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.11, (now - last) / 1000); last = now;
    const liveComp = (window.gameConfig && window.gameConfig.competition) || {};
    compState.status = liveComp.status || compState.status;
    if (compState.status === 'active') compState.remainingSec = Math.max(0, compState.remainingSec - dt);

    if (playSession && !paused) {
      playSession.update(dt);
    } else if (cinematicVictory) {
      simTime += dt;
      world.animatePlayer({ speed: 0, vy: 0, grounded: true, inWater: false, victory: true }, dt);
      world.camera.position.set(Math.sin(simTime * 0.5) * 9, 8.5, -24);
      world.camera.lookAt(0, 7.5, -48);
    }
    world.render(dt);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  current = {
    destroy() {
      cancelAnimationFrame(raf);
      if (playSession) playSession.destroy();
      audio.destroy();
      screens.destroy();
      world.destroy();
      root.remove();
    },
  };
}

function startEdit(world, platforms) {
  world.player.position.set(DEFAULT_SPAWN.x, DEFAULT_SPAWN.y, DEFAULT_SPAWN.z);
  world.camera.position.set(0, 34, 6); world.camera.lookAt(0, 0, -10);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const el = world.renderer.domElement; const hit = new THREE.Vector3();
  let drag = null, off = { x: 0, z: 0 };
  const toNdc = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, world.camera); };
  const highlight = (p, on) => world.highlightPlatform(p, on);
  const down = (e) => {
    toNdc(e);
    const hits = ray.intersectObjects(world.platGroup.children, true);
    const hitPlat = hits.find(h => h.object.userData && h.object.userData.plat);
    if (!hitPlat) return;
    drag = hitPlat.object.userData.plat; highlight(drag, true);
    plane.constant = -drag.h; ray.ray.intersectPlane(plane, hit);
    off = { x: drag.x - hit.x, z: drag.z - hit.z }; el.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!drag) return; toNdc(e);
    if (ray.ray.intersectPlane(plane, hit)) {
      drag.x = Math.round((hit.x + off.x) * 4) / 4; drag.z = Math.round((hit.z + off.z) * 4) / 4;
      world.syncPlatform(drag);
    }
  };
  const up = () => {
    if (!drag) return; highlight(drag, false); drag = null;
    window.gameConfig.platforms = platforms.map(p => ({ ...p }));
  };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return {
    update() {},
    destroy() { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); },
  };
}

window.run = run;
run('play');
