import assert from 'node:assert';
import { createPlayer, stepPlayer, stepPlatforms, stepCrumblyPlatforms, surfaceAt, DEFAULT_PHYS } from '../src/physics.js';
import { DEFAULT_PLATFORMS, DEFAULT_SPAWN, getPlatforms, getStageData } from '../src/level.js';

const plats = [{ x: 0, z: 0, w: 4, d: 4, h: 1 }];
const dt = 1 / 60;
const sim = (pl, input, n, p = plats) => { const evs = []; for (let i = 0; i < n; i++) evs.push(stepPlayer(pl, input, p, dt)); return evs; };

// Lands and stays on platform
{ const pl = createPlayer({ x: 0, y: 3, z: 0 }); const ev = sim(pl, {}, 120);
  assert.ok(pl.grounded); assert.strictEqual(pl.y, 1); assert.ok(ev.some(e => e.landed)); }

// Jump only when grounded
{ const pl = createPlayer({ x: 0, y: 1, z: 0 }); sim(pl, {}, 2);
  const e = stepPlayer(pl, { jump: true }, plats, dt); assert.ok(e.jumped); assert.ok(pl.vy > 0);
  sim(pl, {}, 10); const e2 = stepPlayer(pl, { jump: true }, plats, dt); assert.ok(!e2.jumped); }

// Walking off the edge falls into water
{ const pl = createPlayer({ x: 0, y: 1, z: 0 }); const ev = sim(pl, { mx: 1, mz: 0 }, 200);
  assert.ok(pl.inWater); assert.ok(ev.some(e => e.fell)); }

// Can't pop up onto a higher platform by walking into its side
{ const p = [{ x: 0, z: 0, w: 4, d: 4, h: 1 }, { x: 4, z: 0, w: 4, d: 4, h: 3 }];
  const pl = createPlayer({ x: 0, y: 1, z: 0 }); sim(pl, { mx: 1 }, 60, p); assert.ok(pl.y < 3); }

// Default level: every gap is jumpable (horizontal reach of a jump > edge-to-edge gap)
{ const airtime = 2 * DEFAULT_PHYS.jumpSpeed / DEFAULT_PHYS.gravity; const reach = airtime * DEFAULT_PHYS.moveSpeed;
  const ps = DEFAULT_PLATFORMS;
  for (let i = 0; i < ps.length - 1; i++) {
    const a = ps[i], b = ps[i + 1];
    const gap = Math.abs(a.z - b.z) - (a.d + b.d) / 2;
    assert.ok(gap < reach * 0.8, `gap ${a.id}->${b.id} too big: ${gap}`);
    assert.ok(b.h - a.h < (DEFAULT_PHYS.jumpSpeed ** 2) / (2 * DEFAULT_PHYS.gravity), 'too tall');
  }
  assert.ok(surfaceAt(ps, DEFAULT_SPAWN.x, DEFAULT_SPAWN.z) === 1);
  assert.strictEqual(getPlatforms({}).length, ps.length); }

// Low-FPS (dt = 0.08s) jump & land on a higher platform without falling through
{ const p = [{ x: 0, z: 4, w: 4, d: 4, h: 1 }, { x: 0, z: -1, w: 3, d: 3, h: 1.5 }];
  const pl = createPlayer({ x: 0, y: 1, z: 4 });
  stepPlayer(pl, {}, p, 0.016);
  stepPlayer(pl, { mx: 0, mz: -1, jump: true }, p, 0.08);
  for (let i = 0; i < 12; i++) stepPlayer(pl, { mx: 0, mz: -1 }, p, 0.08);
  assert.ok(!pl.inWater, 'should not fall through platform at low FPS');
  assert.ok(pl.y >= 1.0); }

// Consecutive jumps across all 3 stages (unlocking bridges as we go)
for (const sNum of [1, 2, 3]) {
  const st = getStageData(sNum);
  for (const p of st.platforms) if (p.locked) p.locked = false;
  const pl = createPlayer(st.spawn);
  stepPlayer(pl, {}, st.platforms, dt);
  let t = 0;
  for (let i = 1; i < st.platforms.length; i++) {
    const target = st.platforms[i];
    if (target.id === 'bonus') continue;
    let landedOnTarget = false;
    let jumped = false;
    for (let step = 0; step < 180; step++) {
      t += dt;
      stepPlatforms(st.platforms, t);
      const dx = target.x - pl.x, dz = target.z - pl.z;
      const dist = Math.hypot(dx, dz);
      const mx = dist > 0.1 ? dx / dist : 0;
      const mz = dist > 0.1 ? dz / dist : 0;
      const shouldJump = !jumped && pl.grounded && surfaceAt(st.platforms, pl.x + mx * 0.6, pl.z + mz * 0.6, 0) === -Infinity;
      if (shouldJump) jumped = true;
      const ev = stepPlayer(pl, { mx, mz, jump: shouldJump }, st.platforms, dt);
      assert.ok(!pl.inWater, `Stage ${sNum} fell into water heading to ${target.id}`);
      if (pl.grounded && ev.platform === target && dist < 1.2) {
        landedOnTarget = true;
        break;
      }
    }
    assert.ok(landedOnTarget, `Stage ${sNum} failed to land on ${target.id}`);
    assert.strictEqual(pl.y, target.h, `Stage ${sNum} y mismatch on ${target.id}`);
  }
}

// Crumbly platform shakes, sinks (locked=true), then respawns
{ const cp = [{ id: 'c', x: 0, z: 0, w: 3, d: 3, h: 1, crumbly: true }];
  const pl = createPlayer({ x: 0, y: 1, z: 0 });
  stepPlayer(pl, {}, cp, dt);
  stepCrumblyPlatforms(cp, pl, dt);
  assert.ok(cp[0].crumbling);
  for (let i = 0; i < 90; i++) stepCrumblyPlatforms(cp, pl, dt);
  assert.ok(cp[0].locked, 'crumbly platform should sink after 1.4s');
  for (let i = 0; i < 160; i++) stepCrumblyPlatforms(cp, pl, dt);
  assert.ok(!cp[0].locked, 'crumbly platform should respawn after 2.5s'); }

console.log('physics tests passed');
