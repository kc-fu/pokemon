import { ensureAudio, isSoundEnabled, setSoundEnabled } from '../audio/sfx.js';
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

export function detectAndApplyDeviceLayout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const hasTouch = coarsePointer || navigator.maxTouchPoints > 0;

  let layout = 'desktop';
  if (w < 768) {
    layout = w > h ? 'mobile-landscape' : 'mobile-portrait';
  } else if (w < 1180 && (hasTouch || h < 760)) {
    layout = w > h && h < 560 ? 'mobile-landscape' : 'tablet';
  } else if (hasTouch && w <= 1280) {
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

  // Battle Controls
  onClick('btn-sound-toggle', () => {
    const next = setSoundEnabled(!isSoundEnabled());
    const btn = document.getElementById('btn-sound-toggle');
    if (btn) btn.textContent = next ? '🔊' : '🔇';
  });
  onClick('btn-pause-toggle', () => {
    if (!battle.cinematicLock) togglePause();
  });
  onClick('btn-resume', () => togglePause(false));
  onClick('btn-pause-quit', () => {
    stopBattle();
    openTeamSelectScreen();
  });
  onClick('btn-mega', () => {
    if (isInputBlocked()) return;
    ensureAudio();
    const p = getPlayer();
    if (p) performMegaEvolution(p);
  });
  onClick('btn-switch', () => {
    if (isInputBlocked()) return;
    openSwitchModal();
  });
  onClick('btn-close-switch', () => {
    const modal = document.getElementById('switch-modal');
    if (modal) modal.classList.add('hidden');
    togglePause(false);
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

  // Desktop D-pad buttons
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    if (!dir) return;
    const press = (e) => {
      e.preventDefault();
      if (isInputBlocked()) return;
      ensureAudio();
      battle.touchDirs[dir] = true;
      setDpadVisual(dir, true);
    };
    const release = () => {
      battle.touchDirs[dir] = false;
      setDpadVisual(dir, false);
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  // Virtual Analog Joystick for Mobile & Tablet
  bindVirtualJoystick();

  // Keyboard Controls (completely locked while battle.cinematicLock is true!)
  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    const k = (e.key || '').toLowerCase();
    if (!battle.active) return;

    // During Mega Evolution fullscreen animation, ALL inputs including Pause/Esc are blocked!
    if (battle.cinematicLock) {
      e.preventDefault();
      return;
    }

    const swModal = document.getElementById('switch-modal');
    const swModalOpen = !!(swModal && !swModal.classList.contains('hidden'));

    if (k === 'escape' || k === 'p') {
      if (swModalOpen) {
        swModal.classList.add('hidden');
        togglePause(false);
      } else {
        togglePause();
      }
      return;
    }

    // 數字鍵 8 / 9 / 0 快速切換順序 1~3 的寶可夢（戰鬥中與換人視窗內皆可用）
    const switchIdx = SWITCH_KEYS.indexOf(k);
    if (switchIdx >= 0 && (!battle.paused || swModalOpen)) {
      e.preventDefault();
      ensureAudio();
      switchPlayerPokemon(switchIdx);
      return;
    }

    if (battle.paused) return;

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    battle.keys[k] = true;
    if (k === 'w' || k === 'arrowup') setDpadVisual('w', true);
    if (k === 'a' || k === 'arrowleft') setDpadVisual('a', true);
    if (k === 's' || k === 'arrowdown') setDpadVisual('s', true);
    if (k === 'd' || k === 'arrowright') setDpadVisual('d', true);

    const moveIdx = MOVE_KEYS.indexOf(k);
    if (moveIdx >= 0) {
      ensureAudio();
      triggerPlayerMove(moveIdx);
    } else if (k === 'm') {
      ensureAudio();
      performMegaEvolution(getPlayer());
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = (e.key || '').toLowerCase();
    battle.keys[k] = false;
    if (k === 'w' || k === 'arrowup') setDpadVisual('w', false);
    if (k === 'a' || k === 'arrowleft') setDpadVisual('a', false);
    if (k === 's' || k === 'arrowdown') setDpadVisual('s', false);
    if (k === 'd' || k === 'arrowright') setDpadVisual('d', false);
  });

  window.addEventListener('blur', clearInputState);
  window.addEventListener('resize', detectAndApplyDeviceLayout);
  window.addEventListener('orientationchange', () => {
    setTimeout(detectAndApplyDeviceLayout, 120);
  });
}
