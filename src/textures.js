// Procedural CanvasTextures & official logo loader for GDG River Quest.
const THREE = window.THREE;

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createGrassTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#58a642');
    grad.addColorStop(0.5, '#64b54c');
    grad.addColorStop(1, '#529c3d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(130,220,95,0.4)' : 'rgba(55,120,40,0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 6 - Math.random() * 6);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,190,0.5)' : 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createStoneTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbb389';
    ctx.fillRect(0, 0, w, h);
    const rows = 4, cols = 4, rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = 185 + Math.floor(Math.random() * 30);
        ctx.fillStyle = `rgb(${shade + 15}, ${shade}, ${shade - 35})`;
        ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  });
}

export function createWoodTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = (y / 32) % 2 ? '#7c5233' : '#966744';
      ctx.fillRect(0, y, w, 30);
      ctx.fillStyle = 'rgba(40,20,5,0.35)';
      ctx.fillRect(0, y + 30, w, 2);
    }
    ctx.strokeStyle = 'rgba(55,30,12,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const y = Math.random() * h;
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 8, w * 0.7, y + (Math.random() - 0.5) * 8, w, y);
      ctx.stroke();
    }
  });
}

export function createWaterBumpTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const rx = 12 + Math.random() * 26, ry = 5 + Math.random() * 10;
      const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
      g.addColorStop(0, 'rgba(255,255,255,0.45)');
      g.addColorStop(0.6, 'rgba(128,128,128,0.1)');
      g.addColorStop(1, 'rgba(60,60,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createWaterColorTexture() {
  return makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1488cc';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const len = 18 + Math.random() * 34;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(186,230,253,0.28)' : 'rgba(12,95,150,0.25)';
      ctx.lineWidth = 2 + Math.random() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 6, y + len);
      ctx.stroke();
    }
  });
}

export function createFlagTexture() {
  const tex = makeCanvas(256, 160, (ctx, w, h) => {
    const sh = h / 3;
    // Black, White, Green horizontal stripes
    ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, w, sh);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, sh, w, sh);
    ctx.fillStyle = '#007a3d'; ctx.fillRect(0, sh * 2, w, sh);
    // Red hoist triangle
    ctx.fillStyle = '#ce1126';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.36, h * 0.5);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function loadAssetTexture(assetId) {
  const localAssets = {
    gdg_logo: new URL('../assets/44dfa3f28cf747dea77426d1e48d9a72.webp', import.meta.url).href,
    devfest_logo: new URL('../assets/7aaa0428c5204d6dbd3cdc9c788ea1c8.webp', import.meta.url).href,
  };

  const asset = window.lib && window.lib.getAsset
    ? window.lib.getAsset(assetId)
    : null;

  const url = localAssets[assetId] || (asset && asset.url);
  if (!url) return null;

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const tex = loader.load(url);

  if ('SRGBColorSpace' in THREE) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }

  return tex;
}
