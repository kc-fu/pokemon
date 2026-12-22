import { TYPE_COLORS } from '../data/types.js';
import { playSFX } from '../audio/sfx.js';
import { ARENA_W, ARENA_H, FIGHTER_RADIUS, battle, getPlayer, getEnemy } from './state.js';
import { hitCircle, hitLine, hitPolyline, hitCone, hitRing } from './geometry.js';
import { setBattleLog, spawnFloatingText, triggerArenaShake } from './renderer.js';

let applyDamageFn = null;
let updateHUDFn = null;
let adaptGodArceusOffenseFn = null;
export function registerSkillCallbacks({ applyDamage, updateHUD, adaptGodArceusOffense }) {
  applyDamageFn = applyDamage;
  updateHUDFn = updateHUD;
  if (adaptGodArceusOffense) adaptGodArceusOffenseFn = adaptGodArceusOffense;
}
function applyDamage(attacker, defender, move, dmgScale = 1) {
  if (applyDamageFn) applyDamageFn(attacker, defender, move, dmgScale);
}
function updateHUD() {
  if (updateHUDFn) updateHUDFn();
}
function adaptGodArceusOffense(attacker, defender) {
  if (adaptGodArceusOffenseFn) adaptGodArceusOffenseFn(attacker, defender);
}

export function spawnRingBurst(x, y, color, maxR = 90) {
    battle.effects.push({ kind:'ring', x, y, color, maxR, r: 10, t: 0, dur: 0.45 });
    for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
        const spd = 90 + Math.random() * 140;
        battle.effects.push({ kind:'spark', x, y, vx: Math.cos(ang)*spd, vy: Math.sin(ang)*spd, color, size: 3 + Math.random()*3, t:0, dur: 0.38 });
    }
}

export function spawnTelegraph(cfg) {
    const tg = { t: 0, fired: false, ...cfg };
    battle.telegraphs.push(tg);
    return tg;
}

export function spawnBeam(x1, y1, x2, y2, width, color, dur = 0.35, coreColor = '#ffffff') {
    battle.beams.push({ x1, y1, x2, y2, width, color, coreColor, t: 0, dur });
}

export function spawnBurstAt(x, y, color, count = 16, speed = 170) {
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = (0.35 + Math.random() * 0.75) * speed;
        battle.effects.push({ kind:'spark', x, y, vx: Math.cos(ang)*sp, vy: Math.sin(ang)*sp, color, size: 3 + Math.random()*4, t:0, dur: 0.3 + Math.random()*0.22 });
    }
}

export function triggerMoveExecution(attacker, defender, moveIdx) {
    if (!battle.active || battle.paused || battle.cinematicLock || !attacker || attacker.hp <= 0) return;
    if (attacker.actionLock > 0) return;
    const mv = attacker.moves[moveIdx];
    if (!mv || mv.curCd > 0) return;
    // 防護規則：基格爾德特招「核心懲罰者」只能在 100% 完全體或 Mega 型態使用
    if (attacker.id === 718 && mv.sigFx === 'coreenforcer' && !attacker.zygardeTransformed && !attacker.megaActive) return;
    if (attacker.id === 718 && mv.sigFx === 'coreenforcer_mega' && !attacker.megaActive) return;

    const cdMult = (defender && defender.ability === '壓迫感') ? 1.12 : 1.0;
    mv.curCd = mv.cd * cdMult;
    if (battle.stats) {
        if (attacker.isPlayer) battle.stats.playerMoves++;
        else battle.stats.enemyMoves++;
    }

    // 變幻自如特性
    if (attacker.ability === '變幻自如' && attacker.types[0] !== mv.type) {
        attacker.types = [mv.type];
        spawnFloatingText(attacker.x, attacker.y - 38, `變幻自如：${mv.type}`, TYPE_COLORS[mv.type], 13);
    }

    // 神獸專屬特招：全數改在 2D 戰場即時演出（含動態移動＋前搖範圍預警）
    if (mv.sigFx) {
        executeLegendarySpecial(attacker, defender, mv);
        return;
    }
    executeRegularMove(attacker, defender, mv);
}

// 一般寶可夢 11 種攻擊方式（參考原作動畫/遊戲特效＋前搖範圍＋施法移動）
export function executeRegularMove(attacker, defender, mv) {
    const dx = defender.x - attacker.x;
    const dy = defender.y - attacker.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const angle = Math.atan2(dy, dx);
    attacker.facingX = ux; attacker.facingY = uy;
    const color = TYPE_COLORS[mv.type] || '#38bdf8';

    if (mv.cat === 'melee') {
        // 近戰斬擊：短暫墊步＋跟隨施法者的扇形弧光前搖 → 揮斬
        const tx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x + ux * 68));
        const ty = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y + uy * 68));
        spawnTelegraph({
            owner: attacker, followOwner: true, shape: 'cone', x: attacker.x, y: attacker.y, angle, spread: 0.92, range: 120,
            color, dur: 0.24, onFire: (tg) => {
                playSFX('melee', mv.type);
                const ox = tg.x, oy = tg.y;
                battle.effects.push({ kind:'slash', x: ox + ux * 42, y: oy + uy * 42, angle, color, t:0, dur: 0.30 });
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitCone(liveTarget, ox, oy, angle, 0.92, 120)) applyDamage(attacker, liveTarget, mv, 1.0);
            }
        });
        attacker.actionLock = 0.26;
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.28, sx: attacker.x, sy: attacker.y, tx, ty,
            update(s, dt) {
                const p = Math.min(1, s.t / s.dur);
                attacker.x = s.sx + (s.tx - s.sx) * p;
                attacker.y = s.sy + (s.ty - s.sy) * p;
                attacker.rot = ux * 0.22 * Math.sin(p * Math.PI);
                if (p >= 1) attacker.rot = 0;
            }
        });
        setBattleLog(`${attacker.displayName} 突進施放【${mv.name}】！`);
    } else if (mv.cat === 'ranged') {
        playSFX('ranged', mv.type);
        const shape = mv.type === '水' ? 'bubble' : mv.type === '火' ? 'flame' : mv.type === '草' ? 'leaf' : mv.type === '電' ? 'bolt' : mv.type === '幽靈' ? 'orb' : mv.type === '岩石' ? 'rock' : 'orb';
        battle.projectiles.push({
            owner: attacker, target: defender, move: mv, shape,
            x: attacker.x + ux * 36, y: attacker.y + uy * 36,
            vx: ux * 540, vy: uy * 540, r: 19, color, life: 2.3
        });
        // 射擊微幅後座力
        attacker.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x - ux * 16));
        attacker.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y - uy * 16));
        setBattleLog(`${attacker.displayName} 發射【${mv.name}】！`);
    } else if (mv.cat === 'barrage') {
        // 高速連射：邊橫移邊發射 3～4 枚屬性連彈
        const count = 3;
        const strafeSign = Math.random() < 0.5 ? 1 : -1;
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.48, fired: 0,
            update(s, dt) {
                const nx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x - uy * strafeSign * 145 * dt));
                const ny = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y + ux * strafeSign * 145 * dt));
                attacker.x = nx; attacker.y = ny;
                const expect = Math.min(count, Math.floor(s.t / 0.13) + 1);
                while (s.fired < expect) {
                    s.fired++;
                    playSFX('barrage', mv.type);
                    const curDx = defender.x - attacker.x, curDy = defender.y - attacker.y;
                    const baseAng = Math.atan2(curDy, curDx) + (s.fired - 2) * 0.08;
                    battle.projectiles.push({
                        owner: attacker, target: defender, move: mv, shape: 'shuriken',
                        x: attacker.x + Math.cos(baseAng) * 32, y: attacker.y + Math.sin(baseAng) * 32,
                        vx: Math.cos(baseAng) * 630, vy: Math.sin(baseAng) * 630, r: 12, color, life: 1.8
                    });
                }
            }
        });
        setBattleLog(`${attacker.displayName} 側移連射【${mv.name}】！`);
    } else if (mv.cat === 'dash') {
        // 突進位移：前搖廊道隨施法者即時移動，隨即高速突進穿刺＋殘影
        const offX = ux * 240, offY = uy * 240;
        const tx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x + offX));
        const ty = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y + offY));
        spawnTelegraph({
            owner: attacker, followOwner: true, clampEnd: true, offsetX: offX, offsetY: offY,
            shape: 'line', x1: attacker.x, y1: attacker.y, x2: tx, y2: ty, width: 54,
            color, dur: 0.22, onFire: (tg) => {
                playSFX('dash', mv.type);
                attacker.dashTimer = 0.22; attacker.invulnTimer = 0.26;
                attacker.vx = ux * 920; attacker.vy = uy * 920;
                for (let i = 0; i < 5; i++) {
                    battle.effects.push({ kind:'ghost', x: tg.x1 + ux * i * 42, y: tg.y1 + uy * i * 42, color, t: 0, dur: 0.30 + i * 0.04 });
                }
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 38)) applyDamage(attacker, liveTarget, mv, 0.96);
            }
        });
        setBattleLog(`${attacker.displayName} 施展高速突進【${mv.name}】！`);
    } else if (mv.cat === 'aoe') {
        // 大範圍轟炸：先於目標腳下顯示充能警示圓，延遲 0.72s 後爆發
        const cx = defender.x, cy = defender.y;
        const rad = 112;
        playSFX('charge', mv.type, 'aoe');
        attacker.z = 0;
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.50,
            update(s) {
                const p = s.t / s.dur;
                attacker.z = Math.sin(p * Math.PI) * 52;
            }
        });
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: cx, y: cy, r: rad, color, dur: 0.72,
            onFire: () => {
                playSFX('aoe', mv.type);
                spawnRingBurst(cx, cy, color, rad + 22);
                spawnBurstAt(cx, cy, color, 22, 210);
                triggerArenaShake();
                if (hitCircle(defender, cx, cy, rad)) applyDamage(attacker, defender, mv, 1.0);
            }
        });
        setBattleLog(`${attacker.displayName} 蓄力鎖定範圍【${mv.name}】！（注意紅區閃避）`);
    } else if (mv.cat === 'beam') {
        // 蓄力光束：前搖軌道緊跟施法者位置，隨後射出貫穿光束
        playSFX('charge', mv.type, 'beam');
        const offX = ux * 860, offY = uy * 860;
        const ex = attacker.x + offX, ey = attacker.y + offY;
        attacker.actionLock = 0.68;
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.68,
            update(s) {
                attacker.z = Math.sin(Math.min(1, s.t / 0.5) * Math.PI) * 28;
                if (s.t >= 0.68) attacker.z = 0;
            }
        });
        spawnTelegraph({
            owner: attacker, followOwner: true, offsetX: offX, offsetY: offY,
            shape: 'line', x1: attacker.x, y1: attacker.y, x2: ex, y2: ey, width: 62,
            color, dur: 0.56, onFire: (tg) => {
                playSFX('beam', mv.type);
                spawnBeam(tg.x1 + ux * 26, tg.y1 + uy * 26 - attacker.z * 0.6, tg.x2, tg.y2, 44, color, 0.36);
                triggerArenaShake();
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 34)) applyDamage(attacker, liveTarget, mv, 1.02);
            }
        });
        setBattleLog(`${attacker.displayName} 開始聚能【${mv.name}】！`);
    } else if (mv.cat === 'meteor') {
        // 天降群擊：散落 4 個小型圓形前搖區，依序墜落爆炸
        playSFX('charge', mv.type, 'meteor');
        const count = 4;
        for (let i = 0; i < count; i++) {
            const ox = i === 0 ? 0 : (Math.random() - 0.5) * 220;
            const oy = i === 0 ? 0 : (Math.random() - 0.5) * 160;
            const mx = Math.max(70, Math.min(ARENA_W - 70, defender.x + ox));
            const my = Math.max(70, Math.min(ARENA_H - 70, defender.y + oy));
            spawnTelegraph({
                owner: attacker, shape: 'circle', x: mx, y: my, r: 64, color, dur: 0.52 + i * 0.16,
                onFire: () => {
                    playSFX('meteor', mv.type);
                    spawnBeam(mx - 65, my - 240, mx, my, 24, color, 0.24);
                    spawnRingBurst(mx, my, color, 74);
                    if (hitCircle(defender, mx, my, 64)) applyDamage(attacker, defender, mv, 0.52);
                }
            });
        }
        setBattleLog(`${attacker.displayName} 召喚了【${mv.name}】！`);
    } else if (mv.cat === 'leap') {
        // 飛躍猛砸：高高躍起飛往目標地點，落地前顯示圓形前搖砸地！
        const tx = defender.x, ty = defender.y;
        const sx = attacker.x, sy = attacker.y;
        attacker.actionLock = 0.72;
        attacker.invulnTimer = 0.55;
        playSFX('dash', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: tx, y: ty, r: 92, color, dur: 0.62,
            onFire: () => {
                playSFX('leap', mv.type);
                spawnRingBurst(tx, ty, color, 118);
                spawnBurstAt(tx, ty, color, 20, 200);
                triggerArenaShake();
                if (hitCircle(defender, tx, ty, 92)) applyDamage(attacker, defender, mv, 1.0);
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.68,
            update(s) {
                const p = Math.min(1, s.t / 0.62);
                attacker.x = sx + (tx - sx) * p;
                attacker.y = sy + (ty - sy) * p;
                attacker.z = Math.sin(p * Math.PI) * 145;
                attacker.rot = ux * p * Math.PI * 2 * (p < 1 ? 1 : 0);
                if (s.t >= 0.62) { attacker.z = 0; attacker.rot = 0; }
            }
        });
        setBattleLog(`${attacker.displayName} 高躍撲向目標施放【${mv.name}】！`);
    } else if (mv.cat === 'cone') {
        // 扇形掃射：扇形前搖隨施法者即時移動，接著噴出大片屬性波
        playSFX('charge', mv.type, 'cone');
        spawnTelegraph({
            owner: attacker, followOwner: true, shape: 'cone', x: attacker.x, y: attacker.y, angle, spread: 0.52, range: 280,
            color, dur: 0.45, onFire: (tg) => {
                playSFX('cone', mv.type);
                for (let i = -3; i <= 3; i++) {
                    const a = angle + i * 0.14;
                    spawnBeam(tg.x + Math.cos(a) * 28, tg.y + Math.sin(a) * 28, tg.x + Math.cos(a) * 280, tg.y + Math.sin(a) * 280, 18, color, 0.28);
                }
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitCone(liveTarget, tg.x, tg.y, angle, 0.52, 280)) applyDamage(attacker, liveTarget, mv, 0.96);
            }
        });
        setBattleLog(`${attacker.displayName} 蓄積前方扇形能量【${mv.name}】！`);
    } else if (mv.cat === 'buff') {
        playSFX('buff', mv.type);
        attacker.stages.atk = Math.min(4, attacker.stages.atk + 1);
        attacker.stages.def = Math.min(4, attacker.stages.def + 1);
        attacker.stages.spd = Math.min(4, attacker.stages.spd + 1);
        const heal = Math.round(attacker.maxHp * 0.16);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
        battle.effects.push({ kind:'orbitBuff', x: attacker.x, y: attacker.y, owner: attacker, color:'#facc15', t:0, dur: 0.95 });
        spawnFloatingText(attacker.x, attacker.y - 28, `全能力↑ +${heal}`, '#facc15', 15);
        setBattleLog(`${attacker.displayName} 使出【${mv.name}】強化自身！`);
        updateHUD();
    } else if (mv.cat === 'debuff') {
        playSFX('debuff', mv.type);
        const cx = defender.x, cy = defender.y;
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: cx, y: cy, r: 95, color:'#c084fc', dur: 0.36,
            onFire: () => {
                battle.effects.push({ kind:'debuffRing', x: cx, y: cy, color:'#c084fc', t:0, dur: 0.65 });
                if (hitCircle(defender, cx, cy, 95)) {
                    if (defender.ability === '恆淨之軀') {
                        spawnFloatingText(defender.x, defender.y, '恆淨之軀：免疫!', '#cbd5e1', 14);
                    } else if (defender.ability === '魔法鏡') {
                        attacker.stages.atk = Math.max(-4, attacker.stages.atk - 1);
                        spawnFloatingText(defender.x, defender.y, '魔法鏡：反彈削弱!', '#f472b6', 14);
                    } else {
                        defender.stages.atk = Math.max(-4, defender.stages.atk - 1);
                        defender.stages.def = Math.max(-4, defender.stages.def - 1);
                        defender.slowTimer = 3.2;
                        spawnFloatingText(defender.x, defender.y - 24, '攻防↓・減速!', '#d8b4fe', 15);
                    }
                }
            }
        });
        setBattleLog(`${attacker.displayName} 施放減益【${mv.name}】！`);
        updateHUD();
    } else if (mv.cat === 'boomerang') {
        // 迴旋折返：飛出後減速折返向施法者，去程與回程各自判定一次傷害！
        playSFX('boomerang', mv.type);
        battle.projectiles.push({
            owner: attacker, target: defender, move: mv, mode: 'boomerang', shape: 'boomerang',
            x: attacker.x + ux * 34, y: attacker.y + uy * 34,
            vx: ux * 700, vy: uy * 700, r: 22, color, life: 1.75,
            age: 0, outTime: 0.44, returning: false, hitOut: false, hitBack: false
        });
        setBattleLog(`${attacker.displayName} 投出迴旋攻擊【${mv.name}】！`);
    } else if (mv.cat === 'homing') {
        // 追蹤導彈：一次發射 3 枚會轉彎追蹤對手的能量彈
        playSFX('homing', mv.type);
        const spreads = [-0.58, 0, 0.58];
        spreads.forEach(offset => {
            const a = angle + offset;
            battle.projectiles.push({
                owner: attacker, target: defender, move: mv, mode: 'homing', shape: 'homing',
                x: attacker.x + Math.cos(a) * 32, y: attacker.y + Math.sin(a) * 32,
                vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, r: 14, color, life: 2.1,
                age: 0, turnRate: 5.2, dmgScale: 0.42
            });
        });
        setBattleLog(`${attacker.displayName} 釋放追蹤彈【${mv.name}】！`);
    } else if (mv.cat === 'nova') {
        // 環形震波：蓄力跳起並在周圍張開跟隨施法者的空心環形前搖，內圈與遠處皆可躲避
        const innerR = 44, outerR = 208;
        playSFX('charge', mv.type, 'nova');
        attacker.actionLock = 0.6;
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.58,
            update(s) {
                const p = Math.min(1, s.t / 0.56);
                attacker.z = Math.sin(p * Math.PI) * 48;
                if (p >= 1) attacker.z = 0;
            }
        });
        spawnTelegraph({
            owner: attacker, followOwner: true, shape: 'ring', x: attacker.x, y: attacker.y, innerR, r: outerR, color, dur: 0.56,
            onFire: (tg) => {
                playSFX('nova', mv.type);
                triggerArenaShake();
                battle.effects.push({ kind:'novaWave', x: tg.x, y: tg.y, innerR, maxR: outerR, color, t: 0, dur: 0.42 });
                spawnBurstAt(tg.x, tg.y, color, 20, 230);
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitRing(liveTarget, tg.x, tg.y, innerR, outerR)) {
                    applyDamage(attacker, liveTarget, mv, 1.0);
                }
            }
        });
        setBattleLog(`${attacker.displayName} 蓄力擴散環形震波【${mv.name}】！`);
    } else if (mv.cat === 'vortex') {
        // 漩渦牽引：圓形前搖後生成持續 2.5 秒的漩渦，將對手拉向中心並持續造成傷害
        const cx = defender.x, cy = defender.y;
        playSFX('charge', mv.type, 'vortex');
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: cx, y: cy, r: 120, color, dur: 0.48,
            onFire: () => {
                playSFX('vortex', mv.type);
                spawnRingBurst(cx, cy, color, 118);
                battle.hazards.push({
                    kind: 'vortex',
                    owner: attacker,
                    isPlayerOwned: attacker.isPlayer,
                    move: mv,
                    x: cx, y: cy, r: 120,
                    color, t: 0, dur: 2.5, tickTimer: 0.05
                });
            }
        });
        setBattleLog(`${attacker.displayName} 召來持續漩渦【${mv.name}】！`);
    } else if (mv.cat === 'chain') {
        // 閃電連鎖：沿折線顯示鋸齒警示軌跡，瞬間竄出連鎖電弧並減速對手
        playSFX('charge', mv.type, 'chain');
        const pts = [[attacker.x, attacker.y]];
        const segs = 5;
        const reach = Math.min(480, dist + 90);
        for (let i = 1; i <= segs; i++) {
            const frac = i / segs;
            const jitter = i === segs ? 0 : (Math.random() - 0.5) * 66;
            pts.push([
                Math.max(40, Math.min(ARENA_W - 40, attacker.x + ux * reach * frac - uy * jitter)),
                Math.max(40, Math.min(ARENA_H - 40, attacker.y + uy * reach * frac + ux * jitter))
            ]);
        }
        spawnTelegraph({
            owner: attacker, followOwner: true, lastOwnerX: attacker.x, lastOwnerY: attacker.y,
            shape: 'polyline', points: pts, width: 34, color, dur: 0.36,
            onFire: (tg) => {
                playSFX('chain', mv.type);
                const livePts = tg.points;
                for (let i = 0; i < livePts.length - 1; i++) {
                    spawnBeam(livePts[i][0], livePts[i][1], livePts[i+1][0], livePts[i+1][1], 18, color, 0.24, '#fefce8');
                    spawnBurstAt(livePts[i+1][0], livePts[i+1][1], color, 5, 130);
                }
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitPolyline(liveTarget, livePts, 24)) {
                    applyDamage(attacker, liveTarget, mv, 0.96);
                    liveTarget.slowTimer = Math.max(liveTarget.slowTimer, 1.8);
                    spawnFloatingText(liveTarget.x, liveTarget.y - 22, '連鎖麻痺減速!', color, 13);
                }
            }
        });
        setBattleLog(`${attacker.displayName} 鎖定折線釋放【${mv.name}】！`);
    } else if (mv.cat === 'teleport') {
        // 瞬移奇襲：短暫隱身瞬移至目標身後，顯示落點警示圈後立即奇襲斬擊
        const tx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, defender.x + ux * 92));
        const ty = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, defender.y + uy * 92));
        playSFX('teleport', mv.type);
        spawnBurstAt(attacker.x, attacker.y, color, 14, 150);
        attacker.alpha = 0;
        attacker.invulnTimer = 0.32;
        attacker.actionLock = 0.56;
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: tx, y: ty, r: 96, color, dur: 0.34,
            onFire: () => {
                playSFX('melee', mv.type);
                attacker.x = tx; attacker.y = ty; attacker.alpha = 1;
                attacker.facingX = -ux; attacker.facingY = -uy;
                const slashAng = Math.atan2(defender.y - ty, defender.x - tx);
                battle.effects.push({ kind:'slash', x: tx + Math.cos(slashAng) * 34, y: ty + Math.sin(slashAng) * 34, angle: slashAng, color, t: 0, dur: 0.32 });
                spawnRingBurst(tx, ty, color, 92);
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitCircle(liveTarget, tx, ty, 96)) {
                    applyDamage(attacker, liveTarget, mv, 0.98);
                }
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.42,
            update(s) {
                if (s.t >= 0.28) {
                    attacker.x = tx; attacker.y = ty; attacker.alpha = 1;
                }
            }
        });
        setBattleLog(`${attacker.displayName} 瞬移繞背發動【${mv.name}】！`);
    } else if (mv.cat === 'sweep') {
        // 橫掃光束：扇形預警後，發射會橫掃 82° 的高能雷射
        const dir = Math.random() < 0.5 ? 1 : -1;
        const halfArc = 0.72;
        const range = 360;
        const startAng = angle - halfArc * dir;
        const endAng = angle + halfArc * dir;
        attacker.actionLock = 1.05;
        playSFX('charge', mv.type, 'sweep');
        spawnTelegraph({
            owner: attacker, followOwner: true, shape: 'cone', x: attacker.x, y: attacker.y, angle, spread: halfArc, range, color, dur: 0.48,
            onFire: () => {
                playSFX('sweep', mv.type);
                triggerArenaShake();
                battle.sequences.push({
                    attacker, defender, move: mv, t: 0, dur: 0.54, hitCooldown: 0, hitsLeft: 2,
                    update(s, dt) {
                        const p = Math.min(1, s.t / s.dur);
                        const curA = startAng + (endAng - startAng) * p;
                        const ox = attacker.x + Math.cos(curA) * 28;
                        const oy = attacker.y + Math.sin(curA) * 28;
                        const ex = attacker.x + Math.cos(curA) * range;
                        const ey = attacker.y + Math.sin(curA) * range;
                        attacker.facingX = Math.cos(curA);
                        spawnBeam(ox, oy, ex, ey, 28, color, 0.08);
                        s.hitCooldown -= dt;
                        const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                        if (s.hitsLeft > 0 && s.hitCooldown <= 0 && liveTarget && hitLine(liveTarget, ox, oy, ex, ey, 22)) {
                            s.hitsLeft--;
                            s.hitCooldown = 0.24;
                            applyDamage(attacker, liveTarget, mv, 0.58);
                        }
                    }
                });
            }
        });
        setBattleLog(`${attacker.displayName} 蓄力橫掃戰場【${mv.name}】！`);
    } else if (mv.cat === 'trap') {
        // 設置陷阱：後跳投擲 3 顆屬性地雷，武裝完成後停留 9 秒等待對手觸發
        playSFX('trap', mv.type);
        attacker.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x - ux * 55));
        attacker.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y - uy * 55));
        const offsets = [-0.45, 0, 0.45];
        const throwDist = Math.min(270, Math.max(110, dist - 20));
        offsets.forEach((offAng, idx) => {
            const a = angle + offAng;
            const mx = Math.max(60, Math.min(ARENA_W - 60, attacker.x + Math.cos(a) * (throwDist + idx * 14)));
            const my = Math.max(60, Math.min(ARENA_H - 60, attacker.y + Math.sin(a) * (throwDist + idx * 14)));
            spawnTelegraph({
                owner: attacker, shape: 'circle', x: mx, y: my, r: 44, color, dur: 0.50 + idx * 0.08,
                onFire: () => {
                    const mineList = battle.hazards.filter(h => h.kind === 'trap' && h.isPlayerOwned === attacker.isPlayer);
                    if (mineList.length >= 5) {
                        const oldIdx = battle.hazards.indexOf(mineList[0]);
                        if (oldIdx >= 0) battle.hazards.splice(oldIdx, 1);
                    }
                    battle.hazards.push({
                        kind: 'trap',
                        owner: attacker,
                        isPlayerOwned: attacker.isPlayer,
                        move: mv,
                        x: mx, y: my, r: 44, triggerR: 48,
                        color, t: 0, dur: 9.0
                    });
                    spawnRingBurst(mx, my, color, 38);
                }
            });
        });
        setBattleLog(`${attacker.displayName} 佈置了場上陷阱【${mv.name}】！`);
    }
}

// ============================================================
// 14. 34 隻神獸專屬招式的 2D 戰場即時多階段分鏡演出（含詳細前搖與移動）
// ============================================================
export function executeLegendarySpecial(attacker, defender, mv) {
    const fx = mv.sigFx;
    const col = mv.sigColor || TYPE_COLORS[mv.type] || '#facc15';
    const dx = defender.x - attacker.x;
    const dy = defender.y - attacker.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const angle = Math.atan2(dy, dx);
    setBattleLog(`★ ${attacker.displayName} 展開專屬招式【${mv.name}】！`);

    // 1. 基格爾德【核心懲罰者】：瞬間升空至中央 → 胸口射綠光沿地上刻出 Z 字形 → 全 Z 字劇烈爆炸！
    if (fx === 'coreenforcer') {
        const zPts = [
            [200, 115],
            [800, 115],
            [200, 405],
            [800, 405]
        ];
        const halfW = 38;
        const sx = attacker.x, sy = attacker.y;
        attacker.actionLock = 2.05;
        attacker.invulnTimer = 1.85;
        playSFX('teleport', mv.type);

        // 同時先顯示整條 Z 字形傷害範圍前搖預警，給雙方清楚判讀！
        spawnTelegraph({
            owner: attacker, shape: 'polyline', points: zPts, width: halfW * 2,
            color: '#4ade80', dur: 1.65,
            onFire: () => {
                playSFX('boom', mv.type);
                playSFX('quake', '地面');
                triggerArenaShake();
                // 沿著 Z 字 3 段依序爆發大量翡翠光環與能量碎片
                for (let s = 0; s < 3; s++) {
                    const [ax, ay] = zPts[s], [bx, by] = zPts[s + 1];
                    for (let k = 0; k <= 5; k++) {
                        const px = ax + (bx - ax) * (k / 5);
                        const py = ay + (by - ay) * (k / 5);
                        spawnRingBurst(px, py, k % 2 === 0 ? '#4ade80' : '#0f172a', 76);
                        spawnBurstAt(px, py, '#86efac', 8, 190);
                    }
                }
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitPolyline(liveTarget, zPts, halfW)) {
                    applyDamage(attacker, liveTarget, mv, 1.08);
                }
            }
        });

        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 2.05, carvedPts: [],
            soundLaser: false,
            update(s, dt) {
                const t = s.t;
                // 階段 1 (0~0.38s)：瞬間飛升到戰場中央 (500, 260) 高空 z=148
                if (t < 0.38) {
                    const p = t / 0.38;
                    const ease = 1 - Math.pow(1 - p, 3);
                    attacker.x = sx + (500 - sx) * ease;
                    attacker.y = sy + (260 - sy) * ease;
                    attacker.z = 148 * ease;
                    attacker.scale = 1 + 0.16 * ease;
                }
                // 階段 2 (0.38~1.42s)：懸停中央，胸口射出綠色雷射沿地面刻畫 Z 字形！
                else if (t < 1.42) {
                    attacker.x = 500; attacker.y = 260; attacker.z = 148; attacker.scale = 1.16;
                    if (!s.soundLaser) { s.soundLaser = true; playSFX('laser', mv.type); }
                    const u = (t - 0.38) / 1.04; // 0 → 1 畫完 3 段 Z
                    const segF = u * 3;
                    const segIdx = Math.min(2, Math.floor(segF));
                    const localP = segF - segIdx;
                    const [ax, ay] = zPts[segIdx], [bx, by] = zPts[segIdx + 1];
                    const gx = ax + (bx - ax) * localP;
                    const gy = ay + (by - ay) * localP;
                    attacker.facingX = gx >= 500 ? 1 : -1;

                    // 胸口發射點（升空後座標）到地面雷射點
                    spawnBeam(500, 260 - 118, gx, gy, 14, '#4ade80', 0.09, '#ecfdf5');
                    // 在地面留下持續發光的 Z 字刻痕！
                    if (Math.random() < 0.85) {
                        battle.effects.push({ kind:'spark', x: gx, y: gy, vx: (Math.random()-0.5)*90, vy: (Math.random()-0.5)*90, color:'#4ade80', size: 5, t:0, dur: 0.45 });
                    }
                    if (!s.carvedPts.length || Math.hypot(gx - s.carvedPts[s.carvedPts.length-1][0], gy - s.carvedPts[s.carvedPts.length-1][1]) > 14) {
                        s.carvedPts.push([gx, gy]);
                    }
                    for (let i = 0; i < s.carvedPts.length - 1; i++) {
                        if (i % 1 === 0) {
                            battle.effects.push({ kind:'emberLine', x1: s.carvedPts[i][0], y1: s.carvedPts[i][1], x2: s.carvedPts[i+1][0], y2: s.carvedPts[i+1][1], color:'#22c55e', t:0, dur: 0.08 });
                        }
                    }
                }
                // 階段 3 (1.42~1.65s)：Z 字充能蓄爆，胸口能量閃亮
                else if (t < 1.65) {
                    attacker.z = 148 + Math.sin((t - 1.42) * 30) * 6;
                    for (let i = 0; i < 3; i++) {
                        battle.effects.push({ kind:'emberLine', x1: zPts[i][0], y1: zPts[i][1], x2: zPts[i+1][0], y2: zPts[i+1][1], color:'#86efac', t:0, dur: 0.08 });
                    }
                }
                // 階段 4 (1.65~2.05s)：爆炸完成，平滑落地！
                else {
                    const p = Math.min(1, (t - 1.65) / 0.40);
                    attacker.z = 148 * (1 - p);
                    attacker.scale = 1.16 - 0.16 * p;
                    if (p >= 1) { attacker.z = 0; attacker.scale = 1; }
                }
            }
        });
        return;
    }

    // 1.5 超級基格爾德（Mega）【核心懲罰者】：從頭頂發射口凝聚毀滅能量 → 超大範圍貫穿全場直線滅世光束！
    if (fx === 'coreenforcer_mega') {
        const reach = 1150;
        const beamWidth = 148;
        const halfW = beamWidth * 0.5;
        const originOffsetX = ux * 16;
        const originOffsetY = -62;
        const sx = attacker.x;
        const sy = attacker.y;
        const muzzleX = sx + originOffsetX;
        const muzzleY = sy + originOffsetY;
        const ex = muzzleX + ux * reach;
        const ey = muzzleY + uy * reach;

        attacker.actionLock = 1.98;
        attacker.invulnTimer = 1.68;
        attacker.facingX = ux >= 0 ? 1 : -1;
        playSFX('megaResonate', '龍');
        setBattleLog(`${attacker.displayName} 頭頂發射口凝聚毀滅級能量，準備轟出【核心懲罰者】！`);

        // 頭頂發射口蓄能奇點特效（跟隨施法者頭頂）
        battle.effects.push({
            kind: 'megaCoreCharge',
            owner: attacker,
            offsetX: originOffsetX,
            offsetY: originOffsetY,
            angle,
            t: 0,
            dur: 1.08
        });

        const seq = {
            attacker,
            defender,
            move: mv,
            t: 0,
            dur: 1.98,
            firedLine: null,
            secondHitDone: false,
            recoilApplied: false,
            update(s, dt) {
                const t = s.t;
                // 階段 1 (0~1.05s)：微幅浮空蓄力，周圍翡翠極光不斷匯聚進頭頂發射口
                if (t < 1.05) {
                    const p = t / 1.05;
                    const ease = 1 - Math.pow(1 - p, 2.4);
                    attacker.z = 26 * ease + Math.sin(t * 28) * 2.5 * p;
                    attacker.scale = 1 + 0.12 * ease;
                    const mx = attacker.x + originOffsetX;
                    const my = attacker.y + originOffsetY - attacker.z * 0.45;
                    if (Math.random() < 0.92) {
                        const a = Math.random() * Math.PI * 2;
                        const distR = 75 + Math.random() * 95 * (1 - p * 0.5);
                        battle.effects.push({
                            kind: 'spark',
                            x: mx + Math.cos(a) * distR,
                            y: my + Math.sin(a) * distR,
                            vx: -Math.cos(a) * (210 + p * 180),
                            vy: -Math.sin(a) * (210 + p * 180),
                            color: Math.random() < 0.35 ? '#ecfeff' : (Math.random() < 0.5 ? '#4ade80' : '#22d3ee'),
                            size: 3.5 + Math.random() * 3.5,
                            t: 0,
                            dur: 0.28
                        });
                    }
                }
                // 階段 2 (1.05~1.68s)：持續噴射貫穿全場的超大直線滅世光束＋後座力震動＋第二波爆發判定
                else if (t < 1.68) {
                    if (!s.recoilApplied) {
                        s.recoilApplied = true;
                        attacker.x = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, attacker.x - ux * 18));
                        attacker.y = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, attacker.y - uy * 18));
                    }
                    attacker.z = 26 + Math.sin((t - 1.05) * 48) * 4;
                    attacker.scale = 1.14;
                    if (s.firedLine && !s.secondHitDone && t >= 1.32) {
                        s.secondHitDone = true;
                        const { x1, y1, x2, y2 } = s.firedLine;
                        playSFX('laser', '龍');
                        triggerArenaShake();
                        for (let k = 1; k <= 6; k++) {
                            const frac = k / 7;
                            const px = x1 + (x2 - x1) * frac;
                            const py = y1 + (y2 - y1) * frac;
                            if (px >= -20 && px <= ARENA_W + 20 && py >= -20 && py <= ARENA_H + 20) {
                                spawnRingBurst(px, py, k % 2 === 0 ? '#22d3ee' : '#4ade80', 92);
                            }
                        }
                        const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                        if (liveTarget && hitLine(liveTarget, x1, y1, x2, y2, halfW)) {
                            applyDamage(attacker, liveTarget, mv, 0.44);
                        }
                    }
                }
                // 階段 3 (1.68~1.98s)：能量消散、平穩著陸
                else {
                    const p = Math.min(1, (t - 1.68) / 0.30);
                    attacker.z = 26 * (1 - p);
                    attacker.scale = 1.14 - 0.14 * p;
                    if (p >= 1) {
                        attacker.z = 0;
                        attacker.scale = 1;
                    }
                }
            }
        };
        battle.sequences.push(seq);

        // 超大範圍直線前搖警示（followOwner: true，起點鎖定頭頂發射口，與實際判定 100% 同步）
        spawnTelegraph({
            owner: attacker,
            followOwner: true,
            originOffsetX,
            originOffsetY,
            offsetX: ux * reach,
            offsetY: uy * reach,
            shape: 'line',
            x1: muzzleX,
            y1: muzzleY,
            x2: ex,
            y2: ey,
            width: beamWidth,
            color: '#34d399',
            dur: 1.05,
            onFire: (tg) => {
                const bx1 = tg.x1;
                const by1 = tg.y1;
                const bx2 = tg.x2;
                const by2 = tg.y2;
                seq.firedLine = { x1: bx1, y1: by1, x2: bx2, y2: by2 };

                playSFX('megaBurst', '龍');
                playSFX('beam', '龍');
                playSFX('boom', '地面');
                triggerArenaShake();

                // 三層疊加超大貫穿直線光束（翡翠外環＋青光中層＋炙白高能核心）
                spawnBeam(bx1, by1, bx2, by2, 154, '#10b981', 0.66, '#a7f3d0');
                spawnBeam(bx1, by1, bx2, by2, 106, '#22d3ee', 0.60, '#ecfeff');
                spawnBeam(bx1, by1, bx2, by2, 50, '#fef08a', 0.54, '#ffffff');

                // 頭頂砲口耀斑與沿光束高速推進的能量衝擊環
                battle.effects.push({
                    kind: 'megaCoreBeam',
                    x1: bx1,
                    y1: by1,
                    x2: bx2,
                    y2: by2,
                    width: beamWidth,
                    angle,
                    t: 0,
                    dur: 0.68
                });

                // 沿光束軌道爆出密集翡翠極光粒子
                for (let k = 0; k <= 8; k++) {
                    const frac = k / 8;
                    const px = bx1 + (bx2 - bx1) * frac;
                    const py = by1 + (by2 - by1) * frac;
                    if (px < -40 || px > ARENA_W + 40 || py < -40 || py > ARENA_H + 40) continue;
                    spawnRingBurst(px, py, k % 2 === 0 ? '#4ade80' : '#38bdf8', 98);
                    spawnBurstAt(px, py, '#bbf7d0', 10, 240);
                }

                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitLine(liveTarget, bx1, by1, bx2, by2, halfW)) {
                    applyDamage(attacker, liveTarget, mv, 0.88);
                }
            }
        });
        return;
    }

    // 2. 烈空坐【畫龍點睛】：衝上高空盤旋 → 顯示俯衝流星道前搖 → 翠綠流星砸下
    if (fx === 'dragonascent') {
        const tx = defender.x, ty = defender.y;
        const sx = attacker.x, sy = attacker.y;
        attacker.actionLock = 1.25; attacker.invulnTimer = 1.0;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'line', x1: sx, y1: sy, x2: tx, y2: ty, width: 92, color: col, dur: 0.85,
            onFire: () => {
                playSFX('boom', mv.type); triggerArenaShake();
                spawnBeam(sx, sy - 160, tx, ty, 64, '#4ade80', 0.36);
                spawnRingBurst(tx, ty, '#facc15', 130);
                spawnBurstAt(tx, ty, '#4ade80', 26, 240);
                if (hitLine(defender, sx, sy, tx, ty, 52) || hitCircle(defender, tx, ty, 96)) {
                    applyDamage(attacker, defender, mv, 1.06);
                }
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.25,
            update(s) {
                if (s.t < 0.55) {
                    attacker.z = (s.t / 0.55) * 210;
                    attacker.rot = Math.sin(s.t * 14) * 0.4;
                } else if (s.t < 0.85) {
                    const p = (s.t - 0.55) / 0.30;
                    attacker.x = sx + (tx - sx) * p;
                    attacker.y = sy + (ty - sy) * p;
                    attacker.z = 210 * (1 - p);
                    attacker.rot = ux * 0.7;
                } else {
                    attacker.z = 0; attacker.rot = 0;
                }
            }
        });
        return;
    }

    // 3. 騎拉帝納【暗影潛襲】：潛入地影隱身 → 腳底紅黑裂縫前搖追隨半秒後鎖定 → 突襲破土！
    if (fx === 'shadowforce') {
        attacker.actionLock = 1.45; attacker.invulnTimer = 1.15;
        playSFX('teleport', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.45, locked: false, lx: defender.x, ly: defender.y,
            update(s) {
                if (s.t < 0.35) {
                    attacker.alpha = Math.max(0.05, 1 - s.t / 0.35);
                } else if (s.t < 0.95) {
                    attacker.alpha = 0;
                    if (!s.locked && s.t >= 0.48) {
                        s.locked = true;
                        s.lx = defender.x; s.ly = defender.y;
                        spawnTelegraph({
                            owner: attacker, shape: 'circle', x: s.lx, y: s.ly, r: 96, color: '#ef4444', dur: 0.55,
                            onFire: () => {
                                attacker.x = s.lx; attacker.y = s.ly; attacker.alpha = 1; attacker.z = 45;
                                playSFX('boom', mv.type); triggerArenaShake();
                                spawnRingBurst(s.lx, s.ly, '#ef4444', 120);
                                spawnRingBurst(s.lx, s.ly, '#4c1d95', 90);
                                if (hitCircle(defender, s.lx, s.ly, 96)) applyDamage(attacker, defender, mv, 1.05);
                            }
                        });
                    }
                } else {
                    const p = Math.min(1, (s.t - 1.03) / 0.42);
                    attacker.z = 45 * Math.max(0, 1 - p);
                    attacker.alpha = 1;
                }
            }
        });
        return;
    }

    // 4. 蓋歐卡【根源波動】：扇形展開 5 道深海光球並依序引爆巨大水柱
    if (fx === 'originpulse') {
        attacker.actionLock = 1.0;
        playSFX('charge', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.0,
            update(s) { attacker.z = Math.sin(Math.min(1, s.t / 0.9) * Math.PI) * 58; }
        });
        for (let i = -2; i <= 2; i++) {
            const spreadAng = angle + i * 0.24;
            const len = Math.max(200, Math.min(580, dist + 90));
            const tx = Math.max(60, Math.min(ARENA_W - 60, attacker.x + Math.cos(spreadAng) * len));
            const ty = Math.max(60, Math.min(ARENA_H - 60, attacker.y + Math.sin(spreadAng) * len));
            spawnTelegraph({
                owner: attacker, shape: 'circle', x: tx, y: ty, r: 72, color: '#38bdf8', dur: 0.65 + Math.abs(i) * 0.10,
                onFire: () => {
                    playSFX('laser', mv.type);
                    spawnBeam(attacker.x, attacker.y - 30, tx, ty, 24, '#38bdf8', 0.30);
                    spawnRingBurst(tx, ty, '#7dd3fc', 88);
                    if (hitCircle(defender, tx, ty, 72)) applyDamage(attacker, defender, mv, 0.72);
                }
            });
        }
        return;
    }

    // 5. 固拉多【斷崖之劍】：踏地前搖 → 連續 4 排熔岩地裂突刺直線爆發！
    if (fx === 'precipice') {
        attacker.actionLock = 0.95;
        playSFX('quake', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.65,
            update(s) { attacker.z = s.t < 0.25 ? (s.t / 0.25) * 40 : 40 * (1 - (s.t - 0.25) / 0.40); }
        });
        for (let i = 0; i < 4; i++) {
            const d = 110 + i * 115;
            const cx = Math.max(60, Math.min(ARENA_W - 60, attacker.x + ux * d));
            const cy = Math.max(60, Math.min(ARENA_H - 60, attacker.y + uy * d));
            const perpX = -uy * 95, perpY = ux * 95;
            spawnTelegraph({
                owner: attacker, shape: 'line', x1: cx - perpX, y1: cy - perpY, x2: cx + perpX, y2: cy + perpY,
                width: 58, color: '#f97316', dur: 0.48 + i * 0.16,
                onFire: () => {
                    playSFX('boom', mv.type); triggerArenaShake();
                    spawnRingBurst(cx, cy, '#f97316', 92);
                    spawnBurstAt(cx, cy, '#fbbf24', 18, 220);
                    if (hitLine(defender, cx - perpX, cy - perpY, cx + perpX, cy + perpY, 34)) applyDamage(attacker, defender, mv, 0.75);
                }
            });
        }
        return;
    }

    // 6. 阿爾宙斯【制裁光礫】：升空高處環繞聖光 → 7 道天降屬性流星柱前搖落下！
    if (fx === 'judgment') {
        // 制裁光礫的屬性永遠跟隨阿爾宙斯本體屬性；若為神*阿爾宙斯，於施放與命中前調整為對敵方效果絕佳的屬性
        if (attacker.isGodArceus) {
            adaptGodArceusOffense(attacker, defender);
        } else if (attacker.types && attacker.types[0]) {
            mv.type = attacker.types[0];
        }
        attacker.actionLock = 1.45;
        playSFX('charge', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.45,
            update(s) {
                if (s.t < 0.35) attacker.z = (s.t / 0.35) * 145;
                else if (s.t > 1.15) attacker.z = 145 * Math.max(0, 1 - (s.t - 1.15) / 0.30);
                else attacker.z = 145;
            }
        });
        const jColor = TYPE_COLORS[mv.type] || '#facc15';
        for (let i = 0; i < 7; i++) {
            const ang = (Math.PI * 2 * i) / 6;
            const mx = i === 0 ? defender.x : Math.max(70, Math.min(ARENA_W - 70, defender.x + Math.cos(ang) * 135));
            const my = i === 0 ? defender.y : Math.max(70, Math.min(ARENA_H - 70, defender.y + Math.sin(ang) * 105));
            spawnTelegraph({
                owner: attacker, shape: 'circle', x: mx, y: my, r: 62, color: jColor, dur: 0.55 + i * 0.12,
                onFire: () => {
                    const liveDef = attacker.isPlayer ? getEnemy() : getPlayer();
                    if (attacker.isGodArceus && liveDef && liveDef.hp > 0) {
                        adaptGodArceusOffense(attacker, liveDef);
                    } else if (attacker.types && attacker.types[0]) {
                        mv.type = attacker.types[0];
                    }
                    const fireColor = TYPE_COLORS[mv.type] || jColor;
                    playSFX('laser', mv.type);
                    spawnBeam(mx, 0, mx, my, 38, fireColor, 0.28);
                    spawnRingBurst(mx, my, '#ffffff', 72);
                    if (liveDef && hitCircle(liveDef, mx, my, 62)) applyDamage(attacker, liveDef, mv, 0.48);
                }
            });
        }
        return;
    }

    // 7. 帕路奇亞【亞空裂斬】：於目標身側撕裂斜向巨大次元紫粉裂縫！
    if (fx === 'spacialrend') {
        const cx = defender.x, cy = defender.y;
        const x1 = cx - 190, y1 = cy - 110, x2 = cx + 190, y2 = cy + 110;
        const x3 = cx + 150, y3 = cy - 125, x4 = cx - 150, y4 = cy + 125;
        attacker.actionLock = 0.85;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'line', x1, y1, x2, y2, width: 64, color: '#f472b6', dur: 0.55,
            onFire: () => {
                playSFX('boom', mv.type); triggerArenaShake();
                spawnBeam(x1, y1, x2, y2, 34, '#f472b6', 0.36, '#0f172a');
                spawnBeam(x3, y3, x4, y4, 24, '#a855f7', 0.32);
                if (hitLine(defender, x1, y1, x2, y2, 38) || hitLine(defender, x3, y3, x4, y4, 30)) {
                    applyDamage(attacker, defender, mv, 1.04);
                }
            }
        });
        spawnTelegraph({ owner: attacker, shape: 'line', x1: x3, y1: y3, x2: x4, y2: y4, width: 48, color: '#a855f7', dur: 0.55 });
        return;
    }

    // 8. 帝牙盧卡【時光咆哮】：升起時鐘法陣前搖 → 寬大藍光時空破壞波貫穿全場
    if (fx === 'roaroftime') {
        const offX = ux * 920, offY = uy * 920;
        const ex = attacker.x + offX, ey = attacker.y + offY;
        attacker.actionLock = 1.05;
        playSFX('charge', mv.type);
        battle.effects.push({ kind:'clockAura', x: attacker.x, y: attacker.y, owner: attacker, color:'#38bdf8', t:0, dur: 1.05 });
        spawnTelegraph({
            owner: attacker, followOwner: true, offsetX: offX, offsetY: offY,
            shape: 'line', x1: attacker.x, y1: attacker.y, x2: ex, y2: ey, width: 92, color: '#38bdf8', dur: 0.72,
            onFire: (tg) => {
                playSFX('laser', mv.type); triggerArenaShake();
                spawnBeam(tg.x1 + ux * 32, tg.y1 + uy * 32, tg.x2, tg.y2, 72, '#38bdf8', 0.45);
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 48)) applyDamage(attacker, liveTarget, mv, 1.08);
            }
        });
        return;
    }

    // 9. 蒼響【巨獸斬】：微幅後躍聚劍氣 → 橫切半場的巨大青藍弧形聖劍前搖斬擊！
    if (fx === 'behemothblade') {
        const sx = attacker.x, sy = attacker.y;
        const tx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, defender.x - ux * 60));
        const ty = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, defender.y - uy * 60));
        attacker.actionLock = 0.92; attacker.invulnTimer = 0.65;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'cone', x: tx, y: ty, angle, spread: 0.95, range: 225, color: '#38bdf8', dur: 0.62,
            onFire: () => {
                playSFX('laser', mv.type); triggerArenaShake();
                battle.effects.push({ kind:'slash', x: tx + ux * 75, y: ty + uy * 75, angle, color:'#38bdf8', t:0, dur: 0.42 });
                battle.effects.push({ kind:'slash', x: tx + ux * 65, y: ty + uy * 65, angle: angle + 0.15, color:'#facc15', t:0, dur: 0.36 });
                if (hitCone(defender, tx, ty, angle, 0.95, 225)) applyDamage(attacker, defender, mv, 1.08);
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.9,
            update(s) {
                if (s.t < 0.35) {
                    attacker.x = sx - ux * 45 * (s.t / 0.35);
                    attacker.z = Math.sin((s.t / 0.35) * Math.PI) * 32;
                } else if (s.t < 0.64) {
                    const p = (s.t - 0.35) / 0.29;
                    attacker.x = (sx - ux * 45) + (tx - (sx - ux * 45)) * p;
                    attacker.y = sy + (ty - sy) * p;
                    attacker.z = 0;
                }
            }
        });
        return;
    }

    // 10. 奈克洛茲瑪【棱鏡鐳射】：升空化為旋轉彩虹星陣，同時射出 5 道穿透虹光！
    if (fx === 'prismlaser') {
        attacker.actionLock = 1.2;
        playSFX('charge', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.2,
            update(s) { attacker.z = Math.sin(Math.min(1, s.t / 1.1) * Math.PI) * 90; }
        });
        for (let i = 0; i < 5; i++) {
            const ang = angle + (i * Math.PI * 2) / 5;
            const offX = Math.cos(ang) * 780;
            const offY = Math.sin(ang) * 780;
            const ex = attacker.x + offX;
            const ey = attacker.y + offY;
            const rc = `hsl(${i * 68},95%,65%)`;
            spawnTelegraph({
                owner: attacker, followOwner: true, offsetX: offX, offsetY: offY,
                shape: 'line', x1: attacker.x, y1: attacker.y, x2: ex, y2: ey, width: 52, color: rc, dur: 0.72,
                onFire: (tg) => {
                    if (i === 0) { playSFX('laser', mv.type); triggerArenaShake(); }
                    spawnBeam(tg.x1, tg.y1 - 45, tg.x2, tg.y2, 36, rc, 0.38);
                    const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                    if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 30)) applyDamage(attacker, liveTarget, mv, 0.78);
                }
            });
        }
        return;
    }

    // 11. 哲爾尼亞斯【大地掌控】：升空綻放巨型七彩生命之環，大幅強化與回血！
    if (fx === 'geomancy') {
        attacker.actionLock = 1.05;
        playSFX('buff', mv.type);
        battle.effects.push({ kind:'geomancyRing', x: attacker.x, y: attacker.y, owner: attacker, color:'#f472b6', t:0, dur: 1.15 });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 1.05, buffed: false,
            update(s) {
                attacker.z = Math.sin(Math.min(1, s.t / 1.0) * Math.PI) * 68;
                if (!s.buffed && s.t >= 0.75) {
                    s.buffed = true;
                    attacker.stages.atk = Math.min(4, attacker.stages.atk + 2);
                    attacker.stages.def = Math.min(4, attacker.stages.def + 2);
                    attacker.stages.spd = Math.min(4, attacker.stages.spd + 2);
                    const heal = Math.round(attacker.maxHp * 0.24);
                    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
                    spawnRingBurst(attacker.x, attacker.y, '#4ade80', 140);
                    spawnFloatingText(attacker.x, attacker.y - 32, `大地掌控！全能力+2`, '#f472b6', 17);
                    updateHUD();
                }
            }
        });
        return;
    }

    // 12. 達克萊伊【暗黑洞】：目標腳底張開巨大黑暗漩渦前搖並吸入減益
    if (fx === 'darkvoid') {
        const cx = defender.x, cy = defender.y;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: cx, y: cy, r: 145, color: '#64748b', dur: 0.78,
            onFire: () => {
                playSFX('debuff', mv.type);
                spawnRingBurst(cx, cy, '#0f172a', 150);
                if (hitCircle(defender, cx, cy, 145)) {
                    applyDamage(attacker, defender, mv, 0.90);
                    defender.stages.atk = Math.max(-4, defender.stages.atk - 1);
                    defender.slowTimer = 3.8;
                    spawnFloatingText(defender.x, defender.y - 26, '陷入夢魘減速！', '#cbd5e1', 15);
                }
            }
        });
        return;
    }

    // 13. 胡帕【異次元猛攻】：在目標周圍張開 4 個黃金圓環傳送門並齊射拳擊！
    if (fx === 'hyperspace') {
        const cx = defender.x, cy = defender.y;
        for (let i = 0; i < 4; i++) {
            const ang = (Math.PI * 2 * i) / 4 + 0.4;
            const hx = cx + Math.cos(ang) * 140, hy = cy + Math.sin(ang) * 105;
            spawnTelegraph({
                owner: attacker, shape: 'line', x1: hx, y1: hy, x2: cx, y2: cy, width: 42, color: '#fbbf24', dur: 0.56 + i * 0.11,
                onFire: () => {
                    playSFX('melee', mv.type);
                    spawnRingBurst(hx, hy, '#fbbf24', 44);
                    spawnBeam(hx, hy, cx, cy, 26, '#a855f7', 0.22);
                    if (hitLine(defender, hx, hy, cx, cy, 30)) applyDamage(attacker, defender, mv, 0.52);
                }
            });
        }
        return;
    }

    // 14. 蕾冠王【雪矛】：扇形鎖定 5 道銳利冰矛線，齊飛冰結！
    if (fx === 'glacial') {
        attacker.actionLock = 0.7;
        playSFX('charge', mv.type);
        for (let i = -2; i <= 2; i++) {
            const a = angle + i * 0.19;
            const offX = Math.cos(a) * 680, offY = Math.sin(a) * 680;
            const ex = attacker.x + offX, ey = attacker.y + offY;
            spawnTelegraph({
                owner: attacker, followOwner: true, offsetX: offX, offsetY: offY,
                shape: 'line', x1: attacker.x, y1: attacker.y, x2: ex, y2: ey, width: 32, color: '#67e8f9', dur: 0.58 + Math.abs(i) * 0.06,
                onFire: (tg) => {
                    if (i === 0) playSFX('laser', mv.type);
                    spawnBeam(tg.x1, tg.y1, tg.x2, tg.y2, 20, '#67e8f9', 0.28);
                    const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                    if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 22)) {
                        applyDamage(attacker, liveTarget, mv, 0.75);
                        liveTarget.slowTimer = 2.4;
                    }
                }
            });
        }
        return;
    }

    // 15. 其餘所有神獸專屬招式：依據其真實類別動態配對精緻的即時前搖與移動演出
    if (mv.cat === 'beam') {
        // 氣旋攻擊 / 潔淨光芒 / 精神突進 / 死亡之翼 / 暗影之光 / 無極光束
        const offX = ux * 880, offY = uy * 880;
        const ex = attacker.x + offX, ey = attacker.y + offY;
        attacker.actionLock = 0.85;
        playSFX('charge', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.85,
            update(s) { attacker.z = Math.sin(Math.min(1, s.t / 0.8) * Math.PI) * (fx === 'oblivionwing' || fx === 'eternabeam' ? 115 : 55); }
        });
        spawnTelegraph({
            owner: attacker, followOwner: true, offsetX: offX, offsetY: offY,
            shape: 'line', x1: attacker.x, y1: attacker.y, x2: ex, y2: ey, width: fx === 'eternabeam' ? 98 : 74, color: col, dur: 0.65,
            onFire: (tg) => {
                playSFX('laser', mv.type); triggerArenaShake();
                spawnBeam(tg.x1 + ux * 28, tg.y1 + uy * 28 - attacker.z * 0.55, tg.x2, tg.y2, fx === 'eternabeam' ? 76 : 54, col, 0.42);
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitLine(liveTarget, tg.x1, tg.y1, tg.x2, tg.y2, 44)) applyDamage(attacker, liveTarget, mv, 1.06);
            }
        });
    } else if (mv.cat === 'meteor') {
        // 神聖之火 / 鑽石風暴
        attacker.actionLock = 0.75;
        playSFX('charge', mv.type);
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.75,
            update(s) { attacker.z = Math.sin(Math.min(1, s.t / 0.7) * Math.PI) * 85; }
        });
        for (let i = 0; i < 6; i++) {
            const mx = Math.max(70, Math.min(ARENA_W - 70, defender.x + (i === 0 ? 0 : (Math.random() - 0.5) * 240)));
            const my = Math.max(70, Math.min(ARENA_H - 70, defender.y + (i === 0 ? 0 : (Math.random() - 0.5) * 180)));
            spawnTelegraph({
                owner: attacker, shape: 'circle', x: mx, y: my, r: 68, color: col, dur: 0.52 + i * 0.11,
                onFire: () => {
                    playSFX('boom', mv.type);
                    spawnBeam(mx - 40, my - 260, mx, my, 26, col, 0.25);
                    spawnRingBurst(mx, my, col, 82);
                    if (hitCircle(defender, mx, my, 68)) applyDamage(attacker, defender, mv, 0.48);
                }
            });
        }
    } else if (mv.cat === 'cone') {
        // 青焰 / 冰封世界 / 種子閃光 / 蒸汽爆炸 / 古老之歌 / 陽春風暴
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, followOwner: true, shape: 'cone', x: attacker.x, y: attacker.y, angle, spread: 0.65, range: 350, color: col, dur: 0.56,
            onFire: (tg) => {
                playSFX('laser', mv.type); triggerArenaShake();
                for (let i = -4; i <= 4; i++) {
                    const a = angle + i * 0.15;
                    spawnBeam(tg.x + Math.cos(a) * 28, tg.y + Math.sin(a) * 28, tg.x + Math.cos(a) * 350, tg.y + Math.sin(a) * 350, 26, col, 0.34);
                }
                const liveTarget = attacker.isPlayer ? getEnemy() : getPlayer();
                if (liveTarget && hitCone(liveTarget, tg.x, tg.y, angle, 0.65, 350)) {
                    applyDamage(attacker, liveTarget, mv, 1.05);
                    if (fx === 'glaciate') liveTarget.slowTimer = 3.2;
                }
            }
        });
    } else if (mv.cat === 'dash') {
        // 交錯閃電 / 暗影偷盜 / 等離子閃電拳 / 流星閃衝 / 巨獸彈 / 閃電猛衝
        const sx = attacker.x, sy = attacker.y;
        const tx = Math.max(FIGHTER_RADIUS, Math.min(ARENA_W - FIGHTER_RADIUS, defender.x + ux * 40));
        const ty = Math.max(FIGHTER_RADIUS, Math.min(ARENA_H - FIGHTER_RADIUS, defender.y + uy * 40));
        attacker.actionLock = 0.72; attacker.invulnTimer = 0.62;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'line', x1: sx, y1: sy, x2: tx, y2: ty, width: 78, color: col, dur: 0.45,
            onFire: () => {
                playSFX('boom', mv.type); triggerArenaShake();
                spawnBeam(sx, sy, tx, ty, 38, col, 0.28);
                spawnRingBurst(tx, ty, col, 110);
                if (hitLine(defender, sx, sy, tx, ty, 46)) applyDamage(attacker, defender, mv, 1.06);
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.68,
            update(s) {
                if (s.t >= 0.42 && s.t <= 0.65) {
                    const p = (s.t - 0.42) / 0.23;
                    attacker.x = sx + (tx - sx) * p;
                    attacker.y = sy + (ty - sy) * p;
                    attacker.rot = ux * Math.sin(p * Math.PI) * 0.4;
                } else if (s.t > 0.65) attacker.rot = 0;
            }
        });
    } else if (mv.cat === 'leap') {
        // 捏碎 / 全開猛撞
        const sx = attacker.x, sy = attacker.y, tx = defender.x, ty = defender.y;
        attacker.actionLock = 0.85; attacker.invulnTimer = 0.68;
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: tx, y: ty, r: 120, color: col, dur: 0.65,
            onFire: () => {
                playSFX('quake', mv.type); triggerArenaShake();
                spawnRingBurst(tx, ty, col, 140);
                if (hitCircle(defender, tx, ty, 120)) applyDamage(attacker, defender, mv, 1.06);
            }
        });
        battle.sequences.push({
            attacker, defender, move: mv, t: 0, dur: 0.82,
            update(s) {
                const p = Math.min(1, s.t / 0.65);
                attacker.x = sx + (tx - sx) * p;
                attacker.y = sy + (ty - sy) * p;
                attacker.z = Math.sin(p * Math.PI) * 165;
                if (fx === 'collision') attacker.rot = ux * p * Math.PI * 2;
                if (p >= 1) { attacker.z = 0; attacker.rot = 0; }
            }
        });
    } else {
        // 精神擊破 / 薄霧球 等爆發
        const cx = defender.x, cy = defender.y;
        playSFX('charge', mv.type);
        spawnTelegraph({
            owner: attacker, shape: 'circle', x: cx, y: cy, r: 126, color: col, dur: 0.62,
            onFire: () => {
                playSFX('sig', mv.type); triggerArenaShake();
                spawnRingBurst(cx, cy, col, 145);
                if (hitCircle(defender, cx, cy, 126)) applyDamage(attacker, defender, mv, 1.04);
            }
        });
    }
}

