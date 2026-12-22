import { TYPE_LIST, TYPE_COLORS } from '../data/types.js';
import { ARENA_W, ARENA_H, FIGHTER_RADIUS, battle, getPlayer, getEnemy } from './state.js';
import { applySpriteWithFallback } from '../utils/uiHelpers.js';

let plateOverlayCanvas = null;

function getPlateOverlayCanvas(stage, cw, ch, dpr) {
  if (!plateOverlayCanvas || !plateOverlayCanvas.isConnected) {
    plateOverlayCanvas = document.createElement('canvas');
    plateOverlayCanvas.className = 'pointer-events-none absolute inset-0 w-full h-full block z-20';
    stage.appendChild(plateOverlayCanvas);
  }
  const pw = Math.floor(cw * dpr);
  const ph = Math.floor(ch * dpr);
  if (plateOverlayCanvas.width !== pw || plateOverlayCanvas.height !== ph) {
    plateOverlayCanvas.width = pw;
    plateOverlayCanvas.height = ph;
  }
  const ctx = plateOverlayCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  return ctx;
}

// 參考《寶可夢傳說 阿爾宙斯》18 種屬性石板礦石配色（亮面、主色、陰影、刻紋光）
export const LEGENDS_PLATE_PALETTE = {
  '火':     { hi: '#fda4af', mid: '#dc2626', lo: '#7f1d1d', rune: '#fef08a' },
  '水':     { hi: '#93c5fd', mid: '#2563eb', lo: '#1e3a8a', rune: '#e0f2fe' },
  '草':     { hi: '#86efac', mid: '#16a34a', lo: '#14532d', rune: '#fef9c3' },
  '電':     { hi: '#fef08a', mid: '#eab308', lo: '#854d0e', rune: '#ffffff' },
  '冰':     { hi: '#a5f3fc', mid: '#06b6d4', lo: '#155e75', rune: '#ffffff' },
  '格鬥':   { hi: '#fdba74', mid: '#c2410c', lo: '#7c2d12', rune: '#fef08a' },
  '毒':     { hi: '#d8b4fe', mid: '#9333ea', lo: '#581c87', rune: '#f5d0fe' },
  '地面':   { hi: '#fcd34d', mid: '#b45309', lo: '#78350f', rune: '#fef3c7' },
  '飛行':   { hi: '#c7d2fe', mid: '#6366f1', lo: '#312e81', rune: '#eef2ff' },
  '超能力': { hi: '#fbcfe8', mid: '#ec4899', lo: '#831843', rune: '#ffffff' },
  '蟲':     { hi: '#bef264', mid: '#65a30d', lo: '#365314', rune: '#fef9c3' },
  '岩石':   { hi: '#d6d3d1', mid: '#8c7a6b', lo: '#44403c', rune: '#fef3c7' },
  '幽靈':   { hi: '#c4b5fd', mid: '#5b21b6', lo: '#2e1065', rune: '#e9d5ff' },
  '龍':     { hi: '#a5b4fc', mid: '#4338ca', lo: '#1e1b4b', rune: '#fde68a' },
  '惡':     { hi: '#94a3b8', mid: '#334155', lo: '#0f172a', rune: '#e2e8f0' },
  '鋼':     { hi: '#e2e8f0', mid: '#94a3b8', lo: '#475569', rune: '#ffffff' },
  '妖精':   { hi: '#fbcfe8', mid: '#f472b6', lo: '#9d174d', rune: '#ffffff' },
  '一般':   { hi: '#ffffff', mid: '#e2e8f0', lo: '#94a3b8', rune: '#fde047' }, // 空白石板（白玉金紋）
};

function tracePlatePath(ctx, hw, hh, notch) {
  ctx.beginPath();
  ctx.moveTo(-hw + notch, -hh);
  ctx.lineTo(hw - notch, -hh);
  ctx.lineTo(hw, -hh + notch);
  ctx.lineTo(hw, hh - notch);
  ctx.lineTo(hw - notch, hh);
  ctx.lineTo(-hw + notch, hh);
  ctx.lineTo(-hw, hh - notch);
  ctx.lineTo(-hw, -hh + notch);
  ctx.closePath();
}

export function drawStonePlate(ctx, px, py, pw, ph, rot, typeName, isActive, glowStrength, alpha) {
  const pal = LEGENDS_PLATE_PALETTE[typeName] || LEGENDS_PLATE_PALETTE['一般'];
  const fillColor = TYPE_COLORS[typeName] || pal.mid;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  // 1. 外圈神光光暈（靠近發光或當前啟用石板）
  if (glowStrength > 0.02 || isActive) {
    const r = Math.max(pw, ph) * (1.15 + glowStrength * 1.35);
    const g = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, fillColor);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * (isActive ? 0.42 : 0.18) + glowStrength * 0.85);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const hw = pw * 0.5;
  const hh = ph * 0.5;
  const notch = Math.min(hw, hh) * 0.22; // 《阿爾宙斯》石板特有的微切角長方石碑輪廓
  const depthX = Math.max(1.2, pw * 0.14);
  const depthY = Math.max(1.2, ph * 0.09);

  // 2. 3D 厚實石碑側邊厚度（右下立體擠出陰影）
  ctx.save();
  ctx.translate(depthX, depthY);
  tracePlatePath(ctx, hw, hh, notch);
  ctx.fillStyle = pal.lo;
  ctx.fill();
  ctx.lineWidth = Math.max(0.8, pw * 0.06);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.stroke();
  ctx.restore();

  // 3. 石板正面立體礦石漸層本體
  tracePlatePath(ctx, hw, hh, notch);
  const slabGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
  slabGrad.addColorStop(0, pal.hi);
  slabGrad.addColorStop(0.38, pal.mid);
  slabGrad.addColorStop(1, pal.lo);
  ctx.fillStyle = slabGrad;
  ctx.fill();

  // 石板外斜切高光邊框（發光時轉為純白金輝）
  ctx.lineWidth = Math.max(1.0, pw * (isActive || glowStrength > 0.12 ? 0.11 : 0.08));
  ctx.strokeStyle = glowStrength > 0.15 ? '#ffffff' : (isActive ? '#fef08a' : 'rgba(255, 248, 220, 0.75)');
  ctx.stroke();

  // 4. 內部鑿刻凹槽框（《寶可夢傳說 阿爾宙斯》石板經典雙層石框）
  const ihw = hw * 0.72;
  const ihh = hh * 0.78;
  const inotch = notch * 0.65;
  tracePlatePath(ctx, ihw, ihh, inotch);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fill();
  ctx.lineWidth = Math.max(0.75, pw * 0.055);
  ctx.strokeStyle = glowStrength > 0.12 ? 'rgba(255,255,255,0.85)' : 'rgba(15, 23, 42, 0.48)';
  ctx.stroke();

  // 5. 石板中央洗翠古代碑文與阿爾宙斯聖輪刻紋
  const runeAlpha = Math.min(1, 0.58 + (isActive ? 0.25 : 0) + glowStrength * 0.45);
  ctx.save();
  ctx.globalAlpha = alpha * runeAlpha;
  ctx.strokeStyle = glowStrength > 0.18 ? '#ffffff' : pal.rune;
  ctx.fillStyle = glowStrength > 0.18 ? '#ffffff' : pal.rune;
  ctx.lineWidth = Math.max(0.85, pw * 0.075);
  ctx.lineCap = 'round';

  // 上方古碑文橫刻線
  ctx.beginPath();
  ctx.moveTo(-ihw * 0.58, -ihh * 0.56);
  ctx.lineTo(ihw * 0.58, -ihh * 0.56);
  ctx.stroke();

  // 中央菱形＋十字聖輪印記
  const dr = Math.min(ihw * 0.56, ihh * 0.30);
  ctx.beginPath();
  ctx.moveTo(0, -dr);
  ctx.lineTo(dr * 0.86, 0);
  ctx.lineTo(0, dr);
  ctx.lineTo(-dr * 0.86, 0);
  ctx.closePath();
  ctx.stroke();

  // 聖輪十字軸線與核心寶石點
  ctx.beginPath();
  ctx.moveTo(0, -dr * 0.72);
  ctx.lineTo(0, dr * 0.72);
  ctx.moveTo(-dr * 0.62, 0);
  ctx.lineTo(dr * 0.62, 0);
  ctx.stroke();

  // 下方兩道古代銘文短刻痕
  ctx.beginPath();
  ctx.moveTo(-ihw * 0.52, ihh * 0.50);
  ctx.lineTo(ihw * 0.52, ihh * 0.50);
  ctx.moveTo(-ihw * 0.34, ihh * 0.68);
  ctx.lineTo(ihw * 0.34, ihh * 0.68);
  ctx.stroke();
  ctx.restore();

  // 6. 切換屬性靠近發光時的十字星芒
  if (glowStrength > 0.12) {
    const ray = Math.max(pw, ph) * (0.85 + glowStrength * 1.15);
    ctx.save();
    ctx.globalAlpha = Math.min(1, glowStrength * 0.95);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, pw * 0.12);
    ctx.beginPath();
    ctx.moveTo(-ray, 0); ctx.lineTo(ray, 0);
    ctx.moveTo(0, -ray); ctx.lineTo(0, ray);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function renderGodArceusPlates(backCtx, frontCtx, mon, sx, sy) {
  if (!mon || !mon.isGodArceus || mon.hp <= 0) return;
  const unit = Math.min(sx, sy);
  const cx = mon.x * sx;
  const cy = (mon.y - (mon.z || 0) - 10) * sy;
  const orbitRx = 74 * sx;
  const orbitRy = 31 * sy;
  const tilt = -0.18;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const baseAng = mon.plateOrbitAngle || 0;
  const curType = mon.types && mon.types[0];
  const anim = mon.plateAnim;

  // 計算當前發光靠近進度（0 -> 1 靠近並停留發光 -> 0 平滑回軌）
  let animType = null;
  let approach = 0;
  let pulseFlash = 0;
  if (anim && anim.dur > 0) {
    animType = anim.type;
    const u = Math.max(0, Math.min(1, anim.t / anim.dur));
    if (u < 0.24) {
      const k = u / 0.24;
      approach = 1 - Math.pow(1 - k, 3);
    } else if (u < 0.66) {
      approach = 1;
    } else {
      const k = (u - 0.66) / 0.34;
      approach = Math.pow(1 - k, 2);
    }
    pulseFlash = Math.sin(u * Math.PI);
  }

  // 背後金色神環光暈
  backCtx.save();
  backCtx.translate(cx, cy);
  backCtx.rotate(tilt);
  const auraGrad = backCtx.createRadialGradient(0, 0, 12 * unit, 0, 0, 82 * unit);
  auraGrad.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
  auraGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.10)');
  auraGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  backCtx.fillStyle = auraGrad;
  backCtx.beginPath();
  backCtx.arc(0, 0, 82 * unit, 0, Math.PI * 2);
  backCtx.fill();

  backCtx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
  backCtx.lineWidth = Math.max(1.2, 1.8 * unit);
  backCtx.setLineDash([6 * unit, 5 * unit]);
  backCtx.beginPath();
  backCtx.ellipse(0, 0, orbitRx, orbitRy, 0, 0, Math.PI * 2);
  backCtx.stroke();
  backCtx.restore();

  const total = TYPE_LIST.length;
  const frontQueue = [];
  let spotlightPlate = null;

  for (let i = 0; i < total; i++) {
    const tName = TYPE_LIST[i];
    const col = TYPE_COLORS[tName] || '#fde047';
    const ang = baseAng + (Math.PI * 2 * i) / total;
    const lx = Math.cos(ang) * orbitRx;
    const ly = Math.sin(ang) * orbitRy;
    let px = cx + lx * cosT - ly * sinT;
    let py = cy + lx * sinT + ly * cosT;
    const depth = Math.sin(ang); // -1 (back) to +1 (front)
    const isActive = tName === curType;
    const isAnimating = tName === animType && approach > 0.01;

    const baseScale = 0.78 + (depth + 1) * 0.18;
    let pw = 13.5 * unit * baseScale;
    let ph = 20.5 * unit * baseScale;
    let rot = tilt + Math.cos(ang) * 0.16;
    let alpha = (mon.alpha !== undefined ? mon.alpha : 1) * (0.72 + (depth + 1) * 0.14);

    if (isAnimating) {
      // 對應屬性石板脫離外環、向神*阿爾宙斯本體靠近並大放神光！
      const targetX = cx + Math.cos(ang) * 20 * sx;
      const targetY = cy - 10 * sy + Math.sin(ang) * 8 * sy;
      px = px + (targetX - px) * approach;
      py = py + (targetY - py) * approach;
      const boost = 1 + approach * 0.72;
      pw = 15 * unit * boost;
      ph = 23 * unit * boost;
      rot = rot * (1 - approach);
      alpha = 1;
      spotlightPlate = { px, py, pw, ph, rot, col, tName, approach, pulseFlash };
      continue;
    }

    if (isActive) {
      pw *= 1.16;
      ph *= 1.16;
      alpha = 0.98;
    }

    if (depth < 0) {
      drawStonePlate(backCtx, px, py, pw, ph, rot, tName, isActive, isActive ? 0.22 : 0, alpha);
    } else {
      frontQueue.push({ depth, px, py, pw, ph, rot, tName, isActive, alpha });
    }
  }

  frontQueue.sort((a, b) => a.depth - b.depth);
  for (const pl of frontQueue) {
    drawStonePlate(frontCtx, pl.px, pl.py, pl.pw, pl.ph, pl.rot, pl.tName, pl.isActive, pl.isActive ? 0.28 : 0, pl.alpha);
  }

  // 最後繪製靠近本體發光的石板＋能量共鳴光束與擴散光環（確保在最前方清晰可見）
  if (spotlightPlate) {
    const sp = spotlightPlate;
    frontCtx.save();
    // 石板與阿爾宙斯核心間的共鳴光束
    frontCtx.strokeStyle = sp.col;
    frontCtx.globalAlpha = 0.75 * sp.approach;
    frontCtx.lineWidth = Math.max(2, 4.5 * unit * sp.approach);
    frontCtx.beginPath();
    frontCtx.moveTo(cx, cy);
    frontCtx.lineTo(sp.px, sp.py);
    frontCtx.stroke();

    frontCtx.strokeStyle = '#ffffff';
    frontCtx.globalAlpha = 0.85 * sp.approach;
    frontCtx.lineWidth = Math.max(1, 2 * unit * sp.approach);
    frontCtx.beginPath();
    frontCtx.moveTo(cx, cy);
    frontCtx.lineTo(sp.px, sp.py);
    frontCtx.stroke();

    // 石板發光擴散環
    const ringR = (14 + (1 - sp.pulseFlash) * 26 + sp.approach * 16) * unit;
    frontCtx.strokeStyle = sp.col;
    frontCtx.globalAlpha = 0.8 * sp.pulseFlash;
    frontCtx.lineWidth = Math.max(1.8, 3 * unit);
    frontCtx.beginPath();
    frontCtx.arc(sp.px, sp.py, ringR, 0, Math.PI * 2);
    frontCtx.stroke();
    frontCtx.restore();

    drawStonePlate(frontCtx, sp.px, sp.py, sp.pw, sp.ph, sp.rot, sp.tName, true, 0.55 + sp.pulseFlash * 0.65, 1);
  }
}

export function fitArenaStage() {
  const wrap = document.getElementById('arena-wrap');
  const stage = document.getElementById('arena-stage');
  if (!wrap || !stage) return;
  const style = window.getComputedStyle(wrap);
  const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
  const availW = Math.max(200, wrap.clientWidth - padX);
  const availH = Math.max(120, wrap.clientHeight - padY);
  const ratio = ARENA_W / ARENA_H;

  let targetW = Math.min(availW, 1280);
  let targetH = targetW / ratio;
  if (targetH > availH) {
    targetH = availH;
    targetW = targetH * ratio;
  }
  stage.style.width = Math.floor(targetW) + 'px';
  stage.style.height = Math.floor(targetH) + 'px';
}

export function setBattleLog(msg) {
  const el = document.getElementById('battle-log-pill');
  if (el) el.textContent = msg;
}

export function spawnFloatingText(worldX, worldY, text, color = '#ffffff', size = 18) {
  const layer = document.getElementById('floating-layer');
  const stage = document.getElementById('arena-stage');
  if (!layer || !stage) return;
  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const px = (worldX / ARENA_W) * rect.width;
  const py = (worldY / ARENA_H) * rect.height;
  const scale = Math.max(0.68, Math.min(1.05, rect.width / 820));
  const div = document.createElement('div');
  div.className = 'float-text';
  div.textContent = text;
  div.style.left = `${px}px`;
  div.style.top = `${Math.max(18, py - 24)}px`;
  div.style.color = color;
  div.style.fontSize = `${Math.round(size * scale)}px`;
  layer.appendChild(div);
  setTimeout(() => div.remove(), 1050);
}

export function triggerArenaShake() {
  const stage = document.getElementById('arena-stage');
  if (!stage) return;
  stage.classList.remove('arena-shake');
  void stage.offsetWidth;
  stage.classList.add('arena-shake');
}

export function syncFighterVisual(mon, entityId, spriteId, ringId) {
  const entity = document.getElementById(entityId);
  const img = document.getElementById(spriteId);
  const ring = document.getElementById(ringId);
  const stage = document.getElementById('arena-stage');
  if (!entity || !img || !stage) return;
  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const sx = (mon.x / ARENA_W) * rect.width;
  const sy = (mon.y / ARENA_H) * rect.height;
  const scale = Math.min(rect.width / ARENA_W, rect.height / ARENA_H);
  const elevPx = (mon.z || 0) * (rect.height / ARENA_H);
  const spritePx = Math.max(52, Math.min(138, 128 * scale));

  entity.style.transform = `translate3d(${sx}px, ${sy - elevPx}px, 0)`;
  img.style.width = `${spritePx}px`;
  img.style.height = `${spritePx}px`;
  img.style.maxWidth = 'none';
  img.style.maxHeight = 'none';
  img.classList.toggle('fighter-hit-flash', mon.hitFlash > 0);
  img.classList.toggle('fighter-charging', mon.actionLock > 0 && mon.hitFlash <= 0);
  img.style.opacity = mon.alpha !== undefined ? String(mon.alpha) : (mon.invulnTimer > 0 ? '0.72' : '1');

  const flip = mon.facingX < -0.1 ? -1 : 1;
  const dynScale = mon.scale || 1;
  const rotDeg = ((mon.rot || 0) * 180) / Math.PI;
  img.style.transform = `translate(-50%, -58%) scaleX(${flip * dynScale}) scaleY(${dynScale}) rotate(${rotDeg}deg)`;

  const label = document.getElementById(entityId.replace('-entity', '-ring-label'));
  if (label) {
    label.style.top = `${-Math.round(spritePx * 0.60 * dynScale + 16)}px`;
    label.style.opacity = mon.alpha < 0.25 ? '0.25' : '1';
    label.style.zIndex = '3';
  }

  if (ring) {
    if (mon.megaActive && mon.alpha > 0.25) {
      ring.classList.remove('hidden');
      ring.style.width = `${spritePx * 1.15 * dynScale}px`;
      ring.style.height = `${spritePx * 1.15 * dynScale}px`;
    } else {
      ring.classList.add('hidden');
    }
  }
}

export function refreshFighterSprites() {
  const p = getPlayer();
  const e = getEnemy();
  if (p) applySpriteWithFallback(document.getElementById('player-sprite'), p.spriteId, p.name, p.types[0], p.cssFilter, p.id);
  if (e) applySpriteWithFallback(document.getElementById('enemy-sprite'), e.spriteId, e.name, e.types[0], e.cssFilter, e.id);
}

export function renderBattleCanvas() {
    const canvas = document.getElementById('battle-canvas');
    const stage = document.getElementById('arena-stage');
    if (!canvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    const cw = Math.max(1, Math.floor(rect.width));
    const ch = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.floor(cw * dpr);
    const ph = Math.floor(ch * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = cw / ARENA_W;
    const sy = ch / ARENA_H;
    ctx.clearRect(0, 0, cw, ch);

    // 1. 繪製 2D 道館場地格線與中線
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= ARENA_W; gx += 100) {
        ctx.beginPath(); ctx.moveTo(gx * sx, 0); ctx.lineTo(gx * sx, ch); ctx.stroke();
    }
    for (let gy = 0; gy <= ARENA_H; gy += 104) {
        ctx.beginPath(); ctx.moveTo(0, gy * sy); ctx.lineTo(cw, gy * sy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cw / 2, 0); ctx.lineTo(cw / 2, ch); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cw / 2, ch / 2, 110 * sx, 95 * sy, 0, 0, Math.PI * 2); ctx.stroke();

    // 2. 繪製地面傷害前搖警告範圍（清楚給所有人看見！）
    for (const tg of battle.telegraphs) {
        const prog = Math.min(1, tg.t / Math.max(0.01, tg.dur));
        const pulse = 0.72 + Math.sin(tg.t * 26) * 0.22;
        ctx.save();
        ctx.setLineDash([8 * sx, 6 * sx]);
        if (tg.shape === 'circle') {
            ctx.fillStyle = tg.color;
            ctx.globalAlpha = 0.16 * pulse;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, tg.r * sx, 0, Math.PI * 2); ctx.fill();
            // 內部充能擴張圓
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.30 + prog * 0.35;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, tg.r * sx * prog, 0, Math.PI * 2); ctx.fill();
            // 外邊框
            ctx.strokeStyle = tg.color;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.92;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, tg.r * sx, 0, Math.PI * 2); ctx.stroke();
        } else if (tg.shape === 'ring') {
            // 空心環形震波前搖區（站中心內圈或外圈以外皆安全）
            const inR = (tg.innerR || 40) * sx;
            const outR = tg.r * sx;
            const ringW = Math.max(2, outR - inR);
            const midR = (inR + outR) * 0.5;
            ctx.strokeStyle = tg.color;
            ctx.lineWidth = ringW;
            ctx.globalAlpha = 0.16 * pulse;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, midR, 0, Math.PI * 2); ctx.stroke();
            // 充能擴張指示線
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.45 + prog * 0.45;
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, inR + (outR - inR) * prog, 0, Math.PI * 2); ctx.stroke();
            // 內外雙邊框
            ctx.lineWidth = 2.5;
            ctx.globalAlpha = 0.9;
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, inR, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(tg.x * sx, tg.y * sy, outR, 0, Math.PI * 2); ctx.stroke();
        } else if (tg.shape === 'line') {
            ctx.strokeStyle = tg.color;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.18 * pulse;
            ctx.lineWidth = tg.width * sx;
            ctx.beginPath(); ctx.moveTo(tg.x1 * sx, tg.y1 * sy); ctx.lineTo(tg.x2 * sx, tg.y2 * sy); ctx.stroke();
            // 中央充能條
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.32 + prog * 0.40;
            ctx.lineWidth = tg.width * sx * prog;
            ctx.beginPath(); ctx.moveTo(tg.x1 * sx, tg.y1 * sy); ctx.lineTo(tg.x2 * sx, tg.y2 * sy); ctx.stroke();
            // 中心白線警示
            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = 0.55;
            ctx.lineWidth = 2;
            ctx.stroke();
        } else if (tg.shape === 'polyline') {
            // 如基格爾德 Z 字形 / 連鎖閃電前搖危險範圍
            const pts = tg.points || [];
            if (pts.length >= 2) {
                const trace = () => {
                    ctx.beginPath();
                    ctx.moveTo(pts[0][0] * sx, pts[0][1] * sy);
                    for (let k = 1; k < pts.length; k++) {
                        ctx.lineTo(pts[k][0] * sx, pts[k][1] * sy);
                    }
                };
                ctx.strokeStyle = tg.color;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.globalAlpha = 0.20 * pulse;
                ctx.lineWidth = tg.width * sx;
                trace(); ctx.stroke();
                ctx.setLineDash([]);
                ctx.globalAlpha = 0.30 + prog * 0.42;
                ctx.lineWidth = Math.max(4, tg.width * sx * prog);
                trace(); ctx.stroke();
                ctx.strokeStyle = '#ffffff';
                ctx.globalAlpha = 0.65;
                ctx.lineWidth = 2.5;
                trace(); ctx.stroke();
            }
        } else if (tg.shape === 'cone') {
            // 扇形掃射前搖危險範圍
            ctx.fillStyle = tg.color;
            ctx.globalAlpha = 0.16 * pulse;
            ctx.beginPath();
            ctx.moveTo(tg.x * sx, tg.y * sy);
            ctx.arc(tg.x * sx, tg.y * sy, tg.range * sx, tg.angle - tg.spread, tg.angle + tg.spread);
            ctx.closePath(); ctx.fill();
            // 充能展開扇形
            ctx.setLineDash([]);
            ctx.globalAlpha = 0.28 + prog * 0.36;
            ctx.beginPath();
            ctx.moveTo(tg.x * sx, tg.y * sy);
            ctx.arc(tg.x * sx, tg.y * sy, tg.range * sx * prog, tg.angle - tg.spread, tg.angle + tg.spread);
            ctx.closePath(); ctx.fill();
            // 邊框
            ctx.strokeStyle = tg.color;
            ctx.lineWidth = 2.5;
            ctx.globalAlpha = 0.92;
            ctx.beginPath();
            ctx.moveTo(tg.x * sx, tg.y * sy);
            ctx.arc(tg.x * sx, tg.y * sy, tg.range * sx, tg.angle - tg.spread, tg.angle + tg.spread);
            ctx.closePath(); ctx.stroke();
        }
        ctx.restore();
    }

    // 2.5 繪製場上持續物件（漩渦牽引、設置陷阱地雷）
    for (const hz of battle.hazards) {
        const remain = Math.max(0, hz.dur - hz.t);
        const fade = Math.min(1, remain / 0.45);
        ctx.save();
        ctx.translate(hz.x * sx, hz.y * sy);
        if (hz.kind === 'vortex') {
            // 旋轉漩渦牽引領域
            const spin = hz.t * 4.2;
            ctx.globalAlpha = 0.22 * fade;
            ctx.fillStyle = hz.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, hz.r * sx, hz.r * sy, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.85 * fade;
            ctx.strokeStyle = hz.color;
            ctx.lineCap = 'round';
            for (let arm = 0; arm < 3; arm++) {
                ctx.lineWidth = 4;
                ctx.beginPath();
                const baseA = spin + (arm * Math.PI * 2) / 3;
                for (let step = 0; step <= 18; step++) {
                    const frac = step / 18;
                    const rr = (0.16 + frac * 0.82) * hz.r;
                    const ang = baseA + frac * 2.5;
                    const px = Math.cos(ang) * rr * sx;
                    const py = Math.sin(ang) * rr * sy;
                    if (step === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.ellipse(0, 0, 18 * sx, 16 * sy, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (hz.kind === 'trap') {
            // 屬性地雷 / 岩菱陷阱
            const pulse = 0.86 + Math.sin(hz.t * 8) * 0.14;
            ctx.globalAlpha = 0.22 * fade;
            ctx.strokeStyle = hz.color;
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(0, 0, hz.triggerR * sx * pulse, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.globalAlpha = 0.92 * fade;
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = hz.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            const mr = 16 * Math.min(sx, sy) * pulse;
            for (let k = 0; k < 6; k++) {
                const a = (Math.PI / 3) * k + hz.t * 1.4;
                const px = Math.cos(a) * mr;
                const py = Math.sin(a) * mr;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = hz.color;
            ctx.beginPath();
            ctx.arc(0, 0, mr * 0.42, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // 3. 繪製即時光束與高能雷射
    for (const b of battle.beams) {
        const alpha = Math.max(0, 1 - b.t / Math.max(0.01, b.dur));
        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = alpha * 0.88;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = Math.max(2, b.width * Math.min(sx, sy) * (0.65 + 0.35 * alpha));
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(b.x1 * sx, b.y1 * sy);
        ctx.lineTo(b.x2 * sx, b.y2 * sy);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = b.coreColor || '#ffffff';
        ctx.lineWidth = Math.max(1.5, b.width * Math.min(sx, sy) * 0.38 * alpha);
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(b.x1 * sx, b.y1 * sy);
        ctx.lineTo(b.x2 * sx, b.y2 * sy);
        ctx.stroke();
        ctx.restore();
    }

    // 4. 繪製彈道（直線、連射、迴旋折返、追蹤導彈）
    for (const pr of battle.projectiles) {
        const px = pr.x * sx;
        const py = pr.y * sy;
        const prR = Math.max(6, pr.r * Math.min(sx, sy));
        const velAng = Math.atan2(pr.vy, pr.vx);
        ctx.save();
        ctx.translate(px, py);
        ctx.shadowColor = pr.color;
        ctx.shadowBlur = 12;

        if (pr.shape === 'shuriken') {
            ctx.rotate(pr.life * 22);
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
                const a = (Math.PI / 2) * k;
                ctx.lineTo(Math.cos(a) * prR * 1.4, Math.sin(a) * prR * 1.4);
                ctx.lineTo(Math.cos(a + 0.45) * prR * 0.42, Math.sin(a + 0.45) * prR * 0.42);
            }
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(0, 0, prR * 0.28, 0, Math.PI * 2); ctx.fill();
        } else if (pr.shape === 'boomerang') {
            ctx.rotate((pr.age || 0) * 18);
            ctx.strokeStyle = pr.color;
            ctx.lineWidth = Math.max(4, prR * 0.36);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, prR * 0.92, 0.2, Math.PI * 1.45);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(2, prR * 0.14);
            ctx.beginPath();
            ctx.arc(0, 0, prR * 0.92, 0.35, Math.PI * 1.3);
            ctx.stroke();
        } else if (pr.shape === 'homing') {
            ctx.rotate(velAng);
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            ctx.moveTo(prR * 1.35, 0);
            ctx.lineTo(-prR * 0.85, -prR * 0.72);
            ctx.lineTo(-prR * 0.35, 0);
            ctx.lineTo(-prR * 0.85, prR * 0.72);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(prR * 0.15, 0, prR * 0.32, 0, Math.PI * 2); ctx.fill();
        } else if (pr.shape === 'leaf') {
            ctx.rotate(velAng);
            ctx.fillStyle = pr.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, prR * 1.3, prR * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ecfdf5';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(-prR, 0); ctx.lineTo(prR, 0); ctx.stroke();
        } else if (pr.shape === 'rock') {
            ctx.rotate(pr.life * 9);
            ctx.fillStyle = pr.color;
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let k = 0; k < 5; k++) {
                const a = (Math.PI * 2 * k) / 5;
                const rad = prR * (k % 2 === 0 ? 1.15 : 0.85);
                if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (pr.shape === 'flame') {
            ctx.rotate(velAng);
            const grad = ctx.createRadialGradient(prR * 0.2, 0, prR * 0.1, 0, 0, prR * 1.3);
            grad.addColorStop(0, '#fef08a');
            grad.addColorStop(0.55, pr.color);
            grad.addColorStop(1, 'rgba(239,68,68,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(-prR * 0.15, 0, prR * 1.35, prR * 0.85, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (pr.shape === 'bubble') {
            ctx.fillStyle = pr.color;
            ctx.globalAlpha = 0.78;
            ctx.beginPath(); ctx.arc(0, 0, prR, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.9;
            ctx.beginPath(); ctx.arc(-prR * 0.3, -prR * 0.3, prR * 0.26, 0, Math.PI * 2); ctx.fill();
        } else if (pr.shape === 'bolt') {
            ctx.rotate(velAng);
            ctx.strokeStyle = '#fefce8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-prR * 1.2, -prR * 0.35);
            ctx.lineTo(-prR * 0.2, prR * 0.35);
            ctx.lineTo(prR * 0.4, -prR * 0.3);
            ctx.lineTo(prR * 1.25, 0);
            ctx.stroke();
        } else {
            const grad = ctx.createRadialGradient(0, 0, prR * 0.12, 0, 0, prR);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.45, pr.color);
            grad.addColorStop(1, 'rgba(15,23,42,0)');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(0, 0, prR * 1.15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    // 5. 繪製粒子、衝擊環、斬擊弧、刻痕與奧義法陣
    for (const fx of battle.effects) {
        const p = Math.min(1, fx.t / Math.max(0.01, fx.dur));
        const alpha = 1 - p;
        ctx.save();
        if (fx.kind === 'ring') {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = Math.max(2, 6 * alpha);
            ctx.beginPath();
            ctx.arc(fx.x * sx, fx.y * sy, fx.r * Math.min(sx, sy), 0, Math.PI * 2);
            ctx.stroke();
        } else if (fx.kind === 'novaWave') {
            const curR = (fx.innerR + (fx.maxR - fx.innerR) * p) * Math.min(sx, sy);
            ctx.globalAlpha = alpha * 0.92;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = Math.max(4, 24 * alpha);
            ctx.beginPath();
            ctx.arc(fx.x * sx, fx.y * sy, curR, 0, Math.PI * 2);
            ctx.stroke();
        } else if (fx.kind === 'spark') {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = fx.color;
            ctx.beginPath();
            ctx.arc(fx.x * sx, fx.y * sy, Math.max(1.5, fx.size * Math.min(sx, sy) * (0.4 + 0.6 * alpha)), 0, Math.PI * 2);
            ctx.fill();
        } else if (fx.kind === 'slash') {
            ctx.translate(fx.x * sx, fx.y * sy);
            ctx.rotate(fx.angle);
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = Math.max(3, 14 * alpha);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, 56 * Math.min(sx, sy) * (0.85 + p * 0.3), -1.05, 1.05);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1.5, 5 * alpha);
            ctx.beginPath();
            ctx.arc(0, 0, 56 * Math.min(sx, sy) * (0.85 + p * 0.3), -0.85, 0.85);
            ctx.stroke();
        } else if (fx.kind === 'ghost') {
            ctx.globalAlpha = alpha * 0.45;
            ctx.fillStyle = fx.color;
            ctx.beginPath();
            ctx.ellipse(fx.x * sx, fx.y * sy, 28 * sx, 34 * sy, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (fx.kind === 'emberLine') {
            ctx.globalAlpha = alpha * 0.95;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = 10 * Math.min(sx, sy);
            ctx.lineCap = 'round';
            ctx.shadowColor = fx.color;
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(fx.x1 * sx, fx.y1 * sy);
            ctx.lineTo(fx.x2 * sx, fx.y2 * sy);
            ctx.stroke();
        } else if (fx.kind === 'orbitBuff') {
            const ox = (fx.owner ? fx.owner.x : fx.x) * sx;
            const oy = (fx.owner ? fx.owner.y : fx.y) * sy;
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(ox, oy + 12 * sy, (36 + p * 26) * sx, (18 + p * 12) * sy, 0, 0, Math.PI * 2);
            ctx.stroke();
            for (let k = 0; k < 6; k++) {
                const a = p * 7 + (Math.PI * 2 * k) / 6;
                const px = ox + Math.cos(a) * 44 * sx;
                const py = oy - p * 46 * sy + Math.sin(a) * 16 * sy;
                ctx.fillStyle = '#fef08a';
                ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
            }
        } else if (fx.kind === 'debuffRing') {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(fx.x * sx, fx.y * sy, (82 * (1 - p * 0.45)) * sx, (54 * (1 - p * 0.45)) * sy, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (fx.kind === 'clockAura') {
            const ox = (fx.owner ? fx.owner.x : fx.x) * sx;
            const oy = (fx.owner ? fx.owner.y : fx.y) * sy;
            const r = 92 * Math.min(sx, sy);
            ctx.translate(ox, oy);
            ctx.globalAlpha = alpha * 0.9;
            ctx.strokeStyle = fx.color;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
            for (let k = 0; k < 12; k++) {
                const a = (Math.PI * 2 * k) / 12;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
                ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                ctx.stroke();
            }
            ctx.rotate(fx.t * 5);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.72, 0); ctx.stroke();
            ctx.rotate(fx.t * -9);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.52); ctx.stroke();
        } else if (fx.kind === 'geomancyRing') {
            const ox = (fx.owner ? fx.owner.x : fx.x) * sx;
            const oy = (fx.owner ? fx.owner.y : fx.y) * sy;
            for (let k = 0; k < 3; k++) {
                ctx.globalAlpha = alpha * 0.85;
                ctx.strokeStyle = ['#f472b6', '#4ade80', '#38bdf8'][k];
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.ellipse(ox, oy, (42 + p * 95 + k * 18) * sx, (24 + p * 54 + k * 10) * sy, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        } else if (fx.kind === 'megaCoreCharge') {
            // 超級基格爾德頭頂發射口凝聚毀滅能量奇點
            const baseX = fx.owner ? fx.owner.x + (fx.offsetX || 0) : fx.x;
            const baseY = fx.owner ? fx.owner.y + (fx.offsetY || 0) - (fx.owner.z || 0) * 0.45 : fx.y;
            const ox = baseX * sx;
            const oy = baseY * sy;
            const unit = Math.min(sx, sy);
            const coreR = (10 + p * 38) * unit;
            const pulse = 1 + Math.sin(fx.t * 36) * 0.12;

            // 外圍收束旋轉法陣雙環
            ctx.translate(ox, oy);
            for (let rIdx = 0; rIdx < 2; rIdx++) {
                ctx.save();
                ctx.rotate(fx.t * (rIdx === 0 ? 5.5 : -7.2));
                ctx.strokeStyle = rIdx === 0 ? '#4ade80' : '#22d3ee';
                ctx.globalAlpha = 0.45 + p * 0.5;
                ctx.lineWidth = Math.max(2, 3.2 * unit);
                ctx.setLineDash([12 * unit, 8 * unit]);
                const rad = Math.max(12 * unit, (88 - p * 48 + rIdx * 16) * unit);
                ctx.beginPath();
                ctx.arc(0, 0, rad, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            // 10 道向頭頂發射口匯聚的翡翠光絲
            ctx.setLineDash([]);
            for (let k = 0; k < 10; k++) {
                const a = (Math.PI * 2 * k) / 10 + fx.t * 3.4;
                const outerR = (96 - p * 40) * unit;
                ctx.strokeStyle = k % 2 === 0 ? '#86efac' : '#67e8f9';
                ctx.globalAlpha = 0.4 + p * 0.55;
                ctx.lineWidth = Math.max(1.5, (2 + p * 2.5) * unit);
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
                ctx.lineTo(Math.cos(a) * coreR * 0.5, Math.sin(a) * coreR * 0.5);
                ctx.stroke();
            }

            // 頭頂發射口高能翡翠白光球
            const grad = ctx.createRadialGradient(0, 0, coreR * 0.1, 0, 0, coreR * 1.45 * pulse);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.32, '#fef08a');
            grad.addColorStop(0.62, '#4ade80');
            grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
            ctx.globalAlpha = Math.min(1, 0.55 + p * 0.45);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 1.45 * pulse, 0, Math.PI * 2);
            ctx.fill();
        } else if (fx.kind === 'megaCoreBeam') {
            // 超級基格爾德頭頂砲口超大範圍直線光束：砲口閃爆＋沿軸推進能量環
            const x1 = fx.x1 * sx;
            const y1 = fx.y1 * sy;
            const x2 = fx.x2 * sx;
            const y2 = fx.y2 * sy;
            const unit = Math.min(sx, sy);
            const len = Math.hypot(x2 - x1, y2 - y1) || 1;
            const ang = Math.atan2(y2 - y1, x2 - x1);
            const beamR = (fx.width || 148) * 0.5 * unit;

            ctx.translate(x1, y1);
            ctx.rotate(ang);

            // 頭頂發射口耀斑爆發
            const flareR = beamR * (1.55 - p * 0.35);
            const muzzleGrad = ctx.createRadialGradient(0, 0, flareR * 0.08, 0, 0, flareR);
            muzzleGrad.addColorStop(0, '#ffffff');
            muzzleGrad.addColorStop(0.35, '#fef08a');
            muzzleGrad.addColorStop(0.68, '#4ade80');
            muzzleGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
            ctx.globalAlpha = alpha;
            ctx.fillStyle = muzzleGrad;
            ctx.beginPath();
            ctx.arc(0, 0, flareR, 0, Math.PI * 2);
            ctx.fill();

            // 沿直線光束高速向前推進的 6 道橢圓衝擊環
            for (let k = 0; k < 6; k++) {
                const travel = ((p * 2.2 + k / 6) % 1) * Math.min(len, 1050 * sx);
                const ringScale = 0.85 + Math.sin(p * Math.PI + k) * 0.2;
                ctx.globalAlpha = alpha * 0.85;
                ctx.strokeStyle = k % 2 === 0 ? '#ecfeff' : '#4ade80';
                ctx.lineWidth = Math.max(2.5, 5.5 * unit * alpha);
                ctx.beginPath();
                ctx.ellipse(travel, 0, 14 * unit, beamR * 1.05 * ringScale, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            // 光束邊緣高壓翡翠電弧邊界線
            for (const side of [-1, 1]) {
                ctx.globalAlpha = alpha * 0.78;
                ctx.strokeStyle = '#86efac';
                ctx.lineWidth = Math.max(2, 4 * unit);
                ctx.beginPath();
                const segs = 14;
                for (let s = 0; s <= segs; s++) {
                    const lx = (Math.min(len, 1100 * sx) * s) / segs;
                    const jitter = Math.sin(s * 2.7 + fx.t * 42 + side) * 9 * unit;
                    const ly = side * beamR * 0.92 + jitter;
                    if (s === 0) ctx.moveTo(lx, ly);
                    else ctx.lineTo(lx, ly);
                }
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // 6. 繪製雙方地面陰影（依離地高度 z 動態縮放）
    const p = getPlayer();
    const e = getEnemy();
    for (const mon of [p, e]) {
        if (!mon || mon.hp <= 0) continue;
        const zRatio = Math.max(0.25, 1 - (mon.z || 0) / 260);
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.globalAlpha = (mon.alpha !== undefined ? mon.alpha : 1) * zRatio * 0.85;
        ctx.beginPath();
        ctx.ellipse(mon.x * sx, (mon.y + 18) * sy, 38 * sx * zRatio, 14 * sy * zRatio, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 7. 神*阿爾宙斯 18 屬性石板環繞（背後層繪製於 battle-canvas，前景與發光靠近層繪製於上層 overlay）
    const hasGodArceus = (p && p.isGodArceus && p.hp > 0) || (e && e.isGodArceus && e.hp > 0);
    if (hasGodArceus) {
        const frontCtx = getPlateOverlayCanvas(stage, cw, ch, dpr);
        if (p && p.isGodArceus && p.hp > 0) renderGodArceusPlates(ctx, frontCtx, p, sx, sy);
        if (e && e.isGodArceus && e.hp > 0) renderGodArceusPlates(ctx, frontCtx, e, sx, sy);
    } else if (plateOverlayCanvas && plateOverlayCanvas.isConnected) {
        const fctx = plateOverlayCanvas.getContext('2d');
        fctx.setTransform(1, 0, 0, 1, 0, 0);
        fctx.clearRect(0, 0, plateOverlayCanvas.width, plateOverlayCanvas.height);
    }

    ctx.restore();

    // 同步 HTML 寶可夢精靈層位置與狀態
    if (p) syncFighterVisual(p, 'player-entity', 'player-sprite', 'player-mega-ring');
    if (e) syncFighterVisual(e, 'enemy-entity', 'enemy-sprite', 'enemy-mega-ring');
}

