import { TYPE_COLORS } from '../data/types.js';
import { playSFX } from '../audio/sfx.js';
import { setBgmTrack, setBgmDuck } from '../audio/bgm.js';
import { preloadCensoredSprite, applySpriteWithFallback } from '../utils/uiHelpers.js';
import { battle } from './state.js';

/**
 * Full-screen Mega Evolution animated cutscene!
 * Plays identically for BOTH Player and Enemy Mega Evolutions.
 * Freezes battle simulation & locks all user inputs until completion.
 */

let activeCutscene = null;

export function cancelMegaCutscene() {
  if (!activeCutscene) return;
  if (activeCutscene.rafId) cancelAnimationFrame(activeCutscene.rafId);
  for (const tid of activeCutscene.timers) clearTimeout(tid);
  const overlay = document.getElementById('mega-cutscene-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('mega-flash-active', 'mega-reveal-active', 'mega-exit-active');
  }
  activeCutscene = null;
  battle.cinematicLock = false;
  setBgmDuck(1.0, 0.25);
}

function buildStatBoostHtml(megaData) {
  const chips = [];
  const pct = (v) => Math.round((v - 1) * 100);
  if (megaData.atk && megaData.atk !== 1) {
    const p = pct(megaData.atk);
    chips.push(`<span class="mega-stat-chip">${p > 0 ? '⚔️ 攻 +' + p + '%' : '⚔️ 攻 ' + p + '%'}</span>`);
  }
  if (megaData.def && megaData.def !== 1) {
    const p = pct(megaData.def);
    chips.push(`<span class="mega-stat-chip">${p > 0 ? '🛡️ 防 +' + p + '%' : '🛡️ 防 ' + p + '%'}</span>`);
  }
  if (megaData.spd && megaData.spd !== 1) {
    const p = pct(megaData.spd);
    chips.push(`<span class="mega-stat-chip">${p > 0 ? '⚡ 速 +' + p + '%' : '⚡ 速 ' + p + '%'}</span>`);
  }
  chips.push('<span class="mega-stat-chip mega-stat-heal">💚 HP +14%</span>');
  return chips.join('');
}

export function playMegaEvolutionCutscene({ mon, megaData, onMorph, onComplete }) {
  cancelMegaCutscene();

  const overlay = document.getElementById('mega-cutscene-overlay');
  const canvas = document.getElementById('mega-cutscene-canvas');
  const sideBadge = document.getElementById('mega-cs-side');
  const subtitleEl = document.getElementById('mega-cs-subtitle');
  const titleEl = document.getElementById('mega-cs-title');
  const typesEl = document.getElementById('mega-cs-types');
  const statsEl = document.getElementById('mega-cs-stats');
  const baseImg = document.getElementById('mega-cs-base-sprite');
  const megaImg = document.getElementById('mega-cs-mega-sprite');
  const flashEl = document.getElementById('mega-cs-flash');
  const bannerEl = document.getElementById('mega-cs-banner');
  const keystoneEl = document.getElementById('mega-cs-keystone');

  if (!overlay || !canvas) {
    if (onMorph) onMorph();
    if (onComplete) onComplete();
    return;
  }

  // Freeze battle & lock all controls
  battle.cinematicLock = true;

  const isPlayer = !!mon.isPlayer;
  const primaryColor = TYPE_COLORS[megaData.types[0]] || '#e879f9';
  const secondaryColor = TYPE_COLORS[megaData.types[1]] || (isPlayer ? '#38bdf8' : '#fb7185');

  // Preload & pre-bake Mega eye-mosaic artwork with CORS so Phase 3 reveal is crisp & instant
  preloadCensoredSprite(megaData.spriteId);

  // Setup DOM visuals
  overlay.dataset.side = isPlayer ? 'player' : 'enemy';
  overlay.style.setProperty('--mega-c1', primaryColor);
  overlay.style.setProperty('--mega-c2', secondaryColor);
  overlay.classList.remove('hidden', 'mega-flash-active', 'mega-reveal-active', 'mega-exit-active');

  const isZMega = !!megaData.isZMega;
  if (sideBadge) {
    sideBadge.textContent = isPlayer
      ? (isZMega ? 'PLAYER Z-MEGA EVOLUTION' : 'PLAYER MEGA EVOLUTION')
      : (isZMega ? 'RIVAL Z-MEGA EVOLUTION' : 'RIVAL MEGA EVOLUTION');
    sideBadge.className = isPlayer
      ? 'inline-flex items-center gap-2 px-4 py-1 rounded-full text-[11px] sm:text-xs font-black tracking-[0.22em] uppercase border bg-sky-500/25 text-sky-200 border-sky-300/70 shadow-[0_0_24px_rgba(56,189,248,0.55)]'
      : 'inline-flex items-center gap-2 px-4 py-1 rounded-full text-[11px] sm:text-xs font-black tracking-[0.22em] uppercase border bg-rose-500/25 text-rose-200 border-rose-300/70 shadow-[0_0_24px_rgba(244,63,94,0.55)]';
  }
  if (subtitleEl) {
    subtitleEl.textContent = isZMega
      ? `${mon.name} 引爆了 Z 次元超極限共鳴，覺醒為 Z 超級進化！`
      : `${mon.name} 的超級石與鑰石產生了強烈共鳴！`;
  }
  if (titleEl) {
    titleEl.textContent = megaData.label;
  }
  if (typesEl) {
    typesEl.innerHTML = megaData.types
      .map((t) => `<span style="background:${TYPE_COLORS[t] || '#64748b'}" class="px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-black text-white shadow border border-white/40">${t}</span>`)
      .join('');
  }
  if (statsEl) {
    statsEl.innerHTML = buildStatBoostHtml(megaData);
  }

  applySpriteWithFallback(baseImg, mon.spriteId, mon.name, mon.types[0], mon.cssFilter, mon.id);
  applySpriteWithFallback(megaImg, megaData.spriteId, megaData.label, megaData.types[0], 'none', mon.id);

  // Reset stage classes
  if (baseImg) {
    baseImg.style.opacity = '1';
    baseImg.style.transform = 'scale(0.88)';
    baseImg.style.filter = 'drop-shadow(0 0 28px rgba(255,255,255,0.65))';
  }
  if (megaImg) {
    megaImg.style.opacity = '0';
    megaImg.style.transform = 'scale(0.45)';
  }
  if (bannerEl) {
    bannerEl.style.opacity = '0';
    bannerEl.style.transform = 'translateY(28px) scale(0.92)';
  }
  if (keystoneEl) {
    keystoneEl.style.opacity = '1';
    keystoneEl.style.transform = 'scale(0.8)';
  }
  if (flashEl) {
    flashEl.style.opacity = '0';
  }

  // Particle system for the full-screen cutscene canvas
  const TOTAL_DUR = 2.75;
  const startTime = performance.now();
  const particles = Array.from({ length: 78 }, (_, i) => ({
    angle: (Math.PI * 2 * i) / 78 + Math.random() * 0.25,
    dist: 120 + Math.random() * 480,
    speed: 140 + Math.random() * 280,
    size: 2.2 + Math.random() * 4.5,
    hue: (i * 19) % 360,
    burstVx: 0,
    burstVy: 0,
  }));

  const state = {
    rafId: null,
    timers: [],
    morphed: false,
    phase2Audio: false,
    phase3Audio: false,
  };
  activeCutscene = state;

  // Phase 1 Audio immediately + switch to epic Mega BGM (ducked during resonance SFX, swells on reveal!)
  playSFX('megaStart', megaData.types[0]);
  setBgmDuck(0.45, 0.18);
  setBgmTrack('mega', { restart: true, fadeInSec: 0.30 });

  const drawFrame = (now) => {
    if (!activeCutscene) return;
    const t = (now - startTime) / 1000;

    // Resize canvas crisply
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.45;
    const minDim = Math.min(w, h);

    // Trigger Phase 2 Audio (DNA Helix & Resonance)
    if (t >= 0.58 && !state.phase2Audio) {
      state.phase2Audio = true;
      playSFX('megaResonate', megaData.types[0]);
    }

    // Trigger Phase 3 Morph + Burst Audio + swell Mega BGM to full power!
    if (t >= 1.56 && !state.morphed) {
      state.morphed = true;
      state.phase3Audio = true;
      playSFX('megaBurst', megaData.types[0]);
      setBgmDuck(1.0, 0.35);
      if (onMorph) onMorph();
      // Convert particles to outward starburst
      for (const pt of particles) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 280 + Math.random() * 680;
        pt.x = cx;
        pt.y = cy;
        pt.burstVx = Math.cos(ang) * spd;
        pt.burstVy = Math.sin(ang) * spd;
      }
      if (baseImg) baseImg.style.opacity = '0';
      if (megaImg) megaImg.style.opacity = '1';
      if (keystoneEl) keystoneEl.style.opacity = '0';
      overlay.classList.add('mega-reveal-active');
    }

    // 1. Deep radial energy glow
    const bgGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, minDim * 0.72);
    if (t < 1.56) {
      const pulse = 0.28 + Math.sin(t * 14) * 0.08;
      bgGlow.addColorStop(0, `rgba(232, 121, 249, ${pulse + 0.2})`);
      bgGlow.addColorStop(0.42, isPlayer ? 'rgba(56, 189, 248, 0.24)' : 'rgba(244, 63, 94, 0.24)');
      bgGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    } else {
      bgGlow.addColorStop(0, `${primaryColor}66`);
      bgGlow.addColorStop(0.38, `${secondaryColor}33`);
      bgGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    }
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Dynamic Anime Speedlines radiating from center
    ctx.save();
    ctx.translate(cx, cy);
    const rayCount = 32;
    const spin = t * (t < 1.56 ? 0.9 : 0.45);
    for (let i = 0; i < rayCount; i++) {
      const ang = (Math.PI * 2 * i) / rayCount + spin;
      const innerR = minDim * (t < 1.56 ? 0.22 : 0.16);
      const outerR = Math.max(w, h) * 0.85;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * innerR, Math.sin(ang) * innerR);
      ctx.lineTo(Math.cos(ang + 0.025) * outerR, Math.sin(ang + 0.025) * outerR);
      ctx.lineTo(Math.cos(ang - 0.025) * outerR, Math.sin(ang - 0.025) * outerR);
      ctx.closePath();
      const hue = (i * 22 + t * 180) % 360;
      ctx.fillStyle = `hsla(${hue}, 92%, 68%, ${t < 1.56 ? 0.11 : 0.16})`;
      ctx.fill();
    }
    ctx.restore();

    // 3. Phase 1-2: Rotating 3D-Projected Rainbow DNA Double Helix + Resonance Rings
    if (t < 1.62) {
      const p2 = Math.max(0, Math.min(1, (t - 0.12) / 1.44));
      const helixH = minDim * 0.68;
      const helixW = minDim * (0.19 - p2 * 0.06);

      // Key Stone prism beam down to center
      if (t < 1.4) {
        const beamGrad = ctx.createLinearGradient(cx, 0, cx, cy);
        beamGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
        beamGrad.addColorStop(0.5, 'rgba(232,121,249,0.55)');
        beamGrad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = beamGrad;
        const bw = (10 + Math.sin(t * 28) * 5) * (1 - p2 * 0.4);
        ctx.fillRect(cx - bw, 0, bw * 2, cy);
      }

      // Rotating mystic circles behind the Pokemon
      ctx.save();
      ctx.translate(cx, cy);
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        ctx.save();
        ctx.rotate(t * (rIdx === 0 ? 2.4 : -3.1));
        ctx.strokeStyle = rIdx === 0 ? 'rgba(232,121,249,0.8)' : 'rgba(56,189,248,0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        const rad = minDim * (0.20 + rIdx * 0.075) * (1 - p2 * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(24, rad), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Draw DNA Double Helix strands
      const steps = 28;
      for (let s = 0; s < steps; s++) {
        const u = s / (steps - 1);
        const y = cy - helixH * 0.5 + u * helixH;
        const phase = u * Math.PI * 3.2 - t * 11.5;
        const x1 = cx + Math.sin(phase) * helixW;
        const x2 = cx - Math.sin(phase) * helixW;
        const depth = Math.cos(phase);
        const hue1 = (u * 260 + t * 260) % 360;
        const hue2 = (hue1 + 180) % 360;

        // DNA rung connector
        if (s % 2 === 0) {
          ctx.strokeStyle = `hsla(${hue1}, 95%, 78%, ${0.35 + Math.abs(depth) * 0.45})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
        }

        // Strand nodes
        ctx.fillStyle = `hsla(${hue1}, 98%, 72%, 0.95)`;
        ctx.beginPath();
        ctx.arc(x1, y, 4.5 + depth * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${hue2}, 98%, 72%, 0.95)`;
        ctx.beginPath();
        ctx.arc(x2, y, 4.5 - depth * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Converging chromatic energy particles
      for (const pt of particles) {
        const curDist = Math.max(8, pt.dist * (1 - p2 * 0.88));
        const ang = pt.angle + t * 2.8;
        const px = cx + Math.cos(ang) * curDist;
        const py = cy + Math.sin(ang) * curDist * 0.78;
        ctx.fillStyle = `hsla(${(pt.hue + t * 220) % 360}, 98%, 72%, 0.9)`;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Base sprite builds into radiant cocoon silhouette
      if (baseImg) {
        const shakeX = p2 > 0.35 ? (Math.random() - 0.5) * 14 * p2 : 0;
        const shakeY = p2 > 0.35 ? (Math.random() - 0.5) * 14 * p2 : 0;
        const sc = 0.88 + p2 * 0.24 + Math.sin(t * 24) * 0.04 * p2;
        baseImg.style.transform = `translate(${shakeX}px, ${shakeY}px) scale(${sc})`;
        const bright = 1 + p2 * 8;
        baseImg.style.filter = `brightness(${bright}) saturate(${Math.max(0.1, 1 - p2 * 0.8)}) drop-shadow(0 0 ${24 + p2 * 48}px rgba(232,121,249,0.95))`;
      }
      if (keystoneEl) {
        const ksScale = 0.85 + Math.sin(t * 16) * 0.14 + p2 * 0.3;
        keystoneEl.style.transform = `scale(${ksScale}) rotate(${t * 120}deg)`;
      }
    }

    // 4. Phase 3-4: Shockwave Burst + Heroic Mega Form Reveal
    if (t >= 1.56) {
      const rt = t - 1.56;

      // Shockwave rings
      for (let k = 0; k < 3; k++) {
        const ringT = rt - k * 0.09;
        if (ringT > 0 && ringT < 0.75) {
          const p = ringT / 0.75;
          ctx.strokeStyle = k === 0 ? '#ffffff' : k === 1 ? primaryColor : '#facc15';
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.lineWidth = Math.max(2, 16 * (1 - p));
          ctx.beginPath();
          ctx.arc(cx, cy, 36 + p * minDim * 0.82, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Outward rainbow burst sparks
      for (const pt of particles) {
        const px = (pt.x ?? cx) + pt.burstVx * rt;
        const py = (pt.y ?? cy) + pt.burstVy * rt;
        const alpha = Math.max(0, 1 - rt * 0.95);
        if (alpha <= 0) continue;
        ctx.fillStyle = `hsla(${(pt.hue + rt * 180) % 360}, 98%, 74%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.size * (1.2 - rt * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Mega artwork punch-in animation
      if (megaImg) {
        const punch = rt < 0.24 ? 0.55 + (rt / 0.24) * 0.62 : 1.17 - Math.min(0.11, (rt - 0.24) * 0.22);
        const floatY = Math.sin(rt * 5) * 6;
        megaImg.style.transform = `translateY(${floatY}px) scale(${punch})`;
        megaImg.style.filter = `drop-shadow(0 0 32px ${primaryColor}) drop-shadow(0 16px 32px rgba(0,0,0,0.75))`;
      }
      if (bannerEl) {
        const bp = Math.min(1, rt / 0.28);
        const ease = 1 - Math.pow(1 - bp, 3);
        bannerEl.style.opacity = String(ease);
        bannerEl.style.transform = `translateY(${(1 - ease) * 28}px) scale(${0.92 + ease * 0.08})`;
      }
    }

    // Full-screen white prism flash envelope around 1.45s -> 1.92s
    if (flashEl) {
      let flashAlpha = 0;
      if (t >= 1.38 && t < 1.58) {
        flashAlpha = (t - 1.38) / 0.20;
      } else if (t >= 1.58 && t < 2.02) {
        flashAlpha = Math.max(0, 1 - (t - 1.58) / 0.44);
      }
      flashEl.style.opacity = String(Math.min(1, flashAlpha));
    }

    // Smooth fade out at end
    if (t >= TOTAL_DUR - 0.28) {
      overlay.classList.add('mega-exit-active');
    }

    if (t >= TOTAL_DUR) {
      cancelMegaCutscene();
      battle.lastTime = performance.now();
      if (onComplete) onComplete();
      return;
    }

    state.rafId = requestAnimationFrame(drawFrame);
  };

  state.rafId = requestAnimationFrame(drawFrame);
}
