// Responsive on-screen joystick + jump button and keyboard controls.
export function createInput(root) {
  const state = { jumpQueued: false };
  const keys = new Set();
  let joyId = null, jx = 0, jy = 0;

  const ui = document.createElement('div');
  ui.innerHTML = `
    <style>
      .rq-touch-joy{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));
        width:clamp(112px,25vw,176px);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.16);
        border:2px solid rgba(255,255,255,.48);touch-action:none;pointer-events:auto;box-sizing:border-box}
      .rq-touch-knob{position:absolute;left:50%;top:50%;width:42%;height:42%;border-radius:50%;
        transform:translate(-50%,-50%);background:rgba(255,255,255,.88);box-shadow:0 3px 10px rgba(0,0,0,.3);pointer-events:none}
      .rq-touch-jump{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(26px,env(safe-area-inset-bottom));
        width:clamp(76px,17vw,118px);aspect-ratio:1;border-radius:50%;background:#4285F4;border:4px solid #fff;
        box-shadow:0 5px 14px rgba(0,0,0,.32);touch-action:none;pointer-events:auto;display:flex;align-items:center;
        justify-content:center;color:#fff;font:bold clamp(30px,7vw,46px) sans-serif;user-select:none}
      @media (orientation:landscape) and (max-height:500px){.rq-touch-joy{width:clamp(100px,24vh,142px);bottom:12px}.rq-touch-jump{width:clamp(70px,18vh,104px);bottom:16px}}
    </style>
    <div class="rq-touch-joy" id="joy"><div class="rq-touch-knob" id="knob"></div></div>
    <div class="rq-touch-jump" id="jumpBtn" aria-label="قفز">▲</div>`;
  ui.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20';
  root.appendChild(ui);
  const joy = ui.querySelector('#joy'), knob = ui.querySelector('#knob'), jumpBtn = ui.querySelector('#jumpBtn');

  const joyMove = (e) => {
    const r = joy.getBoundingClientRect();
    const radius = Math.max(24, r.width * 0.31);
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const length = Math.hypot(dx, dy);
    if (length > radius) { dx *= radius / length; dy *= radius / length; }
    jx = dx / radius; jy = dy / radius;
    knob.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
  };
  joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
  const joyEnd = e => {
    if (e.pointerId !== joyId) return;
    joyId = null; jx = jy = 0; knob.style.transform = 'translate(-50%,-50%)';
  };
  joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd); joy.addEventListener('lostpointercapture', joyEnd);
  jumpBtn.addEventListener('pointerdown', e => { state.jumpQueued = true; jumpBtn.style.transform = 'scale(.92)'; e.preventDefault(); });
  const jbUp = () => { jumpBtn.style.transform = ''; };
  jumpBtn.addEventListener('pointerup', jbUp); jumpBtn.addEventListener('pointercancel', jbUp); jumpBtn.addEventListener('lostpointercapture', jbUp);

  const onKey = (e, down) => {
    const k = e.key.toLowerCase();
    if (down) { if (k === ' ' && !keys.has(k)) state.jumpQueued = true; keys.add(k); } else keys.delete(k);
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  };
  const kd = e => onKey(e, true), ku = e => onKey(e, false);
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

  return {
    read() {
      let kx = 0, ky = 0;
      if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
      if (keys.has('d') || keys.has('arrowright')) kx += 1;
      if (keys.has('w') || keys.has('arrowup')) ky -= 1;
      if (keys.has('s') || keys.has('arrowdown')) ky += 1;
      const x = kx || jx, y = ky || jy;
      const jump = state.jumpQueued; state.jumpQueued = false;
      return { x, y, jump };
    },
    destroy() { ui.remove(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); },
  };
}
