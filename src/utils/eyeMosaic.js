/**
 * Pure-Black Thin Eye Censor Bar Engine
 * Uses full vision-verified eye-bar coordinates (src/data/eyeBars.js) covering all
 * 1,025 base Pokemon + 97 Mega Evolutions + 32 Special Forms (1,154 sprites total),
 * including multi-head Pokemon, with a lightweight pixel fallback for any unknown artwork.
 */
import { EYE_BAR_DATA } from '../data/eyeBars.js';

const ANALYSIS_SIZE = 96;
const RENDER_SIZE = 256;
const MAX_CACHE_ENTRIES = 320;
const DEG2RAD = Math.PI / 180;

function parseBarTuple(t) {
  return {
    cx: t[0] / 1000,
    cy: t[1] / 1000,
    w: t[2] / 1000,
    h: t[3] / 1000,
    angle: (t[4] || 0) * DEG2RAD,
  };
}

export function getEyeBarsForSpriteId(spriteId) {
  const raw = EYE_BAR_DATA[spriteId];
  if (!raw) return null;
  return Array.isArray(raw[0]) ? raw.map(parseBarTuple) : [parseBarTuple(raw)];
}

export function extractSpriteIdFromKey(cacheKey) {
  const m = /\/(\d+)\.png(?:$|\?)/.exec(String(cacheKey || ''));
  return m ? Number(m[1]) : 0;
}

const mosaicUrlCache = new Map();
const eyeBoxCache = new Map();

let analysisCanvas = null;
let analysisCtx = null;
let renderCanvas = null;
let renderCtx = null;

function getAnalysisContext() {
  if (!analysisCanvas) {
    analysisCanvas = document.createElement('canvas');
    analysisCanvas.width = ANALYSIS_SIZE;
    analysisCanvas.height = ANALYSIS_SIZE;
    analysisCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });
  }
  return analysisCtx;
}

function getRenderContext() {
  if (!renderCanvas) {
    renderCanvas = document.createElement('canvas');
    renderCanvas.width = RENDER_SIZE;
    renderCanvas.height = RENDER_SIZE;
    renderCtx = renderCanvas.getContext('2d', { willReadFrequently: true });
  }
  return renderCtx;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawContain(ctx, img, size) {
  const iw = img.naturalWidth || img.width || size;
  const ih = img.naturalHeight || img.height || size;
  const scale = Math.min(size / iw, size / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (size - dw) * 0.5;
  const dy = (size - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

/**
 * Lightweight geometric fallback for any unknown/custom sprite ID not in EYE_BAR_DATA.
 */
export function detectEyeBarsFromRgba(data, size) {
  const idx = (x, y) => (y * size + x) * 4;
  let minX = size, maxX = -1, minY = size, maxY = -1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[idx(x, y) + 3] >= 48) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    return [{ cx: 0.5, cy: 0.36, w: 0.24, h: 0.052, angle: 0 }];
  }
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const fallbackY = clamp(Math.round(minY + bh * 0.22), minY, maxY);
  let bestStart = minX, bestEnd = maxX, bestLen = 0, cur = -1;
  for (let x = minX; x <= maxX + 1; x++) {
    const solid = x <= maxX && data[idx(x, fallbackY) + 3] >= 48;
    if (solid && cur === -1) cur = x;
    else if (!solid && cur !== -1) {
      if (x - cur > bestLen) { bestLen = x - cur; bestStart = cur; bestEnd = x - 1; }
      cur = -1;
    }
  }
  const cx = bestLen > 0 ? (bestStart + bestEnd) * 0.5 : (minX + maxX) * 0.5;
  const barW = clamp(Math.max(bestLen * 0.58, bw * 0.22) / size, 0.14, 0.34);
  const barH = clamp((bh * 0.065) / size, 0.044, 0.072);
  return [{
    cx: clamp(cx / size, barW * 0.5 + 0.01, 1 - barW * 0.5 - 0.01),
    cy: clamp(fallbackY / size, barH * 0.5 + 0.01, 1 - barH * 0.5 - 0.01),
    w: barW,
    h: barH,
    angle: 0,
  }];
}

export function detectEyeBarFromRgba(data, size) {
  return detectEyeBarsFromRgba(data, size)[0];
}

/**
 * Draws the source image onto a 256x256 canvas and overlays crisp pure-black (#000000)
 * thin eye censor bar(s) completely covering all eyes.
 */
export function renderNewsMosaicDataUrl(sourceImg, cacheKey) {
  if (cacheKey && mosaicUrlCache.has(cacheKey)) {
    return mosaicUrlCache.get(cacheKey);
  }

  const spId = extractSpriteIdFromKey(cacheKey);
  let bars = (spId ? getEyeBarsForSpriteId(spId) : null) || (cacheKey ? eyeBoxCache.get(cacheKey) : null);
  if (!bars) {
    const actx = getAnalysisContext();
    actx.clearRect(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
    drawContain(actx, sourceImg, ANALYSIS_SIZE);
    const imgData = actx.getImageData(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
    bars = detectEyeBarsFromRgba(imgData.data, ANALYSIS_SIZE);
    if (cacheKey) {
      if (eyeBoxCache.size >= MAX_CACHE_ENTRIES) {
        const firstKey = eyeBoxCache.keys().next().value;
        eyeBoxCache.delete(firstKey);
      }
      eyeBoxCache.set(cacheKey, bars);
    }
  }

  const ctx = getRenderContext();
  ctx.clearRect(0, 0, RENDER_SIZE, RENDER_SIZE);
  drawContain(ctx, sourceImg, RENDER_SIZE);

  ctx.fillStyle = '#000000';
  for (const bar of bars) {
    const rw = Math.max(18, Math.round(bar.w * RENDER_SIZE));
    const rh = Math.max(9, Math.round(bar.h * RENDER_SIZE));
    ctx.save();
    ctx.translate(bar.cx * RENDER_SIZE, bar.cy * RENDER_SIZE);
    if (bar.angle) ctx.rotate(bar.angle);
    ctx.fillRect(-rw * 0.5, -rh * 0.5, rw, rh);
    ctx.restore();
  }

  const dataUrl = renderCanvas.toDataURL('image/png');
  if (cacheKey) {
    if (mosaicUrlCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = mosaicUrlCache.keys().next().value;
      mosaicUrlCache.delete(firstKey);
    }
    mosaicUrlCache.set(cacheKey, dataUrl);
  }
  return dataUrl;
}

export function getCachedMosaicUrl(cacheKey) {
  return cacheKey ? mosaicUrlCache.get(cacheKey) || null : null;
}
