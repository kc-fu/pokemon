import { TYPE_COLORS } from '../data/types.js';

let toastTimer = null;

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

export function applySpriteWithFallback(imgEl, spriteId, name, typeName, cssFilter = 'none', fallbackBaseId = null) {
  if (!imgEl) return;
  const idNum = spriteId || 25;
  const baseFilter = cssFilter && cssFilter !== 'none' ? cssFilter : '';
  imgEl.style.filter = baseFilter;
  imgEl.dataset.fallbackStep = '0';
  imgEl.onerror = () => {
    const step = parseInt(imgEl.dataset.fallbackStep || '0', 10);
    if (step === 0) {
      imgEl.dataset.fallbackStep = '1';
      imgEl.src = getHomeArtworkUrl(idNum);
    } else if (step === 1) {
      imgEl.dataset.fallbackStep = '2';
      imgEl.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${idNum}.png`;
    } else if (step === 2 && fallbackBaseId && fallbackBaseId !== idNum) {
      imgEl.dataset.fallbackStep = '3';
      if (!baseFilter && idNum >= 10000) {
        imgEl.style.filter = 'saturate(1.22) contrast(1.06) drop-shadow(0 0 12px rgba(232,121,249,0.75))';
      }
      imgEl.src = getArtworkUrl(fallbackBaseId);
    } else {
      imgEl.onerror = null;
      imgEl.src = svgFallbackUri(name, typeName);
    }
  };
  imgEl.src = getArtworkUrl(idNum);
}

export function formatMatchTime(sec) {
  const total = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
