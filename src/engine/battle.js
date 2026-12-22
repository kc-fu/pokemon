import { TYPE_LIST, TYPE_COLORS, getEffectiveness } from '../data/types.js';
import { MEGA_OPTIONS, ARCEUS_FILTERS } from '../data/forms.js';
import { POKEDEX_MAP, ensurePokemonDetail } from '../data/pokedex.js';
import { buildMovesForPokemon } from '../data/moves.js';
import { playSFX } from '../audio/sfx.js';
import { setBgmTrack, setBgmDuck } from '../audio/bgm.js';
import { reportError, showToast } from '../utils/uiHelpers.js';
import { recordBattleResult } from '../utils/storage.js';
import {
  ARENA_W,
  ARENA_H,
  FIGHTER_RADIUS,
  battle,
  getPlayer,
  getEnemy,
  isInputBlocked,
} from './state.js';
import { hitCircle } from './geometry.js';
import { createFighter, stageMult, applyOnEnterAbility } from './fighter.js';
import { buildEnemyTeam, stepEnemyAI } from './ai.js';
import {
  fitArenaStage,
  setBattleLog,
  spawnFloatingText,
  triggerArenaShake,
  refreshFighterSprites,
  renderBattleCanvas,
} from './renderer.js';
import {
  spawnRingBurst,
  spawnBurstAt,
  triggerMoveExecution,
  registerSkillCallbacks,
} from './skills.js';
import { playMegaEvolutionCutscene, cancelMegaCutscene } from './megaCutscene.js';
import { playGodDescentCutscene, cancelGodDescentCutscene } from './godDescentCutscene.js';

// UI hooks injected from ui/screens.js & ui/controls.js to keep engine cleanly decoupled
let uiHooks = {
  showScreen: () => {},
  updateHUD: () => {},
  renderMoveButtons: () => {},
  updateMoveCooldownUI: () => {},
  finishBattleUI: () => {},
  clearInputState: () => {},
  getSelectedTeam: () => [],
  openTeamSelect: () => {},
};

export function registerBattleUIHooks(hooks) {
  uiHooks = { ...uiHooks, ...hooks };
}

registerSkillCallbacks({
  applyDamage: (...args) => applyDamage(...args),
  updateHUD: () => uiHooks.updateHUD(),
  adaptGodArceusOffense: (attacker, defender) => adaptGodArceusForOffense(attacker, defender),
});

function pickBestDefensiveType(atkType, currentType) {
  let minEff = Infinity;
  const best = [];
  for (const t of TYPE_LIST) {
    const eff = getEffectiveness(atkType, [t]);
    if (eff < minEff) {
      minEff = eff;
      best.length = 0;
      best.push(t);
    } else if (eff === minEff) {
      best.push(t);
    }
  }
  if (best.includes(currentType)) return currentType;
  return best[0] || currentType || '一般';
}

function pickBestOffensiveType(defender, currentType) {
  let maxEff = -1;
  const best = [];
  const defTypes = defender ? defender.types : [];
  const defAbility = defender ? defender.ability : '';
  for (const t of TYPE_LIST) {
    let eff = getEffectiveness(t, defTypes);
    if (t === '地面' && defAbility === '飄浮') eff = 0;
    else if (t === '水' && defAbility === '儲水') eff = 0;
    else if (t === '火' && defAbility === '引火') eff = 0;
    else if (t === '電' && defAbility === '避雷針') eff = 0;
    if (eff > maxEff) {
      maxEff = eff;
      best.length = 0;
      best.push(t);
    } else if (eff === maxEff) {
      best.push(t);
    }
  }
  if (best.includes(currentType)) return currentType;
  return best[0] || currentType || '一般';
}

function switchGodArceusType(mon, newType, reasonLabel = '') {
  if (!mon || !mon.isGodArceus || !newType) return;
  const changed = mon.types[0] !== newType;
  mon.types = [newType];
  mon.cssFilter = ARCEUS_FILTERS[newType] || 'none';
  for (const mv of mon.moves) {
    if (mv.sigFx === 'judgment' || mv.name === '制裁光礫') {
      mv.type = newType;
      mv.sigColor = TYPE_COLORS[newType] || '#facc15';
    }
  }
  // 每次切換屬性皆觸發對應屬性石板靠近發光小動作
  mon.plateAnim = {
    type: newType,
    t: 0,
    dur: 0.72,
  };
  if (changed) {
    const col = TYPE_COLORS[newType] || '#fde047';
    spawnRingBurst(mon.x, mon.y, col, 64);
    spawnBurstAt(mon.x, mon.y, col, 10, 140);
    if (reasonLabel) {
      spawnFloatingText(mon.x, mon.y - 36, `${newType}石板・${reasonLabel}`, col, 14);
    }
    refreshFighterSprites();
    if (mon.isPlayer) uiHooks.renderMoveButtons();
    uiHooks.updateHUD();
  }
}

function adaptGodArceusForOffense(attacker, defender) {
  if (!attacker || !attacker.isGodArceus || !defender) return;
  const bestOff = pickBestOffensiveType(defender, attacker.types[0]);
  switchGodArceusType(attacker, bestOff, '制裁');
}

function summonGodArceus() {
  const prev = getPlayer();
  if (!prev || !battle.active || battle.cinematicLock) return;

  uiHooks.clearInputState();

  const applyGodSummon = () => {
    const curPrev = getPlayer() || prev;
    const god = createFighter({ id: 493, formKey: 'base', item: '' }, true);
    god.isGodArceus = true;
    god.name = '神*阿爾宙斯';
    god.displayName = '神*阿爾宙斯';
    god.ability = '創世多屬性';
    god.types = ['一般'];
    god.baseTypes = ['一般'];
    god.cssFilter = ARCEUS_FILTERS['一般'] || 'none';
    god.plateOrbitAngle = 0;
    god.plateAnim = { type: '一般', t: 0, dur: 0.95 };
    god.godRegenAccum = 0;
    god.godRegenTick = 0;
    god.x = curPrev.x;
    god.y = curPrev.y;
    god.facingX = curPrev.facingX || 1;
    god.facingY = curPrev.facingY || 0;
    god.invulnTimer = 1.1;
    god.enterElapsed = 0;

    for (const mv of god.moves) {
      if (mv.sigFx === 'judgment' || mv.name === '制裁光礫') {
        mv.type = god.types[0];
        mv.sigColor = TYPE_COLORS[god.types[0]] || '#facc15';
      }
    }

    // 清除舊精靈殘留的前搖與動作序列
    battle.telegraphs = battle.telegraphs.filter((tg) => tg && tg.owner !== curPrev);
    battle.sequences = battle.sequences.filter((s) => s && s.attacker !== curPrev);

    battle.playerTeam[battle.pIdx] = god;
    refreshFighterSprites();
    uiHooks.renderMoveButtons();
    uiHooks.updateHUD();
  };

  playGodDescentCutscene({
    onDescent: applyGodSummon,
    onComplete: () => {
      const god = getPlayer();
      if (!god || !battle.active) return;
      triggerArenaShake();
      spawnRingBurst(god.x, god.y, '#fde047', 135);
      spawnRingBurst(god.x, god.y, '#ffffff', 95);
      for (let i = 0; i < TYPE_LIST.length; i++) {
        const ang = (Math.PI * 2 * i) / TYPE_LIST.length;
        const col = TYPE_COLORS[TYPE_LIST[i]] || '#fde047';
        battle.effects.push({
          kind: 'spark',
          x: god.x + Math.cos(ang) * 24,
          y: god.y + Math.sin(ang) * 16,
          vx: Math.cos(ang) * 185,
          vy: Math.sin(ang) * 145,
          color: col,
          size: 5.5,
          t: 0,
          dur: 0.55,
        });
      }
      spawnFloatingText(god.x, god.y - 36, '✦ 神*阿爾宙斯 降臨! ✦', '#fde047', 22);
      setBattleLog('✦ 十八屬性石板共鳴！神*阿爾宙斯 降臨戰場！');
      uiHooks.updateHUD();
    },
  });
}

export function applyDamage(attacker, defender, move, dmgScale = 1) {
  if (!attacker || !defender || defender.hp <= 0) return;

  // 神*阿爾宙斯：施放制裁光礫命中前確保為效果絕佳屬性；受擊時立即切換成最抗衡屬性
  if (attacker.isGodArceus && move && (move.sigFx === 'judgment' || move.name === '制裁光礫')) {
    adaptGodArceusForOffense(attacker, defender);
  }
  if (defender.isGodArceus && move && move.type) {
    const bestDef = pickBestDefensiveType(move.type, defender.types[0]);
    switchGodArceusType(defender, bestDef, '神禦');
  }

  if (move.type === '地面' && defender.ability === '飄浮') {
    spawnFloatingText(defender.x, defender.y, '飄浮：無效!', '#93c5fd', 15);
    return;
  }
  if (move.type === '水' && defender.ability === '儲水') {
    const heal = Math.round(defender.maxHp * 0.1);
    defender.hp = Math.min(defender.maxHp, defender.hp + heal);
    spawnFloatingText(defender.x, defender.y, `儲水 +${heal}`, '#38bdf8', 15);
    return;
  }
  if (move.type === '火' && defender.ability === '引火') {
    const heal = Math.round(defender.maxHp * 0.08);
    defender.hp = Math.min(defender.maxHp, defender.hp + heal);
    spawnFloatingText(defender.x, defender.y, `引火 +${heal}`, '#fb923c', 15);
    return;
  }
  if (move.type === '電' && defender.ability === '避雷針') {
    defender.stages.atk = Math.min(4, defender.stages.atk + 1);
    spawnFloatingText(defender.x, defender.y, '避雷針：攻擊↑', '#fde047', 15);
    return;
  }

  let eff = getEffectiveness(move.type, defender.types);
  // 超級基格爾德「核心懲罰者」頭頂滅世極光（對應 Z-A 歸無之光）：無視妖精屬性對龍的免疫，改以等倍貫穿
  if (eff === 0 && move.sigFx === 'coreenforcer_mega') {
    eff = 1;
    spawnFloatingText(defender.x, defender.y - 28, '滅世極光・貫穿免疫!', '#86efac', 14);
  }
  if (eff === 0) {
    spawnFloatingText(defender.x, defender.y, '沒有效果', '#94a3b8', 15);
    return;
  }

  let atkStat = attacker.baseAtk * stageMult(attacker.stages.atk);
  let defStat = defender.baseDef * stageMult(defender.stages.def);
  if (attacker.ability === '大力士') atkStat *= 1.32;
  if (attacker.ability === '毅力' && attacker.hp <= attacker.maxHp * 0.5) atkStat *= 1.35;
  if (attacker.item === 'choice-band') atkStat *= 1.32;
  if (defender.item === 'assault-vest') defStat *= 1.30;

  let mult = eff * dmgScale;
  if (attacker.types.includes(move.type)) {
    mult *= attacker.ability === '適應力' ? 1.65 : 1.30;
  }
  if (attacker.hp <= attacker.maxHp * 0.4) {
    if (move.type === '火' && attacker.ability === '猛火') mult *= 1.45;
    if (move.type === '水' && attacker.ability === '激流') mult *= 1.45;
    if (move.type === '草' && attacker.ability === '茂盛') mult *= 1.45;
  }
  if (move.type === '妖精' && attacker.ability === '妖精氣場') mult *= 1.30;
  if (move.type === '惡' && attacker.ability === '暗黑氣場') mult *= 1.30;
  if (attacker.ability === '技術高手' && move.cd <= 2.3 && !move.sigFx) mult *= 1.30;

  if (attacker.item === 'life-orb') mult *= 1.30;
  if (attacker.item === 'choice-specs') mult *= 1.28;
  if (attacker.item === 'expert-belt' && eff > 1) mult *= 1.25;
  if (attacker.item === 'light-ball' && attacker.id === 25) mult *= 1.80;
  if (attacker.item === 'muscle-band' && (move.cat === 'melee' || move.cat === 'dash' || move.cat === 'teleport')) mult *= 1.20;
  if (attacker.item === 'wise-glasses' && (move.cat === 'ranged' || move.cat === 'homing' || move.cat === 'boomerang' || move.cat === 'sweep')) mult *= 1.20;

  if (defender.ability === '多重鱗片' && defender.hp >= defender.maxHp * 0.99) mult *= 0.50;
  if (defender.ability === '神秘守護' && eff <= 1) mult *= 0.78;
  if ((defender.ability === '堅硬岩石' || defender.ability === '過濾') && eff > 1) mult *= 0.75;

  const raw = move.power * 0.62 * (atkStat / Math.max(40, defStat)) * mult * (0.94 + Math.random() * 0.12);
  let dmg = Math.max(4, Math.round(raw));

  if (defender.hp >= defender.maxHp * 0.99 && dmg >= defender.hp) {
    if (defender.item === 'focus-sash' && !defender.sashUsed) {
      dmg = defender.hp - 1;
      defender.sashUsed = true;
      spawnFloatingText(defender.x, defender.y - 26, '氣勢披帶守住了!', '#fde047', 14);
    } else if (defender.ability === '結實' && !defender.sturdyUsed) {
      dmg = defender.hp - 1;
      defender.sturdyUsed = true;
      spawnFloatingText(defender.x, defender.y - 26, '結實守住了 1 HP!', '#facc15', 14);
    }
  }

  defender.hp = Math.max(0, defender.hp - dmg);
  defender.hitFlash = 0.16;
  attacker.dmgDealt = (attacker.dmgDealt || 0) + dmg;
  defender.dmgTaken = (defender.dmgTaken || 0) + dmg;
  if (battle.stats) {
    if (attacker.isPlayer) {
      battle.stats.playerDmg += dmg;
      if (eff > 1) battle.stats.playerSuperHits++;
      if (dmg > battle.stats.playerMaxHit) battle.stats.playerMaxHit = dmg;
    } else {
      battle.stats.enemyDmg += dmg;
      if (eff > 1) battle.stats.enemySuperHits++;
    }
  }
  if (defender.hp <= 0) {
    attacker.koCount = (attacker.koCount || 0) + 1;
  }
  playSFX('hit', move.type, eff > 1 ? 'super' : eff < 1 ? 'resist' : 'normal');

  const effColor = eff > 1 ? '#fde047' : eff < 1 ? '#cbd5e1' : '#ffffff';
  const effLabel = eff > 1 ? ` ${dmg} 效果絕佳!` : eff < 1 ? ` ${dmg} 效果不好` : `${dmg}`;
  spawnFloatingText(defender.x, defender.y, effLabel, effColor, eff > 1 ? 22 : 18);

  if (eff > 1 && defender.item === 'weakness-policy' && !defender.weaknessUsed && defender.hp > 0) {
    defender.weaknessUsed = true;
    defender.stages.atk = Math.min(4, defender.stages.atk + 2);
    spawnFloatingText(defender.x, defender.y - 32, '弱點保險：攻擊大幅↑!', '#f472b6', 14);
  }
  if (defender.item === 'sitrus-berry' && !defender.sitrusUsed && defender.hp > 0 && defender.hp <= defender.maxHp * 0.5) {
    defender.sitrusUsed = true;
    const heal = Math.round(defender.maxHp * 0.28);
    defender.hp = Math.min(defender.maxHp, defender.hp + heal);
    spawnFloatingText(defender.x, defender.y - 20, `文柚果 +${heal}`, '#4ade80', 14);
  }
  if (defender.ability === '靜電' && (move.cat === 'melee' || move.cat === 'dash' || move.cat === 'teleport') && Math.random() < 0.35) {
    attacker.slowTimer = 2.5;
    spawnFloatingText(attacker.x, attacker.y, '靜電減速!', '#fde047', 13);
  }
  if ((move.cat === 'melee' || move.cat === 'dash' || move.cat === 'teleport') && attacker.ability !== '魔法防守') {
    if (defender.item === 'rocky-helmet') {
      const recoil = Math.round(attacker.maxHp * 0.12);
      attacker.hp = Math.max(1, attacker.hp - recoil);
      spawnFloatingText(attacker.x, attacker.y - 18, `凸凸頭盔 -${recoil}`, '#fb923c', 13);
    }
    if (defender.ability === '粗糙皮膚') {
      const recoil = Math.round(attacker.maxHp * 0.08);
      attacker.hp = Math.max(1, attacker.hp - recoil);
      spawnFloatingText(attacker.x, attacker.y - 18, `粗糙皮膚 -${recoil}`, '#f87171', 13);
    }
  }
  if (attacker.item === 'shell-bell' && attacker.hp > 0) {
    const heal = Math.max(3, Math.round(dmg * 0.14));
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    spawnFloatingText(attacker.x, attacker.y - 18, `貝殼之鈴 +${heal}`, '#5eead4', 12);
  }
  if (attacker.item === 'life-orb' && attacker.ability !== '魔法防守' && attacker.hp > 1) {
    const rec = Math.max(2, Math.round(attacker.maxHp * 0.06));
    attacker.hp = Math.max(1, attacker.hp - rec);
  }
  if (move.sigFx === 'oblivionwing' && attacker.hp > 0) {
    const heal = Math.round(dmg * 0.45);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    spawnFloatingText(attacker.x, attacker.y - 18, `吸取 +${heal}`, '#f43f5e', 14);
  }

  // Zygarde Power Construct 100% Complete Form (unlocks Core Enforcer & Mega Evolution; never overrides Mega Zygarde)
  if (defender.id === 718 && defender.ability === '群聚變形' && !defender.zygardeTransformed && !defender.megaActive && defender.hp > 0 && defender.hp <= defender.maxHp * 0.5) {
    defender.zygardeTransformed = true;
    defender.formKey = 'z100';
    defender.displayName = `${defender.name}（100%）`;
    defender.spriteId = 10120;
    const bonusHp = Math.round(defender.maxHp * 0.42);
    defender.maxHp += bonusHp;
    defender.hp = Math.min(defender.maxHp, defender.hp + bonusHp);
    defender.baseAtk = Math.round(defender.baseAtk * 1.15);
    defender.baseDef = Math.round(defender.baseDef * 1.18);
    const zEntry = POKEDEX_MAP.get(718);
    if (zEntry) {
      defender.moves = buildMovesForPokemon(zEntry, defender.types, 'z100');
    }
    refreshFighterSprites();
    if (defender.isPlayer) uiHooks.renderMoveButtons();
    spawnRingBurst(defender.x, defender.y, '#4ade80', 110);
    spawnFloatingText(defender.x, defender.y - 38, '🧬 群聚變形 100% 完全體!', '#4ade80', 17);
    setBattleLog('基格爾德發動「群聚變形」變身 100% 完全體！解鎖特招【核心懲罰者】與 Mega 進化！');
    playSFX('mega');
  }

  const dx = defender.x - attacker.x;
  const dy = defender.y - attacker.y;
  const dist = Math.hypot(dx, dy) || 1;
  const knock = move.sigFx ? 90 : move.cat === 'melee' ? 60 : 32;
  defender.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, defender.x + (dx / dist) * knock));
  defender.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, defender.y + (dy / dist) * knock));

  if (move.sigFx || eff > 1) triggerArenaShake();

  if (defender.hp <= 0) handleFaint(defender);
  uiHooks.updateHUD();
}

function syncBattleBgm() {
  if (!battle.active) return;
  const p = getPlayer();
  const e = getEnemy();
  const anyMega = !!(battle.cinematicLock || (p && (p.megaActive || p.isGodArceus)) || (e && (e.megaActive || e.isGodArceus)));
  setBgmTrack(anyMega ? 'mega' : 'battle');
}

export function handleFaint(mon) {
  mon.z = 0; mon.rot = 0; mon.scale = 1; mon.alpha = 1; mon.actionLock = 0;
  battle.sequences = battle.sequences.filter((s) => s.attacker !== mon);
  battle.telegraphs = battle.telegraphs.filter((t) => t.owner !== mon);
  playSFX('faint', mon.types[0]);
  spawnRingBurst(mon.x, mon.y, '#f87171', 120);
  setBattleLog(`${mon.displayName} 倒下了！`);

  if (mon.isPlayer) {
    const nextIdx = battle.playerTeam.findIndex((m) => m.hp > 0);
    if (nextIdx === -1) {
      finishBattle(false);
    } else {
      battle.pIdx = nextIdx;
      const np = getPlayer();
      np.x = 220; np.y = 260; np.enterElapsed = 0;
      refreshFighterSprites();
      uiHooks.renderMoveButtons();
      applyOnEnterAbility(np, getEnemy());
      spawnRingBurst(np.x, np.y, '#38bdf8', 95);
      syncBattleBgm();
    }
  } else {
    const nextIdx = battle.enemyTeam.findIndex((m) => m.hp > 0);
    if (nextIdx === -1) {
      finishBattle(true);
    } else {
      battle.eIdx = nextIdx;
      const ne = getEnemy();
      ne.x = 780; ne.y = 260; ne.enterElapsed = 0;
      refreshFighterSprites();
      applyOnEnterAbility(ne, getPlayer());
      spawnRingBurst(ne.x, ne.y, '#fb7185', 95);
      syncBattleBgm();
    }
  }
  uiHooks.updateHUD();
}

export function performMegaEvolution(mon) {
  if (!battle.active || battle.cinematicLock || battle.paused) return;
  if (!mon || mon.hp <= 0 || mon.megaDone || !mon.selectedMegaId) return;

  // 基格爾德專屬規則：僅在 100% 完全體型態才能進行 Mega 進化
  if (mon.id === 718 && !mon.zygardeTransformed) {
    if (mon.isPlayer) {
      showToast('基格爾德必須先處於 100% 完全體型態才能進行 Mega 進化！', 2400);
    }
    return;
  }

  // 規則：一場對局中每一方僅可使用一次 Mega 進化
  if (mon.isPlayer && battle.playerMegaUsed) {
    showToast('本場對局已使用過 Mega 進化（每方限用 1 次）！', 2000);
    return;
  }
  if (!mon.isPlayer && battle.enemyMegaUsed) return;

  const list = MEGA_OPTIONS[mon.id];
  if (!list) return;
  const data = list.find((m) => m.id === mon.selectedMegaId) || list[0];

  // Immediately lock side's Mega quota & clear all active inputs so nothing fires twice or leaks during animation
  mon.megaDone = true;
  if (mon.isPlayer) battle.playerMegaUsed = true;
  else battle.enemyMegaUsed = true;
  uiHooks.clearInputState();

  // Close switch modal if somehow open
  const swModal = document.getElementById('switch-modal');
  if (swModal) swModal.classList.add('hidden');

  if (battle.stats) {
    if (mon.isPlayer) battle.stats.playerMegas++;
    else battle.stats.enemyMegas++;
  }

  playMegaEvolutionCutscene({
    mon,
    megaData: data,
    onMorph: () => {
      // Apply Mega stats & artwork at the exact peak flash frame!
      mon.megaActive = true;
      mon.spriteId = data.spriteId;
      mon.cssFilter = 'none';
      mon.displayName = data.label;
      mon.types = [...data.types];
      mon.baseAtk = Math.round(mon.baseAtk * data.atk);
      mon.baseDef = Math.round(mon.baseDef * data.def);
      mon.baseSpd = Math.round(mon.baseSpd * data.spd);
      mon.hp = Math.min(mon.maxHp, mon.hp + Math.round(mon.maxHp * 0.14));
      mon.invulnTimer = Math.max(mon.invulnTimer, 0.45);
      // 超級基格爾德：Mega 後切換專屬 Mega 招式組（核心懲罰者覺醒為頭頂發射口超大直線光束！）
      if (mon.id === 718) {
        const zEntry = POKEDEX_MAP.get(718);
        if (zEntry) {
          mon.moves = buildMovesForPokemon(zEntry, mon.types, 'mega');
        }
        if (mon.isPlayer) uiHooks.renderMoveButtons();
      }
      refreshFighterSprites();
      uiHooks.updateHUD();
    },
    onComplete: () => {
      if (!battle.active) return;
      triggerArenaShake();
      spawnRingBurst(mon.x, mon.y, '#e879f9', 165);
      spawnRingBurst(mon.x, mon.y, '#facc15', 120);
      spawnFloatingText(mon.x, mon.y - 38, `🧬 ${data.label}!`, '#facc15', 20);
      if (mon.id === 718) {
        setBattleLog('基格爾德超越了極限，Mega 進化成「超級基格爾德」！特招【核心懲罰者】覺醒為頭頂發射口超大直線光束！');
      } else {
        setBattleLog(`${mon.name} 超越了極限，Mega 進化成「${data.label}」！`);
      }
      uiHooks.updateHUD();
      renderBattleCanvas();
    },
  });
}

export function switchEnemyPokemon(idx) {
  const oldE = getEnemy();
  const newE = battle.enemyTeam[idx];
  if (!newE || newE.hp <= 0 || idx === battle.eIdx) return;

  if (oldE) {
    if (oldE.ability === '再生力' && oldE.hp > 0) {
      const heal = Math.round(oldE.maxHp * 0.20);
      oldE.hp = Math.min(oldE.maxHp, oldE.hp + heal);
    }
    oldE.z = 0; oldE.rot = 0; oldE.scale = 1; oldE.alpha = 1; oldE.actionLock = 0;
    battle.sequences = battle.sequences.filter((s) => s.attacker !== oldE);
    battle.telegraphs = battle.telegraphs.filter((t) => t.owner !== oldE);
    newE.x = Math.max(FIGHTER_RADIUS + 80, Math.min(ARENA_W - FIGHTER_RADIUS, oldE.x));
    newE.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, oldE.y));
  }
  battle.eIdx = idx;
  newE.enterElapsed = 0;
  newE.invulnTimer = 0.45;
  refreshFighterSprites();
  applyOnEnterAbility(newE, getPlayer());
  spawnRingBurst(newE.x, newE.y, '#fb7185', 96);
  spawnFloatingText(newE.x, newE.y - 30, '戰術輪轉!', '#fb7185', 15);
  setBattleLog(`對手收回了 ${oldE ? oldE.displayName : ''}，派出了 ${newE.displayName}！`);
  playSFX('teleport');
  syncBattleBgm();
  uiHooks.updateHUD();
}

export function switchPlayerPokemon(idx) {
  if (!battle.active || battle.cinematicLock) return;
  const oldP = getPlayer();
  const newP = battle.playerTeam[idx];
  if (!newP || idx === battle.pIdx) return;
  if (newP.hp <= 0) {
    setBattleLog(`${newP.displayName} 已經倒下，無法切換！`);
    return;
  }

  if (oldP) {
    if (oldP.ability === '再生力' && oldP.hp > 0 && (oldP.enterElapsed || 0) >= 2.5) {
      const heal = Math.round(oldP.maxHp * 0.20);
      oldP.hp = Math.min(oldP.maxHp, oldP.hp + heal);
    }
    oldP.z = 0; oldP.rot = 0; oldP.scale = 1; oldP.alpha = 1; oldP.actionLock = 0;
    battle.sequences = battle.sequences.filter((s) => s.attacker !== oldP);
    battle.telegraphs = battle.telegraphs.filter((t) => t.owner !== oldP);
    newP.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, oldP.x));
    newP.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, oldP.y));
  }
  battle.pIdx = idx;
  newP.enterElapsed = 0;
  newP.invulnTimer = 0.45;
  const modal = document.getElementById('switch-modal');
  if (modal) modal.classList.add('hidden');
  if (battle.paused) togglePause(false);

  refreshFighterSprites();
  uiHooks.renderMoveButtons();
  uiHooks.updateHUD();
  applyOnEnterAbility(newP, getEnemy());
  spawnRingBurst(newP.x, newP.y, '#38bdf8', 92);
  setBattleLog(`回來吧 ${oldP ? oldP.displayName : ''}！上吧，${newP.displayName}！`);
  playSFX('teleport');
  syncBattleBgm();
}

export function triggerPlayerMove(idx) {
  if (isInputBlocked()) return;
  const p = getPlayer();
  const e = getEnemy();
  if (!p || !e) return;
  triggerMoveExecution(p, e, idx);
}

export function togglePause(forceState) {
  if (!battle.active || battle.cinematicLock) return;
  const next = typeof forceState === 'boolean' ? forceState : !battle.paused;
  battle.paused = next;
  const overlay = document.getElementById('pause-overlay');
  if (overlay) overlay.classList.toggle('hidden', !next);
  const btn = document.getElementById('btn-pause-toggle');
  if (btn) btn.textContent = next ? '▶️' : '⏸️';
  setBgmDuck(next ? 0.32 : 1.0, 0.18);
  if (next) uiHooks.clearInputState();
  else {
    const active = document.activeElement;
    if (active && active !== document.body && typeof active.blur === 'function') active.blur();
    battle.lastTime = performance.now();
  }
}

export function finishBattle(playerWon) {
  cancelMegaCutscene();
  cancelGodDescentCutscene();
  battle.active = false;
  battle.paused = false;
  if (battle.rafId) {
    cancelAnimationFrame(battle.rafId);
    battle.rafId = null;
  }
  uiHooks.clearInputState();
  setBgmDuck(1.0, 0.15);
  setBgmTrack(playerWon ? 'victory' : 'defeat', { restart: true, fadeInSec: 0.22 });
  const record = recordBattleResult(playerWon, battle.difficulty);
  uiHooks.finishBattleUI(playerWon, record);
}

export function stopBattle() {
  cancelMegaCutscene();
  cancelGodDescentCutscene();
  setBgmDuck(1.0, 0.15);
  battle.active = false;
  battle.paused = false;
  battle.secretHoldG = 0;
  battle.godArceusSummoned = false;
  if (battle.rafId) {
    cancelAnimationFrame(battle.rafId);
    battle.rafId = null;
  }
  uiHooks.clearInputState();
  ['pause-overlay', 'switch-modal', 'result-overlay'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  const confetti = document.getElementById('result-confetti-layer');
  if (confetti) confetti.innerHTML = '';
}

function stepBattle(dt) {
  // Completely freeze all simulation when paused OR during Mega Evolution full-screen cutscene!
  if (!battle.active || battle.paused || battle.cinematicLock) return;

  const p = getPlayer();
  const e = getEnemy();
  if (!p || !e) return;
  if (battle.stats) battle.stats.elapsed += dt;
  p.enterElapsed = (p.enterElapsed || 0) + dt;

  // 隱藏彩蛋：對局中長按 G 鍵 1.5 秒召喚神*阿爾宙斯
  if (battle.keys['g'] && !battle.godArceusSummoned && p.hp > 0) {
    battle.secretHoldG = (battle.secretHoldG || 0) + dt;
    if (battle.secretHoldG >= 1.5) {
      battle.secretHoldG = 0;
      battle.godArceusSummoned = true;
      summonGodArceus();
      return;
    }
  } else if (!battle.keys['g']) {
    battle.secretHoldG = 0;
  }

  // Cooldowns & status timers
  for (const m of [p, e]) {
    for (const mv of m.moves) mv.curCd = Math.max(0, mv.curCd - dt);
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.invulnTimer = Math.max(0, m.invulnTimer - dt);
    m.actionLock = Math.max(0, m.actionLock - dt);
    m.slowTimer = Math.max(0, m.slowTimer - dt);

    if (m.isGodArceus && m.hp > 0) {
      m.plateOrbitAngle = (m.plateOrbitAngle || 0) + dt * 1.15;
      if (m.plateAnim) {
        m.plateAnim.t += dt;
        if (m.plateAnim.t >= m.plateAnim.dur) m.plateAnim = null;
      }
      // 每秒回復最大生命值的 5%
      if (m.hp < m.maxHp) {
        const healDelta = m.maxHp * 0.05 * dt;
        m.hp = Math.min(m.maxHp, m.hp + healDelta);
        m.godRegenAccum = (m.godRegenAccum || 0) + healDelta;
        m.godRegenTick = (m.godRegenTick || 0) + dt;
        if (m.godRegenTick >= 1.0) {
          const shown = Math.round(m.godRegenAccum);
          m.godRegenTick -= 1.0;
          m.godRegenAccum = 0;
          if (shown > 0) {
            spawnFloatingText(m.x, m.y - 24, `+${shown}`, '#fde047', 13);
          }
        }
      } else {
        m.godRegenTick = 0;
        m.godRegenAccum = 0;
      }
    }

    if (m.ability === '加速') {
      m.speedBoostTimer += dt;
      if (m.speedBoostTimer >= 5.0) {
        m.speedBoostTimer = 0;
        m.stages.spd = Math.min(4, m.stages.spd + 1);
        spawnFloatingText(m.x, m.y - 26, '加速：速度↑', '#fbbf24', 12);
      }
    }
    if (m.item === 'leftovers' || (m.item === 'black-sludge' && m.types.includes('毒'))) {
      m.leftoverTimer += dt;
      if (m.leftoverTimer >= 4.0) {
        m.leftoverTimer = 0;
        const pct = m.item === 'black-sludge' ? 0.08 : 0.06;
        const heal = Math.round(m.maxHp * pct);
        if (m.hp < m.maxHp) {
          m.hp = Math.min(m.maxHp, m.hp + heal);
          spawnFloatingText(m.x, m.y - 20, `+${heal}`, '#4ade80', 12);
        }
      }
    }
  }

  // Update skill sequences (snapshot-safe: callbacks may trigger handleFaint / switch / spawn new sequences)
  for (const s of [...battle.sequences]) {
    if (!s || !battle.sequences.includes(s)) continue;
    s.t += dt;
    if (s.update) s.update(s, dt);
    if (s.t >= s.dur) {
      const idx = battle.sequences.indexOf(s);
      if (idx >= 0) battle.sequences.splice(idx, 1);
    }
    if (!battle.active || battle.cinematicLock) return;
  }

  // Update telegraphs (snapshot-safe: onFire may trigger handleFaint which filters battle.telegraphs!)
  for (const tg of [...battle.telegraphs]) {
    if (!tg || !battle.telegraphs.includes(tg)) continue;
    tg.t += dt;
    if (tg.followOwner && tg.owner) {
      const ox = tg.owner.x;
      const oy = tg.owner.y;
      if (tg.shape === 'cone' || tg.shape === 'ring' || tg.shape === 'circle') {
        tg.x = ox;
        tg.y = oy;
      } else if (tg.shape === 'line') {
        tg.x1 = ox + (tg.originOffsetX || 0);
        tg.y1 = oy + (tg.originOffsetY || 0);
        const nx2 = tg.x1 + (tg.offsetX || 0);
        const ny2 = tg.y1 + (tg.offsetY || 0);
        if (tg.clampEnd) {
          tg.x2 = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, nx2));
          tg.y2 = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, ny2));
        } else {
          tg.x2 = nx2;
          tg.y2 = ny2;
        }
      } else if (tg.shape === 'polyline' && Array.isArray(tg.points)) {
        const ddx = ox - (tg.lastOwnerX ?? ox);
        const ddy = oy - (tg.lastOwnerY ?? oy);
        if (ddx !== 0 || ddy !== 0) {
          for (let k = 0; k < tg.points.length; k++) {
            tg.points[k][0] = Math.max(30, Math.min(ARENA_W - 30, tg.points[k][0] + ddx));
            tg.points[k][1] = Math.max(30, Math.min(ARENA_H - 30, tg.points[k][1] + ddy));
          }
          tg.lastOwnerX = ox;
          tg.lastOwnerY = oy;
        }
      }
    }
    if (!tg.fired && tg.t >= tg.dur) {
      tg.fired = true;
      const idx = battle.telegraphs.indexOf(tg);
      if (idx >= 0) battle.telegraphs.splice(idx, 1);
      if (tg.onFire) tg.onFire(tg);
      if (!battle.active || battle.cinematicLock) return;
    }
  }

  // Update beams
  for (let i = battle.beams.length - 1; i >= 0; i--) {
    const b = battle.beams[i];
    if (!b) {
      battle.beams.splice(i, 1);
      continue;
    }
    b.t += dt;
    if (b.t >= b.dur) battle.beams.splice(i, 1);
  }

  // Player Movement: Keyboard (WASD/Arrows) + D-Pad + Virtual Analog Joystick (360-degree!)
  if (p.actionLock <= 0) {
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    } else {
      let ix = 0;
      let iy = 0;
      if (battle.keys['w'] || battle.keys['arrowup'] || battle.touchDirs.w) iy -= 1;
      if (battle.keys['s'] || battle.keys['arrowdown'] || battle.touchDirs.s) iy += 1;
      if (battle.keys['a'] || battle.keys['arrowleft'] || battle.touchDirs.a) ix -= 1;
      if (battle.keys['d'] || battle.keys['arrowright'] || battle.touchDirs.d) ix += 1;

      if (battle.joystick.active && (Math.abs(battle.joystick.dx) > 0.08 || Math.abs(battle.joystick.dy) > 0.08)) {
        ix = battle.joystick.dx;
        iy = battle.joystick.dy;
      }

      const len = Math.hypot(ix, iy);
      if (len > 0.01) {
        const mag = Math.min(1, len);
        const nx = ix / len;
        const ny = iy / len;
        let spd = (252 + p.baseSpd * 0.92) * stageMult(p.stages.spd);
        if (p.isGodArceus) spd *= 2.0;
        if (p.item === 'heavy-duty-boots') spd *= 1.14;
        if (p.slowTimer > 0) spd *= 0.65;
        p.x += nx * mag * spd * dt;
        p.y += ny * mag * spd * dt;
        p.facingX = nx;
        p.facingY = ny;
      }
    }
  }

  // Enemy AI (Zero AI Token Tactical Utility AI!)
  stepEnemyAI(e, p, dt, {
    triggerMoveExecution,
    performMegaEvolution,
    switchEnemyPokemon,
  });

  // If enemy AI just triggered a Mega Evolution cutscene, stop rest of frame cleanly
  if (battle.cinematicLock) return;

  // Keep both fighters inside arena bounds
  for (const m of [p, e]) {
    m.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, m.x));
    m.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, m.y));
  }

  // Projectiles (snapshot-safe: applyDamage may trigger faint / finishBattle)
  for (const pr of [...battle.projectiles]) {
    if (!pr || !battle.projectiles.includes(pr)) continue;
    const removePr = () => {
      const idx = battle.projectiles.indexOf(pr);
      if (idx >= 0) battle.projectiles.splice(idx, 1);
    };
    const curTarget = pr.owner && pr.owner.isPlayer ? getEnemy() : getPlayer();
    if (!pr.owner || pr.owner.hp <= 0 || !curTarget) {
      removePr();
      continue;
    }
    if (pr.mode === 'boomerang') {
      pr.age = (pr.age || 0) + dt;
      if (!pr.returning) {
        pr.vx *= Math.pow(0.22, dt);
        pr.vy *= Math.pow(0.22, dt);
        if (pr.age >= pr.outTime || pr.x < 28 || pr.x > ARENA_W - 28 || pr.y < 28 || pr.y > ARENA_H - 28) {
          pr.returning = true;
        }
      } else {
        const ox = pr.owner.x - pr.x;
        const oy = pr.owner.y - pr.y;
        const od = Math.hypot(ox, oy) || 1;
        pr.vx = (ox / od) * 680;
        pr.vy = (oy / od) * 680;
        if (pr.age > pr.outTime + 0.16 && od < 42) {
          removePr();
          continue;
        }
      }
    } else if (pr.mode === 'homing') {
      pr.age = (pr.age || 0) + dt;
      if (pr.age < 1.55) {
        const curAng = Math.atan2(pr.vy, pr.vx);
        const speed = Math.hypot(pr.vx, pr.vy) || 430;
        const tgtAng = Math.atan2(curTarget.y - pr.y, curTarget.x - pr.x);
        let diff = tgtAng - curAng;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (pr.turnRate || 5.0) * dt;
        const nextAng = curAng + Math.max(-maxTurn, Math.min(maxTurn, diff));
        pr.vx = Math.cos(nextAng) * speed;
        pr.vy = Math.sin(nextAng) * speed;
      }
    }
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;
    if (Math.random() < 0.65) {
      battle.effects.push({
        kind: 'spark',
        x: pr.x,
        y: pr.y,
        vx: (Math.random() - 0.5) * 35,
        vy: (Math.random() - 0.5) * 35,
        color: pr.color,
        size: 4,
        t: 0,
        dur: 0.22,
      });
    }
    const hit = Math.hypot(pr.x - curTarget.x, pr.y - curTarget.y) <= pr.r + FIGHTER_RADIUS;
    if (hit && curTarget.invulnTimer <= 0) {
      if (pr.mode === 'boomerang') {
        if (!pr.returning && !pr.hitOut) {
          pr.hitOut = true;
          spawnRingBurst(pr.x, pr.y, pr.color, 50);
          applyDamage(pr.owner, curTarget, pr.move, 0.62);
          if (!battle.active || battle.cinematicLock) return;
        } else if (pr.returning && !pr.hitBack) {
          pr.hitBack = true;
          spawnRingBurst(pr.x, pr.y, pr.color, 56);
          applyDamage(pr.owner, curTarget, pr.move, 0.68);
          if (!battle.active || battle.cinematicLock) return;
        }
      } else {
        removePr();
        spawnRingBurst(pr.x, pr.y, pr.color, 58);
        applyDamage(pr.owner, curTarget, pr.move, pr.dmgScale || 1.0);
        if (!battle.active || battle.cinematicLock) return;
        continue;
      }
    }
    if (pr.life <= 0 || pr.x < -30 || pr.x > ARENA_W + 30 || pr.y < -30 || pr.y > ARENA_H + 30) {
      removePr();
    }
  }

  // Hazards (snapshot-safe)
  for (const hz of [...battle.hazards]) {
    if (!hz || !battle.hazards.includes(hz)) continue;
    const removeHz = () => {
      const idx = battle.hazards.indexOf(hz);
      if (idx >= 0) battle.hazards.splice(idx, 1);
    };
    hz.t += dt;
    if (hz.t >= hz.dur) {
      removeHz();
      continue;
    }
    const target = hz.isPlayerOwned ? getEnemy() : getPlayer();
    if (!target || target.hp <= 0) continue;

    if (hz.kind === 'vortex') {
      const dx = hz.x - target.x;
      const dy = hz.y - target.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d <= hz.r + 36 && target.invulnTimer <= 0 && target.actionLock <= 0) {
        const pull = 135 * dt;
        target.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, target.x + (dx / d) * pull));
        target.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, target.y + (dy / d) * pull));
      }
      hz.tickTimer -= dt;
      if (hz.tickTimer <= 0) {
        hz.tickTimer = 0.5;
        if (hitCircle(target, hz.x, hz.y, hz.r - 6)) {
          playSFX('vortexTick', hz.move ? hz.move.type : '水');
          spawnBurstAt(target.x, target.y, hz.color, 6, 110);
          applyDamage(hz.owner, target, hz.move, 0.28);
          if (!battle.active || battle.cinematicLock) return;
        }
      }
    } else if (hz.kind === 'trap') {
      const d = Math.hypot(target.x - hz.x, target.y - hz.y);
      if (d <= hz.triggerR + FIGHTER_RADIUS * 0.5 && target.invulnTimer <= 0 && (target.z || 0) < 35) {
        removeHz();
        playSFX('boom', hz.move ? hz.move.type : '岩石');
        spawnRingBurst(hz.x, hz.y, hz.color, 72);
        spawnBurstAt(hz.x, hz.y, hz.color, 14, 190);
        target.slowTimer = Math.max(target.slowTimer, 1.6);
        applyDamage(hz.owner, target, hz.move, 0.50);
        if (!battle.active || battle.cinematicLock) return;
      }
    }
  }

  // Particle effects
  for (let i = battle.effects.length - 1; i >= 0; i--) {
    const fx = battle.effects[i];
    if (!fx) {
      battle.effects.splice(i, 1);
      continue;
    }
    fx.t += dt;
    if (fx.kind === 'spark') {
      fx.x += fx.vx * dt;
      fx.y += fx.vy * dt;
    } else if (fx.kind === 'ring') {
      fx.r = 10 + (fx.t / fx.dur) * fx.maxR;
    }
    if (fx.t >= fx.dur) battle.effects.splice(i, 1);
  }

  uiHooks.updateMoveCooldownUI();
  uiHooks.updateHUD();
}

function battleLoop(ts) {
  if (!battle.active) {
    battle.rafId = null;
    return;
  }
  const rawDt = (ts - battle.lastTime) / 1000;
  battle.lastTime = ts;
  const dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));
  try {
    if (!battle.paused && !battle.cinematicLock) {
      stepBattle(dt);
    }
    renderBattleCanvas();
  } catch (err) {
    reportError('戰鬥迴圈錯誤', err.message || String(err));
  }
  battle.rafId = requestAnimationFrame(battleLoop);
}

export async function startBattle() {
  const selectedTeam = uiHooks.getSelectedTeam();
  if (!selectedTeam.length) {
    showToast('請至少挑選 1 隻寶可夢再開始對戰！');
    uiHooks.openTeamSelect();
    return;
  }
  stopBattle();
  await Promise.all(selectedTeam.map((s) => ensurePokemonDetail(s.id)));

  battle.playerTeam = selectedTeam.map((pick) => createFighter(pick, true));
  battle.enemyTeam = buildEnemyTeam(battle.playerTeam);
  battle.pIdx = 0;
  battle.eIdx = 0;
  battle.playerMegaUsed = false;
  battle.enemyMegaUsed = false;
  battle.secretHoldG = 0;
  battle.godArceusSummoned = false;
  battle.enemySwitchCd = 3.0;
  battle.projectiles = [];
  battle.effects = [];
  battle.telegraphs = [];
  battle.beams = [];
  battle.hazards = [];
  battle.sequences = [];
  battle.stats = {
    elapsed: 0,
    playerDmg: 0,
    enemyDmg: 0,
    playerMoves: 0,
    enemyMoves: 0,
    playerSuperHits: 0,
    enemySuperHits: 0,
    playerMaxHit: 0,
    playerMegas: 0,
    enemyMegas: 0,
  };

  const fl = document.getElementById('floating-layer');
  if (fl) fl.innerHTML = '';

  uiHooks.showScreen('battle-screen');
  uiHooks.clearInputState();
  const activeEl = document.activeElement;
  if (activeEl && activeEl !== document.body && typeof activeEl.blur === 'function') {
    activeEl.blur();
  }
  fitArenaStage();

  const p = getPlayer();
  const e = getEnemy();
  if (p) { p.x = 220; p.y = 260; p.enterElapsed = 0; }
  if (e) { e.x = 780; e.y = 260; e.enterElapsed = 0; }

  battle.active = true;
  battle.paused = false;
  battle.cinematicLock = false;
  setBgmDuck(1.0, 0.15);
  setBgmTrack('battle', { restart: true, fadeInSec: 0.25 });
  const pauseBtn = document.getElementById('btn-pause-toggle');
  if (pauseBtn) pauseBtn.textContent = '⏸️';

  refreshFighterSprites();
  uiHooks.renderMoveButtons();
  uiHooks.updateHUD();
  setBattleLog('戰鬥開始！走位閃避招式並把握 Mega 進化時機！');

  if (p && e) {
    applyOnEnterAbility(p, e);
    applyOnEnterAbility(e, p);
    spawnRingBurst(p.x, p.y, '#38bdf8', 95);
    spawnRingBurst(e.x, e.y, '#fb7185', 95);
    uiHooks.updateHUD();
  }

  battle.lastTime = performance.now();
  renderBattleCanvas();
  battle.rafId = requestAnimationFrame(battleLoop);
}
