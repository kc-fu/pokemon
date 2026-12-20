import { FIGHTER_RADIUS } from './state.js';

export function distPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitCircle(mon, cx, cy, r) {
  if (!mon || mon.hp <= 0 || mon.invulnTimer > 0) return false;
  return Math.hypot(mon.x - cx, mon.y - cy) <= r + FIGHTER_RADIUS * 0.58;
}

export function hitLine(mon, x1, y1, x2, y2, halfWidth) {
  if (!mon || mon.hp <= 0 || mon.invulnTimer > 0) return false;
  return distPointToSegment(mon.x, mon.y, x1, y1, x2, y2) <= halfWidth + FIGHTER_RADIUS * 0.52;
}

export function hitPolyline(mon, pts, halfWidth) {
  if (!mon || mon.hp <= 0 || mon.invulnTimer > 0 || !Array.isArray(pts) || pts.length < 2) return false;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const ax = Array.isArray(a) ? a[0] : a.x;
    const ay = Array.isArray(a) ? a[1] : a.y;
    const bx = Array.isArray(b) ? b[0] : b.x;
    const by = Array.isArray(b) ? b[1] : b.y;
    if (hitLine(mon, ax, ay, bx, by, halfWidth)) return true;
  }
  return false;
}

export function hitCone(mon, ox, oy, angle, halfSpread, range) {
  if (!mon || mon.hp <= 0 || mon.invulnTimer > 0) return false;
  const dx = mon.x - ox;
  const dy = mon.y - oy;
  const d = Math.hypot(dx, dy);
  if (d > range + FIGHTER_RADIUS * 0.5) return false;
  if (d < 20) return true;
  let diff = Math.atan2(dy, dx) - angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= halfSpread;
}

export function hitRing(mon, cx, cy, innerR, outerR) {
  if (!mon || mon.hp <= 0 || mon.invulnTimer > 0) return false;
  const d = Math.hypot(mon.x - cx, mon.y - cy);
  return d >= Math.max(0, innerR - FIGHTER_RADIUS * 0.35) && d <= outerR + FIGHTER_RADIUS * 0.5;
}

export function pointInsideTelegraph(px, py, tg) {
  if (!tg) return false;
  if (tg.shape === 'circle') {
    return Math.hypot(px - tg.x, py - tg.y) <= (tg.r || 60) + 18;
  }
  if (tg.shape === 'ring') {
    const d = Math.hypot(px - tg.x, py - tg.y);
    return d >= Math.max(0, (tg.innerR || 0) - 10) && d <= (tg.r || 120) + 14;
  }
  if (tg.shape === 'line') {
    const halfW = tg.width !== undefined ? tg.width * 0.5 : (tg.halfW || 30);
    return distPointToSegment(px, py, tg.x1, tg.y1, tg.x2, tg.y2) <= halfW + 16;
  }
  if (tg.shape === 'polyline') {
    const pts = tg.points || tg.pts;
    if (!Array.isArray(pts) || pts.length < 2) return false;
    const halfW = tg.width !== undefined ? tg.width * 0.5 : (tg.halfW || 24);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const ax = Array.isArray(a) ? a[0] : a.x;
      const ay = Array.isArray(a) ? a[1] : a.y;
      const bx = Array.isArray(b) ? b[0] : b.x;
      const by = Array.isArray(b) ? b[1] : b.y;
      if (distPointToSegment(px, py, ax, ay, bx, by) <= halfW + 14) return true;
    }
    return false;
  }
  if (tg.shape === 'cone') {
    const d = Math.hypot(px - tg.x, py - tg.y);
    if (d > (tg.range || 200) + 14) return false;
    let diff = Math.atan2(py - tg.y, px - tg.x) - tg.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const spread = tg.spread !== undefined ? tg.spread : (tg.halfSpread || 0.6);
    return Math.abs(diff) <= spread;
  }
  return false;
}
