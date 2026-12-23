// Level layout data (pure) for 3 distinct stages + backwards-compatible DEFAULT_PLATFORMS.
// Platforms: { id, x, z, w, d, h, kind, locked?, checkpoint?, move? }

export const DEFAULT_PLATFORMS = [
  { id: 'bankA', x: 0, z: 8, w: 14, d: 8, h: 1, kind: 'bank' },
  { id: 'p1', x: 0, z: 1.5, w: 3, d: 3, h: 1, kind: 'float' },
  { id: 'p2', x: 2.5, z: -3.5, w: 3, d: 3, h: 1.4, kind: 'float' },
  { id: 'p3', x: -1, z: -8.5, w: 3, d: 3, h: 1.8, kind: 'float' },
  { id: 'bridge', x: -1, z: -14.5, w: 1.6, d: 7, h: 1.8, kind: 'bridge' },
  { id: 'p4', x: 2, z: -21, w: 3, d: 3, h: 1.4, kind: 'float' },
  { id: 'bankB', x: 0, z: -29, w: 14, d: 8, h: 1, kind: 'bank' },
];

export const DEFAULT_SPAWN = { x: 0, y: 1, z: 9 };

export function getPlatforms(config) {
  const p = config && Array.isArray(config.platforms) && config.platforms.length ? config.platforms : DEFAULT_PLATFORMS;
  return p.map(o => ({ ...o, baseX: o.x, baseZ: o.z, dx: 0, dz: 0 }));
}

export const STAGES = {
  1: {
    num: 1,
    name: 'المرحلة 1: البداية',
    subtitle: 'نهر هادئ ومنصات واسعة',
    skyColor: 0x8ecae6,
    fogColor: 0x9bd4ee,
    waterColor: 0x1488cc,
    spawn: { x: 0, y: 1, z: 9 },
    platforms: [
      { id: 'bankA', x: 0, z: 8, w: 14, d: 8, h: 1, kind: 'bank' },
      { id: 'p1', x: 0, z: 1.5, w: 3.4, d: 3.4, h: 1, kind: 'float', storyStation: true },
      { id: 'p2', x: 2.2, z: -3.5, w: 3.4, d: 3.4, h: 1.3, kind: 'float', checkpoint: true, storyStation: true },
      { id: 'p3', x: -0.5, z: -8.5, w: 3.4, d: 3.4, h: 1.6, kind: 'float', gateFor: 'bridge1', storyStation: true },
      { id: 'bridge1', x: -0.5, z: -14.5, w: 2.0, d: 7, h: 1.6, kind: 'bridge', locked: true },
      { id: 'p4', x: 1.5, z: -21, w: 3.4, d: 3.4, h: 1.3, kind: 'float', storyStation: true },
      { id: 'p5', x: -1.2, z: -27.2, w: 3.5, d: 3.5, h: 1.5, kind: 'float', checkpoint: true, storyStation: true },
      { id: 'bankB', x: 0, z: -36.5, w: 14, d: 9, h: 1, kind: 'bank', goal: true },
    ],
    pickups: [
      { id: 'c1', type: 'coin', x: 0, y: 1.6, z: 1.5 },
      { id: 'c2', type: 'coin', x: 2.2, y: 1.9, z: -3.5 },
      { id: 's1', type: 'star', x: -0.5, y: 2.2, z: -14.5 },
      { id: 'c3', type: 'coin', x: 1.5, y: 1.9, z: -21 },
      { id: 'c4', type: 'coin', x: -1.2, y: 2.1, z: -27.2 },
      { id: 'ch1', type: 'chest', x: -4.2, y: 1.0, z: -34.5 },
    ],
    obstacles: [],
  },
  2: {
    num: 2,
    name: 'المرحلة 2: التحدي',
    subtitle: 'منصات متحركة وجسور ضيقة',
    skyColor: 0x72b5e8,
    fogColor: 0x8cc8ee,
    waterColor: 0x0d74b8,
    spawn: { x: 0, y: 1, z: 9 },
    platforms: [
      { id: 'bankA', x: 0, z: 8, w: 14, d: 8, h: 1, kind: 'bank' },
      { id: 'p1', x: 0, z: 1.5, w: 3.0, d: 3.0, h: 1.1, kind: 'float', gateFor: 'bridge1', storyStation: true },
      { id: 'bridge1', x: 0, z: -4.0, w: 1.4, d: 6.0, h: 1.2, kind: 'bridge', locked: true },
      { id: 'p2', x: 0, z: -9.5, w: 3.2, d: 3.2, h: 1.4, kind: 'float', checkpoint: true, storyStation: true },
      { id: 'pm1', x: 0, z: -15.0, w: 3.0, d: 3.0, h: 1.5, kind: 'float', move: { axis: 'x', amp: 2.2, speed: 1.4 }, storyStation: true },
      { id: 'p3', x: -1.5, z: -20.5, w: 3.0, d: 3.0, h: 1.6, kind: 'float', gateFor: 'bridge2', storyStation: true },
      { id: 'bridge2', x: -0.8, z: -26.0, w: 1.4, d: 6.0, h: 1.5, kind: 'bridge', locked: true },
      { id: 'p4', x: 1.2, z: -32.2, w: 3.1, d: 3.1, h: 1.6, kind: 'float', storyStation: true },
      { id: 'p5', x: -1.0, z: -38.4, w: 3.2, d: 3.2, h: 1.7, kind: 'float', checkpoint: true, storyStation: true },
      { id: 'bankB', x: 0, z: -47.5, w: 14, d: 9, h: 1, kind: 'bank', goal: true },
    ],
    pickups: [
      { id: 'c1', type: 'coin', x: 0, y: 1.7, z: 1.5 },
      { id: 'sh1', type: 'shield', x: 0, y: 2.1, z: -15.0 },
      { id: 's1', type: 'star', x: 0, y: 1.8, z: -4.0 },
      { id: 'ch1', type: 'chest', x: 0.7, y: 1.4, z: -9.5 },
      { id: 'c2', type: 'coin', x: -1.5, y: 2.2, z: -20.5 },
      { id: 's2', type: 'star', x: -0.8, y: 2.1, z: -26.0 },
      { id: 'c3', type: 'coin', x: 1.2, y: 2.0, z: -32.2 },
      { id: 'ch2', type: 'chest', x: 4.0, y: 1.0, z: -45.5 },
    ],
    obstacles: [
      { id: 'o1', x: 0, y: 1.9, z: -9.5, axis: 'x', amp: 1.3, speed: 2.4, r: 0.55 },
      { id: 'o2', x: -0.8, y: 2.0, z: -26.0, axis: 'x', amp: 0.7, speed: 2.8, r: 0.5 },
    ],
  },
  3: {
    num: 3,
    name: 'المرحلة 3: العبور الأخير',
    subtitle: 'الطريق النهائي إلى جامعة الأقصى',
    skyColor: 0xf4a261,
    fogColor: 0xe9c46a,
    waterColor: 0x0b5d99,
    spawn: { x: 0, y: 1, z: 9 },
    platforms: [
      { id: 'bankA', x: 0, z: 8, w: 14, d: 8, h: 1, kind: 'bank' },
      { id: 'p1', x: -1.5, z: 1.5, w: 2.8, d: 2.8, h: 1.2, kind: 'float', crumbly: true, storyStation: true },
      { id: 'pm1', x: 0, z: -3.8, w: 2.8, d: 2.8, h: 1.5, kind: 'float', move: { axis: 'x', amp: 2.4, speed: 1.7 }, storyStation: true },
      { id: 'p2', x: 2.0, z: -9.2, w: 3.0, d: 3.0, h: 1.6, kind: 'float', checkpoint: true, gateFor: 'bridge1', storyStation: true },
      { id: 'bridge1', x: 1.0, z: -14.8, w: 1.4, d: 6.2, h: 1.6, kind: 'bridge', locked: true },
      { id: 'pm2', x: -1.0, z: -20.5, w: 2.8, d: 2.8, h: 1.7, kind: 'float', move: { axis: 'x', amp: 2.2, speed: 1.9 }, storyStation: true },
      { id: 'bonus', x: -5.2, z: -20.5, w: 2.8, d: 2.8, h: 1.7, kind: 'float' },
      { id: 'p3', x: 0, z: -26.0, w: 3.2, d: 3.2, h: 1.8, kind: 'float', checkpoint: true, gateFor: 'bridge2', storyStation: true },
      { id: 'bridge2', x: 0, z: -32.2, w: 1.8, d: 7.4, h: 1.8, kind: 'bridge', locked: true },
      { id: 'p4', x: 2.0, z: -39.0, w: 3.0, d: 3.0, h: 1.8, kind: 'float', storyStation: true },
      { id: 'p5', x: -1.0, z: -45.2, w: 3.2, d: 3.2, h: 1.9, kind: 'float', checkpoint: true, storyStation: true },
      { id: 'bankB', x: 0, z: -54.5, w: 16, d: 10, h: 1, kind: 'bank', goal: true },
    ],
    pickups: [
      { id: 'c1', type: 'coin', x: -1.5, y: 1.8, z: 1.5 },
      { id: 'db1', type: 'double', x: 2.0, y: 2.2, z: -9.2 },
      { id: 'c2', type: 'coin', x: 1.0, y: 2.2, z: -14.8 },
      { id: 'sh1', type: 'shield', x: -1.0, y: 2.3, z: -20.5 },
      { id: 'ch1', type: 'chest', x: -5.2, y: 1.7, z: -20.5 },
      { id: 's1', type: 'star', x: -5.2, y: 2.8, z: -20.5 },
      { id: 's2', type: 'star', x: 0, y: 2.4, z: -32.2 },
      { id: 'c3', type: 'coin', x: 2.0, y: 2.2, z: -39.0 },
      { id: 'ch2', type: 'chest', x: 4.5, y: 1.0, z: -52.5 },
    ],
    obstacles: [
      { id: 'o1', x: 1.0, y: 2.1, z: -14.8, axis: 'x', amp: 0.75, speed: 3.1, r: 0.5 },
      { id: 'o2', x: 0, y: 2.3, z: -26.0, axis: 'x', amp: 1.4, speed: 2.8, r: 0.55 },
      { id: 'o3', x: 0, y: 2.3, z: -32.2, axis: 'x', amp: 0.85, speed: 3.3, r: 0.5 },
    ],
  },
};

export function getStageData(stageNum, cfg) {
  const s = STAGES[stageNum] || STAGES[1];
  const useCustom = stageNum === 1 && cfg && Array.isArray(cfg.platforms) && cfg.platforms.length;
  const plats = (useCustom ? cfg.platforms : s.platforms).map(o => ({
    ...o,
    baseX: o.x,
    baseZ: o.z,
    dx: 0,
    dz: 0,
  }));
  return {
    ...s,
    platforms: plats,
    pickups: s.pickups.map(p => ({ ...p, collected: false })),
    obstacles: s.obstacles.map(o => ({ ...o, baseX: o.x, baseZ: o.z })),
  };
}
