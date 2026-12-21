import { POKEDEX_MAP } from '../data/pokedex.js';
import { MEGA_OPTIONS, getFormOptionsForDex } from '../data/forms.js';
import { getDefaultAbilityByTypes } from '../data/abilities.js';
import { buildMovesForPokemon } from '../data/moves.js';
import { getDiffConfig } from './state.js';
import { setBattleLog, spawnFloatingText } from './renderer.js';

export function stageMult(stage) {
  if (stage >= 0) return 1 + stage * 0.25;
  return 1 / (1 + Math.abs(stage) * 0.25);
}

export function applyOnEnterAbility(mon, foe) {
  if (!mon || !foe) return;
  if (mon.ability === '威嚇' && foe.ability !== '恆淨之軀') {
    foe.stages.atk = Math.max(-4, foe.stages.atk - 1);
    spawnFloatingText(foe.x, foe.y, '威嚇：攻擊↓', '#fb923c', 15);
    setBattleLog(`${mon.displayName} 的「威嚇」降低了 ${foe.displayName} 的攻擊！`);
  }
}

export function createFighter(pick, isPlayer) {
  const entry = POKEDEX_MAP.get(pick.id) || POKEDEX_MAP.get(25);
  const formOpts = getFormOptionsForDex(entry.id);
  const chosenForm = formOpts.find((f) => f.key === pick.formKey) || formOpts[0];

  let spriteId = entry.id;
  let cssFilter = 'none';
  let types = [...entry.types];
  let atkMult = 1;
  let defMult = 1;
  let hpMult = 1;
  let spdMult = 1;
  let selectedMegaId = null;

  let displayName = entry.name;
  let zygardeTransformed = false;
  let initialMoveFormKey = chosenForm.key;

  if (chosenForm.isMega) {
    selectedMegaId = chosenForm.megaId;
    if (entry.id === 670) spriteId = 10061; // 永恆之花花葉蒂本體
    else if (entry.id === 678 && chosenForm.megaId === 'mega-f') spriteId = 10025;
    else if (entry.id === 801 && chosenForm.megaId === 'mega-original') spriteId = 10147;
    else if (entry.id === 978 && chosenForm.megaId === 'mega-droopy') spriteId = 10258;
    else if (entry.id === 978 && chosenForm.megaId === 'mega-stretchy') spriteId = 10259;
    else if (entry.id === 718) {
      // 基格爾德僅能於 100% 完全體型態進行 Mega 進化；選用 Mega 槽位時直接以 100% 完全體登場並保留戰時 Mega 進化
      spriteId = 10120;
      hpMult *= 1.38;
      atkMult *= 1.15;
      defMult *= 1.18;
      spdMult *= 0.96;
      zygardeTransformed = true;
      displayName = `${entry.name}（100%）`;
      initialMoveFormKey = 'z100';
    }
  } else {
    if (chosenForm.spriteId) spriteId = chosenForm.spriteId;
    if (chosenForm.key !== 'base') {
      if (chosenForm.cssFilter) cssFilter = chosenForm.cssFilter;
      if (chosenForm.types) types = [...chosenForm.types];
      if (chosenForm.atk) atkMult *= chosenForm.atk;
      if (chosenForm.def) defMult *= chosenForm.def;
      if (chosenForm.hp) hpMult *= chosenForm.hp;
      if (chosenForm.spd) spdMult *= chosenForm.spd;
    }
    if (entry.id === 718) {
      if (chosenForm.key === 'z100') {
        zygardeTransformed = true;
        displayName = `${entry.name}（100%）`;
      } else if (chosenForm.key === 'z10') {
        displayName = `${entry.name}（10%）`;
      } else {
        displayName = `${entry.name}（50%）`;
      }
    }
  }

  const item = pick.item || '';
  if (entry.id === 484 && item === 'lustrous-globe') { spriteId = 10246; atkMult *= 1.15; spdMult *= 1.12; }
  if (entry.id === 483 && item === 'adamant-crystal') { spriteId = 10245; atkMult *= 1.14; defMult *= 1.10; }
  if (entry.id === 487 && item === 'griseous-core') { spriteId = 10007; atkMult *= 1.16; spdMult *= 1.10; }
  if (entry.id === 888 && item === 'rusted-sword') { spriteId = 10188; types = ['妖精', '鋼']; atkMult *= 1.24; defMult *= 1.10; }
  if (entry.id === 889 && item === 'rusted-shield') { spriteId = 10189; types = ['格鬥', '鋼']; defMult *= 1.28; atkMult *= 1.08; }
  if (entry.id === 382 && item === 'blue-orb') { spriteId = 10077; atkMult *= 1.24; defMult *= 1.16; }
  if (entry.id === 383 && item === 'red-orb') { spriteId = 10078; types = ['地面', '火']; atkMult *= 1.24; defMult *= 1.18; }

  if (!selectedMegaId && MEGA_OPTIONS[entry.id]) {
    selectedMegaId = MEGA_OPTIONS[entry.id][0].id;
  }

  // Enemy scales subtly with selected local difficulty (zero AI token cost)
  if (!isPlayer) {
    const diff = getDiffConfig();
    atkMult *= diff.enemyAtkMult;
    hpMult *= diff.enemyHpMult;
  }

  const maxHp = Math.round(entry.hp * 3.1 * hpMult);
  const baseAtk = Math.round(entry.atk * atkMult);
  const baseDef = Math.round(entry.def * defMult);
  const baseSpd = Math.round(entry.spd * spdMult);
  const ability = entry.ability || getDefaultAbilityByTypes(types, entry.id);
  const moves = buildMovesForPokemon(entry, types, initialMoveFormKey);

  // Determine preferred AI range archetype from move kit
  const closeCats = new Set(['melee', 'dash', 'leap', 'cone', 'nova']);
  const closeCount = moves.filter((m) => closeCats.has(m.cat)).length;
  const aiPreferredRange = closeCount >= 3 ? 175 : closeCount >= 2 ? 255 : 345;

  return {
    id: entry.id,
    name: entry.name,
    displayName,
    spriteId,
    cssFilter,
    types,
    baseTypes: [...types],
    maxHp,
    hp: maxHp,
    baseAtk,
    baseDef,
    baseSpd,
    ability,
    item,
    isPlayer,
    selectedMegaId,
    megaDone: false,
    megaActive: false,
    formKey: chosenForm.key,
    zygardeTransformed,
    sitrusUsed: false,
    weaknessUsed: false,
    sashUsed: false,
    sturdyUsed: false,
    dmgDealt: 0,
    dmgTaken: 0,
    koCount: 0,
    stages: { atk: 0, def: 0, spd: 0 },
    moves,
    x: isPlayer ? 220 : 780,
    y: 260,
    z: 0,
    scale: 1,
    rot: 0,
    alpha: 1,
    actionLock: 0,
    vx: 0,
    vy: 0,
    facingX: isPlayer ? 1 : -1,
    facingY: 0,
    dashTimer: 0,
    invulnTimer: 0,
    hitFlash: 0,
    speedBoostTimer: 0,
    leftoverTimer: 0,
    slowTimer: 0,
    enterElapsed: 0,
    aiStrafeDir: Math.random() < 0.5 ? 1 : -1,
    aiSwitchTimer: 1.0,
    aiThinkTimer: 0.45,
    aiPreferredRange,
  };
}
