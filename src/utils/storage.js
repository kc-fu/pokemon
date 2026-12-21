const TEAM_KEY = 'poke_arena_team_v2';
const DIFF_KEY = 'poke_arena_diff_v2';
const STATS_KEY = 'poke_arena_record_v2';
const BGM_KEY = 'poke_arena_bgm_v1';

export const DEFAULT_TEAM = [
  { id: 25, formKey: 'base', item: 'light-ball' },
  { id: 6, formKey: 'mega-x', item: 'life-orb' },
  { id: 384, formKey: 'mega', item: 'choice-band' },
];

export function loadSavedTeam() {
  try {
    const raw = localStorage.getItem(TEAM_KEY);
    if (!raw) return DEFAULT_TEAM.map((t) => ({ ...t }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.length <= 3) {
      return parsed.map((p) => ({
        id: Number(p.id) || 25,
        formKey: String(p.formKey || 'base'),
        item: String(p.item || ''),
      }));
    }
  } catch (_) {}
  return DEFAULT_TEAM.map((t) => ({ ...t }));
}

export function saveTeam(team) {
  try {
    localStorage.setItem(TEAM_KEY, JSON.stringify(team));
  } catch (_) {}
}

export function loadDifficulty() {
  try {
    const val = localStorage.getItem(DIFF_KEY);
    if (['normal', 'hard', 'master'].includes(val)) return val;
  } catch (_) {}
  return 'hard';
}

export function saveDifficulty(diff) {
  try {
    localStorage.setItem(DIFF_KEY, diff);
  } catch (_) {}
}

export function loadBattleRecord() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        wins: Number(p.wins) || 0,
        losses: Number(p.losses) || 0,
        streak: Number(p.streak) || 0,
        bestStreak: Number(p.bestStreak) || 0,
        masterWins: Number(p.masterWins) || 0,
      };
    }
  } catch (_) {}
  return { wins: 0, losses: 0, streak: 0, bestStreak: 0, masterWins: 0 };
}

export function recordBattleResult(won, difficulty) {
  const rec = loadBattleRecord();
  if (won) {
    rec.wins += 1;
    rec.streak += 1;
    rec.bestStreak = Math.max(rec.bestStreak, rec.streak);
    if (difficulty === 'master') rec.masterWins += 1;
  } else {
    rec.losses += 1;
    rec.streak = 0;
  }
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(rec));
  } catch (_) {}
  return rec;
}

export function loadBgmEnabled() {
  try {
    const val = localStorage.getItem(BGM_KEY);
    if (val === 'false' || val === '0') return false;
  } catch (_) {}
  return true;
}

export function saveBgmEnabled(enabled) {
  try {
    localStorage.setItem(BGM_KEY, enabled ? '1' : '0');
  } catch (_) {}
}
