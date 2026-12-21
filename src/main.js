import './styles/main.css';
import { fetchAllPokedex } from './data/pokedex.js';
import { initBgmSystem, setBgmTrack } from './audio/bgm.js';
import { bindGlobalErrorHandlers, reportError } from './utils/uiHelpers.js';
import { registerBattleUIHooks } from './engine/battle.js';
import {
  showScreen,
  openTeamSelectScreen,
  initTitleParticles,
  renderTitleShowcase,
  renderDifficultySelector,
  renderGenAndTypeFilters,
  renderPokedexGrid,
  renderSelectedPreview,
  getSelectedTeam,
  updateHUD,
  renderMoveButtons,
  updateMoveCooldownUI,
  finishBattleUI,
} from './ui/screens.js';
import {
  bindEvents,
  clearInputState,
  detectAndApplyDeviceLayout,
} from './ui/controls.js';

function startApp() {
  try {
    bindGlobalErrorHandlers();
    registerBattleUIHooks({
      showScreen,
      updateHUD,
      renderMoveButtons,
      updateMoveCooldownUI,
      finishBattleUI,
      clearInputState,
      getSelectedTeam,
      openTeamSelect: openTeamSelectScreen,
    });

    bindEvents();
    initBgmSystem();
    setBgmTrack('title');
    detectAndApplyDeviceLayout();
    initTitleParticles();
    renderDifficultySelector();
    renderTitleShowcase();
    renderGenAndTypeFilters();
    renderPokedexGrid();
    renderSelectedPreview();

    fetchAllPokedex(() => {
      renderPokedexGrid();
    });
  } catch (err) {
    reportError('啟動失敗', err.message || String(err));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
