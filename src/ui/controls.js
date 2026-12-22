import { ensureAudio, isSoundEnabled, setSoundEnabled } from '../audio/sfx.js';
import { toggleBgmEnabled, syncBgmButtonsUI } from '../audio/bgm.js';
import { MOVE_KEYS, SWITCH_KEYS, battle, getPlayer, isInputBlocked } from '../engine/state.js';
import {
  startBattle,
  stopBattle,
  togglePause,
  performMegaEvolution,
  triggerPlayerMove,
  switchPlayerPokemon,
} from '../engine/battle.js';
import { fitArenaStage, renderBattleCanvas } from '../engine/renderer.js';
import {
  showScreen,
  openTeamSelectScreen,
  renderPokedexGrid,
  renderSelectedPreview,
  randomTeamPick,
  clearSelectedTeam,
  setSearchQuery,
  loadMorePokedex,
  toggleMegaOnlyFilter,
  openSwitchModal,
} from './screens.js';

const CODE_TO_KEY = {
  KeyW: 'w',
  KeyA: 'a',
  KeyS: 's',
  KeyD: 'd',
  KeyI: 'i',
  KeyO: 'o',
  KeyK: 'k',
  KeyL: 'l',
  KeyM: 'm',
  KeyP: 'p',
  KeyG: 'g',
  Digit8: '8',
  Digit9: '9',
  Digit0: '0',
  Numpad8: '8',
  Numpad9: '9',
  Numpad0: '0',
  ArrowUp: 'arrowup',
  ArrowDown: 'arrowdown',
  ArrowLeft: 'arrowleft',
  ArrowRight: 'arrowright',
  Escape: 'escape',
  Space: ' ',
};

// 備援：部分舊瀏覽器、遠端桌面或特殊輸入法未提供標準 e.code 時，從 e.key（含注音與全形）或 keyCode 還原
const ZHUYIN_KEY_MAP = {
  'ㄊ': 'w',
  'ㄇ': 'a',
  'ㄋ': 's',
  'ㄎ': 'd',
  'ㄛ': 'i',
  'ㄟ': 'o',
  'ㄜ': 'k',
  'ㄠ': 'l',
  'ㄩ': 'm',
  'ㄣ': 'p',
  'ㄕ': 'g',
  'ㄚ': '8',
  'ㄞ': '9',
  'ㄢ': '0',
};

const KEYCODE_TO_KEY = {
  87: 'w',
  65: 'a',
  83: 's',
  68: 'd',
  73: 'i',
  79: 'o',
  75: 'k',
  76: 'l',
  77: 'm',
  80: 'p',
  71: 'g',
  56: '8',
  57: '9',
  48: '0',
  104: '8',
  105: '9',
  96: '0',
  38: 'arrowup',
  40: 'arrowdown',
  37: 'arrowleft',
  39: 'arrowright',
  27: 'escape',
  32: ' ',
};

const CONTROL_KEY_SET = new Set(Object.values(CODE_TO_KEY));

function normalizeKeyChar(rawKey) {
  if (!rawKey) return '';
  if (rawKey.length === 1) {
    const cc = rawKey.charCodeAt(0);
    // 全形英數符號（！～）轉半形
    if (cc >= 0xff01 && cc <= 0xff5e) {
      return String.fromCharCode(cc - 0xfee0).toLowerCase();
    }
    if (ZHUYIN_KEY_MAP[rawKey]) return ZHUYIN_KEY_MAP[rawKey];
  }
  return rawKey.toLowerCase();
}

export function resolveControlKey(e) {
  if (!e) return '';
  // 1. 優先以實體鍵位 e.code 判斷：不受中文輸入法（注音／倉頡／拼音／日韓文）、全形、CapsLock 或非美式語系影響
  if (e.code && CODE_TO_KEY[e.code]) {
    return CODE_TO_KEY[e.code];
  }
  // 2. 降級相容：無 e.code 的虛擬鍵盤或遠端桌面改由 e.key 解析
  const normalized = normalizeKeyChar(e.key || '');
  if (CONTROL_KEY_SET.has(normalized)) {
    return normalized;
  }
  // 3. 最後備援：舊版瀏覽器 keyCode（忽略 229 IME Process）
  const kc = e.keyCode || e.which || 0;
  if (kc && kc !== 229 && KEYCODE_TO_KEY[kc]) {
    return KEYCODE_TO_KEY[kc];
  }
  return '';
}

export function blurActiveElement() {
  const active = document.activeElement;
  if (active && active !== document.body && typeof active.blur === 'function') {
    active.blur();
  }
}

function isVisibleEditable(el) {
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  const editable = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el.isContentEditable;
  if (!editable) return false;
  // 若焦點殘留在已隱藏畫面（如 macOS Safari/Firefox 切進戰場後仍聚焦於 #pokedex-search 或 <select>），不應阻擋戰鬥操作
  return el.isConnected && el.offsetParent !== null && !el.closest('.hidden');
}

function syncDpadVisuals() {
  setDpadVisual('w', !!(battle.keys.w || battle.keys.arrowup || battle.touchDirs.w));
  setDpadVisual('a', !!(battle.keys.a || battle.keys.arrowleft || battle.touchDirs.a));
  setDpadVisual('s', !!(battle.keys.s || battle.keys.arrowdown || battle.touchDirs.s));
  setDpadVisual('d', !!(battle.keys.d || battle.keys.arrowright || battle.touchDirs.d));
}

export function detectAndApplyDeviceLayout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
  // 區分真正觸控為主的手機／平板與具觸控螢幕但使用鍵鼠的 Windows 筆電
  const isTouchPrimary = coarsePointer || (noHover && navigator.maxTouchPoints > 0);

  let layout = 'desktop';
  if (w < 768) {
    layout = w > h ? 'mobile-landscape' : 'mobile-portrait';
  } else if (w < 1180 && isTouchPrimary) {
    layout = w > h && h < 560 ? 'mobile-landscape' : 'tablet';
  } else if (isTouchPrimary && w <= 1280) {
    layout = 'tablet';
  }

  document.documentElement.dataset.layout = layout;
  fitArenaStage();
  if (battle.active) renderBattleCanvas();
}

export function setDpadVisual(dir, active) {
  const btn = document.querySelector(`.dpad-btn[data-dir="${dir}"]`);
  if (btn) btn.classList.toggle('keycap-active', !!active);
}

export function resetJoystickVisual() {
  battle.joystick.active = false;
  battle.joystick.pointerId = null;
  battle.joystick.dx = 0;
  battle.joystick.dy = 0;
  const zone = document.getElementById('joystick-zone');
  const knob = document.getElementById('joystick-knob');
  if (zone) zone.classList.remove('joystick-active');
  if (knob) knob.style.transform = 'translate3d(0px, 0px, 0px)';
}

export function clearInputState() {
  battle.keys = {};
  battle.secretHoldG = 0;
  battle.touchDirs = { w: false, a: false, s: false, d: false };
  document.querySelectorAll('.dpad-btn').forEach((btn) => btn.classList.remove('keycap-active'));
  resetJoystickVisual();
}

function bindVirtualJoystick() {
  const zone = document.getElementById('joystick-zone');
  const knob = document.getElementById('joystick-knob');
  if (!zone || !knob) return;

  const updateFromPointer = (clientX, clientY) => {
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = Math.max(24, rect.width * 0.34);
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    battle.joystick.dx = dx / maxR;
    battle.joystick.dy = dy / maxR;
    knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  zone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (isInputBlocked()) return;
    ensureAudio();
    battle.joystick.active = true;
    battle.joystick.pointerId = e.pointerId;
    zone.classList.add('joystick-active');
    try { zone.setPointerCapture(e.pointerId); } catch (_) {}
    updateFromPointer(e.clientX, e.clientY);
  });

  zone.addEventListener('pointermove', (e) => {
    if (!battle.joystick.active || e.pointerId !== battle.joystick.pointerId) return;
    if (isInputBlocked()) {
      resetJoystickVisual();
      return;
    }
    e.preventDefault();
    updateFromPointer(e.clientX, e.clientY);
  });

  const endPointer = (e) => {
    if (e.pointerId !== battle.joystick.pointerId) return;
    resetJoystickVisual();
  };
  zone.addEventListener('pointerup', endPointer);
  zone.addEventListener('pointercancel', endPointer);
  zone.addEventListener('lostpointercapture', resetJoystickVisual);
}

export function bindEvents() {
  const onClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  // Title & Team Select
  onClick('btn-open-select', () => {
    ensureAudio();
    openTeamSelectScreen();
  });
  onClick('btn-quick-start', () => {
    ensureAudio();
    randomTeamPick(true);
    startBattle();
  });
  onClick('btn-title-edit-team', () => {
    ensureAudio();
    openTeamSelectScreen();
  });
  onClick('btn-title-fight-now', () => {
    ensureAudio();
    startBattle();
  });
  onClick('btn-back-title', () => showScreen('title-screen'));
  onClick('btn-random-team', () => randomTeamPick(false));
  onClick('btn-clear-team', () => clearSelectedTeam());
  onClick('btn-filter-mega', () => toggleMegaOnlyFilter());
  onClick('btn-start-battle', () => {
    ensureAudio();
    startBattle();
  });

  // Search & Load More
  const searchInput = document.getElementById('pokedex-search');
  const clearSearchBtn = document.getElementById('btn-clear-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value || '';
      if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', !val);
      setSearchQuery(val);
    });
  }
  onClick('btn-clear-search', () => {
    if (searchInput) searchInput.value = '';
    if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
    setSearchQuery('');
  });
  onClick('btn-load-more', () => loadMorePokedex());

  // BGM Toggle buttons across Title, Team Select & Battle HUD (all synced & persisted)
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBgmEnabled();
      blurActiveElement();
    });
  });
  syncBgmButtonsUI();

  // Battle Controls (blur after click so Space/Enter never accidentally re-triggers HUD buttons)
  onClick('btn-sound-toggle', () => {
    const next = setSoundEnabled(!isSoundEnabled());
    const btn = document.getElementById('btn-sound-toggle');
    if (btn) btn.textContent = next ? '🔊' : '🔇';
    blurActiveElement();
  });
  onClick('btn-pause-toggle', () => {
    if (!battle.cinematicLock) togglePause();
    blurActiveElement();
  });
  onClick('btn-resume', () => {
    togglePause(false);
    blurActiveElement();
  });
  onClick('btn-pause-quit', () => {
    stopBattle();
    openTeamSelectScreen();
  });
  onClick('btn-mega', () => {
    blurActiveElement();
    if (isInputBlocked()) return;
    ensureAudio();
    const p = getPlayer();
    if (p) performMegaEvolution(p);
  });
  onClick('btn-switch', () => {
    blurActiveElement();
    if (isInputBlocked()) return;
    openSwitchModal();
  });
  onClick('btn-close-switch', () => {
    const modal = document.getElementById('switch-modal');
    if (modal) modal.classList.add('hidden');
    togglePause(false);
    blurActiveElement();
  });
  onClick('btn-quit', () => {
    if (battle.cinematicLock) return;
    stopBattle();
    openTeamSelectScreen();
  });
  onClick('btn-rematch', () => startBattle());
  onClick('btn-reselect', () => {
    stopBattle();
    openTeamSelectScreen();
  });
  onClick('btn-result-title', () => {
    stopBattle();
    showScreen('title-screen');
  });

  // Clicking on the battle arena clears any lingering input/button focus
  const arenaStage = document.getElementById('arena-stage');
  if (arenaStage) {
    arenaStage.addEventListener('pointerdown', () => {
      if (battle.active) blurActiveElement();
    });
  }

  // Desktop D-pad buttons
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    if (!dir) return;
    const press = (e) => {
      e.preventDefault();
      if (isInputBlocked()) return;
      ensureAudio();
      battle.touchDirs[dir] = true;
      syncDpadVisuals();
    };
    const release = () => {
      battle.touchDirs[dir] = false;
      syncDpadVisuals();
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  // Virtual Analog Joystick for Mobile & Tablet
  bindVirtualJoystick();

  // Keyboard Controls (capture phase + physical e.code priority: works reliably across Chinese/CJK IME, CapsLock, full-width, macOS/Windows/Linux, and Firefox!)
  window.addEventListener(
    'keydown',
    (e) => {
      if (!battle.active) return;

      // 若焦點位於真正可見的文字欄位，放行給表單；若焦點殘留在已隱藏的選角 <input>/<select>，主動清除避免吞掉戰鬥鍵盤操作
      if (isVisibleEditable(e.target) || isVisibleEditable(document.activeElement)) return;
      const active = document.activeElement;
      if (active && active !== document.body && ['INPUT', 'SELECT', 'TEXTAREA'].includes(active.tagName)) {
        blurActiveElement();
      }

      const k = resolveControlKey(e);
      if (!k) return;

      // 不干擾瀏覽器系統快捷鍵（如 Ctrl+R、Cmd+W、Alt+Tab），Escape 除外
      if ((e.ctrlKey || e.metaKey || e.altKey) && k !== 'escape') return;

      // During Mega Evolution fullscreen animation, ALL inputs including Pause/Esc are blocked!
      if (battle.cinematicLock) {
        e.preventDefault();
        return;
      }

      const swModal = document.getElementById('switch-modal');
      const swModalOpen = !!(swModal && !swModal.classList.contains('hidden'));

      if (k === 'escape' || k === 'p') {
        e.preventDefault();
        if (e.repeat) return;
        if (swModalOpen) {
          swModal.classList.add('hidden');
          togglePause(false);
        } else {
          togglePause();
        }
        return;
      }

      // 數字鍵 8 / 9 / 0（含數字鍵盤 Numpad）快速切換順序 1~3 的寶可夢（戰鬥中與換人視窗內皆可用）
      const switchIdx = SWITCH_KEYS.indexOf(k);
      if (switchIdx >= 0 && (!battle.paused || swModalOpen)) {
        e.preventDefault();
        if (e.repeat) return;
        ensureAudio();
        switchPlayerPokemon(switchIdx);
        return;
      }

      if (battle.paused) return;

      // 攔截遊戲控制鍵預設行為（避免 Firefox 打字即時搜尋、macOS 長按選字框、輸入法組字窗或頁面捲動搶走焦點）
      e.preventDefault();

      battle.keys[k] = true;
      syncDpadVisuals();

      const moveIdx = MOVE_KEYS.indexOf(k);
      if (moveIdx >= 0) {
        ensureAudio();
        triggerPlayerMove(moveIdx);
      } else if (k === 'm' && !e.repeat) {
        ensureAudio();
        performMegaEvolution(getPlayer());
      }
    },
    { capture: true },
  );

  window.addEventListener(
    'keyup',
    (e) => {
      const k = resolveControlKey(e);
      if (!k) return;
      battle.keys[k] = false;
      syncDpadVisuals();
    },
    { capture: true },
  );

  window.addEventListener('blur', clearInputState);
  window.addEventListener('pagehide', clearInputState);
  window.addEventListener('contextmenu', clearInputState);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInputState();
  });
  window.addEventListener('resize', detectAndApplyDeviceLayout);
  window.addEventListener('orientationchange', () => {
    setTimeout(detectAndApplyDeviceLayout, 120);
  });
}
