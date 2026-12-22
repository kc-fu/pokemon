import * as Tone from 'tone';

let soundEnabled = true;
let toneReady = false;
let audioBus = null;
const lastTrig = {};

// 18 種屬性的專屬音色特徵（振盪器類型、代表音階、濾波頻率與質地）
const TYPE_SFX_PROFILE = {
    '一般':   { voice:'tri', chord:['C4','G4'],             hit:'C3',  sweep:[280,150],  noise:'white', fFreq:1100, metal:false, label:'balanced' },
    '火':     { voice:'saw', chord:['D3','F3','A3'],        hit:'A2',  sweep:[190,460],  noise:'white', fFreq:650,  metal:false, label:'crackle' },
    '水':     { voice:'tri', chord:['E4','G4','B4'],        hit:'D3',  sweep:[320,690],  noise:'white', fFreq:1250, metal:false, label:'bubble' },
    '電':     { voice:'saw', chord:['B5','F#6','D6'],       hit:'G3',  sweep:[1180,340], noise:'white', fFreq:3400, metal:true,  label:'zap' },
    '草':     { voice:'tri', chord:['G4','B4','D5'],        hit:'E3',  sweep:[360,540],  noise:'white', fFreq:2200, metal:false, label:'rustle' },
    '冰':     { voice:'fm',  chord:['E6','B6','F#6'],       hit:'C5',  sweep:[1560,980], noise:'white', fFreq:3800, metal:true,  label:'crystal' },
    '格鬥':   { voice:'tri', chord:['C3','G2','C4'],        hit:'G1',  sweep:[160,72],   noise:'brown', fFreq:520,  metal:false, label:'punch' },
    '毒':     { voice:'fm',  chord:['Eb3','A3','C#4'],      hit:'Bb2', sweep:[220,390],  noise:'white', fFreq:820,  metal:false, label:'acid' },
    '地面':   { voice:'tri', chord:['F2','C2'],             hit:'F1',  sweep:[125,48],   noise:'brown', fFreq:210,  metal:false, label:'quake' },
    '飛行':   { voice:'tri', chord:['A4','E5','A5'],        hit:'F3',  sweep:[420,980],  noise:'white', fFreq:1950, metal:false, label:'wind' },
    '超能力': { voice:'fm',  chord:['F#4','C5','G#5'],      hit:'B3',  sweep:[580,1040], noise:'white', fFreq:2500, metal:false, label:'psy' },
    '蟲':     { voice:'saw', chord:['C5','Db5','E5'],       hit:'A3',  sweep:[620,440],  noise:'white', fFreq:2750, metal:false, label:'buzz' },
    '岩石':   { voice:'tri', chord:['G2','Bb2','D2'],       hit:'G1',  sweep:[150,62],   noise:'brown', fFreq:460,  metal:false, label:'rock' },
    '幽靈':   { voice:'fm',  chord:['Eb4','D4','Ab3'],      hit:'Eb2', sweep:[520,165],  noise:'white', fFreq:940,  metal:false, label:'ghost' },
    '龍':     { voice:'saw', chord:['D3','A3','D4'],        hit:'D2',  sweep:[180,310],  noise:'brown', fFreq:760,  metal:false, label:'dragon' },
    '惡':     { voice:'saw', chord:['C#3','D3','G2'],       hit:'F#1', sweep:[210,92],   noise:'brown', fFreq:410,  metal:false, label:'dark' },
    '鋼':     { voice:'fm',  chord:['A4','E5','B5'],        hit:'E3',  sweep:[720,420],  noise:'white', fFreq:2900, metal:true,  label:'steel' },
    '妖精':   { voice:'fm',  chord:['F5','A5','C6','E6'],   hit:'G4',  sweep:[680,1320], noise:'white', fFreq:3200, metal:false, label:'sparkle' }
};

// 單調遞增排程時間保護，避免快速連打造成 Tone.js 重疊觸發錯誤
function safeTime(channel, offset = 0) {
    const now = Tone.now() + 0.005;
    const prev = lastTrig[channel] || 0;
    const t = Math.max(now + offset, prev + 0.028);
    lastTrig[channel] = t;
    return t;
}

export function ensureAudio() {
    if (!soundEnabled) return false;
    try {
        if (typeof Tone === 'undefined') return false;
        if (Tone.context && Tone.context.state === 'suspended') {
            Tone.start().catch(() => {});
        }
        if (!toneReady) {
            Tone.start().catch(() => {});
            const limiter = new Tone.Limiter(-2).toDestination();
            const master = new Tone.Gain(0.85).connect(limiter);
            const sawFilter = new Tone.Filter(2350, 'lowpass').connect(master);
            const noiseWFilter = new Tone.Filter(1200, 'bandpass').connect(master);
            const noiseBFilter = new Tone.Filter(260, 'lowpass').connect(master);

            const tri = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.008, decay: 0.14, sustain: 0.06, release: 0.22 }
            }).connect(master);
            tri.maxPolyphony = 48;
            tri.volume.value = -11;

            const saw = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'sawtooth' },
                envelope: { attack: 0.01, decay: 0.16, sustain: 0.08, release: 0.24 }
            }).connect(sawFilter);
            saw.maxPolyphony = 48;
            saw.volume.value = -15;

            const fm = new Tone.PolySynth(Tone.FMSynth, {
                harmonicity: 2.5,
                modulationIndex: 5.5,
                oscillator: { type: 'sine' },
                modulation: { type: 'triangle' },
                envelope: { attack: 0.008, decay: 0.18, sustain: 0.08, release: 0.28 }
            }).connect(master);
            fm.maxPolyphony = 48;
            fm.volume.value = -14;

            const sub = new Tone.MembraneSynth({
                pitchDecay: 0.06,
                octaves: 5,
                envelope: { attack: 0.004, decay: 0.22, sustain: 0.02, release: 0.25 }
            }).connect(master);
            sub.volume.value = -8;

            const metal = new Tone.MetalSynth({
                envelope: { attack: 0.002, decay: 0.15, release: 0.12 },
                harmonicity: 5.1,
                modulationIndex: 26,
                resonance: 3200,
                octaves: 1.5
            }).connect(master);
            metal.volume.value = -16;

            const noiseW = new Tone.NoiseSynth({
                noise: { type: 'white' },
                envelope: { attack: 0.005, decay: 0.16, sustain: 0, release: 0.08 }
            }).connect(noiseWFilter);
            noiseW.volume.value = -16;

            const noiseB = new Tone.NoiseSynth({
                noise: { type: 'brown' },
                envelope: { attack: 0.01, decay: 0.28, sustain: 0, release: 0.14 }
            }).connect(noiseBFilter);
            noiseB.volume.value = -12;

            const sweep = new Tone.MonoSynth({
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.006, decay: 0.18, sustain: 0.08, release: 0.18 },
                filterEnvelope: { attack: 0.01, decay: 0.15, sustain: 0.3, release: 0.2, baseFrequency: 300, octaves: 3 }
            }).connect(master);
            sweep.volume.value = -13;

            audioBus = { tri, saw, fm, sub, metal, noiseW, noiseB, sweep, noiseWFilter, noiseBFilter, sawFilter, master, limiter };
            toneReady = true;
        }
        return !!audioBus;
    } catch (e) { return false; }
}

function getPolyVoice(prof) {
    if (!audioBus) return null;
    if (prof.voice === 'saw') return audioBus.saw;
    if (prof.voice === 'fm') return audioBus.fm;
    return audioBus.tri;
}

function triggerSweep(fStart, fEnd, durSec, vel = 0.55) {
    if (!audioBus) return;
    try {
        const t = safeTime('sweep');
        const s = Math.max(40, fStart);
        const e = Math.max(40, fEnd);
        audioBus.sweep.triggerAttackRelease(s, durSec, t, vel);
        audioBus.sweep.frequency.exponentialRampToValueAtTime(e, t + Math.max(0.03, durSec));
    } catch (err) {}
}

function triggerNoise(type, freq, durSec, vel = 0.45, offset = 0) {
    if (!audioBus) return;
    try {
        const f = Math.max(80, Math.min(8000, freq));
        if (type === 'brown') {
            const t = safeTime('noiseB', offset);
            audioBus.noiseBFilter.frequency.setValueAtTime(f, t);
            audioBus.noiseB.triggerAttackRelease(durSec, t, vel);
        } else {
            const t = safeTime('noiseW', offset);
            audioBus.noiseWFilter.frequency.setValueAtTime(f, t);
            audioBus.noiseW.triggerAttackRelease(durSec, t, vel);
        }
    } catch (err) {}
}

function triggerSub(note, dur, vel = 0.65, offset = 0) {
    if (!audioBus) return;
    try {
        audioBus.sub.triggerAttackRelease(note, dur, safeTime('sub', offset), vel);
    } catch (err) {}
}

function triggerMetal(note, dur, vel = 0.35, offset = 0) {
    if (!audioBus) return;
    try {
        audioBus.metal.triggerAttackRelease(note, dur, safeTime('metal', offset), vel);
    } catch (err) {}
}

function triggerPoly(voice, notes, dur, vel = 0.45, offset = 0, ch = 'poly') {
    if (!voice) return;
    try {
        const count = Array.isArray(notes) ? notes.length : 1;
        if (typeof voice.activeVoices === 'number' && voice.activeVoices + count >= (voice.maxPolyphony || 32)) {
            voice.releaseAll();
        }
        voice.triggerAttackRelease(notes, dur, safeTime(ch, offset), vel);
    } catch (err) {}
}

// 疊加特定屬性的音色點綴（讓每種屬性的招式一聽就能分辨）
function playTypeTexture(prof, intensity = 1, offset = 0) {
    const voice = getPolyVoice(prof);
    const v = Math.min(0.8, 0.36 * intensity);
    if (prof.label === 'bubble') {
        triggerSweep(prof.sweep[0], prof.sweep[1], 0.14, v);
        triggerNoise('white', prof.fFreq, 0.14, 0.25 * intensity, offset);
    } else if (prof.label === 'zap') {
        triggerPoly(audioBus.saw, [prof.chord[0], prof.chord[1]], '32n', v, offset, 'saw');
        triggerMetal('C6', '32n', 0.28 * intensity, offset);
        triggerNoise('white', prof.fFreq, 0.08, 0.28 * intensity, offset);
    } else if (prof.label === 'crystal') {
        triggerPoly(audioBus.fm, prof.chord.slice(0, 2), '16n', v, offset, 'fm');
        triggerMetal('E6', '16n', 0.22 * intensity, offset + 0.03);
    } else if (prof.label === 'steel') {
        triggerMetal('A4', '8n', 0.36 * intensity, offset);
        triggerPoly(audioBus.fm, prof.chord.slice(0, 2), '16n', v, offset, 'fm');
    } else if (prof.label === 'quake' || prof.label === 'rock') {
        triggerSub(prof.hit, '8n', 0.55 * intensity, offset);
        triggerNoise('brown', prof.fFreq, 0.22, 0.38 * intensity, offset);
    } else if (prof.label === 'crackle' || prof.label === 'dragon' || prof.label === 'dark') {
        triggerPoly(audioBus.saw, prof.chord.slice(0, 2), '16n', v, offset, 'saw');
        triggerNoise(prof.noise, prof.fFreq, 0.16, 0.30 * intensity, offset);
    } else if (prof.label === 'sparkle') {
        prof.chord.slice(0, 3).forEach((n, i) => {
            triggerPoly(audioBus.fm, n, '16n', 0.28 * intensity, offset + i * 0.04, 'fm');
        });
    } else if (prof.label === 'ghost' || prof.label === 'acid') {
        triggerSweep(prof.sweep[0], prof.sweep[1], 0.22, v);
        triggerPoly(audioBus.fm, prof.chord.slice(0, 2), '8n', 0.30 * intensity, offset, 'fm');
    } else if (prof.label === 'wind' || prof.label === 'rustle') {
        triggerNoise('white', prof.fFreq, 0.18, 0.32 * intensity, offset);
        triggerPoly(voice, prof.chord.slice(0, 2), '16n', v, offset, prof.voice);
    } else if (prof.label === 'buzz') {
        triggerPoly(audioBus.saw, [prof.chord[0], prof.chord[1]], '32n', 0.32 * intensity, offset, 'saw');
        triggerPoly(audioBus.saw, [prof.chord[2], prof.chord[0]], '32n', 0.28 * intensity, offset + 0.05, 'saw');
    } else {
        triggerPoly(voice, prof.chord.slice(0, 2), '16n', v, offset, prof.voice);
        triggerNoise(prof.noise, prof.fFreq, 0.10, 0.20 * intensity, offset);
    }
}

// 主音效入口：結合「攻擊方式 / 階段 (kind)」與「寶可夢屬性 (moveType)」
export function playSFX(kind, moveType = '一般', phase = '') {
    if (!ensureAudio() || !audioBus) return;
    const prof = TYPE_SFX_PROFILE[moveType] || TYPE_SFX_PROFILE['一般'];
    const voice = getPolyVoice(prof);
    try {
        if (kind === 'melee') {
            // 近戰揮斬：破風掃音 + 厚實打擊 + 屬性點綴
            triggerNoise('white', Math.max(900, prof.fFreq * 1.1), 0.10, 0.42);
            triggerSub(prof.hit, '16n', 0.62);
            playTypeTexture(prof, 0.9, 0.01);
        } else if (kind === 'ranged') {
            // 彈道發射：明確前進滑音 + 屬性尾音
            triggerSweep(prof.sweep[0], prof.sweep[1] * 1.25, 0.13, 0.48);
            playTypeTexture(prof, 0.85, 0.01);
        } else if (kind === 'barrage') {
            // 高速連射：短促清脆彈響
            const shift = 0.92 + Math.random() * 0.24;
            triggerSweep(prof.sweep[0] * shift, prof.sweep[1] * shift, 0.07, 0.36);
            triggerNoise(prof.noise, prof.fFreq * shift, 0.06, 0.22);
        } else if (kind === 'dash') {
            // 突進衝刺：疾風掃過 + 上升能量
            triggerNoise('white', 1750, 0.16, 0.45);
            triggerSweep(prof.sweep[0] * 0.85, prof.sweep[1] * 1.45, 0.16, 0.42);
            playTypeTexture(prof, 0.75, 0.02);
        } else if (kind === 'aoe') {
            // 範圍轟炸：低頻震撼爆發 + 屬性餘震
            triggerSub(prof.hit, '4n', 0.90);
            triggerNoise('brown', Math.min(720, prof.fFreq * 0.65), 0.36, 0.62);
            playTypeTexture(prof, 1.15, 0.02);
        } else if (kind === 'beam') {
            // 蓄力光束：持續能量貫穿音
            triggerSweep(prof.sweep[0] * 1.1, prof.sweep[1] * 1.5, 0.34, 0.50);
            triggerPoly(voice, prof.chord.slice(0, 3), '4n', 0.48, 0, prof.voice);
            triggerNoise('white', prof.fFreq, 0.28, 0.35);
        } else if (kind === 'meteor') {
            // 天降群擊：墜落重擊 + 岩石碎裂聲
            triggerSub('C2', '8n', 0.78);
            triggerNoise('brown', 420, 0.24, 0.50);
            playTypeTexture(prof, 0.95, 0.02);
        } else if (kind === 'leap') {
            // 飛躍猛砸：落地地震衝擊
            triggerSub('E1', '4n', 0.92);
            triggerNoise('brown', 300, 0.30, 0.60);
            playTypeTexture(prof, 1.0, 0.02);
        } else if (kind === 'cone') {
            // 扇形掃射：寬頻噴射浪湧
            triggerNoise(prof.noise, prof.fFreq, 0.32, 0.55);
            triggerPoly(voice, prof.chord.slice(0, 3), '4n', 0.42, 0, prof.voice);
        } else if (kind === 'boomerang') {
            // 迴旋折返：雙段來回旋轉嗡鳴
            triggerSweep(prof.sweep[0], prof.sweep[1] * 1.2, 0.12, 0.38);
            triggerSweep(prof.sweep[1] * 1.1, prof.sweep[0] * 0.9, 0.12, 0.34);
            playTypeTexture(prof, 0.85, 0.02);
        } else if (kind === 'homing') {
            // 追蹤導彈：鎖定提示雙響 + 導引尾音
            triggerPoly(audioBus.fm, prof.chord[0], '32n', 0.36, 0, 'fm');
            triggerPoly(audioBus.fm, prof.chord[1] || prof.chord[0], '32n', 0.38, 0.055, 'fm');
            triggerSweep(prof.sweep[0] * 1.2, prof.sweep[1] * 1.5, 0.16, 0.32);
        } else if (kind === 'nova') {
            // 環形震波：向外擴散的震撼共鳴
            triggerSub(prof.hit, '4n', 0.82);
            triggerPoly(voice, prof.chord.slice(0, 3), '4n', 0.46, 0.01, prof.voice);
            triggerNoise(prof.noise, prof.fFreq, 0.28, 0.45);
        } else if (kind === 'vortex') {
            // 漩渦牽引：持續旋轉氣流渦動
            triggerNoise(prof.noise, Math.max(380, prof.fFreq * 0.8), 0.40, 0.48);
            triggerSweep(prof.sweep[0] * 0.8, prof.sweep[1] * 1.35, 0.35, 0.36);
            playTypeTexture(prof, 0.9, 0.02);
        } else if (kind === 'vortexTick') {
            // 漩渦持續傷害微音（輕柔不吵耳）
            playTypeTexture(prof, 0.42, 0);
        } else if (kind === 'chain') {
            // 閃電連鎖：連續折線爆裂琶音
            prof.chord.slice(0, 3).forEach((n, idx) => {
                triggerPoly(audioBus.saw, n, '32n', 0.36, idx * 0.045, 'saw');
            });
            if (prof.metal || moveType === '電') triggerMetal('G6', '32n', 0.30, 0.02);
            triggerNoise('white', Math.max(1600, prof.fFreq), 0.16, 0.34);
        } else if (kind === 'teleport') {
            // 瞬移奇襲：高速空間扭曲滑音
            triggerSweep(1040, 210, 0.12, 0.44);
            triggerPoly(audioBus.fm, prof.chord[0], '16n', 0.30, 0.02, 'fm');
        } else if (kind === 'sweep') {
            // 橫掃光束：厚實長音掃過戰場
            triggerSweep(prof.sweep[0], prof.sweep[1] * 1.3, 0.42, 0.48);
            triggerNoise(prof.noise, prof.fFreq, 0.38, 0.42);
            triggerPoly(voice, prof.chord.slice(0, 2), '4n', 0.40, 0.01, prof.voice);
        } else if (kind === 'trap') {
            // 設置陷阱：機械武裝雙聲
            triggerMetal('C5', '32n', 0.30, 0);
            triggerPoly(voice, prof.chord[0], '32n', 0.30, 0.07, prof.voice);
        } else if (kind === 'buff') {
            // 自身增幅：明亮上揚和弦
            ['C5','E5','G5','C6'].forEach((n, idx) => {
                triggerPoly(audioBus.tri, n, '16n', 0.36, idx * 0.055, 'tri');
            });
            playTypeTexture(prof, 0.55, 0.08);
        } else if (kind === 'debuff') {
            // 敵方削弱：低沉下降不協和音
            triggerSweep(480, 145, 0.28, 0.42);
            triggerPoly(audioBus.fm, ['Eb4','A3'], '8n', 0.34, 0.03, 'fm');
        } else if (kind === 'charge') {
            // 前搖蓄力：依屬性音階上揚聚能
            triggerSweep(prof.sweep[0] * 0.65, prof.sweep[1] * 1.35, 0.34, 0.34);
            triggerPoly(voice, prof.chord.slice(0, 2), '8n', 0.26, 0.04, prof.voice);
        } else if (kind === 'hit') {
            // 命中回饋：依屬性相剋倍率改變打擊厚重感與泛音
            if (phase === 'super') {
                triggerSub('A1', '8n', 0.85);
                triggerNoise('white', 1800, 0.12, 0.46);
                triggerPoly(audioBus.saw, prof.chord.slice(0, 2), '16n', 0.36, 0.02, 'saw');
            } else if (phase === 'resist') {
                triggerSub('G2', '32n', 0.38);
                triggerNoise('brown', 320, 0.07, 0.22);
            } else {
                triggerSub(prof.hit, '16n', 0.58);
                playTypeTexture(prof, 0.48, 0);
            }
        } else if (kind === 'boom') {
            triggerSub('C1', '4n', 0.92);
            triggerNoise('brown', 360, 0.34, 0.60);
            playTypeTexture(prof, 0.95, 0.01);
        } else if (kind === 'quake') {
            triggerSub('F1', '4n', 0.90);
            triggerNoise('brown', 220, 0.38, 0.58);
        } else if (kind === 'laser') {
            triggerSweep(prof.sweep[0] * 1.2, prof.sweep[1] * 1.5, 0.32, 0.48);
            triggerPoly(voice, prof.chord.slice(0, 3), '4n', 0.42, 0, prof.voice);
            triggerNoise('white', Math.max(1200, prof.fFreq), 0.24, 0.30);
        } else if (kind === 'megaStart') {
            // 全螢幕 Mega 過場第 1 階段：鑰石喚醒低頻共鳴＋水晶微光
            triggerSub('C2', '2n', 0.85);
            triggerSweep(160, 740, 0.55, 0.42);
            ['G4', 'B4', 'D5', 'G5'].forEach((n, i) => {
                triggerPoly(audioBus.tri, n, '8n', 0.32, 0.08 + i * 0.07, 'tri');
            });
        } else if (kind === 'megaResonate') {
            // 全螢幕 Mega 過場第 2 階段：DNA 雙螺旋光束匯聚與音階攀升
            triggerSweep(320, 1480, 0.65, 0.48);
            triggerNoise('white', 1900, 0.45, 0.28, 0.05);
            ['C4', 'E4', 'G4', 'B4', 'D5', 'F#5', 'A5', 'C6'].forEach((n, i) => {
                triggerPoly(i % 2 === 0 ? audioBus.fm : audioBus.tri, n, '16n', 0.36, i * 0.065, i % 2 === 0 ? 'fm' : 'tri');
            });
        } else if (kind === 'megaBurst') {
            // 全螢幕 Mega 過場第 3 階段：突破極限爆發＋史詩登場和弦
            triggerSub('C1', '2n', 0.96);
            triggerNoise('white', 2600, 0.36, 0.42);
            triggerNoise('brown', 420, 0.42, 0.55);
            triggerPoly(audioBus.saw, ['C4', 'G4', 'C5', 'E5'], '2n', 0.38, 0.03, 'saw');
            triggerPoly(audioBus.tri, ['C5', 'E5', 'G5', 'C6'], '2n', 0.46, 0.09, 'tri');
            triggerMetal('C6', '16n', 0.28, 0.04);
        } else if (kind === 'godStart') {
            // 神*阿爾宙斯降臨第 1A 階段：天空撕裂空間裂縫音（爆裂雷鳴＋撕裂高頻＋宇宙低鳴）
            triggerSub('D1', '2n', 0.92);
            triggerNoise('white', 3400, 0.42, 0.46);
            triggerNoise('brown', 280, 0.78, 0.58, 0.04);
            triggerSweep(920, 140, 0.65, 0.45);
            triggerMetal('F#6', '8n', 0.34, 0.02);
            triggerMetal('D6', '8n', 0.28, 0.14);
        } else if (kind === 'godPillar') {
            // 神*阿爾宙斯降臨第 1B 階段：宇宙顯現・創世光柱轟然貫穿天際
            triggerSub('D2', '2n', 0.95);
            triggerSweep(110, 740, 0.95, 0.48);
            triggerNoise('brown', 460, 0.85, 0.48, 0.02);
            ['D4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((n, i) => {
                triggerPoly(audioBus.fm, n, '2n', 0.34, 0.05 + i * 0.11, 'fm');
            });
            triggerMetal('A5', '4n', 0.24, 0.12);
        } else if (kind === 'godResonate') {
            // 神*阿爾宙斯降臨第 2 階段：18 石板依序點亮匯聚的聖潔琶音
            triggerSweep(280, 1760, 0.82, 0.46);
            triggerNoise('white', 2400, 0.55, 0.24, 0.04);
            ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'C#6', 'D6'].forEach((n, i) => {
                triggerPoly(i % 2 === 0 ? audioBus.fm : audioBus.tri, n, '16n', 0.34, i * 0.068, i % 2 === 0 ? 'fm' : 'tri');
            });
        } else if (kind === 'godDescend') {
            // 神*阿爾宙斯降臨第 3 階段：創世神光爆發＋大聖堂神聖和弦
            triggerSub('D1', '2n', 0.98);
            triggerNoise('white', 3000, 0.44, 0.40);
            triggerNoise('brown', 340, 0.50, 0.55);
            triggerPoly(audioBus.saw, ['D4', 'A4', 'D5', 'F#5'], '2n', 0.38, 0.03, 'saw');
            triggerPoly(audioBus.tri, ['D5', 'F#5', 'A5', 'C#6', 'E6'], '2n', 0.48, 0.09, 'tri');
            triggerPoly(audioBus.fm, ['A5', 'D6', 'F#6'], '2n', 0.36, 0.15, 'fm');
            triggerMetal('A6', '8n', 0.30, 0.05);
        } else if (kind === 'mega') {
            triggerSub('C2', '4n', 0.82);
            ['C4','G4','C5','E5','G5','C6'].forEach((n, i) => {
                triggerPoly(i % 2 === 0 ? audioBus.tri : audioBus.fm, n, '8n', 0.38, i * 0.055, i % 2 === 0 ? 'tri' : 'fm');
            });
            triggerNoise('white', 2400, 0.30, 0.34, 0.12);
        } else if (kind === 'sig') {
            triggerSub(prof.hit, '4n', 0.92);
            triggerPoly(voice, prof.chord, '4n', 0.50, 0.02, prof.voice);
            triggerSweep(prof.sweep[0] * 0.8, prof.sweep[1] * 1.4, 0.40, 0.44);
        } else if (kind === 'faint') {
            triggerSweep(360, 92, 0.45, 0.48);
            triggerSub('D2', '4n', 0.65, 0.08);
        } else if (kind === 'victory') {
            ['C5','E5','G5','C6'].forEach((n, i) => {
                triggerPoly(audioBus.tri, n, i === 3 ? '2n' : '8n', 0.46, i * 0.12, 'tri');
            });
            triggerPoly(audioBus.fm, ['G4','C5','E5'], '2n', 0.30, 0.36, 'fm');
        } else if (kind === 'defeat') {
            ['E4','D4','C4','A3'].forEach((n, i) => {
                triggerPoly(audioBus.fm, n, i === 3 ? '2n' : '8n', 0.38, i * 0.14, 'fm');
            });
        }
    } catch (e) {}
}

// ============================================================

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(val) {
  soundEnabled = !!val;
  return soundEnabled;
}
