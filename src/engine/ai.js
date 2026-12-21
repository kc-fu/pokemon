import { getEffectiveness } from '../data/types.js';
import { CURATED, POKEDEX_MAP } from '../data/pokedex.js';
import { MEGA_OPTIONS } from '../data/forms.js';
import { ARENA_W, ARENA_H, FIGHTER_RADIUS, battle, getDiffConfig } from './state.js';
import { pointInsideTelegraph, distPointToSegment } from './geometry.js';
import { createFighter, stageMult } from './fighter.js';

/**
 * Pure local client-side Tactical Utility AI (Zero AI Token consumption).
 * Supports Normal / Hard / Master difficulty tiers:
 *  - Smart counter-picking enemy teams
 *  - Telegraph + incoming projectile + ground hazard evasion
 *  - Type-effectiveness, ability-immunity, STAB, buff & range utility move scoring
 *  - Tactical switching when severely type-disadvantaged
 *  - Smart Mega Evolution trigger (including lead Pokemon!)
 */

function scoreMatchup(attackerTypes, defenderTypes) {
  let best = 0.5;
  for (const at of attackerTypes) {
    const eff = getEffectiveness(at, defenderTypes);
    if (eff > best) best = eff;
  }
  return best;
}

export function buildEnemyTeam(playerTeam) {
  const diff = getDiffConfig();
  const hasStrong = playerTeam.some((m) => {
    const entry = POKEDEX_MAP.get(m.id);
    return (entry && entry.isLegendary) || !!m.selectedMegaId;
  });

  // Master / Hard prioritize strong Mega + Legendary pools; also include all 46 Mega species!
  const candidateRows = hasStrong || battle.difficulty === 'master'
    ? CURATED.filter((r) => r[10] || MEGA_OPTIONS[r[0]])
    : CURATED;

  const playerTypesFlat = playerTeam.flatMap((m) => m.types || []);
  const pickedIds = [];
  const usedIds = new Set();

  // Score candidates for counter-coverage against player's team
  const scored = candidateRows.map((row) => {
    const id = row[0];
    const types = row[4];
    const totalStat = row[5] + row[6] + row[7] + row[8];
    let counterScore = 0;
    for (const pm of playerTeam) {
      const off = scoreMatchup(types, pm.types);
      const def = scoreMatchup(pm.types, types);
      counterScore += (off >= 2 ? 2.2 : off > 1 ? 1.1 : 0) - (def >= 2 ? 1.5 : 0);
    }
    const megaBonus = MEGA_OPTIONS[id] ? 1.2 : 0;
    const statBonus = (totalStat / 420) * (battle.difficulty === 'master' ? 1.6 : 0.8);
    const noise = Math.random() * (3.2 - diff.counterPickRatio * 2.4);
    return { row, score: counterScore * diff.counterPickRatio + megaBonus + statBonus + noise };
  }).sort((a, b) => b.score - a.score);

  // Guarantee at least 1 Mega-capable Pokemon on enemy team for exciting Mega showdowns!
  const megaFirst = scored.find((s) => MEGA_OPTIONS[s.row[0]]);
  if (megaFirst) {
    pickedIds.push(megaFirst.row[0]);
    usedIds.add(megaFirst.row[0]);
  }

  for (const item of scored) {
    if (pickedIds.length >= 3) break;
    const id = item.row[0];
    if (usedIds.has(id)) continue;
    // Slight preference for avoiding exact duplicate of player's active types only to keep variety
    pickedIds.push(id);
    usedIds.add(id);
  }

  // Shuffle order slightly on non-master so lead isn't always identical
  if (battle.difficulty !== 'master' && playerTypesFlat.length) {
    pickedIds.sort(() => Math.random() - 0.5);
  }

  const itemPool = [
    'leftovers', 'life-orb', 'focus-sash', 'choice-band',
    'assault-vest', 'expert-belt', 'sitrus-berry', 'shell-bell', 'weakness-policy',
  ];

  return pickedIds.map((id) => {
    let item = itemPool[Math.floor(Math.random() * itemPool.length)];
    if (id === 484) item = 'lustrous-globe';
    else if (id === 483) item = 'adamant-crystal';
    else if (id === 487) item = 'griseous-core';
    else if (id === 888) item = 'rusted-sword';
    else if (id === 889) item = 'rusted-shield';
    else if (id === 382) item = 'blue-orb';
    else if (id === 383) item = 'red-orb';
    else if (id === 25) item = 'light-ball';

    const megaList = MEGA_OPTIONS[id];
    const formKey = megaList
      ? megaList[Math.floor(Math.random() * megaList.length)].id
      : 'base';

    return createFighter({ id, formKey, item }, false);
  });
}

function isMoveImmuneByAbility(moveType, defender) {
  if (moveType === '地面' && defender.ability === '飄浮') return true;
  if (moveType === '水' && defender.ability === '儲水') return true;
  if (moveType === '火' && defender.ability === '引火') return true;
  if (moveType === '電' && defender.ability === '避雷針') return true;
  return false;
}

function computeMoveUtility(e, p, mv, dist, diff) {
  if (mv.curCd > 0) return -999;

  // Hard / Master AI respects immunity abilities & 0x type immunities
  const smartAwareness = diff.id !== 'normal';
  if (mv.cat !== 'buff') {
    const eff = mv.sigFx === 'coreenforcer_mega' ? Math.max(1, getEffectiveness(mv.type, p.types)) : getEffectiveness(mv.type, p.types);
    if (smartAwareness && (eff === 0 || isMoveImmuneByAbility(mv.type, p))) {
      return -120;
    }
  }

  // Buff / Debuff logic
  if (mv.cat === 'buff') {
    if (e.stages.atk >= 3 && e.hp > e.maxHp * 0.65) return -30;
    if (e.hp < e.maxHp * 0.30) return -15;
    // Great to buff when player is far or cooling down
    let score = 44 + (dist > 260 ? 22 : -10) + (e.stages.atk === 0 ? 18 : 0);
    if (mv.sigFx === 'geomancy') score += 35;
    return score;
  }

  if (mv.cat === 'debuff') {
    if (p.ability === '恆淨之軀' || p.ability === '魔法鏡') return smartAwareness ? -100 : 10;
    if (p.stages.atk <= -2) return -15;
    return dist <= 340 ? 48 : 18;
  }

  // Range feasibility check
  const maxRanges = {
    melee: 215,
    cone: 265,
    nova: 255,
    sweep: 390,
    dash: 430,
    leap: 450,
    trap: 360,
    vortex: 440,
    chain: 470,
    aoe: 560,
    meteor: 640,
    beam: 760,
    ranged: 720,
    barrage: 620,
    boomerang: 520,
    homing: 740,
    teleport: 660,
  };
  const maxR = maxRanges[mv.cat] || 520;
  if (dist > maxR) return -60;

  const eff = getEffectiveness(mv.type, p.types);
  const stab = e.types.includes(mv.type) ? (e.ability === '適應力' ? 1.65 : 1.3) : 1.0;
  const effScore = smartAwareness ? eff : (0.65 + eff * 0.35);

  let score = (mv.power || 75) * effScore * stab * 0.55;

  // Signature move bonus
  if (mv.sigFx) score += 28;

  // Range synergy bonus
  if ((mv.cat === 'melee' || mv.cat === 'cone' || mv.cat === 'nova') && dist < 190) score += 26;
  if ((mv.cat === 'dash' || mv.cat === 'leap' || mv.cat === 'teleport') && dist > 230 && dist < 440) score += 22;
  if ((mv.cat === 'homing' || mv.cat === 'beam' || mv.cat === 'aoe') && dist > 260) score += 16;

  // Finish off low-HP player aggressively
  if (p.hp < p.maxHp * 0.28 && eff >= 1) score += 25;

  // Slight organic randomness so AI isn't robotic
  score += Math.random() * (diff.id === 'master' ? 10 : diff.id === 'hard' ? 18 : 30);
  return score;
}

function computeThreatAvoidance(e, p, diff) {
  let vx = 0;
  let vy = 0;
  let inDanger = false;

  // 1. Telegraph danger zones (circles, rings, lines, cones, polylines)
  for (const tg of battle.telegraphs) {
    if (tg.owner !== p) continue;
    if (!pointInsideTelegraph(e.x, e.y, tg)) continue;
    inDanger = true;
    const urgency = 1.6 + Math.min(1.4, tg.t / Math.max(0.1, tg.dur));

    if (tg.shape === 'line') {
      // Dodge perpendicular to the beam/line
      const ldx = tg.x2 - tg.x1;
      const ldy = tg.y2 - tg.y1;
      const llen = Math.hypot(ldx, ldy) || 1;
      const nx = -ldy / llen;
      const ny = ldx / llen;
      const side = (e.x - tg.x1) * nx + (e.y - tg.y1) * ny >= 0 ? 1 : -1;
      vx += nx * side * 2.4 * urgency;
      vy += ny * side * 2.4 * urgency;
    } else if (tg.shape === 'ring') {
      const cx = tg.x ?? 500;
      const cy = tg.y ?? 260;
      const dx = e.x - cx;
      const dy = e.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const dir = d < ((tg.innerR || 0) + tg.r) * 0.48 ? -1 : 1;
      vx += (dx / d) * dir * 2.3 * urgency;
      vy += (dy / d) * dir * 2.3 * urgency;
    } else {
      const pts = tg.points || tg.pts;
      const firstPt = Array.isArray(pts) && pts.length ? pts[0] : null;
      const cx = tg.x !== undefined ? tg.x : (firstPt ? (Array.isArray(firstPt) ? firstPt[0] : firstPt.x) : 500);
      const cy = tg.y !== undefined ? tg.y : (firstPt ? (Array.isArray(firstPt) ? firstPt[1] : firstPt.y) : 260);
      const dx = e.x - cx;
      const dy = e.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      vx += (dx / d) * 2.2 * urgency;
      vy += (dy / d) * 2.2 * urgency;
    }
  }

  // 2. Incoming projectile prediction (Hard & Master)
  if (diff.projectileDodge) {
    for (const pr of battle.projectiles) {
      if (pr.owner !== p) continue;
      const pSpd = Math.hypot(pr.vx, pr.vy);
      if (pSpd < 20) continue;
      // Predict line segment over next 0.55s
      const fx = pr.x + pr.vx * 0.55;
      const fy = pr.y + pr.vy * 0.55;
      const distToPath = distPointToSegment(e.x, e.y, pr.x, pr.y, fx, fy);
      if (distToPath <= pr.r + FIGHTER_RADIUS + 46) {
        inDanger = true;
        const nx = -pr.vy / pSpd;
        const ny = pr.vx / pSpd;
        const side = (e.x - pr.x) * nx + (e.y - pr.y) * ny >= 0 ? 1 : -1;
        vx += nx * side * 2.4 * diff.dodgeReaction;
        vy += ny * side * 2.4 * diff.dodgeReaction;
      }
    }
  }

  // 3. Ground hazards (vortex & traps owned by player)
  for (const hz of battle.hazards) {
    if (!hz.isPlayerOwned) continue;
    const dx = e.x - hz.x;
    const dy = e.y - hz.y;
    const d = Math.hypot(dx, dy) || 1;
    const safeR = (hz.r || hz.triggerR || 60) + FIGHTER_RADIUS + 26;
    if (d < safeR) {
      inDanger = true;
      vx += (dx / d) * 1.9;
      vy += (dy / d) * 1.9;
    }
  }

  // 4. Soft wall avoidance so AI doesn't pin itself in corners
  const margin = 85;
  if (e.x < margin) vx += (margin - e.x) / margin * 1.3;
  if (e.x > ARENA_W - margin) vx -= (e.x - (ARENA_W - margin)) / margin * 1.3;
  if (e.y < margin) vy += (margin - e.y) / margin * 1.3;
  if (e.y > ARENA_H - margin) vy -= (e.y - (ARENA_H - margin)) / margin * 1.3;

  return { vx, vy, inDanger };
}

function evaluateEnemySwitch(e, p, diff) {
  if (!diff.tacticalSwitch || battle.enemySwitchCd > 0) return -1;
  if (e.actionLock > 0 || e.dashTimer > 0) return -1;

  const bench = battle.enemyTeam
    .map((mon, idx) => ({ mon, idx }))
    .filter(({ mon, idx }) => idx !== battle.eIdx && mon.hp > mon.maxHp * 0.35);
  if (!bench.length) return -1;

  // Evaluate current disadvantage
  const pThreatOnE = scoreMatchup(p.types, e.types);
  const eThreatOnP = scoreMatchup(e.types, p.types);
  const regenPivot = e.ability === '再生力' && e.hp < e.maxHp * 0.48 && e.hp > e.maxHp * 0.12;
  const badMatchup = pThreatOnE >= 2 && eThreatOnP <= 1 && e.hp > e.maxHp * 0.25;

  if (!regenPivot && !badMatchup) return -1;

  let bestIdx = -1;
  let bestGain = 0.75;
  for (const { mon, idx } of bench) {
    const incoming = scoreMatchup(p.types, mon.types);
    const outgoing = scoreMatchup(mon.types, p.types);
    const gain = (outgoing - eThreatOnP) + (pThreatOnE - incoming) * 1.15 + (regenPivot ? 0.8 : 0);
    if (gain > bestGain) {
      bestGain = gain;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export function stepEnemyAI(e, p, dt, hooks) {
  const diff = getDiffConfig();
  e.enterElapsed = (e.enterElapsed || 0) + dt;
  battle.enemySwitchCd = Math.max(0, (battle.enemySwitchCd || 0) - dt);

  if (e.actionLock > 0) return;

  // 1. Check Mega Evolution trigger (once per side per match; Zygarde must be in 100% Complete Forme!)
  if (
    !battle.enemyMegaUsed &&
    e.selectedMegaId &&
    !e.megaDone &&
    !battle.cinematicLock &&
    (e.id !== 718 || e.zygardeTransformed) &&
    e.hp > 0 &&
    e.enterElapsed >= 2.2
  ) {
    const hpRatio = e.hp / e.maxHp;
    const playerMegaed = p && p.megaActive;
    const shouldMega =
      hpRatio <= diff.megaThresholdHp ||
      (playerMegaed && e.enterElapsed >= 3.0) ||
      (diff.id === 'master' && e.enterElapsed >= 4.2);

    if (shouldMega) {
      if (Math.random() < diff.megaChance) {
        hooks.performMegaEvolution(e);
        return;
      } else {
        // Defer slightly instead of spamming Math.random every frame
        e.enterElapsed = 0.5;
      }
    }
  }

  // 2. Dash physics
  if (e.dashTimer > 0) {
    e.dashTimer -= dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    return;
  }

  // 3. Movement & Evasion
  const dx = p.x - e.x;
  const dy = p.y - e.y;
  const dist = Math.hypot(dx, dy) || 1;

  e.aiSwitchTimer -= dt;
  if (e.aiSwitchTimer <= 0) {
    e.aiSwitchTimer = 0.85 + Math.random() * 1.25;
    e.aiStrafeDir = Math.random() < 0.5 ? 1 : -1;
  }

  const threat = computeThreatAvoidance(e, p, diff);
  let moveX = threat.vx;
  let moveY = threat.vy;

  if (!threat.inDanger) {
    // Dynamic spacing based on Pokemon's move kit & ready melee cooldowns
    const readyMelee = e.moves.some((m) => m.curCd <= 0.2 && (m.cat === 'melee' || m.cat === 'cone' || m.cat === 'nova'));
    const targetDist = readyMelee ? Math.min(e.aiPreferredRange, 185) : e.aiPreferredRange;

    if (dist > targetDist + 55) {
      moveX += (dx / dist) * 1.1;
      moveY += (dy / dist) * 1.1;
    } else if (dist < targetDist - 55) {
      moveX -= (dx / dist) * 0.9;
      moveY -= (dy / dist) * 0.9;
    }
    // Dynamic strafing to dodge player's aim
    const strafeWeight = diff.id === 'master' ? 0.92 : 0.72;
    moveX += (-dy / dist) * e.aiStrafeDir * strafeWeight;
    moveY += (dx / dist) * e.aiStrafeDir * strafeWeight;
  }

  const mLen = Math.hypot(moveX, moveY) || 1;
  let eSpd = (diff.speedBase + e.baseSpd * diff.speedSpdMult) * stageMult(e.stages.spd);
  if (e.item === 'heavy-duty-boots') eSpd *= 1.14;
  if (e.slowTimer > 0) eSpd *= 0.65;
  e.x += (moveX / mLen) * eSpd * dt;
  e.y += (moveY / mLen) * eSpd * dt;
  e.facingX = dx / dist;
  e.facingY = dy / dist;

  // 4. Decision Think Timer (Switch or Attack)
  e.aiThinkTimer -= dt;
  if (e.aiThinkTimer <= 0) {
    e.aiThinkTimer = diff.thinkMin + Math.random() * diff.thinkRand;

    // Check tactical switch first
    const switchTarget = evaluateEnemySwitch(e, p, diff);
    if (switchTarget >= 0) {
      battle.enemySwitchCd = diff.switchCooldown;
      hooks.switchEnemyPokemon(switchTarget);
      return;
    }

    // Utility-based move selection
    let bestIdx = -1;
    let bestScore = -10;
    for (let i = 0; i < e.moves.length; i++) {
      const s = computeMoveUtility(e, p, e.moves[i], dist, diff);
      if (s > bestScore) {
        bestScore = s;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      hooks.triggerMoveExecution(e, p, bestIdx);
    }
  }
}
