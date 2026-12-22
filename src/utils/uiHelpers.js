import { TYPE_COLORS } from '../data/types.js';
import { getCachedMosaicUrl, renderNewsMosaicDataUrl } from './eyeMosaic.js';

let toastTimer = null;
let spriteReqSeq = 0;
const inFlightMosaicLoads = new Map();

// 自動偵測是否附帶本機離線立繪包（./sprites/manifest.json），離線環境下優先載入本機立繪免網路！
let localSpritesState = null; // null = checking, true = available, false = not present
const localSpritesProbe = (typeof window !== 'undefined' && typeof fetch === 'function')
  ? fetch('./sprites/manifest.json', { cache: 'no-store' })
      .then((res) => {
        localSpritesState = !!res.ok;
        return localSpritesState;
      })
      .catch(() => {
        localSpritesState = false;
        return false;
      })
  : Promise.resolve(false);

export function getLocalArtworkUrl(spriteId) {
  const idNum = spriteId || 25;
  return `./sprites/${idNum}.png`;
}

export function reportError(tag, msg) {
  console.error(`[${tag}]`, msg);
  const banner = document.getElementById('global-err-banner');
  if (!banner) return;
  const timeStr = new Date().toLocaleTimeString('zh-TW', { hour12: true });
  banner.textContent = `[${timeStr}] ${tag}: ${msg}`;
  banner.classList.remove('hidden');
}

export function bindGlobalErrorHandlers() {
  window.addEventListener('error', (e) => {
    const msg = e.error ? `${e.error.name}: ${e.error.message}` : (e.message || '未知錯誤');
    reportError('執行期錯誤', msg);
  });
  window.addEventListener('unhandledrejection', (e) => {
    const reason = e.reason;
    const msg = reason && reason.message ? reason.message : String(reason);
    reportError('非同步錯誤', msg);
  });
}

export function showToast(msg, duration = 2600) {
  const box = document.getElementById('toast-box');
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), duration);
}

export function svgFallbackUri(name, typeName) {
  const bg = TYPE_COLORS[typeName] || '#475569';
  const label = (name || '?').slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="56" fill="${bg}" stroke="#ffffff" stroke-width="6"/><text x="64" y="76" font-family="sans-serif" font-size="38" font-weight="900" fill="#ffffff" text-anchor="middle">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function getArtworkUrl(spriteId) {
  const idNum = spriteId || 25;
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${idNum}.png`;
}

export function getHomeArtworkUrl(spriteId) {
  const idNum = spriteId || 25;
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${idNum}.png`;
}

function loadCensoredImageUrl(url) {
  const cached = getCachedMosaicUrl(url);
  if (cached) return Promise.resolve(cached);
  if (inFlightMosaicLoads.has(url)) return inFlightMosaicLoads.get(url);

  const promise = new Promise((resolve, reject) => {
    const loader = new Image();
    loader.crossOrigin = 'anonymous';
    loader.onload = () => {
      try {
        const baked = renderNewsMosaicDataUrl(loader, url);
        resolve(baked);
      } catch (_) {
        // Fallback cleanly to original URL if browser blocks canvas export
        resolve(url);
      }
    };
    loader.onerror = () => reject(new Error('Image load failed: ' + url));
    loader.src = url;
  }).finally(() => {
    inFlightMosaicLoads.delete(url);
  });

  inFlightMosaicLoads.set(url, promise);
  return promise;
}

export function preloadCensoredSprite(spriteId) {
  const idNum = spriteId || 25;
  const run = (hasLocal) => {
    if (hasLocal) {
      loadCensoredImageUrl(getLocalArtworkUrl(idNum)).catch(() => {
        loadCensoredImageUrl(getArtworkUrl(idNum)).catch(() => {});
      });
    } else {
      loadCensoredImageUrl(getArtworkUrl(idNum)).catch(() => {
        loadCensoredImageUrl(getHomeArtworkUrl(idNum)).catch(() => {});
      });
    }
  };
  if (localSpritesState !== null) run(localSpritesState);
  else localSpritesProbe.then(run);
}

export function applySpriteWithFallback(imgEl, spriteId, name, typeName, cssFilter = 'none', fallbackBaseId = null) {
  if (!imgEl) return;
  const idNum = spriteId || 25;
  const baseFilter = cssFilter && cssFilter !== 'none' ? cssFilter : '';
  imgEl.style.filter = baseFilter;

  const buildCandidates = (hasLocal) => {
    const list = [];
    if (hasLocal) {
      list.push({ url: getLocalArtworkUrl(idNum), isBaseFallback: false });
      if (fallbackBaseId && fallbackBaseId !== idNum) {
        list.push({ url: getLocalArtworkUrl(fallbackBaseId), isBaseFallback: true });
      }
    }
    list.push(
      { url: getArtworkUrl(idNum), isBaseFallback: false },
      { url: getHomeArtworkUrl(idNum), isBaseFallback: false },
      { url: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${idNum}.png`, isBaseFallback: false }
    );
    if (fallbackBaseId && fallbackBaseId !== idNum) {
      list.push({ url: getArtworkUrl(fallbackBaseId), isBaseFallback: true });
    }
    return list;
  };

  // Fast synchronous cache hit (0ms, zero flicker on re-render!)
  const quickCandidates = buildCandidates(localSpritesState !== false);
  for (const c of quickCandidates) {
    const hit = getCachedMosaicUrl(c.url);
    if (hit) {
      imgEl.dataset.spriteReq = '';
      if (c.isBaseFallback && !baseFilter && idNum >= 10000) {
        imgEl.style.filter = 'saturate(1.22) contrast(1.06) drop-shadow(0 0 12px rgba(232,121,249,0.75))';
      }
      imgEl.src = hit;
      return;
    }
  }

  const reqId = String(++spriteReqSeq);
  imgEl.dataset.spriteReq = reqId;

  const startLoad = (hasLocal) => {
    if (imgEl.dataset.spriteReq !== reqId) return;
    const candidates = buildCandidates(hasLocal);
    const tryStep = (idx) => {
      if (imgEl.dataset.spriteReq !== reqId) return;
      if (idx >= candidates.length) {
        imgEl.src = svgFallbackUri(name, typeName);
        return;
      }
      const { url, isBaseFallback } = candidates[idx];
      loadCensoredImageUrl(url)
        .then((finalSrc) => {
          if (imgEl.dataset.spriteReq !== reqId) return;
          if (isBaseFallback && !baseFilter && idNum >= 10000) {
            imgEl.style.filter = 'saturate(1.22) contrast(1.06) drop-shadow(0 0 12px rgba(232,121,249,0.75))';
          }
          imgEl.src = finalSrc;
        })
        .catch(() => {
          tryStep(idx + 1);
        });
    };
    tryStep(0);
  };

  if (localSpritesState !== null) startLoad(localSpritesState);
  else localSpritesProbe.then(startLoad);
}

export function formatMatchTime(sec) {
  const total = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
