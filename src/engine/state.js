import { loadDifficulty } from '../utils/storage.js';

export const ARENA_W = 1000;
export const ARENA_H = 520;
export const FIGHTER_RADIUS = 42;
export const MOVE_KEYS = ['i', 'o', 'k', 'l'];
export const MOVE_KEY_LABELS = ['I', 'O', 'K', 'L'];
export const SWITCH_KEYS = ['8', '9', '0'];

export const DIFFICULTY_CONFIG = {
  normal: {
    id: 'normal',
    label: '普通',
    badge: 'STANDARD',
    desc: '適合暖身熟悉走位與招式前搖，敵方基礎反應與閃避。',
    color: 'emerald',
    speedBase: 215,
    speedSpdMult: 0.80,
    thinkMin: 0.72,
    thinkRand: 0.45,
    dodgeReaction: 0.68,
    projectileDodge: false,
    leadAimFactor: 0.25,
    tacticalSwitch: false,
    switchCooldown: 99,
    enemyAtkMult: 0.96,
    enemyHpMult: 0.98,
    megaThresholdHp: 0.55,
    megaChance: 0.75,
    counterPickRatio: 0.25,
  },
  hard: {
    id: 'hard',
    label: '困難',
    badge: 'VETERAN',
    desc: '進階戰術 AI：屬性剋制選招、預判走位、主動閃躲彈道與戰術輪轉。',
    color: 'amber',
    speedBase: 245,
    speedSpdMult: 0.90,
    thinkMin: 0.42,
    thinkRand: 0.28,
    dodgeReaction: 0.90,
    projectileDodge: true,
    leadAimFactor: 0.62,
    tacticalSwitch: true,
    switchCooldown: 7.5,
    enemyAtkMult: 1.05,
    enemyHpMult: 1.06,
    megaThresholdHp: 0.78,
    megaChance: 0.95,
    counterPickRatio: 0.55,
  },
  master: {
    id: 'master',
    label: '大師挑戰',
    badge: 'CHAMPION',
    desc: '極限本地 AI：冠軍級配隊反制、精準彈道閃避、連招壓迫與關鍵換人，全程零 AI Token。',
    color: 'rose',
    speedBase: 262,
    speedSpdMult: 0.96,
    thinkMin: 0.26,
    thinkRand: 0.18,
    dodgeReaction: 1.0,
    projectileDodge: true,
    leadAimFactor: 0.88,
    tacticalSwitch: true,
    switchCooldown: 5.0,
    enemyAtkMult: 1.14,
    enemyHpMult: 1.15,
    megaThresholdHp: 0.92,
    megaChance: 1.0,
    counterPickRatio: 0.85,
  },
};

export const battle = {
  active: false,
  paused: false,
  cinematicLock: false, // Full-screen Mega Evolution cutscene lock: freezes simulation & all inputs
  difficulty: loadDifficulty(),
  playerTeam: [],
  enemyTeam: [],
  pIdx: 0,
  eIdx: 0,
  playerMegaUsed: false,
  enemyMegaUsed: false,
  projectiles: [],
  effects: [],
  telegraphs: [],
  beams: [],
  hazards: [],
  sequences: [],
  keys: {},
  touchDirs: { w: false, a: false, s: false, d: false },
  joystick: { active: false, pointerId: null, dx: 0, dy: 0 },
  enemySwitchCd: 3.0,
  secretHoldG: 0,
  godArceusSummoned: false,
  rafId: null,
  lastTime: 0,
  shakeTimer: 0,
  stats: {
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
  },
};

export function getPlayer() {
  return battle.playerTeam[battle.pIdx];
}

export function getEnemy() {
  return battle.enemyTeam[battle.eIdx];
}

export function getDiffConfig() {
  return DIFFICULTY_CONFIG[battle.difficulty] || DIFFICULTY_CONFIG.hard;
}

export function isInputBlocked() {
  return !battle.active || battle.paused || battle.cinematicLock;
}
