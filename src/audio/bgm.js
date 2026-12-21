import * as Tone from 'tone';
import { loadBgmEnabled, saveBgmEnabled } from '../utils/storage.js';

/**
 * 6-Track Procedural Tone.js BGM Engine (100% offline, zero external audio assets).
 * Tracks:
 *  - 'title'   : Grand Horizon (heroic adventure overture for Title Screen)
 *  - 'select'  : Dex Lounge (upbeat modern synth groove for Team Selection)
 *  - 'battle'  : Arena Clash (high-tempo D-minor Pokemon battle theme)
 *  - 'mega'    : Beyond Evolution (hyper-energetic E-minor Mega showdown theme)
 *  - 'victory' : Champion Fanfare (triumphant brass fanfare + joyful loop)
 *  - 'defeat'  : Quiet Resolve (gentle piano & warm strings reflection loop)
 */

const _ = null;

// Each step = 1/8 note (8 steps per 4/4 bar).
// Tracks use 64 steps (8 bars) or intro + loop for seamless musical phrasing.
export const BGM_TRACKS = {
  // 1. 標題選單《榮耀序曲》— C 大調英雄冒險進行曲 (116 BPM)
  title: {
    name: '榮耀序曲',
    bpm: 116,
    stepDiv: 2, // 2 steps per beat (eighth notes)
    volume: 0.72,
    lead: [
      // Bar 1-2 (C -> G)
      'C5', _, 'E5', 'G5', 'C6', _, 'B5', 'G5',
      'B5', _, 'A5', 'G5', 'D5', _, 'G5', _,
      // Bar 3-4 (Am -> F -> G)
      'A5', _, 'G5', 'E5', 'C5', 'D5', 'E5', _,
      'F5', _, 'A5', 'G5', 'G5', _, _, _,
      // Bar 5-6 (C -> Em -> F -> G)
      'E5', 'G5', 'C6', _, 'D6', _, 'C6', 'B5',
      'A5', _, 'G5', 'A5', 'B5', _, 'G5', _,
      // Bar 7-8 (F -> G -> C)
      'A5', 'B5', 'C6', _, 'D6', _, 'B5', 'G5',
      'C6', _, _, _, 'G5', _, _, _,
    ],
    arp: [
      'C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4', 'G4',
      'G3', 'B3', 'D4', 'G4', 'D4', 'B3', 'G3', 'D4',
      'A3', 'C4', 'E4', 'A4', 'E4', 'C4', 'A3', 'E4',
      'F3', 'A3', 'C4', 'F4', 'G3', 'B3', 'D4', 'G4',
      'C4', 'E4', 'G4', 'C5', 'E4', 'G4', 'B4', 'E5',
      'F3', 'A3', 'C4', 'F4', 'G3', 'B3', 'D4', 'G4',
      'F3', 'A3', 'C4', 'F4', 'G3', 'B3', 'D4', 'G4',
      'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C5', _,
    ],
    chords: {
      0:  ['C3', 'E3', 'G3', 'C4'],
      8:  ['G2', 'B2', 'D3', 'G3'],
      16: ['A2', 'C3', 'E3', 'A3'],
      24: ['F2', 'A2', 'C3', 'F3'],
      28: ['G2', 'B2', 'D3', 'G3'],
      32: ['C3', 'E3', 'G3', 'C4'],
      36: ['E3', 'G3', 'B3', 'E4'],
      40: ['F2', 'A2', 'C3', 'F3'],
      44: ['G2', 'B2', 'D3', 'G3'],
      48: ['F2', 'A2', 'C3', 'F3'],
      52: ['G2', 'B2', 'D3', 'G3'],
      56: ['C3', 'E3', 'G3', 'C4'],
    },
    bass: [
      'C2', _, 'C2', _, 'G2', _, 'C2', _,
      'G1', _, 'G1', _, 'D2', _, 'G1', _,
      'A1', _, 'A1', _, 'E2', _, 'A1', _,
      'F1', _, 'F1', _, 'G1', _, 'G1', _,
      'C2', _, 'C2', _, 'E2', _, 'E2', _,
      'F1', _, 'F1', _, 'G1', _, 'B1', _,
      'F1', _, 'A1', _, 'G1', _, 'B1', _,
      'C2', _, 'G1', _, 'C2', _, _, _,
    ],
    drums: 'march',
  },

  // 2. 選擇寶可夢《圖鑑整備室》— F 大調輕快電子律動 (112 BPM)
  select: {
    name: '圖鑑整備室',
    bpm: 112,
    stepDiv: 2,
    volume: 0.62,
    lead: [
      // Bar 1-2 (Fmaj7 -> C/E)
      'A4', _, 'C5', 'D5', 'F5', _, 'E5', 'C5',
      'G4', _, 'C5', 'E5', 'D5', _, 'C5', _,
      // Bar 3-4 (Dm7 -> Bbmaj7 -> C)
      'A4', _, 'D5', 'F5', 'E5', _, 'D5', 'C5',
      'D5', _, 'F5', 'E5', 'C5', _, _, _,
      // Bar 5-6 (Fmaj7 -> Am7)
      'F5', _, 'E5', 'C5', 'A4', _, 'C5', 'D5',
      'E5', _, 'G5', 'E5', 'C5', _, 'A4', _,
      // Bar 7-8 (Bbmaj7 -> C7 -> F)
      'D5', _, 'F5', 'A5', 'G5', _, 'E5', 'C5',
      'F5', _, 'C5', _, 'A4', _, _, _,
    ],
    arp: [
      'F4', 'A4', 'C5', 'E5', 'C5', 'A4', 'F4', 'C5',
      'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4', 'C5',
      'D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'D4', 'A4',
      'Bb3', 'D4', 'F4', 'A4', 'C4', 'E4', 'G4', 'Bb4',
      'F4', 'A4', 'C5', 'E5', 'C5', 'A4', 'F4', 'C5',
      'A3', 'C4', 'E4', 'G4', 'E4', 'C4', 'A3', 'E4',
      'Bb3', 'D4', 'F4', 'A4', 'C4', 'E4', 'G4', 'Bb4',
      'F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'F4', _,
    ],
    chords: {
      0:  ['F3', 'A3', 'C4', 'E4'],
      8:  ['E3', 'G3', 'C4', 'E4'],
      16: ['D3', 'F3', 'A3', 'C4'],
      24: ['Bb2', 'D3', 'F3', 'A3'],
      28: ['C3', 'E3', 'G3', 'Bb3'],
      32: ['F3', 'A3', 'C4', 'E4'],
      40: ['A2', 'C3', 'E3', 'G3'],
      48: ['Bb2', 'D3', 'F3', 'A3'],
      52: ['C3', 'E3', 'G3', 'Bb3'],
      56: ['F3', 'A3', 'C4', 'F4'],
    },
    bass: [
      'F2', _, _, 'F2', 'C3', _, 'F2', _,
      'E2', _, _, 'E2', 'C3', _, 'E2', _,
      'D2', _, _, 'D2', 'A2', _, 'D2', _,
      'Bb1', _, 'F2', _, 'C2', _, 'G2', _,
      'F2', _, _, 'F2', 'C3', _, 'A2', _,
      'A1', _, _, 'A1', 'E2', _, 'G2', _,
      'Bb1', _, 'F2', _, 'C2', _, 'G2', _,
      'F2', _, 'C2', _, 'F2', _, _, _,
    ],
    drums: 'lounge',
  },

  // 3. 戰鬥時《競技場交鋒》— D 小調疾走熱血對戰曲 (154 BPM)
  battle: {
    name: '競技場交鋒',
    bpm: 154,
    stepDiv: 2,
    volume: 0.76,
    lead: [
      // Bar 1-2 (Dm driving riff)
      'D5', 'A4', 'D5', 'F5', 'E5', 'D5', 'C5', 'A4',
      'D5', _, 'F5', 'G5', 'A5', _, 'G5', 'F5',
      // Bar 3-4 (Bb -> C -> A)
      'Bb5', _, 'A5', 'G5', 'F5', 'G5', 'A5', _,
      'G5', 'F5', 'E5', 'D5', 'E5', _, 'A4', _,
      // Bar 5-6 (Dm -> Gm -> C -> F)
      'D5', 'F5', 'A5', _, 'Bb5', 'A5', 'G5', 'F5',
      'G5', _, 'C6', 'Bb5', 'A5', _, 'F5', _,
      // Bar 7-8 (Bb -> A7 -> Dm climax)
      'Bb5', 'A5', 'G5', 'F5', 'E5', 'F5', 'G5', 'A5',
      'D6', _, 'A5', _, 'F5', _, 'E5', _,
    ],
    arp: [
      'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'D4', 'A4',
      'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'C4', 'A4',
      'Bb3', 'D4', 'F4', 'Bb4', 'C4', 'E4', 'G4', 'C5',
      'A3', 'C#4', 'E4', 'A4', 'E4', 'C#4', 'A3', 'E4',
      'D4', 'F4', 'A4', 'D5', 'G3', 'Bb3', 'D4', 'G4',
      'C4', 'E4', 'G4', 'C5', 'F3', 'A3', 'C4', 'F4',
      'Bb3', 'D4', 'F4', 'Bb4', 'A3', 'C#4', 'E4', 'A4',
      'D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'E4', 'C#4',
    ],
    chords: {
      0:  ['D3', 'F3', 'A3'],
      8:  ['D3', 'F3', 'A3'],
      16: ['Bb2', 'D3', 'F3'],
      20: ['C3', 'E3', 'G3'],
      24: ['A2', 'C#3', 'E3'],
      32: ['D3', 'F3', 'A3'],
      36: ['G2', 'Bb2', 'D3'],
      40: ['C3', 'E3', 'G3'],
      44: ['F2', 'A2', 'C3'],
      48: ['Bb2', 'D3', 'F3'],
      52: ['A2', 'C#3', 'E3'],
      56: ['D3', 'F3', 'A3'],
    },
    bass: [
      'D2', 'D2', 'D3', 'D2', 'D2', 'D2', 'C2', 'A1',
      'D2', 'D2', 'D3', 'D2', 'D2', 'F2', 'G2', 'A2',
      'Bb1', 'Bb1', 'Bb2', 'Bb1', 'C2', 'C2', 'C3', 'C2',
      'A1', 'A1', 'A2', 'A1', 'A1', 'B1', 'C#2', 'A1',
      'D2', 'D2', 'D3', 'D2', 'G1', 'G1', 'G2', 'G1',
      'C2', 'C2', 'C3', 'C2', 'F1', 'F1', 'F2', 'F1',
      'Bb1', 'Bb1', 'Bb2', 'Bb1', 'A1', 'A1', 'A2', 'A1',
      'D2', 'D2', 'A1', 'A1', 'D2', 'F2', 'E2', 'C#2',
    ],
    drums: 'battle',
  },

  // 4. Mega 進化時《超越極限・MEGA AWAKENING》— E 小調超高燃史詩決戰曲 (166 BPM)
  mega: {
    name: '超越極限・MEGA 決戰',
    bpm: 166,
    stepDiv: 2,
    volume: 0.80,
    lead: [
      // Bar 1-2 (Em soaring heroic theme)
      'E5', 'G5', 'B5', _, 'E6', _, 'D6', 'B5',
      'C6', _, 'B5', 'A5', 'B5', _, 'G5', _,
      // Bar 3-4 (C -> D -> Em -> B7)
      'C6', 'B5', 'A5', 'G5', 'A5', 'B5', 'D6', _,
      'E6', _, 'D6', 'C6', 'B5', _, 'F#5', _,
      // Bar 5-6 (G -> D -> Em -> C)
      'G5', 'B5', 'D6', _, 'F#6', _, 'E6', 'D6',
      'E6', _, 'B5', 'D6', 'C6', _, 'G5', _,
      // Bar 7-8 (Am -> B7 -> Em triumph surge)
      'A5', 'B5', 'C6', 'D6', 'B5', 'D#6', 'F#6', _,
      'E6', _, 'B5', 'G5', 'E6', _, _, _,
    ],
    arp: [
      'E4', 'G4', 'B4', 'E5', 'B4', 'G4', 'E5', 'B5',
      'C4', 'E4', 'G4', 'C5', 'D4', 'F#4', 'A4', 'D5',
      'C4', 'E4', 'G4', 'C5', 'D4', 'F#4', 'A4', 'D5',
      'E4', 'G4', 'B4', 'E5', 'B3', 'D#4', 'F#4', 'B4',
      'G4', 'B4', 'D5', 'G5', 'D4', 'F#4', 'A4', 'D5',
      'E4', 'G4', 'B4', 'E5', 'C4', 'E4', 'G4', 'C5',
      'A3', 'C4', 'E4', 'A4', 'B3', 'D#4', 'F#4', 'B4',
      'E4', 'G4', 'B4', 'E5', 'G5', 'B5', 'E6', 'B5',
    ],
    chords: {
      0:  ['E3', 'G3', 'B3', 'E4'],
      8:  ['C3', 'E3', 'G3', 'C4'],
      12: ['D3', 'F#3', 'A3', 'D4'],
      16: ['C3', 'E3', 'G3', 'C4'],
      20: ['D3', 'F#3', 'A3', 'D4'],
      24: ['E3', 'G3', 'B3', 'E4'],
      28: ['B2', 'D#3', 'F#3', 'B3'],
      32: ['G3', 'B3', 'D4'],
      36: ['D3', 'F#3', 'A3'],
      40: ['E3', 'G3', 'B3'],
      44: ['C3', 'E3', 'G3'],
      48: ['A2', 'C3', 'E3', 'A3'],
      52: ['B2', 'D#3', 'F#3', 'B3'],
      56: ['E3', 'G3', 'B3', 'E4'],
    },
    bass: [
      'E2', 'E2', 'E3', 'E2', 'E2', 'E2', 'D2', 'B1',
      'C2', 'C2', 'C3', 'C2', 'D2', 'D2', 'D3', 'D2',
      'C2', 'C2', 'C3', 'C2', 'D2', 'D2', 'F#2', 'D2',
      'E2', 'E2', 'E3', 'E2', 'B1', 'B1', 'F#2', 'B1',
      'G1', 'G1', 'G2', 'G1', 'D2', 'D2', 'A2', 'D2',
      'E2', 'E2', 'B2', 'E2', 'C2', 'C2', 'G2', 'C2',
      'A1', 'A1', 'E2', 'A1', 'B1', 'B1', 'D#2', 'F#2',
      'E2', 'E2', 'B1', 'D2', 'E2', 'G2', 'B2', 'E2',
    ],
    drums: 'mega',
  },

  // 5. 獲勝時《冠軍凱旋》— Bb 大調勝利號角＋歡慶循環 (130 BPM)
  victory: {
    name: '冠軍凱旋',
    bpm: 130,
    stepDiv: 2,
    volume: 0.74,
    loopStart: 8, // 0..7 為一次性勝利號角，8..39 無縫循環歡慶！
    lead: [
      // Intro Fanfare (steps 0-7)
      'F5', 'F5', 'F5', 'Bb5', _, 'D6', 'C6', 'Bb5',
      // Loop Bar 1-2 (Bb -> F)
      'D6', _, 'C6', 'Bb5', 'F5', _, 'G5', 'A5',
      'Bb5', _, 'C6', 'D6', 'C6', _, 'A5', _,
      // Loop Bar 3-4 (Eb -> F -> Bb)
      'G5', _, 'Bb5', 'Eb6', 'D6', _, 'C6', 'Bb5',
      'C6', _, 'A5', 'F5', 'Bb5', _, _, _,
    ],
    arp: [
      'Bb4', 'D5', 'F5', 'Bb5', 'D5', 'F5', 'Bb5', 'D6',
      'Bb4', 'D5', 'F5', 'Bb5', 'F5', 'D5', 'Bb4', 'F5',
      'F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'F4', 'C5',
      'Eb4', 'G4', 'Bb4', 'Eb5', 'F4', 'A4', 'C5', 'F5',
      'Bb4', 'D5', 'F5', 'Bb5', 'D6', 'Bb5', 'F5', 'D5',
    ],
    chords: {
      0:  ['Bb3', 'D4', 'F4'],
      3:  ['Bb3', 'D4', 'F4', 'Bb4'],
      8:  ['Bb3', 'D4', 'F4'],
      16: ['F3', 'A3', 'C4'],
      24: ['Eb3', 'G3', 'Bb3'],
      28: ['F3', 'A3', 'C4'],
      32: ['F3', 'A3', 'C4'],
      36: ['Bb3', 'D4', 'F4', 'Bb4'],
    },
    bass: [
      'Bb1', 'Bb1', 'Bb1', 'Bb2', _, 'F2', 'D2', 'Bb1',
      'Bb1', _, 'F2', _, 'Bb1', _, 'D2', _,
      'F1', _, 'C2', _, 'F1', _, 'A1', _,
      'Eb2', _, 'Bb2', _, 'F2', _, 'C2', _,
      'F1', _, 'A1', _, 'Bb1', _, 'F2', _,
    ],
    drums: 'victory',
  },

  // 6. 戰敗時《餘暉再起》— A 小調溫柔鋼琴與弦樂沉澱 (78 BPM)
  defeat: {
    name: '餘暉再起',
    bpm: 78,
    stepDiv: 2,
    volume: 0.64,
    lead: [
      // Bar 1-2 (Am -> Fmaj7)
      'E5', _, 'D5', 'C5', 'B4', _, 'A4', _,
      'C5', _, 'B4', 'A4', 'E4', _, _, _,
      // Bar 3-4 (Dm7 -> E7)
      'F4', _, 'A4', 'C5', 'B4', _, 'A4', 'G#4',
      'E4', _, _, _, _, _, 'E4', 'G#4',
      // Bar 5-6 (Am -> G -> F)
      'A4', _, 'C5', 'E5', 'D5', _, 'B4', 'G4',
      'A4', _, 'C5', 'B4', 'A4', _, 'E4', _,
      // Bar 7-8 (Dm -> E -> Am hopeful cadence)
      'F4', _, 'G4', 'A4', 'B4', _, 'C5', 'B4',
      'A4', _, _, _, _, _, _, _,
    ],
    arp: [
      'A3', 'E4', 'A4', 'C5', 'E4', 'A4', _, _,
      'F3', 'C4', 'F4', 'A4', 'C4', 'F4', _, _,
      'D3', 'A3', 'D4', 'F4', 'E3', 'B3', 'E4', 'G#4',
      'E3', 'B3', 'E4', _, _, _, _, _,
      'A3', 'E4', 'A4', 'C5', 'G3', 'D4', 'G4', 'B4',
      'F3', 'C4', 'F4', 'A4', 'C4', 'E4', _, _,
      'D3', 'A3', 'D4', 'F4', 'E3', 'B3', 'E4', 'G#4',
      'A3', 'E4', 'A4', 'B4', 'C5', _, _, _,
    ],
    chords: {
      0:  ['A2', 'C3', 'E3', 'A3'],
      8:  ['F2', 'A2', 'C3', 'E3'],
      16: ['D2', 'F2', 'A2', 'C3'],
      20: ['E2', 'G#2', 'B2', 'E3'],
      32: ['A2', 'C3', 'E3'],
      36: ['G2', 'B2', 'D3'],
      40: ['F2', 'A2', 'C3', 'E3'],
      48: ['D2', 'F2', 'A2'],
      52: ['E2', 'G#2', 'B2'],
      56: ['A2', 'C3', 'E3', 'A3'],
    },
    bass: [
      'A1', _, _, _, 'E2', _, _, _,
      'F1', _, _, _, 'C2', _, _, _,
      'D1', _, _, _, 'E1', _, _, _,
      'E1', _, _, _, _, _, _, _,
      'A1', _, _, _, 'G1', _, _, _,
      'F1', _, _, _, 'C2', _, _, _,
      'D1', _, _, _, 'E1', _, _, _,
      'A1', _, _, _, _, _, _, _,
    ],
    drums: 'none',
  },
};

let bgmEnabled = loadBgmEnabled();
let bgmBus = null;
let bgmReady = false;
let desiredTrack = 'title';
let activeTrack = null;
let stepIndex = 0;
let nextStepTime = 0;
let schedulerTimer = null;
let duckLevel = 1.0; // Pause or Cutscene ducking factor (0..1)
let isTabHidden = false;
let unlockBound = false;

function ensureBgmBus() {
  if (bgmReady && bgmBus) return true;
  try {
    if (typeof Tone === 'undefined') return false;
    const limiter = new Tone.Limiter(-3).toDestination();
    const master = new Tone.Gain(0).connect(limiter);
    const reverb = new Tone.Freeverb({ roomSize: 0.42, dampening: 3200, wet: 0.20 }).connect(master);

    const leadFilter = new Tone.Filter(2800, 'lowpass').connect(reverb);
    const lead = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth', count: 2, spread: 14 },
      envelope: { attack: 0.015, decay: 0.16, sustain: 0.35, release: 0.22 },
    }).connect(leadFilter);
    lead.maxPolyphony = 16;
    lead.volume.value = -16;

    const arpFilter = new Tone.Filter(3400, 'lowpass').connect(reverb);
    const arp = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 2,
      modulationIndex: 3.2,
      oscillator: { type: 'sine' },
      modulation: { type: 'triangle' },
      envelope: { attack: 0.008, decay: 0.14, sustain: 0.10, release: 0.24 },
    }).connect(arpFilter);
    arp.maxPolyphony = 20;
    arp.volume.value = -21;

    const padFilter = new Tone.Filter(1350, 'lowpass').connect(reverb);
    const pad = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.16, decay: 0.30, sustain: 0.55, release: 0.55 },
    }).connect(padFilter);
    pad.maxPolyphony = 20;
    pad.volume.value = -22;

    const bassFilter = new Tone.Filter(520, 'lowpass').connect(master);
    const bass = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.01, decay: 0.14, sustain: 0.45, release: 0.12 },
      filterEnvelope: { attack: 0.01, decay: 0.12, sustain: 0.4, release: 0.12, baseFrequency: 120, octaves: 2.2 },
    }).connect(bassFilter);
    bass.volume.value = -13;

    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 4.5,
      envelope: { attack: 0.003, decay: 0.16, sustain: 0, release: 0.08 },
    }).connect(master);
    kick.volume.value = -13;

    const snareFilter = new Tone.Filter(1750, 'bandpass').connect(master);
    const snare = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.003, decay: 0.11, sustain: 0, release: 0.04 },
    }).connect(snareFilter);
    snare.volume.value = -21;

    const hatFilter = new Tone.Filter(6800, 'highpass').connect(master);
    const hat = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.002, decay: 0.035, sustain: 0, release: 0.02 },
    }).connect(hatFilter);
    hat.volume.value = -28;

    bgmBus = { limiter, master, reverb, lead, arp, pad, bass, kick, snare, hat, leadFilter, padFilter };
    bgmReady = true;
    return true;
  } catch (_) {
    return false;
  }
}

function getTargetGain() {
  if (!bgmEnabled || isTabHidden || !activeTrack) return 0;
  const tr = BGM_TRACKS[activeTrack];
  const baseVol = tr ? tr.volume : 0.7;
  return baseVol * duckLevel;
}

function rampMasterGain(target, durationSec = 0.2) {
  if (!bgmBus) return;
  try {
    const now = Tone.now();
    bgmBus.master.gain.cancelScheduledValues(now);
    bgmBus.master.gain.setValueAtTime(bgmBus.master.gain.value, now);
    bgmBus.master.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, target)), now + Math.max(0.03, durationSec));
  } catch (_) {}
}

function releaseAllVoices() {
  if (!bgmBus) return;
  try {
    bgmBus.lead.releaseAll();
    bgmBus.arp.releaseAll();
    bgmBus.pad.releaseAll();
  } catch (_) {}
}

function triggerDrumStep(style, stepInBar, time, stepDur) {
  if (!bgmBus || style === 'none') return;
  try {
    if (style === 'march') {
      if (stepInBar === 0 || stepInBar === 4) bgmBus.kick.triggerAttackRelease('C1', '16n', time, 0.72);
      if (stepInBar === 2 || stepInBar === 6) bgmBus.snare.triggerAttackRelease('16n', time, 0.42);
      if (stepInBar % 2 === 1) bgmBus.hat.triggerAttackRelease('32n', time, 0.25);
    } else if (style === 'lounge') {
      if (stepInBar === 0 || stepInBar === 5) bgmBus.kick.triggerAttackRelease('D1', '16n', time, 0.55);
      if (stepInBar === 4) bgmBus.snare.triggerAttackRelease('16n', time, 0.30);
      bgmBus.hat.triggerAttackRelease('32n', time, stepInBar % 2 === 0 ? 0.26 : 0.14);
    } else if (style === 'battle') {
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 4) bgmBus.kick.triggerAttackRelease('C1', '16n', time, 0.85);
      if (stepInBar === 2 || stepInBar === 6) bgmBus.snare.triggerAttackRelease('16n', time, 0.62);
      bgmBus.hat.triggerAttackRelease('32n', time, stepInBar % 2 === 0 ? 0.36 : 0.20);
    } else if (style === 'mega') {
      if (stepInBar === 0 || stepInBar === 1 || stepInBar === 4 || stepInBar === 5) {
        bgmBus.kick.triggerAttackRelease('C1', '16n', time, stepInBar % 4 === 0 ? 0.92 : 0.62);
      }
      if (stepInBar === 2 || stepInBar === 6 || stepInBar === 7) {
        bgmBus.snare.triggerAttackRelease('16n', time, stepInBar === 7 ? 0.38 : 0.70);
      }
      bgmBus.hat.triggerAttackRelease('32n', time, 0.34);
    } else if (style === 'victory') {
      if (stepInBar === 0 || stepInBar === 4) bgmBus.kick.triggerAttackRelease('C1', '16n', time, 0.75);
      if (stepInBar === 2 || stepInBar === 6) bgmBus.snare.triggerAttackRelease('16n', time, 0.48);
      if (stepInBar % 2 === 0) bgmBus.hat.triggerAttackRelease('32n', time, 0.25);
    }
  } catch (_) {}
}

function scheduleSingleStep(track, idx, time, stepDur) {
  if (!bgmBus || !track) return;
  const leadNote = track.lead[idx];
  const arpNote = track.arp && track.arp[idx];
  const bassNote = track.bass && track.bass[idx];
  const chord = track.chords && track.chords[idx];

  // Adjust lead timbre subtly per mood (warm/soft for defeat & select, bright for battle & mega)
  const isSoft = activeTrack === 'defeat' || activeTrack === 'select';
  try {
    bgmBus.leadFilter.frequency.setValueAtTime(
      activeTrack === 'defeat' ? 1400 : activeTrack === 'select' ? 2100 : activeTrack === 'mega' ? 3600 : 2800,
      time,
    );
  } catch (_) {}

  try {
    if (leadNote) {
      // Sustain longer if followed by rests
      let span = 1;
      while (idx + span < track.lead.length && !track.lead[idx + span] && span < 4) span++;
      const dur = Math.max(0.08, stepDur * span * (isSoft ? 0.92 : 0.84));
      bgmBus.lead.triggerAttackRelease(leadNote, dur, time, isSoft ? 0.56 : 0.72);
    }
  } catch (_) {}

  try {
    if (arpNote) {
      const dur = Math.max(0.06, stepDur * (activeTrack === 'defeat' ? 1.45 : 0.75));
      bgmBus.arp.triggerAttackRelease(arpNote, dur, time, activeTrack === 'mega' ? 0.62 : 0.46);
    }
  } catch (_) {}

  try {
    if (chord) {
      bgmBus.pad.triggerAttackRelease(chord, stepDur * 3.8, time, activeTrack === 'defeat' ? 0.48 : 0.36);
    }
  } catch (_) {}

  try {
    if (bassNote) {
      const dur = Math.max(0.06, stepDur * (activeTrack === 'defeat' ? 3.2 : 0.82));
      bgmBus.bass.triggerAttackRelease(bassNote, dur, time, activeTrack === 'defeat' ? 0.42 : 0.68);
    }
  } catch (_) {}

  triggerDrumStep(track.drums, idx % 8, time, stepDur);
}

function tickScheduler() {
  if (!bgmEnabled || isTabHidden || !activeTrack || !bgmBus) return;
  if (!Tone.context || Tone.context.state !== 'running') return;

  const track = BGM_TRACKS[activeTrack];
  if (!track) return;

  const stepDur = 60 / track.bpm / (track.stepDiv || 2);
  const now = Tone.now();

  // Recover gracefully if tab lagged
  if (nextStepTime < now - 0.15) {
    nextStepTime = now + 0.04;
  }

  const lookahead = 0.14;
  let guard = 0;
  while (nextStepTime < now + lookahead && guard < 8) {
    scheduleSingleStep(track, stepIndex, nextStepTime, stepDur);
    nextStepTime += stepDur;
    stepIndex++;
    if (stepIndex >= track.lead.length) {
      stepIndex = track.loopStart || 0;
    }
    guard++;
  }
}

function startScheduler() {
  if (schedulerTimer) return;
  schedulerTimer = setInterval(tickScheduler, 30);
}

function stopScheduler() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

function activateTrack(trackKey, { restart = false, fadeInSec = 0.25 } = {}) {
  if (!BGM_TRACKS[trackKey]) return;
  desiredTrack = trackKey;
  if (!bgmEnabled || isTabHidden) {
    activeTrack = trackKey;
    return;
  }
  if (!ensureBgmBus()) return;
  if (!Tone.context || Tone.context.state !== 'running') {
    activeTrack = trackKey;
    return;
  }

  const isSame = activeTrack === trackKey && !restart && !!schedulerTimer;
  if (isSame) {
    rampMasterGain(getTargetGain(), 0.2);
    return;
  }

  activeTrack = trackKey;
  releaseAllVoices();
  stepIndex = 0;
  nextStepTime = Tone.now() + 0.05;
  startScheduler();
  rampMasterGain(getTargetGain(), fadeInSec);
}

export function unlockBgmAudio() {
  if (!bgmEnabled || isTabHidden) return;
  try {
    if (typeof Tone === 'undefined') return;
    if (bgmReady && schedulerTimer && Tone.context && Tone.context.state === 'running' && activeTrack === desiredTrack) {
      return;
    }
    ensureBgmBus();
    const startAndPlay = () => {
      if (!bgmEnabled || isTabHidden) return;
      if (desiredTrack) {
        activateTrack(desiredTrack, { restart: !schedulerTimer, fadeInSec: 0.35 });
      }
    };
    if (Tone.context && Tone.context.state !== 'running') {
      Tone.start().then(startAndPlay).catch(() => {});
    } else {
      startAndPlay();
    }
  } catch (_) {}
}

export function setBgmTrack(trackKey, opts = {}) {
  if (!BGM_TRACKS[trackKey]) return;
  desiredTrack = trackKey;
  if (!bgmEnabled) {
    activeTrack = trackKey;
    return;
  }
  if (Tone.context && Tone.context.state === 'running') {
    activateTrack(trackKey, opts);
  } else {
    activeTrack = trackKey;
  }
}

export function setBgmDuck(level = 1.0, fadeSec = 0.22) {
  duckLevel = Math.max(0, Math.min(1, level));
  if (bgmReady && bgmBus && bgmEnabled && !isTabHidden) {
    rampMasterGain(getTargetGain(), fadeSec);
  }
}

export function isBgmEnabled() {
  return bgmEnabled;
}

export function setBgmEnabled(nextVal) {
  bgmEnabled = !!nextVal;
  saveBgmEnabled(bgmEnabled);
  if (bgmEnabled) {
    unlockBgmAudio();
  } else {
    rampMasterGain(0, 0.14);
    releaseAllVoices();
    stopScheduler();
  }
  syncBgmButtonsUI();
  return bgmEnabled;
}

export function toggleBgmEnabled() {
  return setBgmEnabled(!bgmEnabled);
}

export function getCurrentBgmTrack() {
  return desiredTrack;
}

export function syncBgmButtonsUI() {
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => {
    const compact = btn.dataset.bgmToggle === 'icon';
    if (compact) {
      btn.textContent = bgmEnabled ? '🎵' : '🔇';
    } else {
      btn.textContent = bgmEnabled ? '🎵 BGM 開' : '🔇 BGM 關';
    }
    btn.title = bgmEnabled ? '關閉背景音樂 (BGM)' : '開啟背景音樂 (BGM)';
    btn.setAttribute('aria-pressed', bgmEnabled ? 'true' : 'false');
    btn.classList.toggle('opacity-60', !bgmEnabled);
  });
}

export function initBgmSystem() {
  syncBgmButtonsUI();
  if (unlockBound) return;
  unlockBound = true;

  const handleFirstGesture = () => {
    unlockBgmAudio();
  };
  window.addEventListener('pointerdown', handleFirstGesture, { passive: true, capture: true });
  window.addEventListener('keydown', handleFirstGesture, { passive: true, capture: true });

  document.addEventListener('visibilitychange', () => {
    isTabHidden = !!document.hidden;
    if (isTabHidden) {
      rampMasterGain(0, 0.1);
      releaseAllVoices();
      stopScheduler();
    } else if (bgmEnabled && desiredTrack) {
      unlockBgmAudio();
    }
  });
}
