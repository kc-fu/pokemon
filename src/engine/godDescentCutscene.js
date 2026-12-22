import { TYPE_LIST, TYPE_COLORS } from '../data/types.js';
import { playSFX } from '../audio/sfx.js';
import { setBgmTrack, setBgmDuck } from '../audio/bgm.js';
import { preloadCensoredSprite, applySpriteWithFallback } from '../utils/uiHelpers.js';
import { drawStonePlate } from './renderer.js';
import { battle } from './state.js';

/**
 * Dedicated full-screen celestial descent cutscene for 神*阿爾宙斯.
 * Dynamically mounted on demand (zero hints in static HTML).
 * Freezes battle simulation & locks all controls via battle.cinematicLock.
 */

let activeDescent = null;
let overlayRoot = null;

function ensureDescentOverlay() {
  if (overlayRoot && overlayRoot.isConnected) return overlayRoot;

  const root = document.createElement('div');
  root.className = 'hidden fixed inset-0 z-[9200] overflow-hidden select-none flex items-center justify-center bg-[#06050e]/95 transition-opacity duration-300';
  root.innerHTML = `
    <canvas data-role="back-canvas" class="absolute inset-0 w-full h-full block pointer-events-none"></canvas>
    <div class="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 text-center pointer-events-none">
      <div data-role="top-badge" class="mb-2 sm:mb-4 transition-all duration-300">
        <span class="inline-flex items-center gap-2 px-4 py-1 rounded-full text-[11px] sm:text-xs font-black tracking-[0.26em] uppercase border bg-amber-400/20 text-amber-100 border-amber-300/80 shadow-[0_0_28px_rgba(251,191,36,0.6)]">
          ✦ CREATOR OF ALL DIMENSIONS ✦
        </span>
        <p data-role="subtitle" class="mt-2 text-xs sm:text-sm font-bold text-amber-100/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          宇宙原初之光甦醒・十八屬性石板齊鳴！
        </p>
      </div>

      <div class="relative flex items-center justify-center w-52 h-52 sm:w-68 sm:h-68 my-1">
        <img data-role="god-sprite" class="w-44 h-44 sm:w-60 sm:h-60 object-contain transition-opacity duration-150" alt="神*阿爾宙斯" />
      </div>

      <div data-role="banner" class="mt-2 sm:mt-4 flex flex-col items-center">
        <div class="text-3xl sm:text-5xl md:text-6xl font-black tracking-wider bg-gradient-to-b from-white via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_26px_rgba(251,191,36,0.95)]">
          神*阿爾宙斯
        </div>
        <div class="mt-1.5 text-[11px] sm:text-xs font-black tracking-[0.22em] text-amber-200/95 uppercase drop-shadow">
          ✦ 十八屬性石板・創世完全體降臨 ✦
        </div>
        <div class="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-xl">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-amber-500/25 text-amber-100 border border-amber-300/70 shadow">⚡ 移速 +100%</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-sky-500/25 text-sky-100 border border-sky-300/70 shadow">🛡️ 全屬性神禦適應</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-fuchsia-500/25 text-fuchsia-100 border border-fuchsia-300/70 shadow">⚖️ 制裁光礫絕佳轉換</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black bg-emerald-500/25 text-emerald-100 border border-emerald-300/70 shadow">💚 每秒 5% HP 再生</span>
        </div>
      </div>
    </div>
    <canvas data-role="front-canvas" class="absolute inset-0 z-20 w-full h-full block pointer-events-none"></canvas>
    <div data-role="flash" class="absolute inset-0 z-30 bg-gradient-to-b from-white via-amber-50 to-amber-200 pointer-events-none opacity-0"></div>
  `;
  document.body.appendChild(root);
  overlayRoot = root;
  return root;
}

export function cancelGodDescentCutscene() {
  if (!activeDescent) return;
  if (activeDescent.rafId) cancelAnimationFrame(activeDescent.rafId);
  if (overlayRoot) {
    overlayRoot.classList.add('hidden');
    overlayRoot.style.opacity = '1';
  }
  activeDescent = null;
  battle.cinematicLock = false;
  setBgmDuck(1.0, 0.25);
}

export function playGodDescentCutscene({ onDescent, onComplete }) {
  cancelGodDescentCutscene();

  const root = ensureDescentOverlay();
  const backCanvas = root.querySelector('[data-role="back-canvas"]');
  const frontCanvas = root.querySelector('[data-role="front-canvas"]');
  const godImg = root.querySelector('[data-role="god-sprite"]');
  const bannerEl = root.querySelector('[data-role="banner"]');
  const subtitleEl = root.querySelector('[data-role="subtitle"]');
  const flashEl = root.querySelector('[data-role="flash"]');

  battle.cinematicLock = true;
  preloadCensoredSprite(493);
  applySpriteWithFallback(godImg, 493, '神*阿爾宙斯', '一般', 'none', 493);

  root.classList.remove('hidden');
  root.style.opacity = '1';
  godImg.style.opacity = '0';
  godImg.style.transform = 'translateY(-140px) scale(0.55)';
  bannerEl.style.opacity = '0';
  bannerEl.style.transform = 'translateY(30px) scale(0.92)';
  flashEl.style.opacity = '0';
  subtitleEl.textContent = '宇宙原初之光甦醒・十八屬性石板齊鳴！';

  const TOTAL_DUR = 3.25;
  const REVEAL_T = 1.85;
  const startTime = performance.now();

  const stars = Array.from({ length: 84 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 84 + Math.random() * 0.2,
    dist: 0.14 + Math.random() * 0.72,
    size: 1.5 + Math.random() * 3.4,
    speed: 0.5 + Math.random() * 1.4,
    color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#fde047' : TYPE_COLORS[TYPE_LIST[i % TYPE_LIST.length]]),
    bx: 0,
    by: 0,
    bvx: 0,
    bvy: 0,
  }));

  const state = {
    rafId: null,
    phase2Audio: false,
    revealed: false,
  };
  activeDescent = state;

  // Phase 1 celestial chime & BGM duck
  playSFX('godStart', '一般');
  setBgmDuck(0.35, 0.18);
  setBgmTrack('mega', { restart: true, fadeInSec: 0.35 });

  const resizeCanvas = (cv, w, h, dpr) => {
    const pw = Math.floor(w * dpr);
    const ph = Math.floor(h * dpr);
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw;
      cv.height = ph;
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  };

  const drawFrame = (now) => {
    if (!activeDescent) return;
    const t = (now - startTime) / 1000;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const bctx = resizeCanvas(backCanvas, w, h, dpr);
    const fctx = resizeCanvas(frontCanvas, w, h, dpr);

    const cx = w * 0.5;
    const cy = h * 0.44;
    const minDim = Math.min(w, h);

    if (t >= 0.78 && !state.phase2Audio) {
      state.phase2Audio = true;
      playSFX('godResonate', '一般');
      subtitleEl.textContent = '全屬性石板共鳴匯聚・創世之神降臨！';
    }

    if (t >= REVEAL_T && !state.revealed) {
      state.revealed = true;
      playSFX('godDescend', '一般');
      setBgmDuck(1.0, 0.35);
      if (onDescent) onDescent();
      for (const s of stars) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 260 + Math.random() * 680;
        s.bx = cx;
        s.by = cy;
        s.bvx = Math.cos(ang) * spd;
        s.bvy = Math.sin(ang) * spd;
      }
      godImg.style.opacity = '1';
      subtitleEl.textContent = '萬物創造者降臨戰場！';
    }

    // 1. Cosmic Hall of Origin golden nebula background
    const bgGrad = bctx.createRadialGradient(cx, cy, 8, cx, cy, minDim * 0.85);
    if (t < REVEAL_T) {
      const p1 = Math.min(1, t / REVEAL_T);
      bgGrad.addColorStop(0, `rgba(254, 240, 138, ${0.22 + p1 * 0.42})`);
      bgGrad.addColorStop(0.38, `rgba(217, 119, 6, ${0.18 + p1 * 0.18})`);
      bgGrad.addColorStop(0.75, 'rgba(30, 27, 75, 0.35)');
      bgGrad.addColorStop(1, 'rgba(6, 5, 14, 0)');
    } else {
      bgGrad.addColorStop(0, 'rgba(255, 251, 235, 0.52)');
      bgGrad.addColorStop(0.32, 'rgba(251, 191, 36, 0.32)');
      bgGrad.addColorStop(0.68, 'rgba(99, 102, 241, 0.16)');
      bgGrad.addColorStop(1, 'rgba(6, 5, 14, 0)');
    }
    bctx.fillStyle = bgGrad;
    bctx.fillRect(0, 0, w, h);

    // 2. Towering pillar of golden heavenly light piercing down from the top
    const pillarAlpha = t < REVEAL_T
      ? Math.min(1, t / 0.45) * (0.45 + 0.4 * (t / REVEAL_T))
      : Math.max(0.18, 0.85 - (t - REVEAL_T) * 0.52);
    const pillarW = minDim * (t < REVEAL_T ? (0.12 + (t / REVEAL_T) * 0.14) : (0.28 - Math.min(0.12, (t - REVEAL_T) * 0.1)));
    const pilGrad = bctx.createLinearGradient(cx - pillarW, 0, cx + pillarW, 0);
    pilGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
    pilGrad.addColorStop(0.28, `rgba(251, 191, 36, ${pillarAlpha * 0.45})`);
    pilGrad.addColorStop(0.5, `rgba(255, 255, 255, ${pillarAlpha * 0.92})`);
    pilGrad.addColorStop(0.72, `rgba(251, 191, 36, ${pillarAlpha * 0.45})`);
    pilGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    bctx.fillStyle = pilGrad;
    bctx.fillRect(cx - pillarW, 0, pillarW * 2, h);

    // 3. Sacred Hall of Origin rotating golden wheel & celestial rays
    bctx.save();
    bctx.translate(cx, cy);
    const rayCnt = 24;
    const raySpin = t * (t < REVEAL_T ? 0.55 : 0.28);
    for (let i = 0; i < rayCnt; i++) {
      const a = (Math.PI * 2 * i) / rayCnt + raySpin;
      const inR = minDim * 0.14;
      const outR = Math.max(w, h) * 0.9;
      bctx.beginPath();
      bctx.moveTo(Math.cos(a) * inR, Math.sin(a) * inR);
      bctx.lineTo(Math.cos(a + 0.022) * outR, Math.sin(a + 0.022) * outR);
      bctx.lineTo(Math.cos(a - 0.022) * outR, Math.sin(a - 0.022) * outR);
      bctx.closePath();
      bctx.fillStyle = i % 2 === 0
        ? `rgba(254, 240, 138, ${t < REVEAL_T ? 0.09 : 0.14})`
        : `rgba(255, 255, 255, ${t < REVEAL_T ? 0.06 : 0.10})`;
      bctx.fill();
    }

    // Dual golden sacred rings (Arceus golden wheel motif)
    for (let r = 0; r < 2; r++) {
      bctx.save();
      bctx.rotate(t * (r === 0 ? 0.9 : -1.25));
      const rad = minDim * (r === 0 ? 0.25 : 0.34);
      bctx.strokeStyle = r === 0 ? 'rgba(254, 240, 138, 0.72)' : 'rgba(251, 191, 36, 0.45)';
      bctx.lineWidth = r === 0 ? 3 : 2;
      bctx.setLineDash(r === 0 ? [18, 10] : [8, 14]);
      bctx.beginPath();
      bctx.arc(0, 0, rad, 0, Math.PI * 2);
      bctx.stroke();
      // 4 cardinal jewel nodes on the inner golden wheel
      if (r === 0) {
        bctx.setLineDash([]);
        for (let k = 0; k < 4; k++) {
          const ka = (Math.PI * 0.5) * k;
          bctx.fillStyle = '#4ade80';
          bctx.strokeStyle = '#fef08a';
          bctx.lineWidth = 2;
          bctx.beginPath();
          bctx.arc(Math.cos(ka) * rad, Math.sin(ka) * rad, 5.5, 0, Math.PI * 2);
          bctx.fill();
          bctx.stroke();
        }
      }
      bctx.restore();
    }
    bctx.restore();

    // 4. All 18 Pokemon Legends: Arceus 3D Carved Stone Plates!
    const totalPlates = TYPE_LIST.length;
    const tilt = -0.16;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const frontPlates = [];

    if (t < REVEAL_T) {
      // Phase 1-2: 18 plates appear around the heavens, ignite sequentially with elemental beams, then spiral tightly inward!
      const p = Math.min(1, t / REVEAL_T);
      const spiral = p < 0.48 ? 0 : Math.pow((p - 0.48) / 0.52, 1.8);
      const orbitRx = minDim * (0.44 - spiral * 0.32);
      const orbitRy = minDim * (0.20 - spiral * 0.13);
      const spin = t * (1.25 + spiral * 4.4);

      for (let i = 0; i < totalPlates; i++) {
        const appearT = i * 0.036;
        if (t < appearT) continue;
        const enter = Math.min(1, (t - appearT) / 0.25);
        const tName = TYPE_LIST[i];
        const col = TYPE_COLORS[tName] || '#fde047';
        const ang = spin + (Math.PI * 2 * i) / totalPlates;
        const lx = Math.cos(ang) * orbitRx;
        const ly = Math.sin(ang) * orbitRy;
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;
        const depth = Math.sin(ang);
        const sc = (0.76 + (depth + 1) * 0.22) * (0.5 + 0.5 * enter);
        const pw = Math.max(18, minDim * 0.036) * sc;
        const ph = pw * 1.52;
        const rot = tilt + Math.cos(ang) * 0.2;
        const ignite = p > 0.35 ? Math.min(1, (p - 0.35) / 0.45) : 0;

        // Elemental energy tether converging into center
        if (ignite > 0.05) {
          bctx.save();
          bctx.strokeStyle = col;
          bctx.globalAlpha = ignite * 0.58 * enter;
          bctx.lineWidth = 2 + ignite * 2.5;
          bctx.beginPath();
          bctx.moveTo(px, py);
          bctx.lineTo(cx, cy);
          bctx.stroke();
          bctx.restore();
        }

        if (depth < 0) {
          drawStonePlate(bctx, px, py, pw, ph, rot, tName, true, ignite * 0.85, enter * 0.9);
        } else {
          frontPlates.push({ depth, px, py, pw, ph, rot, tName, glow: ignite * 0.95, alpha: enter });
        }
      }

      // Central converging golden divine orb + descending silhouette
      const orbR = minDim * (0.06 + p * 0.14) * (1 + Math.sin(t * 28) * 0.08);
      const orbG = fctx.createRadialGradient(cx, cy, 4, cx, cy, orbR);
      orbG.addColorStop(0, '#ffffff');
      orbG.addColorStop(0.45, `rgba(254, 240, 138, ${0.45 + p * 0.5})`);
      orbG.addColorStop(1, 'rgba(251, 191, 36, 0)');
      fctx.fillStyle = orbG;
      fctx.beginPath();
      fctx.arc(cx, cy, orbR, 0, Math.PI * 2);
      fctx.fill();

      // Silhouette glides down the golden pillar before full reveal
      if (t > 0.45) {
        const dp = Math.min(1, (t - 0.45) / (REVEAL_T - 0.45));
        const ease = 1 - Math.pow(1 - dp, 2.5);
        godImg.style.opacity = String(Math.min(0.95, dp * 1.15));
        godImg.style.transform = `translateY(${(1 - ease) * -130}px) scale(${0.65 + ease * 0.38})`;
        godImg.style.filter = `brightness(${2.5 + dp * 7}) saturate(${Math.max(0.05, 1 - dp)}) drop-shadow(0 0 ${30 + dp * 46}px rgba(254,240,138,0.98))`;
      }

      // Converging celestial stardust
      for (const s of stars) {
        const r = Math.max(12, s.dist * minDim * (1 - spiral * 0.86));
        const a = s.angle + t * s.speed * 1.6;
        bctx.fillStyle = s.color;
        bctx.globalAlpha = 0.85;
        bctx.beginPath();
        bctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, s.size, 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.globalAlpha = 1;
    } else {
      // Phase 3: Supernova shockwaves + majestic 3D orbiting ring of all 18 Legends Plates around 神*阿爾宙斯!
      const rt = t - REVEAL_T;
      const expand = Math.min(1, rt / 0.36);
      const easeOut = 1 - Math.pow(1 - expand, 3);
      const orbitRx = minDim * (0.14 + easeOut * 0.25);
      const orbitRy = minDim * (0.06 + easeOut * 0.10);
      const spin = REVEAL_T * 2.5 + rt * 1.45;

      // 3 expanding creation shockwaves
      for (let k = 0; k < 3; k++) {
        const ringT = rt - k * 0.08;
        if (ringT > 0 && ringT < 0.85) {
          const rp = ringT / 0.85;
          bctx.save();
          bctx.strokeStyle = k === 0 ? '#ffffff' : (k === 1 ? '#fde047' : '#38bdf8');
          bctx.globalAlpha = Math.max(0, 1 - rp);
          bctx.lineWidth = Math.max(2, 18 * (1 - rp));
          bctx.beginPath();
          bctx.arc(cx, cy, 42 + rp * minDim * 0.92, 0, Math.PI * 2);
          bctx.stroke();
          bctx.restore();
        }
      }

      // Outward 18-color celestial burst sparks
      for (const s of stars) {
        const px = s.bx + s.bvx * rt;
        const py = s.by + s.bvy * rt;
        const alpha = Math.max(0, 1 - rt * 0.88);
        if (alpha <= 0) continue;
        bctx.fillStyle = s.color;
        bctx.globalAlpha = alpha;
        bctx.beginPath();
        bctx.arc(px, py, s.size * (1.25 - rt * 0.45), 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.globalAlpha = 1;

      // 18 Legends Plates orbiting majestically in front & behind 神*阿爾宙斯
      for (let i = 0; i < totalPlates; i++) {
        const tName = TYPE_LIST[i];
        const ang = spin + (Math.PI * 2 * i) / totalPlates;
        const lx = Math.cos(ang) * orbitRx;
        const ly = Math.sin(ang) * orbitRy;
        const px = cx + lx * cosT - ly * sinT;
        const py = cy + lx * sinT + ly * cosT;
        const depth = Math.sin(ang);
        const sc = 0.78 + (depth + 1) * 0.24;
        const pw = Math.max(20, minDim * 0.039) * sc;
        const ph = pw * 1.52;
        const rot = tilt + Math.cos(ang) * 0.16;
        const glow = Math.max(0.18, 0.85 - rt * 0.75);
        if (depth < 0) {
          drawStonePlate(bctx, px, py, pw, ph, rot, tName, true, glow * 0.7, 0.88);
        } else {
          frontPlates.push({ depth, px, py, pw, ph, rot, tName, glow, alpha: 1 });
        }
      }

      // Heroic 神*阿爾宙斯 float + punch-in reveal
      const punch = rt < 0.25 ? 0.62 + (rt / 0.25) * 0.56 : 1.18 - Math.min(0.10, (rt - 0.25) * 0.18);
      const floatY = Math.sin(rt * 4.5) * 7;
      godImg.style.transform = `translateY(${floatY}px) scale(${punch})`;
      godImg.style.filter = 'drop-shadow(0 0 36px rgba(254,240,138,0.95)) drop-shadow(0 18px 34px rgba(0,0,0,0.78))';

      // Title banner glides in
      const bp = Math.min(1, rt / 0.30);
      const bEase = 1 - Math.pow(1 - bp, 3);
      bannerEl.style.opacity = String(bEase);
      bannerEl.style.transform = `translateY(${(1 - bEase) * 30}px) scale(${0.92 + bEase * 0.08})`;
    }

    frontPlates.sort((a, b) => a.depth - b.depth);
    for (const pl of frontPlates) {
      drawStonePlate(fctx, pl.px, pl.py, pl.pw, pl.ph, pl.rot, pl.tName, true, pl.glow, pl.alpha);
    }

    // White-gold supernova flash around REVEAL_T (1.68s -> 2.32s)
    let flashAlpha = 0;
    if (t >= REVEAL_T - 0.18 && t < REVEAL_T + 0.04) {
      flashAlpha = (t - (REVEAL_T - 0.18)) / 0.22;
    } else if (t >= REVEAL_T + 0.04 && t < REVEAL_T + 0.52) {
      flashAlpha = Math.max(0, 1 - (t - (REVEAL_T + 0.04)) / 0.48);
    }
    flashEl.style.opacity = String(Math.min(1, flashAlpha));

    // Smooth fade out into the 2D arena
    if (t >= TOTAL_DUR - 0.30) {
      root.style.opacity = String(Math.max(0, (TOTAL_DUR - t) / 0.30));
    }

    if (t >= TOTAL_DUR) {
      cancelGodDescentCutscene();
      battle.lastTime = performance.now();
      if (onComplete) onComplete();
      return;
    }

    state.rafId = requestAnimationFrame(drawFrame);
  };

  state.rafId = requestAnimationFrame(drawFrame);
}
