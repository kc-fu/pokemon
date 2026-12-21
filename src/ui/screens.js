import { TYPE_LIST, TYPE_COLORS, CAT_META } from '../data/types.js';
import { ABILITY_DESC } from '../data/abilities.js';
import { HELD_ITEMS, ITEM_MAP } from '../data/items.js';
import { MEGA_OPTIONS, getFormOptionsForDex, getMegaSpeciesCount } from '../data/forms.js';
import { CURATED, POKEDEX_LIST, POKEDEX_MAP, ensurePokemonDetail } from '../data/pokedex.js';
import { playSFX } from '../audio/sfx.js';
import { setBgmTrack } from '../audio/bgm.js';
import { showToast, applySpriteWithFallback, formatMatchTime } from '../utils/uiHelpers.js';
import { loadSavedTeam, saveTeam, saveDifficulty, loadBattleRecord } from '../utils/storage.js';
import {
  MOVE_KEY_LABELS,
  SWITCH_KEYS,
  DIFFICULTY_CONFIG,
  battle,
  getPlayer,
  getEnemy,
  getDiffConfig,
} from '../engine/state.js';
import { triggerPlayerMove, togglePause, switchPlayerPokemon } from '../engine/battle.js';
import { fitArenaStage } from '../engine/renderer.js';

let filterGen = 0;
let filterType = '全部';
let filterMegaOnly = false;
let searchQuery = '';
let displayLimit = 60;
let selectedTeam = loadSavedTeam();

export function getSelectedTeam() {
  return selectedTeam;
}

export function setSearchQuery(q) {
  searchQuery = q || '';
  displayLimit = 60;
  renderPokedexGrid();
}

export function loadMorePokedex() {
  displayLimit += 60;
  renderPokedexGrid();
}

export function clearSelectedTeam() {
  selectedTeam = [];
  saveTeam(selectedTeam);
  renderPokedexGrid();
  renderSelectedPreview();
}

export function toggleMegaOnlyFilter() {
  filterMegaOnly = !filterMegaOnly;
  displayLimit = 60;
  const btn = document.getElementById('btn-filter-mega');
  if (btn) {
    const megaSpeciesCount = getMegaSpeciesCount();
    btn.textContent = filterMegaOnly ? `🧬 Mega 篩選中 (${megaSpeciesCount})` : `🧬 只看 Mega (${megaSpeciesCount})`;
    btn.className = filterMegaOnly
      ? 'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border border-fuchsia-300 bg-fuchsia-600 text-white shadow-[0_0_14px_rgba(217,70,239,0.55)] transition cursor-pointer'
      : 'shrink-0 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border border-fuchsia-400/60 bg-fuchsia-950/60 text-fuchsia-200 hover:bg-fuchsia-800/70 transition cursor-pointer';
  }
  renderPokedexGrid();
}

export function showScreen(screenId) {
  ['title-screen', 'team-select-screen', 'battle-screen'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== screenId);
  });
  if (screenId === 'title-screen') {
    setBgmTrack('title');
    renderTitleShowcase();
    renderDifficultySelector();
  }
  if (screenId === 'team-select-screen') {
    setBgmTrack('select');
  }
  if (screenId === 'battle-screen') {
    const active = document.activeElement;
    if (active && active !== document.body && typeof active.blur === 'function') {
      active.blur();
    }
    requestAnimationFrame(() => fitArenaStage());
  }
}

export function openTeamSelectScreen() {
  showScreen('team-select-screen');
  renderGenAndTypeFilters();
  renderPokedexGrid();
  renderSelectedPreview();
}

export function renderDifficultySelector() {
  const wrap = document.getElementById('difficulty-selector');
  const descDesktop = document.getElementById('difficulty-desc-pill');
  const descMobile = document.getElementById('difficulty-desc-mobile');
  if (!wrap) return;
  wrap.innerHTML = '';

  const activeCfg = getDiffConfig();
  if (descDesktop) descDesktop.textContent = activeCfg.desc;
  if (descMobile) descMobile.textContent = activeCfg.desc;

  const colorMap = {
    emerald: {
      active: 'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.32)]',
      idle: 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-emerald-500/60',
      badge: 'text-emerald-300',
    },
    amber: {
      active: 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.32)]',
      idle: 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-amber-500/60',
      badge: 'text-amber-300',
    },
    rose: {
      active: 'bg-rose-500/25 border-rose-400 text-rose-100 shadow-[0_0_18px_rgba(244,63,94,0.38)]',
      idle: 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-rose-500/60',
      badge: 'text-rose-300',
    },
  };

  Object.values(DIFFICULTY_CONFIG).forEach((cfg) => {
    const isSel = battle.difficulty === cfg.id;
    const palette = colorMap[cfg.color] || colorMap.amber;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `rounded-xl border px-2 sm:px-3 py-1.5 sm:py-2 text-center transition cursor-pointer ${isSel ? palette.active : palette.idle}`;
    btn.innerHTML = `
      <div class="text-[9px] font-black tracking-widest uppercase ${palette.badge}">${cfg.badge}</div>
      <div class="text-xs sm:text-sm font-black mt-0.5">${cfg.label}</div>
    `;
    btn.onclick = () => {
      battle.difficulty = cfg.id;
      saveDifficulty(cfg.id);
      renderDifficultySelector();
    };
    wrap.appendChild(btn);
  });
}

export function renderGenAndTypeFilters() {
  const genBar = document.getElementById('gen-filter-bar');
  if (genBar) {
    genBar.innerHTML = '';
    for (let g = 0; g <= 9; g++) {
      const active = filterGen === g;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = g === 0 ? '全世代' : `Gen ${g}`;
      btn.className = `shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${active ? 'bg-amber-400 text-slate-950 border-amber-200 shadow' : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'}`;
      btn.onclick = () => {
        filterGen = g;
        displayLimit = 60;
        renderGenAndTypeFilters();
        renderPokedexGrid();
      };
      genBar.appendChild(btn);
    }
  }

  const typeBar = document.getElementById('type-filter-bar');
  if (typeBar) {
    typeBar.innerHTML = '';
    const allTypes = ['全部', ...TYPE_LIST];
    allTypes.forEach((t) => {
      const active = filterType === t;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = t;
      if (active && t !== '全部') {
        btn.style.backgroundColor = TYPE_COLORS[t] || '#38bdf8';
        btn.className = 'shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white border border-white/80 shadow cursor-pointer';
      } else if (active) {
        btn.className = 'shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-sky-400 text-slate-950 border border-sky-200 shadow cursor-pointer';
      } else {
        btn.style.borderColor = t === '全部' ? '' : (TYPE_COLORS[t] || '#475569');
        btn.className = 'shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-800/90 text-slate-200 border border-slate-600 hover:bg-slate-700 cursor-pointer';
      }
      btn.onclick = () => {
        filterType = t;
        displayLimit = 60;
        renderGenAndTypeFilters();
        renderPokedexGrid();
      };
      typeBar.appendChild(btn);
    });
  }
}

export function renderPokedexGrid() {
  const grid = document.getElementById('pokedex-grid');
  const moreWrap = document.getElementById('pokedex-more-wrap');
  if (!grid) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = POKEDEX_LIST.filter((p) => {
    if (filterMegaOnly && !MEGA_OPTIONS[p.id]) return false;
    if (filterGen !== 0 && p.gen !== filterGen) return false;
    if (filterType !== '全部' && !p.types.includes(filterType)) return false;
    if (q) {
      const num = String(p.id).padStart(4, '0');
      const megaLabels = (MEGA_OPTIONS[p.id] || []).map((m) => m.label.toLowerCase());
      const match = p.name.toLowerCase().includes(q)
        || p.enName.toLowerCase().includes(q)
        || num.includes(q)
        || String(p.id) === q
        || megaLabels.some((lbl) => lbl.includes(q));
      if (!match) return false;
    }
    return true;
  });

  const slice = filtered.slice(0, displayLimit);
  grid.innerHTML = '';
  const selectedIds = new Set(selectedTeam.map((s) => s.id));

  for (const p of slice) {
    const isSel = selectedIds.has(p.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `relative flex flex-col items-center p-2 rounded-2xl border transition cursor-pointer text-left ${isSel ? 'bg-sky-900/55 border-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.45)]' : 'bg-slate-800/80 border-slate-700 hover:border-slate-400 hover:bg-slate-800'}`;
    card.onclick = () => toggleSelectPokemon(p.id);

    const topRow = document.createElement('div');
    topRow.className = 'w-full flex items-center justify-between text-[10px] font-mono text-slate-400';
    topRow.innerHTML = `<span>#${String(p.id).padStart(4, '0')}</span><span>${p.isLegendary ? '👑' : ''}${MEGA_OPTIONS[p.id] ? '🧬' : ''}</span>`;
    card.appendChild(topRow);

    const img = document.createElement('img');
    img.className = 'w-14 h-14 sm:w-20 sm:h-20 object-contain my-1';
    img.loading = 'lazy';
    applySpriteWithFallback(img, p.id, p.name, p.types[0]);
    card.appendChild(img);

    const nameEl = document.createElement('div');
    nameEl.className = 'text-xs sm:text-sm font-black text-white truncate max-w-full';
    nameEl.textContent = p.name;
    card.appendChild(nameEl);

    const badges = document.createElement('div');
    badges.className = 'mt-1 flex flex-wrap justify-center gap-1';
    for (const t of p.types) {
      const b = document.createElement('span');
      b.textContent = t;
      b.style.backgroundColor = TYPE_COLORS[t] || '#64748b';
      b.className = 'px-1.5 py-0.2 rounded-full text-[9px] font-bold text-white';
      badges.appendChild(b);
    }
    card.appendChild(badges);

    if (isSel) {
      const tag = document.createElement('span');
      tag.textContent = '已選';
      tag.className = 'absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-sky-400 text-slate-950 text-[9px] font-black';
      card.appendChild(tag);
    }
    grid.appendChild(card);
  }

  if (filtered.length > displayLimit) {
    moreWrap.classList.remove('hidden');
    document.getElementById('btn-load-more').textContent = `顯示更多寶可夢（還有 ${filtered.length - displayLimit} 隻）`;
  } else {
    moreWrap.classList.add('hidden');
  }
}

export async function toggleSelectPokemon(id) {
  const idx = selectedTeam.findIndex((s) => s.id === id);
  if (idx >= 0) {
    selectedTeam.splice(idx, 1);
    saveTeam(selectedTeam);
    renderPokedexGrid();
    renderSelectedPreview();
    return;
  }
  if (selectedTeam.length >= 3) {
    showToast('隊伍最多只能選擇 3 隻寶可夢！請先按卡片右上角 ✕ 取消其中一隻。');
    return;
  }
  const defaultFormKey = MEGA_OPTIONS[id] ? MEGA_OPTIONS[id][0].id : 'base';
  selectedTeam.push({ id, formKey: defaultFormKey, item: '' });
  saveTeam(selectedTeam);
  renderPokedexGrid();
  renderSelectedPreview();
  await ensurePokemonDetail(id);
  renderPokedexGrid();
  renderSelectedPreview();
}

function buildItemSelectHtml(selectedItemId) {
  const groups = {};
  for (const item of HELD_ITEMS) {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
  }
  let html = '';
  for (const [gName, items] of Object.entries(groups)) {
    html += `<optgroup label="${gName}">`;
    for (const it of items) {
      html += `<option value="${it.id}" ${it.id === selectedItemId ? 'selected' : ''}>${it.name}</option>`;
    }
    html += '</optgroup>';
  }
  return html;
}

export function renderSelectedPreview() {
  const countEl = document.getElementById('selected-count');
  if (countEl) countEl.textContent = selectedTeam.length;
  const wrap = document.getElementById('selected-preview');
  if (!wrap) return;
  wrap.innerHTML = '';

  for (let slot = 0; slot < 3; slot++) {
    const pick = selectedTeam[slot];
    const box = document.createElement('div');
    if (!pick) {
      box.className = 'rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/50 p-2 flex flex-col items-center justify-center min-h-[96px] sm:min-h-[118px] text-slate-500 text-xs font-bold';
      box.innerHTML = `<span>槽位 ${slot + 1}</span><span class="text-[10px] font-normal mt-0.5">點擊加入</span>`;
      wrap.appendChild(box);
      continue;
    }
    const entry = POKEDEX_MAP.get(pick.id) || POKEDEX_MAP.get(25);
    const formOpts = getFormOptionsForDex(pick.id);
    const chosenForm = formOpts.find((f) => f.key === pick.formKey) || formOpts[0];

    const previewSpriteId = chosenForm.isMega
      ? (entry.id === 670 ? 10061 : entry.id === 718 ? 10120 : entry.id)
      : (chosenForm.spriteId || entry.id);
    const previewFilter = !chosenForm.isMega && chosenForm.cssFilter ? chosenForm.cssFilter : 'none';
    const previewTypes = !chosenForm.isMega && chosenForm.types ? chosenForm.types : entry.types;

    box.className = 'relative rounded-2xl border border-sky-400/50 bg-slate-800/95 p-1.5 sm:p-2 flex flex-col gap-1 sm:gap-1.5 shadow-lg min-w-0';

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.textContent = '✕';
    rmBtn.title = '移除此寶可夢';
    rmBtn.className = 'absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-[10px] sm:text-xs font-black border border-white/60 shadow cursor-pointer flex items-center justify-center z-10';
    rmBtn.onclick = () => {
      selectedTeam.splice(slot, 1);
      saveTeam(selectedTeam);
      renderPokedexGrid();
      renderSelectedPreview();
    };
    box.appendChild(rmBtn);

    const top = document.createElement('div');
    top.className = 'flex items-center gap-1.5 sm:gap-2 min-w-0';
    const img = document.createElement('img');
    img.className = 'w-9 h-9 sm:w-14 sm:h-14 object-contain shrink-0';
    applySpriteWithFallback(img, previewSpriteId, entry.name, previewTypes[0], previewFilter, entry.id);
    top.appendChild(img);

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';
    const megaTag = chosenForm.isMega ? `<span class="inline-block ml-1 px-1 rounded bg-fuchsia-600/80 text-white text-[8px] sm:text-[9px] font-bold">MEGA</span>` : '';
    info.innerHTML = `
      <div class="text-[11px] sm:text-sm font-black text-white truncate">${entry.name}${megaTag}</div>
      <div class="flex flex-wrap gap-0.5 mt-0.5">${previewTypes.map((t) => `<span style="background:${TYPE_COLORS[t]}" class="px-1 sm:px-1.5 rounded-full text-[8px] sm:text-[9px] font-bold text-white">${t}</span>`).join('')}</div>
      <div class="hidden sm:block text-[10px] text-emerald-300 font-bold truncate mt-0.5" title="${ABILITY_DESC[entry.ability] || ''}">特性：${entry.ability}</div>
    `;
    top.appendChild(info);
    box.appendChild(top);

    if (formOpts.length > 1) {
      const formSel = document.createElement('select');
      formSel.className = 'w-full rounded-lg bg-indigo-950/90 border border-indigo-400/60 text-indigo-100 text-[10px] sm:text-xs font-bold px-1 py-0.5 sm:px-1.5 sm:py-1 focus:outline-none';
      for (const f of formOpts) {
        const opt = document.createElement('option');
        opt.value = f.key;
        opt.textContent = `型態：${f.label}`;
        if (f.key === pick.formKey) opt.selected = true;
        formSel.appendChild(opt);
      }
      formSel.onchange = (e) => {
        pick.formKey = e.target.value;
        const pickedF = formOpts.find((x) => x.key === pick.formKey);
        if (pickedF && pickedF.itemLink) pick.item = pickedF.itemLink;
        saveTeam(selectedTeam);
        renderSelectedPreview();
      };
      box.appendChild(formSel);
    }

    const itemSel = document.createElement('select');
    itemSel.className = 'w-full rounded-lg bg-slate-950/90 border border-amber-400/50 text-amber-200 text-[10px] sm:text-xs font-bold px-1 py-0.5 sm:px-1.5 sm:py-1 focus:outline-none';
    itemSel.innerHTML = buildItemSelectHtml(pick.item);
    itemSel.onchange = (e) => {
      pick.item = e.target.value;
      saveTeam(selectedTeam);
    };
    box.appendChild(itemSel);

    wrap.appendChild(box);
  }
}

export function randomTeamPick(preferLegendary = false) {
  const pool = preferLegendary
    ? CURATED.filter((r) => r[10] || MEGA_OPTIONS[r[0]]).map((r) => r[0])
    : CURATED.map((r) => r[0]);
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  selectedTeam = shuffled.map((id) => {
    const formOpts = getFormOptionsForDex(id);
    const megaList = MEGA_OPTIONS[id];
    const pickMega = megaList && Math.random() < 0.85;
    const chosenKey = pickMega
      ? megaList[Math.floor(Math.random() * megaList.length)].id
      : (formOpts[0]?.key || 'base');
    const items = ['leftovers', 'life-orb', 'focus-sash', 'choice-band', 'expert-belt', 'shell-bell', 'sitrus-berry', 'assault-vest'];
    const item = id === 25 ? 'light-ball' : items[Math.floor(Math.random() * items.length)];
    return { id, formKey: chosenKey, item };
  });
  saveTeam(selectedTeam);
  renderPokedexGrid();
  renderSelectedPreview();
  renderTitleShowcase();
}

export function initTitleParticles() {
  const container = document.getElementById('title-particles');
  if (!container || container.childElementCount > 0) return;
  const palette = ['#38bdf8', '#facc15', '#4ade80', '#fb7185', '#c084fc'];
  for (let i = 0; i < 20; i++) {
    const dot = document.createElement('span');
    const size = 3 + Math.random() * 5;
    dot.className = 'title-spark';
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${4 + Math.random() * 92}%`;
    dot.style.top = `${16 + Math.random() * 80}%`;
    const color = palette[i % palette.length];
    dot.style.background = color;
    dot.style.boxShadow = `0 0 12px ${color}`;
    dot.style.animationDuration = `${6 + Math.random() * 7}s`;
    dot.style.animationDelay = `${-Math.random() * 9}s`;
    container.appendChild(dot);
  }
}

export function renderTitleShowcase() {
  const rec = loadBattleRecord();
  const recBadge = document.getElementById('title-record-badge');
  if (recBadge) {
    if (rec.wins + rec.losses > 0) {
      recBadge.classList.remove('hidden');
      recBadge.textContent = `🏆 ${rec.wins}勝 ${rec.losses}敗・連勝 ${rec.streak}（最高 ${rec.bestStreak}）`;
    } else {
      recBadge.classList.add('hidden');
    }
  }

  const firstPick = selectedTeam[0];
  const leftEntry = (firstPick && POKEDEX_MAP.get(firstPick.id)) || POKEDEX_MAP.get(384);
  const rightEntry = leftEntry.id === 718 ? POKEDEX_MAP.get(384) : POKEDEX_MAP.get(718);
  const leftImg = document.getElementById('title-hero-left');
  const rightImg = document.getElementById('title-hero-right');
  if (leftImg && leftEntry) {
    const formOpts = getFormOptionsForDex(leftEntry.id);
    const chosen = firstPick ? (formOpts.find((f) => f.key === firstPick.formKey) || formOpts[0]) : formOpts[0];
    const spId = chosen.isMega
      ? (leftEntry.id === 670 ? 10061 : leftEntry.id === 718 ? 10120 : leftEntry.id)
      : (chosen.spriteId || leftEntry.id);
    const flt = !chosen.isMega && chosen.cssFilter ? chosen.cssFilter : 'none';
    const t0 = !chosen.isMega && chosen.types && chosen.types[0] ? chosen.types[0] : leftEntry.types[0];
    applySpriteWithFallback(leftImg, spId, leftEntry.name, t0, flt);
  }
  if (rightImg && rightEntry) {
    applySpriteWithFallback(rightImg, rightEntry.id, rightEntry.name, rightEntry.types[0]);
  }

  const wrap = document.getElementById('title-team-preview');
  const countEl = document.getElementById('title-team-count');
  const fightBtn = document.getElementById('btn-title-fight-now');
  if (countEl) countEl.textContent = `${selectedTeam.length}/3`;
  if (fightBtn) {
    fightBtn.disabled = selectedTeam.length === 0;
    fightBtn.textContent = selectedTeam.length === 0 ? '請先選角' : '直接出擊 →';
  }
  if (!wrap) return;
  wrap.innerHTML = '';

  for (let slot = 0; slot < 3; slot++) {
    const pick = selectedTeam[slot];
    const card = document.createElement('div');
    if (!pick) {
      card.className = 'rounded-xl border border-dashed border-slate-700 bg-slate-950/45 p-2 flex flex-col items-center justify-center min-h-[76px] text-[10px] text-slate-500 font-bold';
      card.innerHTML = `<span>空位 ${slot + 1}</span><span class="font-normal text-[9px] mt-0.5">調整配置</span>`;
      wrap.appendChild(card);
      continue;
    }
    const entry = POKEDEX_MAP.get(pick.id) || POKEDEX_MAP.get(25);
    const formOpts = getFormOptionsForDex(entry.id);
    const chosenForm = formOpts.find((f) => f.key === pick.formKey) || formOpts[0];
    const spriteId = chosenForm.isMega
      ? (entry.id === 670 ? 10061 : entry.id === 718 ? 10120 : entry.id)
      : (chosenForm.spriteId || entry.id);
    const cssFilter = !chosenForm.isMega && chosenForm.cssFilter ? chosenForm.cssFilter : 'none';
    const types = !chosenForm.isMega && chosenForm.types ? chosenForm.types : entry.types;
    const shortItem = pick.item && ITEM_MAP[pick.item] ? ITEM_MAP[pick.item].name.split('（')[0] : '無道具';

    card.className = 'relative rounded-xl border border-slate-600/60 bg-slate-800/70 hover:bg-slate-800 hover:border-sky-400/60 transition p-1.5 sm:p-2 flex flex-col sm:flex-row items-center gap-1 sm:gap-2 min-w-0';
    const img = document.createElement('img');
    img.className = 'w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]';
    applySpriteWithFallback(img, spriteId, entry.name, types[0], cssFilter);
    card.appendChild(img);

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1 text-center sm:text-left w-full';
    const megaPill = chosenForm.isMega ? `<span class="ml-1 px-1 rounded bg-fuchsia-600/80 text-white text-[8px] font-black">MEGA</span>` : '';
    info.innerHTML = `
      <div class="text-[11px] sm:text-xs font-black text-white truncate">${entry.name}${megaPill}</div>
      <div class="mt-0.5 flex flex-wrap justify-center sm:justify-start gap-0.5">${types.map((t) => `<span style="background:${TYPE_COLORS[t]}" class="px-1 rounded-full text-[8px] font-bold text-white">${t}</span>`).join('')}</div>
      <div class="mt-0.5 text-[9px] text-amber-200/90 font-bold truncate">${shortItem}</div>
    `;
    card.appendChild(info);
    wrap.appendChild(card);
  }
}

function formatStages(st) {
  const parts = [];
  if (st.atk !== 0) parts.push(`攻${st.atk > 0 ? '+' + st.atk : st.atk}`);
  if (st.def !== 0) parts.push(`防${st.def > 0 ? '+' + st.def : st.def}`);
  if (st.spd !== 0) parts.push(`速${st.spd > 0 ? '+' + st.spd : st.spd}`);
  return parts.join(' ');
}

export function updateHUD() {
  const p = getPlayer();
  const e = getEnemy();
  if (!p || !e) return;

  const diff = getDiffConfig();
  const diffBadge = document.getElementById('hud-diff-badge');
  if (diffBadge) {
    diffBadge.textContent = diff.label;
    diffBadge.className = diff.id === 'master'
      ? 'px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-black border bg-rose-500/25 text-rose-200 border-rose-400/60'
      : diff.id === 'hard'
        ? 'px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-black border bg-amber-500/20 text-amber-200 border-amber-400/50'
        : 'px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-black border bg-emerald-500/20 text-emerald-200 border-emerald-400/50';
  }

  const pPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
  const ePct = Math.max(0, Math.min(100, (e.hp / e.maxHp) * 100));

  document.getElementById('hud-player-name').textContent = p.displayName;
  document.getElementById('hud-player-ability').textContent = p.ability;
  document.getElementById('hud-player-hp-text').textContent = `${Math.max(0, Math.ceil(p.hp))}/${p.maxHp}`;
  const pBar = document.getElementById('hud-player-hp-bar');
  pBar.style.width = `${pPct}%`;
  pBar.className = `h-full transition-all duration-200 ${pPct > 50 ? 'bg-gradient-to-r from-emerald-400 to-green-500' : pPct > 25 ? 'bg-gradient-to-r from-amber-400 to-yellow-500' : 'bg-gradient-to-r from-rose-500 to-red-600'}`;
  document.getElementById('hud-player-item').textContent = ITEM_MAP[p.item]?.name.split('（')[0] || '無道具';
  document.getElementById('hud-player-stages').textContent = formatStages(p.stages);
  document.getElementById('hud-player-types').innerHTML = p.types.map((t) => `<span style="background:${TYPE_COLORS[t]}" class="px-1.5 rounded-full text-[9px] font-bold text-white">${t}</span>`).join('');
  document.getElementById('hud-player-party').innerHTML = battle.playerTeam.map((m, i) => `
    <span title="[${SWITCH_KEYS[i] || i + 1}] ${m.displayName}" class="inline-flex items-center justify-center w-4 h-4 rounded-full border text-[9px] font-mono font-black ${m.hp <= 0 ? 'bg-slate-800 border-slate-600 text-slate-500 opacity-45' : i === battle.pIdx ? 'bg-sky-400 border-white text-slate-950 shadow-[0_0_8px_#38bdf8]' : 'bg-emerald-500/85 border-white/70 text-slate-950'}">${SWITCH_KEYS[i] || i + 1}</span>
  `).join('');

  document.getElementById('hud-enemy-name').textContent = e.displayName;
  document.getElementById('hud-enemy-ability').textContent = e.ability;
  document.getElementById('hud-enemy-hp-text').textContent = `${Math.max(0, Math.ceil(e.hp))}/${e.maxHp}`;
  const eBar = document.getElementById('hud-enemy-hp-bar');
  eBar.style.width = `${ePct}%`;
  eBar.className = `h-full transition-all duration-200 ${ePct > 50 ? 'bg-gradient-to-l from-rose-500 to-orange-400' : 'bg-gradient-to-l from-red-600 to-rose-700'}`;
  document.getElementById('hud-enemy-item').textContent = ITEM_MAP[e.item]?.name.split('（')[0] || '無道具';
  document.getElementById('hud-enemy-stages').textContent = formatStages(e.stages);
  document.getElementById('hud-enemy-types').innerHTML = e.types.map((t) => `<span style="background:${TYPE_COLORS[t]}" class="px-1.5 rounded-full text-[9px] font-bold text-white">${t}</span>`).join('');
  document.getElementById('hud-enemy-party').innerHTML = battle.enemyTeam.map((m, i) => `<span class="w-2.5 h-2.5 rounded-full border border-white/60 ${m.hp <= 0 ? 'bg-slate-700 opacity-40' : i === battle.eIdx ? 'bg-rose-400 shadow-[0_0_6px_#fb7185]' : 'bg-amber-400'}"></span>`).join('');

  const megaBtn = document.getElementById('btn-mega');
  const zygardeNeeds100 = p.id === 718 && !p.zygardeTransformed;
  const canMega = !!p.selectedMegaId && !p.megaDone && !battle.playerMegaUsed && p.hp > 0 && !battle.cinematicLock && !zygardeNeeds100;
  megaBtn.disabled = !canMega;
  if (p.megaDone) {
    megaBtn.textContent = '✨ 已 MEGA';
    megaBtn.className = 'flex-1 lg:flex-none px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-black text-amber-200 border border-amber-400/50 bg-purple-900/60 opacity-75 cursor-default';
  } else if (battle.playerMegaUsed) {
    megaBtn.textContent = '🔒 本局已用';
    megaBtn.className = 'flex-1 lg:flex-none px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-bold text-slate-400 border border-slate-700 bg-slate-800/80 opacity-50 cursor-not-allowed';
  } else if (zygardeNeeds100 && p.selectedMegaId) {
    megaBtn.textContent = '🔒 需100%型態';
    megaBtn.title = '基格爾德須先處於 100% 完全體型態才能進行 Mega 進化';
    megaBtn.className = 'flex-1 lg:flex-none px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-bold text-emerald-300/80 border border-emerald-500/40 bg-emerald-950/60 opacity-75 cursor-not-allowed';
  } else if (canMega) {
    megaBtn.textContent = '🧬 MEGA';
    megaBtn.title = '按 M 鍵啟動 Mega 進化（每局限用 1 次）';
    megaBtn.className = 'flex-1 lg:flex-none px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-black text-white border border-white/60 btn-mega-ready cursor-pointer';
  } else {
    megaBtn.textContent = '🧬 無 MEGA';
    megaBtn.className = 'flex-1 lg:flex-none px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-bold text-slate-400 border border-slate-700 bg-slate-800 opacity-45 cursor-not-allowed';
  }
}

export function renderMoveButtons() {
  const bar = document.getElementById('moves-bar');
  const p = getPlayer();
  if (!bar || !p) return;
  bar.innerHTML = '';

  p.moves.forEach((mv, idx) => {
    const catInfo = CAT_META[mv.cat] || CAT_META.ranged;
    const isSig = !!mv.sigFx;
    const btn = document.createElement('button');
    btn.id = `move-btn-${idx}`;
    btn.type = 'button';
    btn.className = `move-btn relative overflow-hidden rounded-xl border p-1.5 sm:p-2 text-left cursor-pointer ${isSig ? 'bg-gradient-to-br from-amber-900/80 via-purple-900/80 to-slate-900 border-amber-400/90 shadow-[0_0_12px_rgba(251,191,36,0.35)]' : 'bg-slate-800/95 border-slate-600/90 hover:border-sky-400'}`;
    btn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      triggerPlayerMove(idx);
    });

    const badgeText = isSig ? `★${catInfo.label}` : catInfo.label;
    btn.innerHTML = `
      <div id="move-cd-${idx}" class="pointer-events-none absolute inset-0 bg-slate-950/80 flex items-center justify-center font-mono text-base sm:text-lg font-black text-white hidden"></div>
      <div class="flex items-center justify-between gap-1">
        <span class="hidden lg:inline-block px-1.5 py-0.2 rounded bg-slate-950/80 border border-slate-500 text-[10px] font-black text-amber-300">${MOVE_KEY_LABELS[idx]}</span>
        <span class="px-1.5 py-0.2 rounded border text-[8px] sm:text-[9px] font-bold ${isSig ? 'bg-amber-400/30 text-amber-200 border-amber-300' : catInfo.bg}">${badgeText}</span>
        <span style="background:${TYPE_COLORS[mv.type]}" class="shrink-0 px-1.5 rounded-full text-[8px] sm:text-[9px] font-bold text-white">${mv.type}</span>
      </div>
      <div class="mt-0.5 sm:mt-1 flex items-center justify-between gap-1">
        <span class="text-[11px] sm:text-sm font-black text-white truncate">${mv.name}</span>
      </div>
    `;
    bar.appendChild(btn);
  });
}

export function updateMoveCooldownUI() {
  const p = getPlayer();
  if (!p) return;
  p.moves.forEach((mv, idx) => {
    const cdEl = document.getElementById(`move-cd-${idx}`);
    if (!cdEl) return;
    if (mv.curCd > 0.05) {
      cdEl.classList.remove('hidden');
      cdEl.textContent = mv.curCd.toFixed(1) + 's';
    } else {
      cdEl.classList.add('hidden');
    }
  });
}

export function openSwitchModal() {
  if (!battle.active || battle.cinematicLock) return;
  togglePause(true);
  const modal = document.getElementById('switch-modal');
  const list = document.getElementById('switch-list');
  if (!modal || !list) return;
  list.innerHTML = '';

  battle.playerTeam.forEach((mon, idx) => {
    const isCur = idx === battle.pIdx;
    const alive = mon.hp > 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.disabled = !alive || isCur;
    card.className = `flex flex-col items-center p-2 rounded-xl border text-center transition ${isCur ? 'bg-sky-900/50 border-sky-400 cursor-default' : alive ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 cursor-pointer' : 'bg-slate-900 border-slate-800 opacity-45 cursor-not-allowed'}`;
    const img = document.createElement('img');
    img.className = 'w-12 h-12 sm:w-14 sm:h-14 object-contain mb-1';
    applySpriteWithFallback(img, mon.spriteId, mon.name, mon.types[0], mon.cssFilter, mon.id);
    card.appendChild(img);

    const info = document.createElement('div');
    info.className = 'w-full';
    const keyBadge = SWITCH_KEYS[idx] ? `<span class="inline-block mr-1 px-1 rounded bg-slate-950 border border-sky-400/60 text-[9px] font-mono font-black text-sky-300">${SWITCH_KEYS[idx]}</span>` : '';
    info.innerHTML = `
      <div class="text-[11px] sm:text-xs font-black text-white truncate">${keyBadge}${mon.displayName}</div>
      <div class="text-[9px] sm:text-[10px] font-mono text-emerald-300 mt-0.5">${Math.max(0, Math.ceil(mon.hp))}/${mon.maxHp}</div>
      <div class="text-[9px] sm:text-[10px] text-slate-400 mt-0.5">${isCur ? '戰鬥中' : alive ? '點擊上場' : '已倒下'}</div>
    `;
    card.appendChild(info);
    card.onclick = () => switchPlayerPokemon(idx);
    list.appendChild(card);
  });
  modal.classList.remove('hidden');
}

function buildResultCrestSvg(playerWon) {
  if (playerWon) {
    return `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_10px_22px_rgba(250,204,21,0.5)]">
        <defs>
          <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="50%" stop-color="#facc15"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="rgba(250,204,21,0.14)" stroke="rgba(250,204,21,0.65)" stroke-width="2.5"/>
        <path d="M30 26 H70 V42 C70 55 61 63 50 64 C39 63 30 55 30 42 Z" fill="url(#trophyGold)" stroke="#fff7ed" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M30 32 H20 C20 44 24 49 32 49" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
        <path d="M70 32 H80 C80 44 76 49 68 49" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
        <rect x="45" y="63" width="10" height="11" fill="#f59e0b"/>
        <rect x="33" y="74" width="34" height="8" rx="3" fill="url(#trophyGold)" stroke="#fef3c7" stroke-width="1.5"/>
        <polygon points="50,33 52.8,39.5 59.8,40 54.4,44.6 56.1,51.4 50,47.7 43.9,51.4 45.6,44.6 40.2,40 47.2,39.5" fill="#ffffff"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_10px_22px_rgba(244,63,94,0.45)]">
      <circle cx="50" cy="50" r="46" fill="rgba(244,63,94,0.14)" stroke="rgba(251,113,133,0.65)" stroke-width="2.5"/>
      <path d="M50 18 L76 30 V52 C76 68 65 78 50 84 C35 78 24 68 24 52 V30 Z" fill="rgba(30,41,59,0.9)" stroke="#fb7185" stroke-width="3" stroke-linejoin="round"/>
      <path d="M38 40 L62 64 M62 40 L38 64" stroke="#fda4af" stroke-width="5.5" stroke-linecap="round"/>
    </svg>`;
}

function spawnResultConfetti() {
  const layer = document.getElementById('result-confetti-layer');
  if (!layer) return;
  layer.innerHTML = '';
  const colors = ['#facc15', '#38bdf8', '#4ade80', '#fb7185', '#c084fc', '#f8fafc'];
  for (let i = 0; i < 34; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const w = 6 + Math.random() * 6;
    const h = 9 + Math.random() * 9;
    piece.style.width = `${w}px`;
    piece.style.height = `${h}px`;
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${3.2 + Math.random() * 3.4}s`;
    piece.style.animationDelay = `${-Math.random() * 4.5}s`;
    layer.appendChild(piece);
  }
}

function renderResultTeamCards(containerId, team, isPlayerSide) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';
  team.forEach((mon) => {
    const pct = Math.max(0, Math.min(100, Math.round((mon.hp / mon.maxHp) * 100)));
    const fainted = mon.hp <= 0;
    const row = document.createElement('div');
    row.className = `flex items-center gap-2.5 rounded-xl border p-2 ${fainted ? 'bg-slate-900/60 border-slate-800 opacity-65' : 'bg-slate-900/95 border-slate-700/80'}`;

    const img = document.createElement('img');
    img.className = `w-11 h-11 object-contain shrink-0 ${fainted ? 'grayscale' : ''}`;
    applySpriteWithFallback(img, mon.spriteId, mon.name, mon.types[0], mon.cssFilter, mon.id);
    row.appendChild(img);

    const barColor = fainted
      ? 'bg-slate-600'
      : isPlayerSide
        ? 'bg-gradient-to-r from-emerald-400 to-sky-400'
        : 'bg-gradient-to-r from-amber-400 to-rose-500';
    const megaTag = mon.megaActive ? `<span class="ml-1 px-1 rounded bg-fuchsia-600/85 text-white text-[8px] font-black">MEGA</span>` : '';
    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';
    info.innerHTML = `
      <div class="flex items-center justify-between gap-1">
        <span class="text-xs font-black text-white truncate">${mon.displayName}${megaTag}</span>
        <span class="text-[10px] font-mono font-bold ${fainted ? 'text-rose-400' : 'text-emerald-300'} shrink-0">${fainted ? '倒下' : `${pct}% HP`}</span>
      </div>
      <div class="mt-1 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <div class="h-full ${barColor}" style="width:${pct}%"></div>
      </div>
      <div class="mt-1 flex items-center justify-between text-[10px] text-slate-400">
        <span>輸出 <b class="text-slate-200">${mon.dmgDealt || 0}</b></span>
        <span>擊倒 <b class="text-amber-300">${mon.koCount || 0}</b></span>
      </div>
    `;
    row.appendChild(info);
    el.appendChild(row);
  });
}

export function finishBattleUI(playerWon, record) {
  const overlay = document.getElementById('result-overlay');
  const card = document.getElementById('result-card');
  const header = document.getElementById('result-header');
  const crest = document.getElementById('result-crest');
  const badge = document.getElementById('result-badge');
  const title = document.getElementById('result-title');
  const sub = document.getElementById('result-subtitle');
  const confetti = document.getElementById('result-confetti-layer');
  const stats = battle.stats;
  const diff = getDiffConfig();

  if (overlay) {
    overlay.classList.remove('result-victory-bg', 'result-defeat-bg');
    overlay.classList.add(playerWon ? 'result-victory-bg' : 'result-defeat-bg');
  }
  if (card) {
    card.className = `result-card-enter relative z-10 w-full max-w-3xl my-auto rounded-3xl bg-slate-900/92 shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden border ${playerWon ? 'border-amber-400/55' : 'border-rose-400/45'}`;
  }
  if (header) {
    header.className = `relative px-5 pt-5 pb-4 text-center border-b border-white/10 ${playerWon ? 'bg-gradient-to-b from-amber-500/20 via-amber-500/5 to-transparent' : 'bg-gradient-to-b from-rose-500/22 via-rose-500/6 to-transparent'}`;
  }
  if (crest) crest.innerHTML = buildResultCrestSvg(playerWon);
  if (badge) {
    badge.textContent = playerWon ? `VICTORY・${diff.badge}` : `DEFEAT・${diff.badge}`;
    badge.className = `inline-block px-3 py-0.5 mb-1.5 rounded-full text-[11px] font-black tracking-widest uppercase border ${playerWon ? 'bg-amber-400/20 text-amber-200 border-amber-300/55' : 'bg-rose-500/20 text-rose-200 border-rose-400/55'}`;
  }
  if (title) {
    title.textContent = playerWon ? '勝利！' : '戰敗…';
    title.className = `text-3xl sm:text-5xl font-black tracking-tight ${playerWon ? 'text-amber-300' : 'text-rose-400'}`;
  }
  if (sub) {
    const defeatTips = [
      '善用走位避開紅色前搖警示區與追蹤彈道，並把握屬性相剋反擊！',
      '關鍵時刻點擊換人輪轉屬性，並把握 Mega 進化逆轉戰局！',
      '困難與大師 AI 會預判走位與主動換人，利用增幅招式與陷阱封鎖對手！',
    ];
    sub.textContent = playerWon
      ? `成功擊破【${diff.label}】戰術 AI！目前連勝 ${record.streak} 場（最高 ${record.bestStreak} 連勝）`
      : defeatTips[Math.floor(Math.random() * defeatTips.length)];
  }

  const mvpPool = battle.playerTeam.slice();
  mvpPool.sort((a, b) => (b.dmgDealt || 0) + (b.koCount || 0) * 180 - ((a.dmgDealt || 0) + (a.koCount || 0) * 180));
  const mvp = mvpPool[0];
  const mvpCard = document.getElementById('result-mvp-card');
  if (mvpCard && mvp) {
    mvpCard.innerHTML = '';
    const inner = document.createElement('div');
    inner.className = 'flex items-center gap-3 sm:gap-4';
    const mvpImgWrap = document.createElement('div');
    mvpImgWrap.className = 'relative w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-slate-950/75 border border-amber-300/40 flex items-center justify-center shrink-0';
    const mvpImg = document.createElement('img');
    mvpImg.className = 'w-12 h-12 sm:w-16 sm:h-16 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]';
    applySpriteWithFallback(mvpImg, mvp.spriteId, mvp.name, mvp.types[0], mvp.cssFilter, mvp.id);
    mvpImgWrap.appendChild(mvpImg);
    const mvpChip = document.createElement('span');
    mvpChip.textContent = playerWon ? 'MVP' : '王牌';
    mvpChip.className = 'absolute -top-2 -left-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow';
    mvpImgWrap.appendChild(mvpChip);
    inner.appendChild(mvpImgWrap);

    const mvpInfo = document.createElement('div');
    mvpInfo.className = 'min-w-0 flex-1';
    const megaTag = mvp.megaActive ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-fuchsia-600/80 text-white text-[9px] font-black">MEGA</span>` : '';
    mvpInfo.innerHTML = `
      <div class="text-[10px] font-bold tracking-wider uppercase text-amber-300">${playerWon ? '本場最佳表現' : '己方最高輸出'}</div>
      <div class="text-base sm:text-xl font-black text-white truncate mt-0.5">${mvp.displayName}${megaTag}</div>
      <div class="mt-1 flex flex-wrap gap-1">${mvp.types.map((t) => `<span style="background:${TYPE_COLORS[t]}" class="px-1.5 py-0.2 rounded-full text-[9px] font-bold text-white">${t}</span>`).join('')}</div>
    `;
    inner.appendChild(mvpInfo);

    const mvpNums = document.createElement('div');
    mvpNums.className = 'text-right shrink-0';
    mvpNums.innerHTML = `
      <div class="text-lg sm:text-2xl font-black font-mono text-amber-300">${mvp.dmgDealt || 0}</div>
      <div class="text-[10px] text-slate-400 font-bold">累計輸出</div>
      <div class="mt-0.5 text-[11px] font-bold text-sky-300">擊倒 ${mvp.koCount || 0} 隻</div>
    `;
    inner.appendChild(mvpNums);
    mvpCard.appendChild(inner);
  }

  const pAlive = battle.playerTeam.filter((m) => m.hp > 0).length;
  const eAlive = battle.enemyTeam.filter((m) => m.hp > 0).length;
  const statsGrid = document.getElementById('result-stats-grid');
  if (statsGrid) {
    const tiles = [
      { label: '對戰時長', val: formatMatchTime(stats.elapsed), accent: 'text-sky-300' },
      { label: '最高單擊', val: `${stats.playerMaxHit || 0}`, accent: 'text-amber-300' },
      { label: '效果絕佳', val: `${stats.playerSuperHits || 0} 次`, accent: 'text-emerald-300' },
      { label: 'Mega 觸發', val: `我 ${stats.playerMegas || 0} / 敵 ${stats.enemyMegas || 0}`, accent: 'text-fuchsia-300' },
    ];
    statsGrid.innerHTML = tiles.map((t) => `
      <div class="rounded-2xl bg-slate-950/65 border border-slate-700/75 px-3 py-2 text-center">
        <div class="text-[10px] text-slate-400 font-bold">${t.label}</div>
        <div class="mt-0.5 text-sm sm:text-lg font-black font-mono ${t.accent}">${t.val}</div>
      </div>
    `).join('');
  }

  const totalDmg = Math.max(1, stats.playerDmg + stats.enemyDmg);
  const pShare = Math.round((stats.playerDmg / totalDmg) * 100);
  const eShare = 100 - pShare;
  document.getElementById('result-player-dmg-label').textContent = `己方輸出 ${stats.playerDmg} (${pShare}%)`;
  document.getElementById('result-enemy-dmg-label').textContent = `敵方輸出 ${stats.enemyDmg} (${eShare}%)`;
  document.getElementById('result-player-dmg-bar').style.width = `${pShare}%`;
  document.getElementById('result-enemy-dmg-bar').style.width = `${eShare}%`;

  document.getElementById('result-player-alive').textContent = `存活 ${pAlive}/${battle.playerTeam.length}`;
  document.getElementById('result-enemy-alive').textContent = `存活 ${eAlive}/${battle.enemyTeam.length}`;
  renderResultTeamCards('result-player-list', battle.playerTeam, true);
  renderResultTeamCards('result-enemy-list', battle.enemyTeam, false);

  if (playerWon) spawnResultConfetti();
  else if (confetti) confetti.innerHTML = '';
  if (overlay) overlay.classList.remove('hidden');
  playSFX(playerWon ? 'victory' : 'defeat');
}
