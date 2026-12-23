// Pure player physics: movement, gravity, jumping, landing on box/moving platforms,
// locked bridges, water detection, and moving obstacle collisions.
// No DOM / window / lib access — unit-tested in tests/physics.test.mjs.

export const DEFAULT_PHYS = {
  moveSpeed: 6,
  jumpSpeed: 9,
  gravity: 24,
  radius: 0.4,
  waterLevel: 0,
  coyoteTime: 0.16,
  jumpBuffer: 0.15,
};

export function createPlayer(spawn) {
  return {
    x: spawn.x, y: spawn.y, z: spawn.z,
    vx: 0, vy: 0, vz: 0,
    grounded: false, coyote: 0, jumpBuf: 0, inWater: false, facing: Math.PI,
    standingOn: null,
  };
}

/** Update moving platforms for time t (seconds) and record frame delta (dx, dz). */
export function stepPlatforms(platforms, t) {
  for (const p of platforms) {
    if (!p.move) { p.dx = 0; p.dz = 0; continue; }
    const bx = p.baseX ?? p.x;
    const bz = p.baseZ ?? p.z;
    const off = Math.sin(t * p.move.speed) * p.move.amp;
    const nx = p.move.axis === 'z' ? bx : bx + off;
    const nz = p.move.axis === 'z' ? bz + off : bz;
    p.dx = nx - p.x;
    p.dz = nz - p.z;
    p.x = nx;
    p.z = nz;
  }
}

/** Update crumbly platforms: shake for 1.4s after player lands, sink for 2.5s, then respawn. */
export function stepCrumblyPlatforms(platforms, pl, dt) {
  for (const p of platforms) {
    if (!p.crumbly) continue;
    if (p.respawnTimer > 0) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        p.respawnTimer = 0;
        p.crumbling = false;
        p.crumbleTimer = 0;
        p.locked = false;
      }
      continue;
    }
    if (!p.crumbling && pl.grounded && pl.standingOn === p) {
      p.crumbling = true;
      p.crumbleTimer = 1.4;
    }
    if (p.crumbling) {
      p.crumbleTimer -= dt;
      if (p.crumbleTimer <= 0) {
        p.locked = true;
        p.respawnTimer = 2.5;
      }
    }
  }
}

/** Update moving obstacles for time t (seconds). */
export function stepObstacles(obstacles, t) {
  for (const o of obstacles) {
    const bx = o.baseX ?? o.x;
    const bz = o.baseZ ?? o.z;
    const off = Math.sin(t * o.speed) * o.amp;
    o.x = o.axis === 'z' ? bx : bx + off;
    o.z = o.axis === 'z' ? bz + off : bz;
  }
}

/** Top surface y of the unlocked platform under (x,z), or -Infinity. */
export function surfaceAt(platforms, x, z, r = 0) {
  let best = -Infinity;
  for (const p of platforms) {
    if (p.locked) continue;
    if (Math.abs(x - p.x) <= p.w / 2 + r * 0.65 && Math.abs(z - p.z) <= p.d / 2 + r * 0.65) {
      if (p.h > best) best = p.h;
    }
  }
  return best;
}

/** Highest unlocked platform under (x,z) whose top is at or below maxH. */
export function platformUnder(platforms, x, z, r = 0, maxH = Infinity) {
  let best = null;
  for (const p of platforms) {
    if (p.locked) continue;
    if (p.h > maxH) continue;
    if (Math.abs(x - p.x) <= p.w / 2 + r * 0.65 && Math.abs(z - p.z) <= p.d / 2 + r * 0.65) {
      if (!best || p.h > best.h) best = p;
    }
  }
  return best;
}

function subStepPlayer(pl, input, platforms, dt, phys, carryMoving) {
  const ev = { jumped: false, landed: false, fell: false, platform: null };
  if (pl.inWater) return ev;

  if (carryMoving && pl.grounded && pl.standingOn && !pl.standingOn.locked) {
    pl.x += pl.standingOn.dx || 0;
    pl.z += pl.standingOn.dz || 0;
  }

  let mx = input.mx || 0, mz = input.mz || 0;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  pl.vx = mx * phys.moveSpeed;
  pl.vz = mz * phys.moveSpeed;
  if (len > 0.05) pl.facing = Math.atan2(mx, mz);

  if (input.jump) {
    pl.jumpBuf = phys.jumpBuffer ?? 0.15;
  } else {
    pl.jumpBuf = Math.max(0, (pl.jumpBuf || 0) - dt);
  }

  if (pl.jumpBuf > 0 && (pl.grounded || pl.coyote > 0)) {
    pl.vy = phys.jumpSpeed;
    pl.grounded = false;
    pl.coyote = 0;
    pl.jumpBuf = 0;
    pl.standingOn = null;
    ev.jumped = true;
  }

  const prevY = pl.y;
  pl.x += pl.vx * dt;
  pl.z += pl.vz * dt;
  pl.vy -= phys.gravity * dt;
  pl.y += pl.vy * dt;

  // Forgiving top-cap tolerance (0.35u) prevents clipping through the top edge of a platform
  // when arriving at its footprint while descending, while still blocking tall walls.
  const under = platformUnder(platforms, pl.x, pl.z, phys.radius, prevY + 0.35);
  const top = under ? under.h : -Infinity;
  const wasGrounded = pl.grounded;

  if (pl.vy <= 0 && top > -Infinity && pl.y <= top + 0.02 && prevY >= top - 0.35) {
    pl.y = top;
    pl.vy = 0;
    if (!wasGrounded) ev.landed = true;
    pl.grounded = true;
    pl.coyote = phys.coyoteTime;
    pl.standingOn = under;
    ev.platform = under;
  } else {
    if (wasGrounded) pl.coyote = phys.coyoteTime;
    else pl.coyote = Math.max(0, pl.coyote - dt);
    pl.grounded = false;
    pl.standingOn = null;
  }

  if (pl.y < phys.waterLevel - 0.3) {
    pl.inWater = true;
    ev.fell = true;
  }
  return ev;
}

/**
 * Advance the player one step (automatically sub-stepped at <= 1/60s for rock-solid collisions).
 * input: { mx, mz } (world-space direction, length <= 1), jump (bool, edge-triggered)
 * Returns events: { jumped, landed, fell, platform }
 */
export function stepPlayer(pl, input, platforms, dt, phys = DEFAULT_PHYS) {
  const steps = Math.max(1, Math.ceil(dt / (1 / 60)));
  const subDt = dt / steps;
  const agg = { jumped: false, landed: false, fell: false, platform: null };
  for (let i = 0; i < steps; i++) {
    const subIn = i === 0 ? input : { mx: input.mx, mz: input.mz, jump: false };
    const ev = subStepPlayer(pl, subIn, platforms, subDt, phys, i === 0);
    if (ev.jumped) agg.jumped = true;
    if (ev.landed) agg.landed = true;
    if (ev.fell) agg.fell = true;
    if (ev.platform) agg.platform = ev.platform;
  }
  return agg;
}

export function checkObstacleHit(pl, obstacles, radius = 0.4) {
  if (pl.inWater) return null;
  for (const o of obstacles) {
    const d = Math.hypot(pl.x - o.x, pl.z - o.z);
    if (d < (o.r || 0.5) + radius && Math.abs(pl.y + 0.6 - o.y) < 0.9) {
      return o;
    }
  }
  return null;
}

export function respawn(pl, spawn) {
  Object.assign(pl, createPlayer(spawn));
}
