import { TYPE_LIST, TYPE_COLORS } from '../data/types.js';
import { playSFX } from '../audio/sfx.js';
import { setBgmTrack, setBgmDuck } from '../audio/bgm.js';
import { preloadCensoredSprite, applySpriteWithFallback } from '../utils/uiHelpers.js';
import { drawStonePlate } from './renderer.js';
import { battle } from './state.js';

/**
 * Dedicated full-screen celestial descent cutscene for 神*阿爾宙斯.
 * Stage 1A (0.00–1.05s): Daylight/twilight sky physically cracks & rips apart to reveal deep outer-space cosmos!
 * Stage 1B (1.05–2.25s): Towering volumetric Pillar of Creation slams down from the cosmos through the sky rift!
 * Stage 2  (2.25–3.25s): All 18 Pokemon Legends: Arceus 3D carved plates ignite & spiral into the pillar!
 * Stage 3  (3.25–4.60s): Creation supernova reveal of 神*阿爾宙斯 with all 18 plates orbiting in 3D!
 */

let activeDescent = null;
let overlayRoot = null;

function ensureDescentOverlay() {
  if (overlayRoot && overlayRoot.isConnected) return overlayRoot;

  const root = document.createElement('div');
  root.className = 'hidden fixed inset-0 z-[9200] overflow-hidden select-none flex items-center justify-center bg-[#02010a] transition-opacity duration-300';
  root.innerHTML = `
    <canvas data-role="back-canvas" class="absolute inset-0 w-full h-full block pointer-events-none"></canvas>
    <div class="relative z-10 flex flex-col items-center justify-center w-full h-full px-4 text-center pointer-events-none">
      <div data-role="top-badge" class="mb-2 sm:mb-4 transition-all duration-300">
        <span class="inline-flex items-center gap-2 px-4 py-1 rounded-full text-[11px] sm:text-xs font-black tracking-[0.26em] uppercase border bg-slate-950/65 text-amber-100 border-amber-300/80 shadow-[0_0_28px_rgba(251,191,36,0.65)] backdrop-blur-sm">
          ✦ CREATOR OF ALL DIMENSIONS ✦
        </span>
        <p data-role="subtitle" class="mt-2 px-3 py-0.5 rounded-full bg-slate-950/55 text-xs sm:text-sm font-black text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
          空間劇烈震盪——天界蒼穹正被撕裂！
        </p>
      </div>

      <div class="relative flex items-center justify-center w-52 h-52 sm:w-68 sm:h-68 my-1">
        <img data-role="god-sprite" class="w-44 h-44 sm:w-60 sm:h-60 object-contain transition-opacity duration-150" alt="神*阿爾宙斯" />
      </div>

      <div data-role="banner" class="mt-2 sm:mt-4 flex flex-col items-center">
        <div class="text-3xl sm:text-5xl md:text-6xl font-black tracking-wider bg-gradient-to-b from-white via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(251,191,36,0.98)]">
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
  godImg.style.transform = 'translateY(-160px) scale(0.5)';
  bannerEl.style.opacity = '0';
  bannerEl.style.transform = 'translateY(30px) scale(0.92)';
  flashEl.style.opacity = '0';
  subtitleEl.textContent = '空間劇烈震盪——天界蒼穹正被撕裂！';

  // Extended Stage 1 (Sky Tear + Cosmic Void + Pillar of Creation = 2.25s!)
  const PILLAR_T = 1.02;
  const PLATES_T = 2.25;
  const REVEAL_T = 3.28;
  const TOTAL_DUR = 4.65;
  const startTime = performance.now();

  // Pre-generated jagged rift seam profile (24 vertical segments down the screen)
  const RIFT_SEGS = 24;
  const riftJitter = Array.from({ length: RIFT_SEGS + 1 }, (_, i) => {
    const u = i / RIFT_SEGS;
    // Narrower at extreme top/bottom, jagged zig-zag in middle
    const env = Math.sin(u * Math.PI);
    const jag = Math.sin(i * 2.35) * 0.55 + Math.cos(i * 4.1) * 0.45;
    return { u, env, jag, toothL: (Math.random() - 0.5) * 26, toothR: (Math.random() - 0.5) * 26 };
  });

  // Drifting sky clouds (drawn on the outer sky panels that physically tear apart!)
  const clouds = Array.from({ length: 18 }, (_, i) => ({
    x: (i / 18) + (Math.random() - 0.5) * 0.12,
    y: 0.08 + Math.random() * 0.82,
    rx: 0.08 + Math.random() * 0.12,
    ry: 0.025 + Math.random() * 0.045,
    alpha: 0.22 + Math.random() * 0.26,
  }));

  // Shattered sky fragments peeling off the torn rift edges
  const skyShards = Array.from({ length: 28 }, (_, i) => ({
    side: i % 2 === 0 ? -1 : 1,
    u: 0.08 + Math.random() * 0.84,
    size: 10 + Math.random() * 24,
    rot: Math.random() * Math.PI * 2,
    rotSpd: (Math.random() - 0.5) * 3.8,
    drift: 0.45 + Math.random() * 1.15,
    delay: 0.18 + Math.random() * 0.65,
  }));

  // Deep-space twinkling starfield visible inside the ripped-open cosmos
  const cosmosStars = Array.from({ length: 155 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 2.4,
    twinkleOffset: Math.random() * Math.PI * 2,
    twinkleSpd: 2.5 + Math.random() * 5.0,
    color: i % 5 === 0 ? '#93c5fd' : (i % 5 === 1 ? '#fde68a' : (i % 5 === 2 ? '#e9d5ff' : '#ffffff')),
  }));

  // Burst/converging celestial sparks for Plates + Supernova
  const sparks = Array.from({ length: 90 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 90 + Math.random() * 0.2,
    dist: 0.14 + Math.random() * 0.72,
    size: 1.6 + Math.random() * 3.4,
    speed: 0.5 + Math.random() * 1.4,
    color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#fde047' : TYPE_COLORS[TYPE_LIST[i % TYPE_LIST.length]]),
    bx: 0,
    by: 0,
    bvx: 0,
    bvy: 0,
  }));

  const state = {
    rafId: null,
    pillarAudio: false,
    platesAudio: false,
    revealed: false,
  };
  activeDescent = state;

  // Stage 1A audio immediately: violent dimensional sky tear!
  playSFX('godStart', '一般');
  setBgmDuck(0.28, 0.18);
  setBgmTrack('mega', { restart: true, fadeInSec: 0.45 });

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

  // Draws the vivid outer-space cosmos (Milky Way nebula, spiral galaxy, ringed planet, twinkling stars)
  const drawDeepCosmos = (ctx, w, h, cx, cy, t) => {
    const spaceBg = ctx.createRadialGradient(cx, cy * 0.85, 10, cx, cy, Math.max(w, h) * 0.85);
    spaceBg.addColorStop(0, '#140c36');
    spaceBg.addColorStop(0.35, '#090620');
    spaceBg.addColorStop(0.75, '#040211');
    spaceBg.addColorStop(1, '#010006');
    ctx.fillStyle = spaceBg;
    ctx.fillRect(0, 0, w, h);

    // Diagonal Milky Way cosmic nebula band (purple -> cosmic blue -> stardust gold)
    ctx.save();
    ctx.translate(cx, cy * 0.92);
    ctx.rotate(-0.42 + t * 0.018);
    const neb1 = ctx.createRadialGradient(-w * 0.08, -h * 0.05, 10, 0, 0, Math.max(w, h) * 0.46);
    neb1.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
    neb1.addColorStop(0.35, 'rgba(59, 130, 246, 0.28)');
    neb1.addColorStop(0.68, 'rgba(236, 72, 153, 0.16)');
    neb1.addColorStop(1, 'rgba(2, 1, 10, 0)');
    ctx.fillStyle = neb1;
    ctx.scale(1.65, 0.58);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(w, h) * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Secondary golden-cyan cosmic nebula swirl
    ctx.save();
    ctx.translate(cx + w * 0.11, cy * 0.52);
    ctx.rotate(0.55 - t * 0.025);
    const neb2 = ctx.createRadialGradient(0, 0, 6, 0, 0, Math.min(w, h) * 0.34);
    neb2.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
    neb2.addColorStop(0.45, 'rgba(56, 189, 248, 0.24)');
    neb2.addColorStop(1, 'rgba(2, 1, 10, 0)');
    ctx.fillStyle = neb2;
    ctx.scale(1.4, 0.65);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant glowing cosmic ringed planet tucked inside the upper-left cosmos
    const plX = cx - Math.min(w, h) * 0.18;
    const plY = cy * 0.46;
    const plR = Math.max(14, Math.min(w, h) * 0.032);
    ctx.save();
    const plG = ctx.createRadialGradient(plX - plR * 0.35, plY - plR * 0.35, 2, plX, plY, plR);
    plG.addColorStop(0, '#e0e7ff');
    plG.addColorStop(0.45, '#6366f1');
    plG.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = plG;
    ctx.beginPath();
    ctx.arc(plX, plY, plR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(199, 210, 254, 0.58)';
    ctx.lineWidth = Math.max(1.5, plR * 0.12);
    ctx.beginPath();
    ctx.ellipse(plX, plY, plR * 2.1, plR * 0.48, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Distant spiral galaxy in upper-right cosmos
    const galX = cx + Math.min(w, h) * 0.20;
    const galY = cy * 0.62;
    const galR = Math.max(18, Math.min(w, h) * 0.055);
    ctx.save();
    ctx.translate(galX, galY);
    ctx.rotate(0.4 + t * 0.18);
    ctx.scale(1.55, 0.52);
    const galG = ctx.createRadialGradient(0, 0, 2, 0, 0, galR);
    galG.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    galG.addColorStop(0.32, 'rgba(253, 224, 71, 0.55)');
    galG.addColorStop(0.7, 'rgba(129, 140, 248, 0.22)');
    galG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = galG;
    ctx.beginPath();
    ctx.arc(0, 0, galR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp twinkling stars across the cosmos
    for (const st of cosmosStars) {
      const tw = 0.45 + 0.55 * Math.sin(t * st.twinkleSpd + st.twinkleOffset);
      const sx = st.x * w;
      const sy = st.y * h;
      ctx.fillStyle = st.color;
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
      // Subtle 4-point gleam on bright stars
      if (st.r > 2.1 && tw > 0.72) {
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 0.9;
        const arm = st.r * 3.1;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy); ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm); ctx.lineTo(sx, sy + arm);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };

  // Draws the torn sky panels (left & right halves of a real blue celestial sky + drifting clouds)
  // that physically peel apart to expose the deep cosmos behind them!
  const drawTearingSkyPanels = (ctx, w, h, cx, t) => {
    // Tear opening progress:
    // 0.00–0.22s: violent crack zig-zags down the sky
    // 0.22–1.25s: sky rips wide open revealing the cosmos!
    // 1.25–2.65s: sky panels stay torn apart at left/right edges so you clearly see the ripped sky framing outer space!
    // 2.65–3.25s: sky panels finally dissolve completely as the 18 plates consume the heavens
    const openProg = t < 0.18
      ? 0
      : Math.min(1, (t - 0.18) / 0.92);
    const easeOpen = 1 - Math.pow(1 - openProg, 2.6);
    const vanishProg = t < 2.55 ? 0 : Math.min(1, (t - 2.55) / 0.70);
    const skyAlpha = Math.max(0, 1 - vanishProg);
    if (skyAlpha <= 0.01) return;

    const maxHalfGap = w * 0.43 + vanishProg * w * 0.18;
    const halfGap = easeOpen * maxHalfGap;
    const crackGrow = Math.min(1, t / 0.22);

    // Build jagged left & right tear edge coordinates
    const leftEdge = [];
    const rightEdge = [];
    for (let i = 0; i <= RIFT_SEGS; i++) {
      const seg = riftJitter[i];
      const y = seg.u * h;
      const baseSpan = halfGap * (0.58 + 0.42 * seg.env);
      const zig = seg.jag * (22 + easeOpen * 32);
      leftEdge.push({ x: cx - baseSpan + zig + seg.toothL * easeOpen, y });
      rightEdge.push({ x: cx + baseSpan + zig + seg.toothR * easeOpen, y });
    }

    const drawSkyHalf = (isLeft) => {
      ctx.save();
      ctx.globalAlpha = skyAlpha;
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(0, 0);
        for (const pt of leftEdge) ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(0, h);
      } else {
        ctx.moveTo(w, 0);
        for (const pt of rightEdge) ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(w, h);
      }
      ctx.closePath();
      ctx.clip();

      // Vibrant daylight-to-celestial-twilight sky gradient (unmistakably "the sky"!)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#0c4a6e');
      skyGrad.addColorStop(0.32, '#0284c7');
      skyGrad.addColorStop(0.68, '#38bdf8');
      skyGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft sunlit clouds drifting outward with each torn sky half
      const shiftX = (isLeft ? -1 : 1) * halfGap * 0.42;
      for (const cl of clouds) {
        const clX = cl.x * w + shiftX;
        const clY = cl.y * h;
        const cg = ctx.createRadialGradient(clX, clY, 4, clX, clY, cl.rx * w);
        cg.addColorStop(0, `rgba(255, 255, 255, ${cl.alpha * 1.35})`);
        cg.addColorStop(0.55, `rgba(224, 242, 254, ${cl.alpha * 0.75})`);
        cg.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(clX, clY, cl.rx * w, cl.ry * h, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawSkyHalf(true);
    drawSkyHalf(false);

    // Molten golden-cyan dimensional tear rim glowing along BOTH jagged ripped edges!
    const drawRiftEdgeGlow = (pts, limitCount) => {
      if (limitCount < 2) return;
      ctx.save();
      ctx.globalAlpha = skyAlpha * (0.75 + Math.sin(t * 28) * 0.22);
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'round';
      // Wide fiery gold plasma rim
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < limitCount; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // Electric cyan-gold dimensional seam
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < limitCount; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // White-hot incandescent tear core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < limitCount; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
      ctx.restore();
    };

    const segCount = Math.max(2, Math.floor(crackGrow * (RIFT_SEGS + 1)));
    drawRiftEdgeGlow(leftEdge, segCount);
    if (openProg > 0.01) {
      drawRiftEdgeGlow(rightEdge, segCount);
    }

    // Shattered blue sky fragments peeling & flying away from the rift edges!
    if (t >= 0.16 && skyAlpha > 0.1) {
      for (const sh of skyShards) {
        if (t < sh.delay) continue;
        const st = t - sh.delay;
        if (st > 1.35) continue;
        const sp = st / 1.35;
        const edgePts = sh.side < 0 ? leftEdge : rightEdge;
        const idx = Math.min(RIFT_SEGS, Math.floor(sh.u * RIFT_SEGS));
        const basePt = edgePts[idx];
        const sx = basePt.x + sh.side * (12 + sp * 115 * sh.drift);
        const sy = basePt.y + (sp * sp) * 45 - sp * 18;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sh.rot + st * sh.rotSpd);
        ctx.globalAlpha = skyAlpha * (1 - sp);
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        const s = sh.size * (1 - sp * 0.45);
        ctx.beginPath();
        ctx.moveTo(-s * 0.5, -s * 0.4);
        ctx.lineTo(s * 0.6, -s * 0.15);
        ctx.lineTo(s * 0.2, s * 0.55);
        ctx.lineTo(-s * 0.45, s * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  // Draws the towering volumetric Pillar of Creation slamming straight down from outer space!
  const drawPillarOfCreation = (ctx, w, h, cx, cy, minDim, t) => {
    if (t < PILLAR_T - 0.12) return;
    const pt = Math.max(0, t - (PILLAR_T - 0.12));
    // Fast dramatic slam from top (y=0) to bottom (y=h) in 0.28s, then stays blazing!
    const dropProg = Math.min(1, pt / 0.28);
    const easeDrop = 1 - Math.pow(1 - dropProg, 3);
    const beamBottom = easeDrop * h;

    const intensity = t < REVEAL_T
      ? Math.min(1, pt / 0.35)
      : Math.max(0.24, 1 - (t - REVEAL_T) * 0.62);
    const pulse = 1 + Math.sin(t * 22) * 0.06;
    const outerW = minDim * (0.20 + Math.min(0.11, pt * 0.09)) * pulse;
    const coreW = outerW * 0.36;

    ctx.save();
    // 1. Massive outer golden heavenly radiance
    const gOuter = ctx.createLinearGradient(cx - outerW, 0, cx + outerW, 0);
    gOuter.addColorStop(0, 'rgba(251, 191, 36, 0)');
    gOuter.addColorStop(0.22, `rgba(245, 158, 11, ${0.42 * intensity})`);
    gOuter.addColorStop(0.40, `rgba(254, 240, 138, ${0.78 * intensity})`);
    gOuter.addColorStop(0.50, `rgba(255, 255, 255, ${0.98 * intensity})`);
    gOuter.addColorStop(0.60, `rgba(254, 240, 138, ${0.78 * intensity})`);
    gOuter.addColorStop(0.78, `rgba(245, 158, 11, ${0.42 * intensity})`);
    gOuter.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = gOuter;
    ctx.fillRect(cx - outerW, 0, outerW * 2, beamBottom);

    // 2. Molten pure-white creation core beam
    const gCore = ctx.createLinearGradient(cx - coreW, 0, cx + coreW, 0);
    gCore.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gCore.addColorStop(0.3, `rgba(255, 255, 255, ${0.92 * intensity})`);
    gCore.addColorStop(0.5, `rgba(255, 255, 255, ${intensity})`);
    gCore.addColorStop(0.7, `rgba(255, 255, 255, ${0.92 * intensity})`);
    gCore.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gCore;
    ctx.fillRect(cx - coreW, 0, coreW * 2, beamBottom);

    // 3. Swirling golden divine energy ribbons spiralling down the Pillar of Creation
    for (let strand = 0; strand < 2; strand++) {
      ctx.save();
      ctx.strokeStyle = strand === 0 ? '#fef08a' : '#ffffff';
      ctx.globalAlpha = 0.72 * intensity;
      ctx.lineWidth = strand === 0 ? 4.2 : 2.4;
      ctx.beginPath();
      const segs = 40;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const y = u * beamBottom;
        const phase = u * Math.PI * 5 - t * 11 + strand * Math.PI;
        const x = cx + Math.sin(phase) * outerW * 0.62;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Horizontal divine halo rings pulsing downward along the pillar!
    for (let r = 0; r < 4; r++) {
      const prog = (pt * 0.85 + r * 0.25) % 1;
      const ry = prog * beamBottom;
      const ringRx = outerW * (0.78 + Math.sin(prog * Math.PI) * 0.52);
      const ringRy = Math.max(8, ringRx * 0.22);
      ctx.save();
      ctx.strokeStyle = r % 2 === 0 ? '#ffffff' : '#fde047';
      ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.78 * intensity;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx, ry, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Blazing celestial impact flare at top cosmic source & bottom horizon
    const topFlare = ctx.createRadialGradient(cx, 0, 6, cx, 0, outerW * 1.85);
    topFlare.addColorStop(0, `rgba(255,255,255,${intensity})`);
    topFlare.addColorStop(0.45, `rgba(254,240,138,${0.55 * intensity})`);
    topFlare.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = topFlare;
    ctx.beginPath();
    ctx.arc(cx, 0, outerW * 1.85, 0, Math.PI * 2);
    ctx.fill();

    if (dropProg >= 0.85) {
      const botFlare = ctx.createRadialGradient(cx, h, 8, cx, h, outerW * 2.1);
      botFlare.addColorStop(0, `rgba(255,255,255,${intensity * 0.95})`);
      botFlare.addColorStop(0.4, `rgba(253,224,71,${0.58 * intensity})`);
      botFlare.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = botFlare;
      ctx.beginPath();
      ctx.ellipse(cx, h, outerW * 2.2, outerW * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawFrame = (now) => {
    if (!activeDescent) return;
    const t = (now - startTime) / 1000;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const bctx = resizeCanvas(backCanvas, w, h, dpr);
    const fctx = resizeCanvas(frontCanvas, w, h, dpr);

    // Subtle dramatic camera rumble during sky-tearing & Pillar of Creation impact
    let shakeX = 0;
    let shakeY = 0;
    if (t < 0.75) {
      const mag = (1 - t / 0.75) * 7;
      shakeX = (Math.random() - 0.5) * mag;
      shakeY = (Math.random() - 0.5) * mag;
    } else if (t >= PILLAR_T - 0.05 && t < PILLAR_T + 0.55) {
      const mag = (1 - (t - (PILLAR_T - 0.05)) / 0.60) * 10;
      shakeX = (Math.random() - 0.5) * mag;
      shakeY = (Math.random() - 0.5) * mag;
    }
    bctx.translate(shakeX, shakeY);
    fctx.translate(shakeX, shakeY);

    const cx = w * 0.5;
    const cy = h * 0.44;
    const minDim = Math.min(w, h);

    // Stage 1B Audio: Pillar of Creation slams down from deep space!
    if (t >= PILLAR_T && !state.pillarAudio) {
      state.pillarAudio = true;
      playSFX('godPillar', '一般');
      subtitleEl.textContent = '深邃宇宙顯現！創世光柱自星海深處降臨！';
    }

    // Stage 2 Audio: 18 Legends Plates ignite & converge
    if (t >= PLATES_T && !state.platesAudio) {
      state.platesAudio = true;
      playSFX('godResonate', '一般');
      subtitleEl.textContent = '十八屬性石板齊鳴共鳴・創世神力匯聚！';
    }

    // Stage 3 Reveal: Creation Supernova + 神*阿爾宙斯 descends!
    if (t >= REVEAL_T && !state.revealed) {
      state.revealed = true;
      playSFX('godDescend', '一般');
      setBgmDuck(1.0, 0.35);
      if (onDescent) onDescent();
      for (const s of sparks) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 280 + Math.random() * 720;
        s.bx = cx;
        s.by = cy;
        s.bvx = Math.cos(ang) * spd;
        s.bvy = Math.sin(ang) * spd;
      }
      godImg.style.opacity = '1';
      subtitleEl.textContent = '萬物創造者降臨戰場！';
    }

    // LAYER 1: Deep starry outer-space cosmos (Milky Way, spiral galaxy, ringed planet, 155 stars)
    drawDeepCosmos(bctx, w, h, cx, cy, t);

    // LAYER 2: Real blue sky + clouds physically ripping apart left & right to reveal the cosmos!
    drawTearingSkyPanels(bctx, w, h, cx, t);

    // LAYER 3: Towering Pillar of Creation descending straight down through the torn sky!
    drawPillarOfCreation(bctx, w, h, cx, cy, minDim, t);

    // LAYER 4: Rotating Hall of Origin Golden Wheel (emerges with Pillar & Plates)
    if (t >= PILLAR_T + 0.35) {
      const wheelAlpha = Math.min(1, (t - (PILLAR_T + 0.35)) / 0.55);
      bctx.save();
      bctx.translate(cx, cy);
      bctx.globalAlpha = wheelAlpha;
      const rayCnt = 24;
      const raySpin = t * (t < REVEAL_T ? 0.52 : 0.28);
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
          ? `rgba(254, 240, 138, ${t < REVEAL_T ? 0.08 : 0.14})`
          : `rgba(255, 255, 255, ${t < REVEAL_T ? 0.05 : 0.09})`;
        bctx.fill();
      }
      for (let r = 0; r < 2; r++) {
        bctx.save();
        bctx.rotate(t * (r === 0 ? 0.88 : -1.2));
        const rad = minDim * (r === 0 ? 0.25 : 0.34);
        bctx.strokeStyle = r === 0 ? 'rgba(254, 240, 138, 0.78)' : 'rgba(251, 191, 36, 0.48)';
        bctx.lineWidth = r === 0 ? 3 : 2;
        bctx.setLineDash(r === 0 ? [18, 10] : [8, 14]);
        bctx.beginPath();
        bctx.arc(0, 0, rad, 0, Math.PI * 2);
        bctx.stroke();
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
    }

    // LAYER 5: Stage 2 & Stage 3 — All 18 Pokemon Legends: Arceus 3D Carved Stone Plates!
    const totalPlates = TYPE_LIST.length;
    const tilt = -0.16;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const frontPlates = [];

    if (t >= PLATES_T - 0.35 && t < REVEAL_T) {
      const p = Math.max(0, Math.min(1, (t - (PLATES_T - 0.35)) / (REVEAL_T - (PLATES_T - 0.35))));
      const spiral = p < 0.38 ? 0 : Math.pow((p - 0.38) / 0.62, 1.75);
      const orbitRx = minDim * (0.44 - spiral * 0.32);
      const orbitRy = minDim * (0.20 - spiral * 0.13);
      const spin = (t - PLATES_T) * (1.4 + spiral * 4.6);

      for (let i = 0; i < totalPlates; i++) {
        const appearT = (PLATES_T - 0.35) + i * 0.028;
        if (t < appearT) continue;
        const enter = Math.min(1, (t - appearT) / 0.22);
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
        const ignite = p > 0.25 ? Math.min(1, (p - 0.25) / 0.48) : 0;

        if (ignite > 0.05) {
          bctx.save();
          bctx.strokeStyle = col;
          bctx.globalAlpha = ignite * 0.62 * enter;
          bctx.lineWidth = 2 + ignite * 2.6;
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

      // Converging divine core orb inside the Pillar of Creation
      const orbR = minDim * (0.06 + p * 0.14) * (1 + Math.sin(t * 28) * 0.08);
      const orbG = fctx.createRadialGradient(cx, cy, 4, cx, cy, orbR);
      orbG.addColorStop(0, '#ffffff');
      orbG.addColorStop(0.45, `rgba(254, 240, 138, ${0.45 + p * 0.5})`);
      orbG.addColorStop(1, 'rgba(251, 191, 36, 0)');
      fctx.fillStyle = orbG;
      fctx.beginPath();
      fctx.arc(cx, cy, orbR, 0, Math.PI * 2);
      fctx.fill();

      // Radiant silhouette gliding down the Pillar of Creation
      const ease = 1 - Math.pow(1 - p, 2.4);
      godImg.style.opacity = String(Math.min(0.95, p * 1.2));
      godImg.style.transform = `translateY(${(1 - ease) * -155}px) scale(${0.62 + ease * 0.42})`;
      godImg.style.filter = `brightness(${2.5 + p * 7}) saturate(${Math.max(0.05, 1 - p)}) drop-shadow(0 0 ${32 + p * 46}px rgba(254,240,138,0.98))`;

      // Converging 18-color sparks
      for (const s of sparks) {
        const r = Math.max(12, s.dist * minDim * (1 - spiral * 0.86));
        const a = s.angle + t * s.speed * 1.6;
        bctx.fillStyle = s.color;
        bctx.globalAlpha = 0.85;
        bctx.beginPath();
        bctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, s.size, 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.globalAlpha = 1;
    } else if (t >= REVEAL_T) {
      // Stage 3: Supernova shockwaves + majestic 3D orbiting ring of all 18 Legends Plates around 神*阿爾宙斯!
      const rt = t - REVEAL_T;
      const expand = Math.min(1, rt / 0.36);
      const easeOut = 1 - Math.pow(1 - expand, 3);
      const orbitRx = minDim * (0.14 + easeOut * 0.25);
      const orbitRy = minDim * (0.06 + easeOut * 0.10);
      const spin = REVEAL_T * 2.2 + rt * 1.45;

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

      for (const s of sparks) {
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

      const punch = rt < 0.25 ? 0.62 + (rt / 0.25) * 0.56 : 1.18 - Math.min(0.10, (rt - 0.25) * 0.18);
      const floatY = Math.sin(rt * 4.5) * 7;
      godImg.style.transform = `translateY(${floatY}px) scale(${punch})`;
      godImg.style.filter = 'drop-shadow(0 0 36px rgba(254,240,138,0.95)) drop-shadow(0 18px 34px rgba(0,0,0,0.78))';

      const bp = Math.min(1, rt / 0.30);
      const bEase = 1 - Math.pow(1 - bp, 3);
      bannerEl.style.opacity = String(bEase);
      bannerEl.style.transform = `translateY(${(1 - bEase) * 30}px) scale(${0.92 + bEase * 0.08})`;
    }

    frontPlates.sort((a, b) => a.depth - b.depth);
    for (const pl of frontPlates) {
      drawStonePlate(fctx, pl.px, pl.py, pl.pw, pl.ph, pl.rot, pl.tName, true, pl.glow, pl.alpha);
    }

    // Brief subtle golden impact flash when Pillar of Creation slams down + big supernova flash at REVEAL_T
    let flashAlpha = 0;
    if (t >= PILLAR_T - 0.06 && t < PILLAR_T + 0.28) {
      const pf = (t - (PILLAR_T - 0.06)) / 0.34;
      flashAlpha = Math.max(flashAlpha, Math.sin(pf * Math.PI) * 0.42);
    }
    if (t >= REVEAL_T - 0.18 && t < REVEAL_T + 0.04) {
      flashAlpha = Math.max(flashAlpha, (t - (REVEAL_T - 0.18)) / 0.22);
    } else if (t >= REVEAL_T + 0.04 && t < REVEAL_T + 0.52) {
      flashAlpha = Math.max(flashAlpha, Math.max(0, 1 - (t - (REVEAL_T + 0.04)) / 0.48));
    }
    flashEl.style.opacity = String(Math.min(1, flashAlpha));

    // Smooth fade out back into the 2D arena
    if (t >= TOTAL_DUR - 0.32) {
      root.style.opacity = String(Math.max(0, (TOTAL_DUR - t) / 0.32));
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
