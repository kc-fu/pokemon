import { TYPE_COLORS } from './types.js';

export const SIGNATURE_MOVES = {
    150:  { name:'精神擊破',     type:'超能力', cat:'aoe',      power:100, cd:4.4, sigFx:'psystrike',    sigColor:'#f472b6' },
    249:  { name:'氣旋攻擊',     type:'飛行',   cat:'beam',     power:100, cd:4.5, sigFx:'aeroblast',    sigColor:'#bae6fd' },
    250:  { name:'神聖之火',     type:'火',     cat:'meteor',   power:100, cd:4.5, sigFx:'sacredfire',   sigColor:'#fb923c' },
    380:  { name:'薄霧球',       type:'超能力', cat:'aoe',      power:94,  cd:4.2, sigFx:'mistball',     sigColor:'#f9a8d4' },
    381:  { name:'潔淨光芒',     type:'超能力', cat:'beam',     power:96,  cd:4.2, sigFx:'lusterpurge',  sigColor:'#7dd3fc' },
    382:  { name:'根源波動',     type:'水',     cat:'aoe',      power:110, cd:4.8, sigFx:'originpulse',  sigColor:'#38bdf8' },
    383:  { name:'斷崖之劍',     type:'地面',   cat:'aoe',      power:112, cd:4.8, sigFx:'precipice',    sigColor:'#f97316' },
    384:  { name:'畫龍點睛',     type:'飛行',   cat:'leap',     power:120, cd:5.0, sigFx:'dragonascent', sigColor:'#4ade80' },
    386:  { name:'精神突進',     type:'超能力', cat:'beam',     power:116, cd:4.8, sigFx:'psychoboost',  sigColor:'#e879f9' },
    483:  { name:'時光咆哮',     type:'龍',     cat:'beam',     power:118, cd:5.2, sigFx:'roaroftime',   sigColor:'#38bdf8' },
    484:  { name:'亞空裂斬',     type:'龍',     cat:'aoe',      power:108, cd:4.8, sigFx:'spacialrend',  sigColor:'#f472b6' },
    486:  { name:'捏碎',         type:'一般',   cat:'leap',     power:110, cd:4.6, sigFx:'crushgrip',    sigColor:'#eab308' },
    487:  { name:'暗影潛襲',     type:'幽靈',   cat:'teleport', power:114, cd:5.0, sigFx:'shadowforce',  sigColor:'#ef4444' },
    491:  { name:'暗黑洞',       type:'惡',     cat:'debuff',   power:92,  cd:4.8, sigFx:'darkvoid',     sigColor:'#64748b' },
    492:  { name:'種子閃光',     type:'草',     cat:'cone',     power:108, cd:4.6, sigFx:'seedflare',    sigColor:'#4ade80' },
    493:  { name:'制裁光礫',     type:'一般',   cat:'meteor',   power:112, cd:4.8, sigFx:'judgment',     sigColor:'#facc15' },
    643:  { name:'青焰',         type:'火',     cat:'cone',     power:114, cd:4.8, sigFx:'blueflare',    sigColor:'#60a5fa' },
    644:  { name:'交錯閃電',     type:'電',     cat:'dash',     power:114, cd:4.8, sigFx:'boltstrike',   sigColor:'#facc15' },
    646:  { name:'冰封世界',     type:'冰',     cat:'cone',     power:102, cd:4.6, sigFx:'glaciate',     sigColor:'#67e8f9' },
    647:  { name:'神秘之劍',     type:'格鬥',   cat:'dash',     power:96,  cd:4.2, sigFx:'secretsword',  sigColor:'#38bdf8' },
    648:  { name:'古老之歌',     type:'一般',   cat:'cone',     power:90,  cd:4.2, sigFx:'relicsong',    sigColor:'#a7f3d0' },
    649:  { name:'高科技光炮',   type:'鋼',     cat:'beam',     power:106, cd:4.6, sigFx:'technoblast',  sigColor:'#f97316' },
    716:  { name:'大地掌控',     type:'妖精',   cat:'buff',     power:0,   cd:6.2, sigFx:'geomancy',     sigColor:'#f472b6' },
    717:  { name:'死亡之翼',     type:'飛行',   cat:'beam',     power:100, cd:4.6, sigFx:'oblivionwing', sigColor:'#f43f5e' },
    718:  { name:'核心懲罰者',   type:'龍',     cat:'aoe',      power:116, cd:5.2, sigFx:'coreenforcer', sigColor:'#4ade80' },
    719:  { name:'鑽石風暴',     type:'岩石',   cat:'meteor',   power:100, cd:4.5, sigFx:'diamondstorm', sigColor:'#f9a8d4' },
    720:  { name:'異次元猛攻',   type:'惡',     cat:'melee',    power:104, cd:4.6, sigFx:'hyperspace',   sigColor:'#fbbf24' },
    721:  { name:'蒸汽爆炸',     type:'水',     cat:'cone',     power:106, cd:4.5, sigFx:'steam',        sigColor:'#7dd3fc' },
    785:  { name:'自然之怒',     type:'妖精',   cat:'aoe',      power:96,  cd:4.4, sigFx:'naturesmad',   sigColor:'#fde047' },
    791:  { name:'流星閃衝',     type:'鋼',     cat:'dash',     power:106, cd:4.6, sigFx:'sunsteel',     sigColor:'#fbbf24' },
    792:  { name:'暗影之光',     type:'幽靈',   cat:'beam',     power:106, cd:4.6, sigFx:'moongeist',    sigColor:'#c084fc' },
    800:  { name:'棱鏡鐳射',     type:'超能力', cat:'beam',     power:120, cd:5.2, sigFx:'prismlaser',   sigColor:'#f472b6' },
    802:  { name:'暗影偷盜',     type:'幽靈',   cat:'dash',     power:96,  cd:4.2, sigFx:'spectral',     sigColor:'#a855f7' },
    807:  { name:'等離子閃電拳', type:'電',     cat:'dash',     power:104, cd:4.3, sigFx:'plasmafists',  sigColor:'#22d3ee' },
    888:  { name:'巨獸斬',       type:'鋼',     cat:'melee',    power:116, cd:4.8, sigFx:'behemothblade',sigColor:'#38bdf8' },
    889:  { name:'巨獸彈',       type:'鋼',     cat:'dash',     power:108, cd:4.6, sigFx:'behemothbash', sigColor:'#f43f5e' },
    890:  { name:'無極光束',     type:'龍',     cat:'beam',     power:122, cd:5.4, sigFx:'eternabeam',   sigColor:'#c084fc' },
    892:  { name:'暗冥強擊',     type:'惡',     cat:'dash',     power:100, cd:4.3, sigFx:'wickedblow',   sigColor:'#64748b' },
    894:  { name:'雷電囚籠',     type:'電',     cat:'aoe',      power:100, cd:4.2, sigFx:'thundercage',  sigColor:'#fde047' },
    895:  { name:'巨龍威能',     type:'龍',     cat:'beam',     power:108, cd:4.6, sigFx:'dragonenergy', sigColor:'#ef4444' },
    898:  { name:'雪矛',         type:'冰',     cat:'cone',     power:114, cd:4.8, sigFx:'glacial',      sigColor:'#67e8f9' },
    905:  { name:'陽春風暴',     type:'妖精',   cat:'cone',     power:100, cd:4.5, sigFx:'springtide',   sigColor:'#f9a8d4' },
    1007: { name:'全開猛撞',     type:'格鬥',   cat:'leap',     power:112, cd:4.6, sigFx:'collision',    sigColor:'#ef4444' },
    1008: { name:'閃電猛衝',     type:'電',     cat:'dash',     power:112, cd:4.6, sigFx:'electrodrift', sigColor:'#60a5fa' },
    1024: { name:'太晶星晶',     type:'一般',   cat:'beam',     power:112, cd:4.8, sigFx:'terastar',     sigColor:'#7dd3fc' }
};


const FIXED_MOVESET_CACHE = new Map();
const BASE_CD_BY_CAT = {
    melee: 1.9, ranged: 2.0, barrage: 1.8, dash: 2.3, aoe: 3.3, beam: 3.3,
    meteor: 3.6, leap: 2.9, cone: 2.5, boomerang: 2.3, homing: 2.4,
    nova: 3.1, vortex: 3.5, chain: 2.6, teleport: 2.8, sweep: 3.1,
    trap: 3.6, buff: 4.6, debuff: 3.8
};
const BASE_PWR_BY_CAT = {
    melee: 80, ranged: 74, barrage: 32, dash: 78, aoe: 92, beam: 94,
    meteor: 96, leap: 90, cone: 80, boomerang: 64, homing: 76,
    nova: 88, vortex: 82, chain: 84, teleport: 86, sweep: 86,
    trap: 80, buff: 0, debuff: 0
};

// 廣泛可習得的官方招式對照表（供非精選的 900+ 隻寶可夢比對 PokéAPI learnset 使用，絕不含專屬招式）
export const OFFICIAL_MOVE_CATALOG = [
    // 一般
    { slug:'hyper-beam',     name:'破壞光線', type:'一般', cat:'beam',      power:104, cd:3.6 },
    { slug:'giga-impact',    name:'終極衝擊', type:'一般', cat:'leap',      power:102, cd:3.5 },
    { slug:'body-slam',      name:'泰山壓頂', type:'一般', cat:'melee',     power:82,  cd:2.0 },
    { slug:'double-edge',    name:'捨身衝撞', type:'一般', cat:'dash',      power:88,  cd:2.5 },
    { slug:'quick-attack',   name:'電光一閃', type:'一般', cat:'teleport',  power:66,  cd:2.1 },
    { slug:'hyper-voice',    name:'巨聲',     type:'一般', cat:'cone',      power:84,  cd:2.5 },
    { slug:'swift',          name:'高速星星', type:'一般', cat:'homing',    power:68,  cd:2.2 },
    { slug:'tri-attack',     name:'三重攻擊', type:'一般', cat:'ranged',    power:78,  cd:2.1 },
    { slug:'boomburst',      name:'爆音波',   type:'一般', cat:'nova',      power:98,  cd:3.3 },
    { slug:'swords-dance',   name:'劍舞',     type:'一般', cat:'buff',      power:0,   cd:4.4 },
    { slug:'growl',          name:'叫聲',     type:'一般', cat:'debuff',    power:0,   cd:3.8 },
    { slug:'tackle',         name:'撞擊',     type:'一般', cat:'melee',     power:62,  cd:1.8 },
    // 火
    { slug:'flamethrower',   name:'噴射火焰', type:'火',   cat:'sweep',     power:86,  cd:3.1 },
    { slug:'fire-blast',     name:'大字爆炎', type:'火',   cat:'aoe',       power:98,  cd:3.4 },
    { slug:'overheat',       name:'過熱',     type:'火',   cat:'beam',      power:102, cd:3.6 },
    { slug:'flare-blitz',    name:'閃焰衝鋒', type:'火',   cat:'dash',      power:92,  cd:2.7 },
    { slug:'heat-wave',      name:'熱風',     type:'火',   cat:'cone',      power:86,  cd:2.6 },
    { slug:'fire-punch',     name:'火焰拳',   type:'火',   cat:'melee',     power:78,  cd:1.9 },
    { slug:'flame-charge',   name:'蓄能焰襲', type:'火',   cat:'dash',      power:72,  cd:2.1 },
    { slug:'fire-spin',      name:'火焰旋渦', type:'火',   cat:'vortex',    power:78,  cd:3.5 },
    { slug:'fire-fang',      name:'火焰牙',   type:'火',   cat:'chain',     power:74,  cd:2.3 },
    { slug:'ember',          name:'火花',     type:'火',   cat:'barrage',   power:28,  cd:1.8 },
    { slug:'will-o-wisp',    name:'鬼火',     type:'火',   cat:'debuff',    power:0,   cd:3.8 },
    { slug:'sunny-day',      name:'大晴天',   type:'火',   cat:'buff',      power:0,   cd:4.6 },
    // 水
    { slug:'hydro-pump',     name:'水炮',     type:'水',   cat:'sweep',     power:94,  cd:3.3 },
    { slug:'surf',           name:'衝浪',     type:'水',   cat:'cone',      power:86,  cd:2.6 },
    { slug:'water-pulse',    name:'水之波動', type:'水',   cat:'ranged',    power:74,  cd:2.0 },
    { slug:'waterfall',      name:'攀瀑',     type:'水',   cat:'dash',      power:82,  cd:2.3 },
    { slug:'liquidation',    name:'水流裂破', type:'水',   cat:'melee',     power:84,  cd:2.1 },
    { slug:'aqua-jet',       name:'水流噴射', type:'水',   cat:'teleport',  power:68,  cd:2.2 },
    { slug:'muddy-water',    name:'濁流',     type:'水',   cat:'aoe',       power:88,  cd:3.1 },
    { slug:'whirlpool',      name:'潮旋',     type:'水',   cat:'vortex',    power:78,  cd:3.5 },
    { slug:'scald',          name:'熱水',     type:'水',   cat:'cone',      power:80,  cd:2.4 },
    { slug:'bubble-beam',    name:'泡沫光線', type:'水',   cat:'homing',    power:72,  cd:2.3 },
    { slug:'water-gun',      name:'水槍',     type:'水',   cat:'barrage',   power:28,  cd:1.8 },
    { slug:'rain-dance',     name:'求雨',     type:'水',   cat:'buff',      power:0,   cd:4.6 },
    // 草
    { slug:'solar-beam',     name:'日光束',   type:'草',   cat:'beam',      power:100, cd:3.5 },
    { slug:'leaf-storm',     name:'飛葉風暴', type:'草',   cat:'meteor',    power:102, cd:3.6 },
    { slug:'energy-ball',    name:'能量球',   type:'草',   cat:'ranged',    power:80,  cd:2.1 },
    { slug:'giga-drain',     name:'終極吸取', type:'草',   cat:'homing',    power:76,  cd:2.4 },
    { slug:'petal-blizzard', name:'落英繽紛', type:'草',   cat:'nova',      power:88,  cd:3.1 },
    { slug:'seed-bomb',      name:'種子炸彈', type:'草',   cat:'aoe',       power:84,  cd:2.9 },
    { slug:'wood-hammer',    name:'木槌',     type:'草',   cat:'leap',      power:96,  cd:3.0 },
    { slug:'leaf-blade',     name:'葉刃',     type:'草',   cat:'melee',     power:86,  cd:2.1 },
    { slug:'razor-leaf',     name:'飛葉快刀', type:'草',   cat:'barrage',   power:30,  cd:1.8 },
    { slug:'magical-leaf',   name:'魔法葉',   type:'草',   cat:'homing',    power:70,  cd:2.2 },
    { slug:'trailblaze',     name:'起草',     type:'草',   cat:'dash',      power:70,  cd:2.1 },
    { slug:'synthesis',      name:'光合作用', type:'草',   cat:'buff',      power:0,   cd:4.8 },
    // 電
    { slug:'thunderbolt',    name:'十萬伏特', type:'電',   cat:'beam',      power:88,  cd:3.0 },
    { slug:'thunder',        name:'打雷',     type:'電',   cat:'chain',     power:94,  cd:2.9 },
    { slug:'discharge',      name:'放電',     type:'電',   cat:'nova',      power:84,  cd:3.0 },
    { slug:'wild-charge',    name:'瘋狂伏特', type:'電',   cat:'dash',      power:86,  cd:2.4 },
    { slug:'volt-switch',    name:'伏特替換', type:'電',   cat:'teleport',  power:76,  cd:2.6 },
    { slug:'thunder-punch',  name:'雷電拳',   type:'電',   cat:'melee',     power:78,  cd:1.9 },
    { slug:'thunder-fang',   name:'雷電牙',   type:'電',   cat:'chain',     power:74,  cd:2.3 },
    { slug:'electro-ball',   name:'電球',     type:'電',   cat:'homing',    power:74,  cd:2.3 },
    { slug:'charge-beam',    name:'充電光束', type:'電',   cat:'sweep',     power:74,  cd:2.8 },
    { slug:'electroweb',     name:'電網',     type:'電',   cat:'trap',      power:74,  cd:3.6 },
    { slug:'thunder-wave',   name:'電磁波',   type:'電',   cat:'debuff',    power:0,   cd:3.9 },
    // 冰
    { slug:'ice-beam',       name:'冰凍光束', type:'冰',   cat:'beam',      power:88,  cd:3.0 },
    { slug:'blizzard',       name:'暴風雪',   type:'冰',   cat:'aoe',       power:96,  cd:3.4 },
    { slug:'ice-punch',      name:'冰凍拳',   type:'冰',   cat:'melee',     power:78,  cd:1.9 },
    { slug:'icicle-crash',   name:'冰柱墜擊', type:'冰',   cat:'meteor',    power:88,  cd:3.1 },
    { slug:'ice-shard',      name:'冰礫',     type:'冰',   cat:'dash',      power:66,  cd:2.0 },
    { slug:'icy-wind',       name:'冰凍之風', type:'冰',   cat:'cone',      power:70,  cd:2.4 },
    { slug:'icicle-spear',   name:'冰錐',     type:'冰',   cat:'barrage',   power:30,  cd:1.8 },
    { slug:'ice-spinner',    name:'冰旋',     type:'冰',   cat:'boomerang', power:76,  cd:2.4 },
    { slug:'freeze-dry',     name:'冷凍乾燥', type:'冰',   cat:'homing',    power:76,  cd:2.4 },
    { slug:'avalanche',      name:'雪崩',     type:'冰',   cat:'leap',      power:86,  cd:2.8 },
    { slug:'snowscape',      name:'雪景',     type:'冰',   cat:'buff',      power:0,   cd:4.6 },
    // 格鬥
    { slug:'close-combat',   name:'近身戰',   type:'格鬥', cat:'melee',     power:94,  cd:2.5 },
    { slug:'focus-blast',    name:'真氣彈',   type:'格鬥', cat:'ranged',    power:96,  cd:3.0 },
    { slug:'aura-sphere',    name:'波導彈',   type:'格鬥', cat:'homing',    power:82,  cd:2.4 },
    { slug:'superpower',     name:'蠻力',     type:'格鬥', cat:'leap',      power:94,  cd:3.0 },
    { slug:'body-press',     name:'撲擊',     type:'格鬥', cat:'aoe',       power:84,  cd:2.9 },
    { slug:'brick-break',    name:'劈瓦',     type:'格鬥', cat:'melee',     power:78,  cd:1.9 },
    { slug:'mach-punch',     name:'音速拳',   type:'格鬥', cat:'barrage',   power:30,  cd:1.8 },
    { slug:'drain-punch',    name:'吸取拳',   type:'格鬥', cat:'dash',      power:78,  cd:2.2 },
    { slug:'vacuum-wave',    name:'真空波',   type:'格鬥', cat:'beam',      power:72,  cd:2.5 },
    { slug:'bulk-up',        name:'健美',     type:'格鬥', cat:'buff',      power:0,   cd:4.5 },
    // 毒
    { slug:'sludge-bomb',    name:'污泥炸彈', type:'毒',   cat:'ranged',    power:84,  cd:2.2 },
    { slug:'sludge-wave',    name:'污泥波',   type:'毒',   cat:'nova',      power:90,  cd:3.1 },
    { slug:'poison-jab',     name:'毒擊',     type:'毒',   cat:'melee',     power:80,  cd:2.0 },
    { slug:'gunk-shot',      name:'垃圾射擊', type:'毒',   cat:'meteor',    power:96,  cd:3.4 },
    { slug:'cross-poison',   name:'十字毒刃', type:'毒',   cat:'dash',      power:76,  cd:2.2 },
    { slug:'acid-spray',     name:'酸液炸彈', type:'毒',   cat:'homing',    power:68,  cd:2.3 },
    { slug:'venoshock',      name:'毒液衝擊', type:'毒',   cat:'aoe',       power:80,  cd:2.8 },
    { slug:'toxic-spikes',   name:'毒菱',     type:'毒',   cat:'trap',      power:78,  cd:3.6 },
    { slug:'acid-armor',     name:'溶化',     type:'毒',   cat:'buff',      power:0,   cd:4.6 },
    // 地面
    { slug:'earthquake',     name:'地震',     type:'地面', cat:'nova',      power:94,  cd:3.2 },
    { slug:'earth-power',    name:'大地之力', type:'地面', cat:'aoe',       power:88,  cd:3.1 },
    { slug:'bulldoze',       name:'重踏',     type:'地面', cat:'dash',      power:74,  cd:2.2 },
    { slug:'high-horsepower',name:'十萬馬力', type:'地面', cat:'melee',     power:88,  cd:2.3 },
    { slug:'drill-run',      name:'直衝鑽',   type:'地面', cat:'leap',      power:86,  cd:2.8 },
    { slug:'dig',            name:'挖洞',     type:'地面', cat:'teleport',  power:82,  cd:2.9 },
    { slug:'sand-tomb',      name:'流沙地獄', type:'地面', cat:'vortex',    power:78,  cd:3.5 },
    { slug:'mud-shot',       name:'泥巴射擊', type:'地面', cat:'cone',      power:70,  cd:2.2 },
    { slug:'mud-slap',       name:'擲泥',     type:'地面', cat:'debuff',    power:0,   cd:3.7 },
    // 飛行
    { slug:'hurricane',      name:'暴風',     type:'飛行', cat:'vortex',    power:90,  cd:3.5 },
    { slug:'air-slash',      name:'空氣斬',   type:'飛行', cat:'boomerang', power:72,  cd:2.3 },
    { slug:'brave-bird',     name:'勇鳥猛攻', type:'飛行', cat:'leap',      power:98,  cd:3.1 },
    { slug:'aerial-ace',     name:'燕返',     type:'飛行', cat:'teleport',  power:74,  cd:2.3 },
    { slug:'dual-wingbeat',  name:'雙翼',     type:'飛行', cat:'melee',     power:80,  cd:2.0 },
    { slug:'air-cutter',     name:'空氣利刃', type:'飛行', cat:'cone',      power:74,  cd:2.3 },
    { slug:'acrobatics',     name:'雜技',     type:'飛行', cat:'dash',      power:80,  cd:2.3 },
    { slug:'fly',            name:'飛翔',     type:'飛行', cat:'leap',      power:88,  cd:2.9 },
    { slug:'tailwind',       name:'順風',     type:'飛行', cat:'buff',      power:0,   cd:4.6 },
    // 超能力
    { slug:'psychic',        name:'精神強念', type:'超能力', cat:'vortex',  power:86,  cd:3.3 },
    { slug:'psyshock',       name:'精神衝擊', type:'超能力', cat:'boomerang',power:70, cd:2.3 },
    { slug:'zen-headbutt',   name:'意念頭錘', type:'超能力', cat:'melee',   power:82,  cd:2.1 },
    { slug:'psycho-cut',     name:'精神利刃', type:'超能力', cat:'dash',    power:78,  cd:2.2 },
    { slug:'extrasensory',   name:'神通力',   type:'超能力', cat:'homing',  power:78,  cd:2.4 },
    { slug:'psybeam',        name:'幻象光線', type:'超能力', cat:'beam',    power:76,  cd:2.6 },
    { slug:'future-sight',   name:'預知未來', type:'超能力', cat:'aoe',     power:98,  cd:3.5 },
    { slug:'agility',        name:'高速移動', type:'超能力', cat:'buff',    power:0,   cd:4.4 },
    { slug:'calm-mind',      name:'冥想',     type:'超能力', cat:'buff',    power:0,   cd:4.6 },
    // 蟲
    { slug:'bug-buzz',       name:'蟲鳴',     type:'蟲',   cat:'cone',      power:86,  cd:2.5 },
    { slug:'x-scissor',      name:'十字剪',   type:'蟲',   cat:'melee',     power:82,  cd:2.0 },
    { slug:'u-turn',         name:'急速折返', type:'蟲',   cat:'dash',      power:76,  cd:2.2 },
    { slug:'leech-life',     name:'吸血',     type:'蟲',   cat:'melee',     power:82,  cd:2.2 },
    { slug:'pollen-puff',    name:'花粉團',   type:'蟲',   cat:'ranged',    power:82,  cd:2.2 },
    { slug:'pin-missile',    name:'飛彈針',   type:'蟲',   cat:'barrage',   power:30,  cd:1.8 },
    { slug:'lunge',          name:'猛撲',     type:'蟲',   cat:'leap',      power:84,  cd:2.7 },
    { slug:'quiver-dance',   name:'蝶舞',     type:'蟲',   cat:'buff',      power:0,   cd:4.6 },
    // 岩石
    { slug:'stone-edge',     name:'尖石攻擊', type:'岩石', cat:'meteor',    power:94,  cd:3.2 },
    { slug:'rock-slide',     name:'岩崩',     type:'岩石', cat:'aoe',       power:84,  cd:2.9 },
    { slug:'power-gem',      name:'力量寶石', type:'岩石', cat:'ranged',    power:80,  cd:2.1 },
    { slug:'rock-blast',     name:'岩石爆擊', type:'岩石', cat:'barrage',   power:30,  cd:1.8 },
    { slug:'ancient-power',  name:'原始之力', type:'岩石', cat:'homing',    power:74,  cd:2.3 },
    { slug:'stealth-rock',   name:'隱形岩',   type:'岩石', cat:'trap',      power:82,  cd:3.7 },
    { slug:'sandstorm',      name:'沙暴',     type:'岩石', cat:'vortex',    power:80,  cd:3.6 },
    { slug:'rock-polish',    name:'岩石打磨', type:'岩石', cat:'buff',      power:0,   cd:4.5 },
    // 幽靈
    { slug:'shadow-ball',    name:'暗影球',   type:'幽靈', cat:'homing',    power:80,  cd:2.4 },
    { slug:'shadow-claw',    name:'暗影爪',   type:'幽靈', cat:'melee',     power:78,  cd:1.9 },
    { slug:'shadow-sneak',   name:'影子偷襲', type:'幽靈', cat:'teleport',  power:72,  cd:2.4 },
    { slug:'hex',            name:'禍不單行', type:'幽靈', cat:'cone',      power:78,  cd:2.5 },
    { slug:'phantom-force',  name:'潛靈奇襲', type:'幽靈', cat:'teleport',  power:88,  cd:3.0 },
    { slug:'poltergeist',    name:'靈騷',     type:'幽靈', cat:'meteor',    power:98,  cd:3.5 },
    { slug:'night-shade',    name:'黑夜魔影', type:'幽靈', cat:'aoe',       power:82,  cd:2.9 },
    { slug:'confuse-ray',    name:'奇異之光', type:'幽靈', cat:'debuff',    power:0,   cd:3.8 },
    // 龍
    { slug:'draco-meteor',   name:'流星群',   type:'龍',   cat:'meteor',    power:102, cd:3.8 },
    { slug:'dragon-pulse',   name:'龍之波動', type:'龍',   cat:'ranged',    power:84,  cd:2.1 },
    { slug:'dragon-claw',    name:'龍爪',     type:'龍',   cat:'melee',     power:82,  cd:1.9 },
    { slug:'outrage',        name:'逆鱗',     type:'龍',   cat:'nova',      power:94,  cd:3.2 },
    { slug:'dragon-breath',  name:'龍息',     type:'龍',   cat:'cone',      power:76,  cd:2.4 },
    { slug:'dragon-rush',    name:'龍神俯衝', type:'龍',   cat:'leap',      power:94,  cd:3.0 },
    { slug:'breaking-swipe', name:'廣域破壞', type:'龍',   cat:'sweep',     power:80,  cd:2.9 },
    { slug:'scale-shot',     name:'鱗射',     type:'龍',   cat:'barrage',   power:30,  cd:1.8 },
    { slug:'dragon-dance',   name:'龍之舞',   type:'龍',   cat:'buff',      power:0,   cd:4.6 },
    // 惡
    { slug:'dark-pulse',     name:'惡之波動', type:'惡',   cat:'ranged',    power:82,  cd:2.1 },
    { slug:'crunch',         name:'咬碎',     type:'惡',   cat:'melee',     power:82,  cd:2.0 },
    { slug:'sucker-punch',   name:'突襲',     type:'惡',   cat:'teleport',  power:78,  cd:2.4 },
    { slug:'knock-off',      name:'拍落',     type:'惡',   cat:'melee',     power:78,  cd:2.0 },
    { slug:'snarl',          name:'大聲咆哮', type:'惡',   cat:'cone',      power:74,  cd:2.5 },
    { slug:'foul-play',      name:'詐欺',     type:'惡',   cat:'aoe',       power:86,  cd:3.0 },
    { slug:'night-slash',    name:'暗襲要害', type:'惡',   cat:'dash',      power:78,  cd:2.2 },
    { slug:'nasty-plot',     name:'詭計',     type:'惡',   cat:'buff',      power:0,   cd:4.6 },
    // 鋼
    { slug:'flash-cannon',   name:'加農光炮', type:'鋼',   cat:'sweep',     power:86,  cd:3.1 },
    { slug:'iron-head',      name:'鐵頭',     type:'鋼',   cat:'dash',      power:82,  cd:2.2 },
    { slug:'bullet-punch',   name:'子彈拳',   type:'鋼',   cat:'barrage',   power:30,  cd:1.8 },
    { slug:'iron-tail',      name:'鐵尾',     type:'鋼',   cat:'chain',     power:86,  cd:2.7 },
    { slug:'heavy-slam',     name:'重磅衝撞', type:'鋼',   cat:'leap',      power:90,  cd:2.9 },
    { slug:'metal-claw',     name:'金屬爪',   type:'鋼',   cat:'melee',     power:70,  cd:1.9 },
    { slug:'steel-wing',     name:'鋼翼',     type:'鋼',   cat:'boomerang', power:74,  cd:2.3 },
    { slug:'iron-defense',   name:'鐵壁',     type:'鋼',   cat:'buff',      power:0,   cd:4.5 },
    // 妖精
    { slug:'moonblast',      name:'月亮之力', type:'妖精', cat:'nova',      power:92,  cd:3.0 },
    { slug:'dazzling-gleam', name:'魔法閃耀', type:'妖精', cat:'sweep',     power:84,  cd:3.0 },
    { slug:'play-rough',     name:'嬉鬧',     type:'妖精', cat:'dash',      power:86,  cd:2.3 },
    { slug:'draining-kiss',  name:'吸取之吻', type:'妖精', cat:'homing',    power:70,  cd:2.3 },
    { slug:'disarming-voice',name:'魅惑之聲', type:'妖精', cat:'cone',      power:68,  cd:2.3 },
    { slug:'fairy-wind',     name:'妖精之風', type:'妖精', cat:'ranged',    power:68,  cd:2.0 },
    { slug:'moonlight',      name:'月光',     type:'妖精', cat:'buff',      power:0,   cd:4.8 }
];

export function normalizeMoveEntry(m) {
    const out = {
        name: m.name,
        type: m.type,
        cat: m.cat,
        power: m.power !== undefined ? m.power : (m.pwr !== undefined ? m.pwr : (BASE_PWR_BY_CAT[m.cat] || 0)),
        cd: m.cd || BASE_CD_BY_CAT[m.cat] || 2.5,
        curCd: 0
    };
    if (m.sigFx) out.sigFx = m.sigFx;
    if (m.sigColor) out.sigColor = m.sigColor;
    return out;
}

export function buildMovesForPokemon(entry, types, formKey = 'base') {
    const useTypes = (types && types.length) ? types : (entry.types || ['一般']);
    const cacheKey = `${entry.id}|${formKey || 'base'}|${useTypes.join(',')}|${entry.learnset ? entry.learnset.size : 0}`;

    if (!FIXED_MOVESET_CACHE.has(cacheKey)) {
        let resolved = null;

        // 1. 優先套用型態專屬的官方考據技能組
        const formSet = FORM_MOVESETS[entry.id] && FORM_MOVESETS[entry.id][formKey];
        if (formSet) {
            resolved = formSet.map(normalizeMoveEntry);
        }
        // 2. 阿爾宙斯：制裁光礫依石板型態動態切換屬性，其餘 3 招固定不變
        else if (entry.id === 493) {
            const plateType = useTypes[0] || '一般';
            resolved = [
                normalizeMoveEntry({
                    ...SIGNATURE_MOVES[493],
                    type: plateType,
                    sigColor: TYPE_COLORS[plateType] || '#facc15'
                }),
                normalizeMoveEntry({ name:'神速', type:'一般', cat:'teleport', power:84, cd:2.7 }),
                normalizeMoveEntry({ name:'地震', type:'地面', cat:'nova',     power:94, cd:3.2 }),
                normalizeMoveEntry({ name:'冥想', type:'超能力', cat:'buff',   power:0,  cd:4.6 })
            ];
        }
        // 3. 套用 124 隻精選寶可夢的固定官方技能組
        else if (SPECIAL_MOVESETS[entry.id]) {
            resolved = SPECIAL_MOVESETS[entry.id].map(normalizeMoveEntry);
        }
        // 4. 非精選寶可夢：若已取得 PokéAPI 官方可習得清單，嚴格只從官方合法招式中決定性挑選 4 招！
        else if (entry.learnset && entry.learnset.size > 0) {
            const legal = OFFICIAL_MOVE_CATALOG.filter(m => entry.learnset.has(m.slug));
            const stab = legal.filter(m => useTypes.includes(m.type)).sort((a, b) => b.power - a.power);
            const nonStab = legal.filter(m => !useTypes.includes(m.type)).sort((a, b) => b.power - a.power);
            const picked = [];
            const usedCats = new Set();
            const usedNames = new Set();

            // 先取本屬性不同攻擊方式的代表招（最多 2～3 招），再補不同屬性的官方招式
            const tryAdd = (mv, requireNewCat) => {
                if (picked.length >= 4 || usedNames.has(mv.name)) return;
                if (requireNewCat && usedCats.has(mv.cat)) return;
                picked.push(normalizeMoveEntry(mv));
                usedCats.add(mv.cat);
                usedNames.add(mv.name);
            };
            stab.forEach(m => { if (picked.length < 2) tryAdd(m, true); });
            nonStab.forEach(m => { if (picked.length < 3 && m.cat !== 'buff' && m.cat !== 'debuff') tryAdd(m, true); });
            stab.forEach(m => tryAdd(m, true));
            nonStab.forEach(m => tryAdd(m, true));
            legal.forEach(m => tryAdd(m, false));
            if (picked.length >= 2) resolved = picked;
        }

        // 5. 離線備援：嚴格使用不含專屬招式、不含「整地」的乾淨通用招式池，固定索引確保每局一致
        if (!resolved) {
            const archetypes = [
                ['dash', 'boomerang', 'teleport', 'barrage', 'homing', 'chain'],
                ['beam', 'sweep', 'homing', 'vortex', 'aoe', 'meteor'],
                ['leap', 'nova', 'aoe', 'melee', 'buff', 'cone'],
                ['vortex', 'debuff', 'homing', 'cone', 'buff', 'ranged'],
                ['melee', 'dash', 'leap', 'chain', 'boomerang', 'cone']
            ];
            let archIdx = 4;
            if (entry.spd >= 108) archIdx = 0;
            else if (entry.atk >= 120 && entry.def < 105) archIdx = 1;
            else if (entry.hp >= 100 && entry.def >= 100) archIdx = 2;
            else if (entry.atk < 95) archIdx = 3;

            const chosen = [];
            const usedCats = new Set();
            const usedNames = new Set();
            const sig = SIGNATURE_MOVES[entry.id];
            if (sig) {
                chosen.push(normalizeMoveEntry(sig));
                usedCats.add(sig.cat);
                usedNames.add(sig.name);
            }
            const poolCats = archetypes[archIdx];
            const fallbackCats = ['melee', 'ranged', 'dash', 'aoe', 'beam', 'cone', 'homing', 'nova', 'buff'];
            const seed = entry.id * 13;
            let attempt = 0;
            while (chosen.length < 4 && attempt < 40) {
                const useList = attempt < 18 ? poolCats : fallbackCats;
                const cat = useList[(seed + attempt * 5) % useList.length];
                attempt++;
                if (usedCats.has(cat)) continue;
                const mvType = useTypes[chosen.length % useTypes.length];
                const tPool = TYPE_MOVE_POOL[mvType] || TYPE_MOVE_POOL['一般'];
                const name = tPool[cat];
                if (!name || usedNames.has(name)) continue;
                usedCats.add(cat);
                usedNames.add(name);
                chosen.push(normalizeMoveEntry({ name, type: mvType, cat }));
            }
            resolved = chosen;
        }

        FIXED_MOVESET_CACHE.set(cacheKey, resolved);
    }

    // 每次回傳獨立拷貝（避免場上兩隻相同寶可夢共用 curCd）
    return FIXED_MOVESET_CACHE.get(cacheKey).map(m => ({ ...m, curCd: 0 }));
}

// ============================================================
// 7. 乾淨通用招式備援池（移除「整地」與所有專屬招式、限定陷阱菱）
// ============================================================
const TYPE_MOVE_POOL = {
    '火':   { melee:'火焰拳', ranged:'燒盡', barrage:'火花', dash:'蓄能焰襲', aoe:'大字爆炎', beam:'過熱', meteor:'燃盡', leap:'閃焰衝鋒', cone:'噴射火焰', boomerang:'火焰輪', homing:'魔法火焰', nova:'噴煙', vortex:'火焰旋渦', chain:'火焰牙', teleport:'蓄能焰襲', sweep:'熱風', trap:'火焰旋渦', buff:'大晴天', debuff:'鬼火' },
    '水':   { melee:'水流尾', ranged:'水之波動', barrage:'水槍', dash:'水流噴射', aoe:'濁流', beam:'水炮', meteor:'熱水', leap:'攀瀑', cone:'衝浪', boomerang:'鹽水', homing:'泡沫光線', nova:'衝浪', vortex:'潮旋', chain:'潑冷水', teleport:'水流噴射', sweep:'水炮', trap:'潮旋', buff:'求雨', debuff:'水流環' },
    '草':   { melee:'木槌', ranged:'能量球', barrage:'飛葉快刀', dash:'起草', aoe:'種子炸彈', beam:'日光束', meteor:'飛葉風暴', leap:'種子炸彈', cone:'落英繽紛', boomerang:'魔法葉', homing:'終極吸取', nova:'花瓣舞', vortex:'飛葉風暴', chain:'藤鞭', teleport:'起草', sweep:'落英繽紛', trap:'寄生種子', buff:'光合作用', debuff:'煩惱種子' },
    '電':   { melee:'雷電拳', ranged:'電球', barrage:'電擊', dash:'瘋狂伏特', aoe:'打雷', beam:'十萬伏特', meteor:'打雷', leap:'瘋狂伏特', cone:'放電', boomerang:'伏特替換', homing:'電擊波', nova:'放電', vortex:'電網', chain:'雷電牙', teleport:'伏特替換', sweep:'充電光束', trap:'電網', buff:'充電', debuff:'電磁波' },
    '冰':   { melee:'冰凍拳', ranged:'細雪', barrage:'冰錐', dash:'冰礫', aoe:'暴風雪', beam:'冰凍光束', meteor:'冰柱墜擊', leap:'雪崩', cone:'冰凍之風', boomerang:'冰旋', homing:'冷凍乾燥', nova:'暴風雪', vortex:'雪景', chain:'冰凍牙', teleport:'冰礫', sweep:'極光束', trap:'冰雹', buff:'雪景', debuff:'黑霧' },
    '格鬥': { melee:'近身戰', ranged:'真氣彈', barrage:'音速拳', dash:'吸取拳', aoe:'撲擊', beam:'真空波', meteor:'蠻力', leap:'飛膝踢', cone:'發勁', boomerang:'劈瓦', homing:'波導彈', nova:'氣合拳', vortex:'迴旋踢', chain:'二連踢', teleport:'佯攻', sweep:'劈瓦', trap:'雙倍奉還', buff:'健美', debuff:'碎岩' },
    '毒':   { melee:'毒擊', ranged:'污泥炸彈', barrage:'毒針', dash:'十字毒刃', aoe:'毒液衝擊', beam:'污泥攻擊', meteor:'污泥波', leap:'垃圾射擊', cone:'毒瓦斯', boomerang:'毒尾', homing:'酸液炸彈', nova:'濁霧', vortex:'毒液陷阱', chain:'毒牙', teleport:'十字毒刃', sweep:'溶解液', trap:'毒液陷阱', buff:'溶化', debuff:'劇毒' },
    '地面': { melee:'十萬馬力', ranged:'大地之力', barrage:'泥巴射擊', dash:'重踏', aoe:'地震', beam:'大地之力', meteor:'震級', leap:'直衝鑽', cone:'泥巴射擊', boomerang:'泥巴炸彈', homing:'泥巴炸彈', nova:'地震', vortex:'流沙地獄', chain:'重踏', teleport:'挖洞', sweep:'地震', trap:'流沙地獄', buff:'變硬', debuff:'擲泥' },
    '飛行': { melee:'雙翼', ranged:'空氣斬', barrage:'啄', dash:'雜技', aoe:'暴風', beam:'空氣利刃', meteor:'勇鳥猛攻', leap:'飛翔', cone:'起風', boomerang:'翅膀攻擊', homing:'燕返', nova:'暴風', vortex:'暴風', chain:'啄鑽', teleport:'燕返', sweep:'空氣利刃', trap:'彈跳', buff:'順風', debuff:'羽毛舞' },
    '超能力':{ melee:'意念頭錘', ranged:'精神衝擊', barrage:'念力', dash:'精神利刃', aoe:'廣域戰力', beam:'精神強念', meteor:'預知未來', leap:'精神之牙', cone:'幻象光線', boomerang:'精神衝擊', homing:'神通力', nova:'精神噪音', vortex:'重力', chain:'神通力', teleport:'瞬間移動', sweep:'同步干擾', trap:'預知未來', buff:'冥想', debuff:'光牆' },
    '蟲':   { melee:'十字剪', ranged:'花粉團', barrage:'飛彈針', dash:'急速折返', aoe:'蟲鳴', beam:'信號光束', meteor:'猛撲', leap:'猛撲', cone:'銀色旋風', boomerang:'連斬', homing:'蟲咬', nova:'吸血', vortex:'死纏爛打', chain:'爬擊', teleport:'急速折返', sweep:'蟲之抵抗', trap:'吐絲', buff:'蝶舞', debuff:'吐絲' },
    '岩石': { melee:'擊落', ranged:'力量寶石', barrage:'岩石爆擊', dash:'滾動', aoe:'岩崩', beam:'隕石光束', meteor:'尖石攻擊', leap:'雙刃頭錘', cone:'落石', boomerang:'力量寶石', homing:'原始之力', nova:'岩崩', vortex:'沙暴', chain:'岩石封鎖', teleport:'衝岩', sweep:'岩石封鎖', trap:'隱形岩', buff:'岩石打磨', debuff:'岩石封鎖' },
    '幽靈': { melee:'暗影爪', ranged:'暗影球', barrage:'驚嚇', dash:'影子偷襲', aoe:'黑夜魔影', beam:'奇異之風', meteor:'靈騷', leap:'潛靈奇襲', cone:'禍不單行', boomerang:'暗影爪', homing:'暗影拳', nova:'黑夜魔影', vortex:'惡夢', chain:'暗影爪', teleport:'潛靈奇襲', sweep:'舌舔', trap:'詛咒', buff:'詛咒', debuff:'怨恨' },
    '龍':   { melee:'龍爪', ranged:'龍之波動', barrage:'鱗射', dash:'龍神俯衝', aoe:'逆鱗', beam:'龍之波動', meteor:'流星群', leap:'龍神俯衝', cone:'龍息', boomerang:'龍尾', homing:'龍之怒', nova:'廣域破壞', vortex:'龍捲風', chain:'雙劈', teleport:'龍神俯衝', sweep:'廣域破壞', trap:'龍尾', buff:'龍之舞', debuff:'廣域破壞' },
    '惡':   { melee:'咬碎', ranged:'惡之波動', barrage:'圍攻', dash:'突襲', aoe:'詐欺', beam:'惡之波動', meteor:'擲摔', leap:'地獄突刺', cone:'大聲咆哮', boomerang:'拍落', homing:'出奇一擊', nova:'狂舞揮打', vortex:'無理取鬧', chain:'追打', teleport:'暗襲要害', sweep:'大聲咆哮', trap:'挑釁', buff:'磨爪', debuff:'假哭' },
    '鋼':   { melee:'鐵頭', ranged:'磁鐵炸彈', barrage:'子彈拳', dash:'旋轉球', aoe:'鐵蹄光線', beam:'加農光炮', meteor:'重磅衝撞', leap:'重磅衝撞', cone:'鏡光射擊', boomerang:'鋼翼', homing:'修長之角', nova:'旋轉球', vortex:'鐵頭', chain:'鐵尾', teleport:'金屬爪', sweep:'鋼翼', trap:'金屬爆炸', buff:'鐵壁', debuff:'金屬音' },
    '妖精': { melee:'嬉鬧', ranged:'妖精之風', barrage:'吸取之吻', dash:'靈魂衝擊', aoe:'月亮之力', beam:'魔法閃耀', meteor:'月亮之力', leap:'薄霧炸裂', cone:'魅惑之聲', boomerang:'魔法閃耀', homing:'魅惑之聲', nova:'薄霧場地', vortex:'妖精之風', chain:'天使之吻', teleport:'嬉鬧', sweep:'圓瞳', trap:'薄霧場地', buff:'月光', debuff:'撒嬌' },
    '一般': { melee:'捨身衝撞', ranged:'三重攻擊', barrage:'亂抓', dash:'電光一閃', aoe:'大鬧一番', beam:'破壞光線', meteor:'終極衝擊', leap:'泰山壓頂', cone:'巨聲', boomerang:'旋風刀', homing:'高速星星', nova:'爆音波', vortex:'旋風', chain:'連環巴掌', teleport:'神速', sweep:'音爆', trap:'大爆炸', buff:'劍舞', debuff:'叫聲' }
};

export const SPECIAL_MOVESETS = {
    // ===== Gen 1 =====
    3:   [ { name:'瘋狂植物', type:'草', cat:'aoe', power:96, cd:3.4 }, { name:'日光束', type:'草', cat:'beam', power:96, cd:3.3 }, { name:'污泥炸彈', type:'毒', cat:'ranged', power:82, cd:2.1 }, { name:'光合作用', type:'草', cat:'buff', power:0, cd:4.8 } ],
    6:   [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:88, cd:2.6 }, { name:'火焰旋渦', type:'火', cat:'vortex', power:84, cd:3.6 }, { name:'噴射火焰', type:'火', cat:'sweep', power:88, cd:3.2 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    9:   [ { name:'加農水炮', type:'水', cat:'beam', power:102, cd:3.6 }, { name:'水炮', type:'水', cat:'sweep', power:86, cd:3.1 }, { name:'潮旋', type:'水', cat:'vortex', power:82, cd:3.6 }, { name:'破殼', type:'一般', cat:'buff', power:0, cd:4.6 } ],
    25:  [ { name:'伏特攻擊', type:'電', cat:'dash', power:92, cd:2.8 }, { name:'打雷', type:'電', cat:'chain', power:86, cd:2.6 }, { name:'電球', type:'電', cat:'homing', power:76, cd:2.5 }, { name:'放電', type:'電', cat:'nova', power:88, cd:3.0 } ],
    59:  [ { name:'神速', type:'一般', cat:'teleport', power:82, cd:2.6 }, { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.8 }, { name:'熱風', type:'火', cat:'cone', power:82, cd:2.4 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    65:  [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.4 }, { name:'瞬間移動', type:'超能力', cat:'teleport', power:88, cd:2.9 }, { name:'精神衝擊', type:'超能力', cat:'boomerang', power:68, cd:2.3 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.5 } ],
    94:  [ { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'禍不單行', type:'幽靈', cat:'cone', power:82, cd:2.5 }, { name:'污泥波', type:'毒', cat:'nova', power:92, cd:3.1 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    130: [ { name:'攀瀑', type:'水', cat:'dash', power:84, cd:2.3 }, { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.6 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.5 } ],
    131: [ { name:'冷凍乾燥', type:'冰', cat:'homing', power:78, cd:2.4 }, { name:'冰凍光束', type:'冰', cat:'sweep', power:88, cd:3.1 }, { name:'潮旋', type:'水', cat:'vortex', power:82, cd:3.6 }, { name:'水流環', type:'水', cat:'buff', power:0, cd:4.8 } ],
    133: [ { name:'電光一閃', type:'一般', cat:'dash', power:68, cd:2.0 }, { name:'高速星星', type:'一般', cat:'homing', power:70, cd:2.2 }, { name:'巨聲', type:'一般', cat:'cone', power:78, cd:2.4 }, { name:'圓瞳', type:'妖精', cat:'debuff', power:0, cd:3.7 } ],
    134: [ { name:'水炮', type:'水', cat:'sweep', power:88, cd:3.1 }, { name:'衝浪', type:'水', cat:'cone', power:86, cd:2.5 }, { name:'冰凍光束', type:'冰', cat:'beam', power:86, cd:3.0 }, { name:'溶化', type:'毒', cat:'buff', power:0, cd:4.6 } ],
    135: [ { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 }, { name:'暗影球', type:'幽靈', cat:'homing', power:78, cd:2.4 }, { name:'高速移動', type:'超能力', cat:'buff', power:0, cd:4.4 } ],
    136: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.7 }, { name:'噴射火焰', type:'火', cat:'cone', power:86, cd:2.5 }, { name:'蓄能焰襲', type:'火', cat:'leap', power:76, cd:2.3 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    143: [ { name:'重磅衝撞', type:'一般', cat:'leap', power:98, cd:3.2 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 }, { name:'泰山壓頂', type:'一般', cat:'melee', power:84, cd:2.2 }, { name:'腹鼓', type:'一般', cat:'buff', power:0, cd:5.2 } ],
    144: [ { name:'暴風雪', type:'冰', cat:'aoe', power:96, cd:3.4 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.0 }, { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.5 }, { name:'順風', type:'飛行', cat:'buff', power:0, cd:4.6 } ],
    145: [ { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.5 }, { name:'熱風', type:'火', cat:'cone', power:84, cd:2.5 } ],
    146: [ { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.5 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    149: [ { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'神速', type:'一般', cat:'teleport', power:86, cd:2.8 }, { name:'逆鱗', type:'龍', cat:'nova', power:90, cd:3.1 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    150: [ SIGNATURE_MOVES[150], { name:'波導彈', type:'格鬥', cat:'homing', power:82, cd:2.4 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    151: [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'波導彈', type:'格鬥', cat:'homing', power:82, cd:2.4 }, { name:'噴射火焰', type:'火', cat:'cone', power:86, cd:2.5 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    // ===== Gen 2 =====
    196: [ { name:'精神強念', type:'超能力', cat:'beam', power:88, cd:3.0 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'魔法閃耀', type:'妖精', cat:'nova', power:84, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    197: [ { name:'惡之波動', type:'惡', cat:'ranged', power:80, cd:2.1 }, { name:'大聲咆哮', type:'惡', cat:'cone', power:74, cd:2.5 }, { name:'詐欺', type:'惡', cat:'aoe', power:86, cd:3.0 }, { name:'月光', type:'妖精', cat:'buff', power:0, cd:4.8 } ],
    199: [ { name:'衝浪', type:'水', cat:'cone', power:86, cd:2.5 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'力量寶石', type:'岩石', cat:'ranged', power:80, cd:2.1 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    212: [ { name:'子彈拳', type:'鋼', cat:'barrage', power:32, cd:1.8 }, { name:'十字剪', type:'蟲', cat:'melee', power:82, cd:1.9 }, { name:'雙翼', type:'飛行', cat:'boomerang', power:68, cd:2.3 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    227: [ { name:'勇鳥猛攻', type:'飛行', cat:'leap', power:96, cd:3.0 }, { name:'鐵頭', type:'鋼', cat:'dash', power:82, cd:2.2 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.7 }, { name:'鐵壁', type:'鋼', cat:'buff', power:0, cd:4.5 } ],
    243: [ { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    244: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.7 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'尖石攻擊', type:'岩石', cat:'meteor', power:94, cd:3.2 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    245: [ { name:'水炮', type:'水', cat:'sweep', power:88, cd:3.1 }, { name:'衝浪', type:'水', cat:'cone', power:86, cd:2.5 }, { name:'冰凍光束', type:'冰', cat:'beam', power:86, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    248: [ { name:'尖石攻擊', type:'岩石', cat:'meteor', power:94, cd:3.1 }, { name:'隱形岩', type:'岩石', cat:'trap', power:84, cd:3.8 }, { name:'沙暴', type:'岩石', cat:'vortex', power:82, cd:3.6 }, { name:'咬碎', type:'惡', cat:'melee', power:82, cd:2.0 } ],
    249: [ SIGNATURE_MOVES[249], { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'水炮', type:'水', cat:'sweep', power:88, cd:3.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    250: [ SIGNATURE_MOVES[250], { name:'勇鳥猛攻', type:'飛行', cat:'leap', power:96, cd:3.0 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    // ===== Gen 3 =====
    254: [ { name:'葉刃', type:'草', cat:'melee', power:86, cd:2.0 }, { name:'能量球', type:'草', cat:'ranged', power:80, cd:2.1 }, { name:'龍之波動', type:'龍', cat:'beam', power:84, cd:2.9 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    257: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:90, cd:2.6 }, { name:'飛膝踢', type:'格鬥', cat:'leap', power:96, cd:2.9 }, { name:'火焰踢', type:'火', cat:'chain', power:86, cd:2.6 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    260: [ { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 }, { name:'攀瀑', type:'水', cat:'dash', power:84, cd:2.3 }, { name:'冰凍拳', type:'冰', cat:'melee', power:78, cd:1.9 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.7 } ],
    282: [ { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'魔法葉', type:'草', cat:'homing', power:74, cd:2.4 }, { name:'精神強念', type:'超能力', cat:'sweep', power:88, cd:3.2 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    302: [ { name:'暗影球', type:'幽靈', cat:'ranged', power:80, cd:2.1 }, { name:'拍落', type:'惡', cat:'melee', power:78, cd:2.0 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    303: [ { name:'嬉鬧', type:'妖精', cat:'dash', power:86, cd:2.3 }, { name:'鐵頭', type:'鋼', cat:'melee', power:82, cd:2.0 }, { name:'突襲', type:'惡', cat:'teleport', power:78, cd:2.4 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    306: [ { name:'鐵頭', type:'鋼', cat:'dash', power:84, cd:2.2 }, { name:'岩崩', type:'岩石', cat:'aoe', power:84, cd:2.9 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 }, { name:'鐵壁', type:'鋼', cat:'buff', power:0, cd:4.5 } ],
    310: [ { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'放電', type:'電', cat:'nova', power:84, cd:3.0 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 } ],
    319: [ { name:'咬碎', type:'惡', cat:'melee', power:82, cd:2.0 }, { name:'攀瀑', type:'水', cat:'dash', power:84, cd:2.3 }, { name:'水流噴射', type:'水', cat:'teleport', power:70, cd:2.2 }, { name:'冰凍牙', type:'冰', cat:'chain', power:74, cd:2.3 } ],
    334: [ { name:'流星群', type:'龍', cat:'meteor', power:100, cd:3.7 }, { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.5 }, { name:'月亮之力', type:'妖精', cat:'nova', power:90, cd:3.0 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    359: [ { name:'暗襲要害', type:'惡', cat:'melee', power:82, cd:2.0 }, { name:'突襲', type:'惡', cat:'teleport', power:80, cd:2.4 }, { name:'精神利刃', type:'超能力', cat:'boomerang', power:68, cd:2.2 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    373: [ { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'龍爪', type:'龍', cat:'melee', power:80, cd:1.8 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'飛翔', type:'飛行', cat:'leap', power:92, cd:3.0 } ],
    376: [ { name:'彗星拳', type:'鋼', cat:'melee', power:94, cd:2.4 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 }, { name:'加農光炮', type:'鋼', cat:'sweep', power:88, cd:3.2 }, { name:'高速移動', type:'超能力', cat:'buff', power:0, cd:4.4 } ],
    380: [ SIGNATURE_MOVES[380], { name:'流星群', type:'龍', cat:'meteor', power:100, cd:3.7 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    381: [ SIGNATURE_MOVES[381], { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.7 }, { name:'衝浪', type:'水', cat:'cone', power:86, cd:2.5 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    382: [ SIGNATURE_MOVES[382], { name:'水炮', type:'水', cat:'sweep', power:90, cd:3.1 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.0 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 } ],
    383: [ SIGNATURE_MOVES[383], { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'噴射火焰', type:'火', cat:'cone', power:86, cd:2.5 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.5 } ],
    384: [ SIGNATURE_MOVES[384], { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'神速', type:'一般', cat:'teleport', power:84, cd:2.7 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    386: [ SIGNATURE_MOVES[386], { name:'真氣彈', type:'格鬥', cat:'ranged', power:92, cd:2.8 }, { name:'十萬伏特', type:'電', cat:'chain', power:86, cd:2.7 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    // ===== Gen 4 =====
    392: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:90, cd:2.6 }, { name:'近身戰', type:'格鬥', cat:'melee', power:92, cd:2.4 }, { name:'音速拳', type:'格鬥', cat:'barrage', power:32, cd:1.8 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    428: [ { name:'飛膝踢', type:'格鬥', cat:'leap', power:96, cd:2.9 }, { name:'電光一閃', type:'一般', cat:'dash', power:70, cd:2.0 }, { name:'嬉鬧', type:'妖精', cat:'melee', power:84, cd:2.1 }, { name:'高速移動', type:'超能力', cat:'buff', power:0, cd:4.4 } ],
    445: [ { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'流沙地獄', type:'地面', cat:'vortex', power:84, cd:3.6 }, { name:'龍神俯衝', type:'龍', cat:'leap', power:96, cd:3.0 }, { name:'撒菱', type:'地面', cat:'trap', power:80, cd:3.8 } ],
    448: [ { name:'波導彈', type:'格鬥', cat:'homing', power:78, cd:2.4 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'加農光炮', type:'鋼', cat:'sweep', power:86, cd:3.1 }, { name:'骨頭迴力鏢', type:'地面', cat:'boomerang', power:64, cd:2.3 } ],
    464: [ { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'岩石爆擊', type:'岩石', cat:'barrage', power:32, cd:1.8 }, { name:'重磅衝撞', type:'鋼', cat:'leap', power:92, cd:2.9 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.7 } ],
    468: [ { name:'空氣斬', type:'飛行', cat:'boomerang', power:72, cd:2.3 }, { name:'魔法閃耀', type:'妖精', cat:'nova', power:86, cd:3.0 }, { name:'波導彈', type:'格鬥', cat:'homing', power:80, cd:2.4 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    475: [ { name:'精神利刃', type:'超能力', cat:'boomerang', power:70, cd:2.2 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'聖劍', type:'格鬥', cat:'sweep', power:86, cd:3.0 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    479: [ { name:'暗影球', type:'幽靈', cat:'ranged', power:80, cd:2.1 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    483: [ SIGNATURE_MOVES[483], { name:'加農光炮', type:'鋼', cat:'sweep', power:88, cd:3.1 }, { name:'大地之力', type:'地面', cat:'aoe', power:90, cd:3.1 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 } ],
    484: [ SIGNATURE_MOVES[484], { name:'水炮', type:'水', cat:'sweep', power:90, cd:3.1 }, { name:'大地之力', type:'地面', cat:'aoe', power:90, cd:3.1 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 } ],
    485: [ { name:'熔岩風暴', type:'火', cat:'vortex', power:92, cd:3.5 }, { name:'加農光炮', type:'鋼', cat:'beam', power:88, cd:3.0 }, { name:'大地之力', type:'地面', cat:'aoe', power:88, cd:3.1 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.7 } ],
    486: [ SIGNATURE_MOVES[486], { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'鐵頭', type:'鋼', cat:'dash', power:84, cd:2.3 }, { name:'冰凍拳', type:'冰', cat:'melee', power:80, cd:2.0 } ],
    487: [ SIGNATURE_MOVES[487], { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    488: [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'冰凍光束', type:'冰', cat:'beam', power:86, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    491: [ SIGNATURE_MOVES[491], { name:'惡之波動', type:'惡', cat:'ranged', power:82, cd:2.1 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    492: [ SIGNATURE_MOVES[492], { name:'能量球', type:'草', cat:'homing', power:80, cd:2.4 }, { name:'空氣斬', type:'飛行', cat:'boomerang', power:72, cd:2.3 }, { name:'大地之力', type:'地面', cat:'aoe', power:88, cd:3.1 } ],
    // ===== Gen 5 =====
    530: [ { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'鐵頭', type:'鋼', cat:'dash', power:84, cd:2.2 }, { name:'岩崩', type:'岩石', cat:'aoe', power:84, cd:2.9 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    555: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.6 }, { name:'蠻力', type:'格鬥', cat:'melee', power:92, cd:2.4 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 }, { name:'急速折返', type:'蟲', cat:'teleport', power:76, cd:2.5 } ],
    571: [ { name:'黑夜爆破', type:'惡', cat:'nova', power:88, cd:3.0 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 }, { name:'真氣彈', type:'格鬥', cat:'ranged', power:90, cd:2.7 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    609: [ { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    635: [ { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'惡之波動', type:'惡', cat:'ranged', power:82, cd:2.1 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    637: [ { name:'蟲鳴', type:'蟲', cat:'cone', power:88, cd:2.5 }, { name:'熱風', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'火焰旋渦', type:'火', cat:'vortex', power:82, cd:3.5 }, { name:'蝶舞', type:'蟲', cat:'buff', power:0, cd:4.6 } ],
    643: [ SIGNATURE_MOVES[643], { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'大地之力', type:'地面', cat:'aoe', power:90, cd:3.1 }, { name:'順風', type:'飛行', cat:'buff', power:0, cd:4.6 } ],
    644: [ SIGNATURE_MOVES[644], { name:'逆鱗', type:'龍', cat:'nova', power:94, cd:3.2 }, { name:'龍爪', type:'龍', cat:'melee', power:82, cd:1.9 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    645: [ { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'尖石攻擊', type:'岩石', cat:'meteor', power:94, cd:3.2 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.7 }, { name:'急速折返', type:'蟲', cat:'teleport', power:76, cd:2.6 } ],
    646: [ SIGNATURE_MOVES[646], { name:'龍之波動', type:'龍', cat:'beam', power:86, cd:3.0 }, { name:'冰凍光束', type:'冰', cat:'sweep', power:88, cd:3.1 }, { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 } ],
    647: [ SIGNATURE_MOVES[647], { name:'水炮', type:'水', cat:'beam', power:92, cd:3.2 }, { name:'水流噴射', type:'水', cat:'dash', power:70, cd:2.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    648: [ SIGNATURE_MOVES[648], { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'巨聲', type:'一般', cat:'beam', power:86, cd:2.9 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    649: [ SIGNATURE_MOVES[649], { name:'蟲鳴', type:'蟲', cat:'cone', power:86, cd:2.5 }, { name:'十萬伏特', type:'電', cat:'chain', power:86, cd:2.7 }, { name:'冰凍光束', type:'冰', cat:'sweep', power:86, cd:3.1 } ],
    // ===== Gen 6 =====
    658: [ { name:'飛水手裡劍', type:'水', cat:'barrage', power:32, cd:1.8 }, { name:'水之波動', type:'水', cat:'boomerang', power:66, cd:2.2 }, { name:'影子偷襲', type:'幽靈', cat:'teleport', power:84, cd:2.8 }, { name:'惡之波動', type:'惡', cat:'sweep', power:84, cd:3.1 } ],
    700: [ { name:'巨聲', type:'一般', cat:'cone', power:86, cd:2.5 }, { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'精神衝擊', type:'超能力', cat:'ranged', power:78, cd:2.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    706: [ { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'濁流', type:'水', cat:'aoe', power:88, cd:3.1 }, { name:'污泥波', type:'毒', cat:'nova', power:90, cd:3.1 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 } ],
    716: [ SIGNATURE_MOVES[716], { name:'月亮之力', type:'妖精', cat:'nova', power:94, cd:3.0 }, { name:'魔法閃耀', type:'妖精', cat:'sweep', power:86, cd:3.1 }, { name:'真氣彈', type:'格鬥', cat:'ranged', power:92, cd:2.8 } ],
    717: [ SIGNATURE_MOVES[717], { name:'惡之波動', type:'惡', cat:'ranged', power:84, cd:2.1 }, { name:'大聲咆哮', type:'惡', cat:'cone', power:76, cd:2.5 }, { name:'突襲', type:'惡', cat:'teleport', power:82, cd:2.5 } ],
    // 基格爾德 50% 型態：不含「核心懲罰者」（僅 100% 完全體與 Mega 型態可使用）
    718: [ { name:'千箭齊發', type:'地面', cat:'barrage', power:40, cd:2.1 }, { name:'千波激盪', type:'地面', cat:'vortex', power:88, cd:3.4 }, { name:'大地神力', type:'地面', cat:'nova', power:92, cd:3.1 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.5 } ],
    719: [ SIGNATURE_MOVES[719], { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'大地之力', type:'地面', cat:'aoe', power:88, cd:3.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    720: [ SIGNATURE_MOVES[720], { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    721: [ SIGNATURE_MOVES[721], { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'大地之力', type:'地面', cat:'aoe', power:88, cd:3.1 }, { name:'污泥炸彈', type:'毒', cat:'ranged', power:82, cd:2.1 } ],
    // ===== Gen 7 =====
    727: [ { name:'DD金勾臂', type:'惡', cat:'melee', power:88, cd:2.3 }, { name:'閃焰衝鋒', type:'火', cat:'dash', power:90, cd:2.7 }, { name:'大聲咆哮', type:'惡', cat:'nova', power:80, cd:2.9 }, { name:'擊掌奇襲', type:'一般', cat:'leap', power:74, cd:2.1 } ],
    748: [ { name:'碉堡', type:'毒', cat:'buff', power:0, cd:4.6 }, { name:'毒菱', type:'毒', cat:'trap', power:82, cd:3.6 }, { name:'毒液陷阱', type:'毒', cat:'vortex', power:84, cd:3.7 }, { name:'熱水', type:'水', cat:'cone', power:74, cd:2.1 } ],
    778: [ { name:'影子偷襲', type:'幽靈', cat:'teleport', power:88, cd:2.9 }, { name:'嬉鬧', type:'妖精', cat:'dash', power:86, cd:2.3 }, { name:'暗影爪', type:'幽靈', cat:'boomerang', power:64, cd:2.3 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.5 } ],
    785: [ SIGNATURE_MOVES[785], { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'放電', type:'電', cat:'nova', power:84, cd:3.0 }, { name:'魔法閃耀', type:'妖精', cat:'sweep', power:84, cd:3.1 } ],
    791: [ SIGNATURE_MOVES[791], { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.7 }, { name:'精神之牙', type:'超能力', cat:'melee', power:84, cd:2.1 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 } ],
    792: [ SIGNATURE_MOVES[792], { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    800: [ SIGNATURE_MOVES[800], { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'力量寶石', type:'岩石', cat:'ranged', power:80, cd:2.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    802: [ SIGNATURE_MOVES[802], { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'影子偷襲', type:'幽靈', cat:'teleport', power:76, cd:2.4 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    807: [ SIGNATURE_MOVES[807], { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    // ===== Gen 8 =====
    815: [ { name:'火焰球', type:'火', cat:'homing', power:82, cd:2.5 }, { name:'蓄能焰襲', type:'火', cat:'dash', power:76, cd:2.1 }, { name:'飛膝踢', type:'格鬥', cat:'leap', power:92, cd:2.9 }, { name:'電光一閃', type:'一般', cat:'teleport', power:82, cd:2.7 } ],
    823: [ { name:'勇鳥猛攻', type:'飛行', cat:'leap', power:96, cd:3.0 }, { name:'鐵頭', type:'鋼', cat:'dash', power:82, cd:2.2 }, { name:'撲擊', type:'格鬥', cat:'melee', power:84, cd:2.2 }, { name:'鐵壁', type:'鋼', cat:'buff', power:0, cd:4.5 } ],
    887: [ { name:'龍箭', type:'龍', cat:'homing', power:82, cd:2.5 }, { name:'潛靈奇襲', type:'幽靈', cat:'teleport', power:94, cd:3.1 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    888: [ SIGNATURE_MOVES[888], { name:'嬉鬧', type:'妖精', cat:'dash', power:88, cd:2.3 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    889: [ SIGNATURE_MOVES[889], { name:'撲擊', type:'格鬥', cat:'melee', power:88, cd:2.2 }, { name:'咬碎', type:'惡', cat:'dash', power:82, cd:2.2 }, { name:'鐵壁', type:'鋼', cat:'buff', power:0, cd:4.5 } ],
    890: [ SIGNATURE_MOVES[890], { name:'污泥波', type:'毒', cat:'nova', power:92, cd:3.1 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.1 }, { name:'龍之波動', type:'龍', cat:'ranged', power:84, cd:2.1 } ],
    892: [ SIGNATURE_MOVES[892], { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'突襲', type:'惡', cat:'teleport', power:80, cd:2.4 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    894: [ SIGNATURE_MOVES[894], { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'電網', type:'電', cat:'trap', power:78, cd:3.6 } ],
    895: [ SIGNATURE_MOVES[895], { name:'龍之波動', type:'龍', cat:'ranged', power:84, cd:2.1 }, { name:'逆鱗', type:'龍', cat:'nova', power:94, cd:3.1 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.5 } ],
    898: [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'能量球', type:'草', cat:'homing', power:80, cd:2.4 }, { name:'花粉團', type:'蟲', cat:'ranged', power:82, cd:2.2 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    905: [ SIGNATURE_MOVES[905], { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'魔法閃耀', type:'妖精', cat:'sweep', power:86, cd:3.1 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    // ===== Gen 9 =====
    908: [ { name:'千變萬花', type:'草', cat:'trap', power:86, cd:3.6 }, { name:'暗襲要害', type:'惡', cat:'teleport', power:88, cd:2.9 }, { name:'魔法葉', type:'草', cat:'homing', power:74, cd:2.2 }, { name:'青草滑梯', type:'草', cat:'dash', power:76, cd:2.0 } ],
    911: [ { name:'閃焰高歌', type:'火', cat:'sweep', power:88, cd:3.1 }, { name:'暗影球', type:'幽靈', cat:'homing', power:78, cd:2.5 }, { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'偷懶', type:'一般', cat:'buff', power:0, cd:5.0 } ],
    914: [ { name:'流水旋舞', type:'水', cat:'dash', power:84, cd:2.2 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'冰旋', type:'冰', cat:'boomerang', power:72, cd:2.3 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    937: [ { name:'悔念劍', type:'火', cat:'melee', power:90, cd:2.3 }, { name:'影子偷襲', type:'幽靈', cat:'teleport', power:88, cd:2.9 }, { name:'蓄能焰襲', type:'火', cat:'chain', power:86, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    959: [ { name:'巨力錘', type:'鋼', cat:'leap', power:108, cd:3.5 }, { name:'嬉鬧', type:'妖精', cat:'boomerang', power:68, cd:2.3 }, { name:'重踏', type:'地面', cat:'nova', power:86, cd:3.1 }, { name:'電磁波', type:'電', cat:'debuff', power:0, cd:3.9 } ],
    979: [ { name:'憤怒之拳', type:'幽靈', cat:'melee', power:96, cd:2.4 }, { name:'吸取拳', type:'格鬥', cat:'dash', power:78, cd:2.2 }, { name:'近身戰', type:'格鬥', cat:'chain', power:88, cd:2.7 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    983: [ { name:'仆斬', type:'惡', cat:'dash', power:88, cd:2.3 }, { name:'鐵頭', type:'鋼', cat:'melee', power:82, cd:2.0 }, { name:'突襲', type:'惡', cat:'teleport', power:82, cd:2.5 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    987: [ { name:'月亮之力', type:'妖精', cat:'nova', power:94, cd:3.0 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'魔法閃耀', type:'妖精', cat:'sweep', power:86, cd:3.1 }, { name:'禍不單行', type:'幽靈', cat:'vortex', power:84, cd:3.7 } ],
    998: [ { name:'巨劍突擊', type:'龍', cat:'leap', power:104, cd:3.3 }, { name:'冰柱墜擊', type:'冰', cat:'meteor', power:90, cd:3.1 }, { name:'冰礫', type:'冰', cat:'dash', power:68, cd:2.0 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
    1000:[ { name:'淘金潮', type:'鋼', cat:'sweep', power:92, cd:3.3 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'力量寶石', type:'岩石', cat:'boomerang', power:68, cd:2.3 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    1007:[ SIGNATURE_MOVES[1007], { name:'閃焰衝鋒', type:'火', cat:'dash', power:92, cd:2.7 }, { name:'龍爪', type:'龍', cat:'melee', power:82, cd:1.9 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    1008:[ SIGNATURE_MOVES[1008], { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'拋物面充電', type:'電', cat:'nova', power:84, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 } ],
    1009:[ { name:'水蒸氣', type:'水', cat:'sweep', power:88, cd:3.0 }, { name:'龍之波動', type:'龍', cat:'beam', power:86, cd:3.0 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 }, { name:'暴風', type:'飛行', cat:'vortex', power:88, cd:3.5 } ],
    1010:[ { name:'精神劍', type:'超能力', cat:'melee', power:88, cd:2.1 }, { name:'葉刃', type:'草', cat:'boomerang', power:72, cd:2.3 }, { name:'聖劍', type:'格鬥', cat:'dash', power:86, cd:2.3 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    1024:[ SIGNATURE_MOVES[1024], { name:'大地之力', type:'地面', cat:'aoe', power:88, cd:3.1 }, { name:'三重攻擊', type:'一般', cat:'beam', power:84, cd:2.9 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    // === 補齊 16 隻經典 Mega 寶可夢官方考據固定配招 ===
    15:  [ { name:'飛彈針', type:'蟲', cat:'barrage', power:38, cd:2.0 }, { name:'毒擊', type:'毒', cat:'melee', power:84, cd:2.0 }, { name:'十字剪', type:'蟲', cat:'dash', power:84, cd:2.2 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    18:  [ { name:'暴風', type:'飛行', cat:'vortex', power:94, cd:3.4 }, { name:'空氣斬', type:'飛行', cat:'boomerang', power:76, cd:2.3 }, { name:'熱風', type:'火', cat:'cone', power:84, cd:2.6 }, { name:'順風', type:'飛行', cat:'buff', power:0, cd:4.5 } ],
    80:  [ { name:'熱水', type:'水', cat:'cone', power:82, cd:2.3 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    115: [ { name:'捨身衝撞', type:'一般', cat:'dash', power:94, cd:2.6 }, { name:'增強拳', type:'格鬥', cat:'melee', power:82, cd:2.1 }, { name:'咬碎', type:'惡', cat:'chain', power:84, cd:2.5 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 } ],
    127: [ { name:'十字剪', type:'蟲', cat:'dash', power:86, cd:2.2 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'電光一閃', type:'飛行', cat:'teleport', power:78, cd:2.4 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    142: [ { name:'尖石攻擊', type:'岩石', cat:'aoe', power:94, cd:3.2 }, { name:'雙翼', type:'飛行', cat:'boomerang', power:76, cd:2.3 }, { name:'岩崩', type:'岩石', cat:'meteor', power:88, cd:3.0 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 } ],
    181: [ { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'龍之波動', type:'龍', cat:'ranged', power:86, cd:2.2 }, { name:'放電', type:'電', cat:'nova', power:84, cd:2.9 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 } ],
    208: [ { name:'重磅衝撞', type:'鋼', cat:'leap', power:98, cd:3.1 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 }, { name:'尖石攻擊', type:'岩石', cat:'aoe', power:92, cd:3.2 }, { name:'鐵壁', type:'鋼', cat:'buff', power:0, cd:4.5 } ],
    214: [ { name:'飛彈針', type:'蟲', cat:'barrage', power:40, cd:2.1 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'岩石爆擊', type:'岩石', cat:'barrage', power:36, cd:2.2 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    229: [ { name:'大字爆炎', type:'火', cat:'aoe', power:96, cd:3.3 }, { name:'惡之波動', type:'惡', cat:'ranged', power:84, cd:2.2 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.0 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    308: [ { name:'飛膝踢', type:'格鬥', cat:'leap', power:100, cd:3.0 }, { name:'意念頭錘', type:'超能力', cat:'dash', power:84, cd:2.2 }, { name:'子彈拳', type:'鋼', cat:'teleport', power:74, cd:2.3 }, { name:'冷凍拳', type:'冰', cat:'melee', power:80, cd:2.0 } ],
    323: [ { name:'噴火', type:'火', cat:'meteor', power:104, cd:3.6 }, { name:'大地之力', type:'地面', cat:'aoe', power:92, cd:3.1 }, { name:'大字爆炎', type:'火', cat:'sweep', power:90, cd:3.2 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 } ],
    354: [ { name:'暗影爪', type:'幽靈', cat:'boomerang', power:74, cd:2.3 }, { name:'影子偷襲', type:'幽靈', cat:'teleport', power:80, cd:2.4 }, { name:'禍不單行', type:'幽靈', cat:'vortex', power:86, cd:3.4 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    362: [ { name:'冷凍乾燥', type:'冰', cat:'aoe', power:90, cd:3.0 }, { name:'暴風雪', type:'冰', cat:'beam', power:96, cd:3.4 }, { name:'冰礫', type:'冰', cat:'dash', power:74, cd:2.0 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 } ],
    460: [ { name:'暴風雪', type:'冰', cat:'aoe', power:96, cd:3.3 }, { name:'木槌', type:'草', cat:'leap', power:94, cd:3.0 }, { name:'冰礫', type:'冰', cat:'dash', power:74, cd:2.0 }, { name:'能量球', type:'草', cat:'homing', power:80, cd:2.4 } ],
    531: [ { name:'魔法閃耀', type:'妖精', cat:'sweep', power:84, cd:3.0 }, { name:'月亮之力', type:'妖精', cat:'nova', power:90, cd:3.0 }, { name:'巨聲', type:'一般', cat:'cone', power:82, cd:2.5 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    // === 補齊《寶可夢傳說 Z-A》＋《超次元爆湧》DLC 31 隻新增可 Mega 寶可夢官方考據固定配招 ===
    26:  [ { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:2.9 }, { name:'伏特攻擊', type:'電', cat:'dash', power:94, cd:2.7 }, { name:'打雷', type:'電', cat:'chain', power:92, cd:2.8 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ],
    36:  [ { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'魔法閃耀', type:'妖精', cat:'sweep', power:84, cd:3.0 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    71:  [ { name:'飛葉風暴', type:'草', cat:'meteor', power:98, cd:3.4 }, { name:'污泥炸彈', type:'毒', cat:'ranged', power:84, cd:2.1 }, { name:'葉刃', type:'草', cat:'melee', power:86, cd:2.0 }, { name:'光合作用', type:'草', cat:'buff', power:0, cd:4.8 } ],
    121: [ { name:'水炮', type:'水', cat:'sweep', power:90, cd:3.1 }, { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.0 }, { name:'高速旋轉', type:'一般', cat:'dash', power:74, cd:2.2 } ],
    154: [ { name:'瘋狂植物', type:'草', cat:'aoe', power:98, cd:3.4 }, { name:'月亮之力', type:'妖精', cat:'nova', power:90, cd:3.0 }, { name:'能量球', type:'草', cat:'homing', power:80, cd:2.3 }, { name:'光合作用', type:'草', cat:'buff', power:0, cd:4.8 } ],
    160: [ { name:'水流裂破', type:'水', cat:'dash', power:86, cd:2.2 }, { name:'龍爪', type:'龍', cat:'melee', power:84, cd:1.9 }, { name:'咬碎', type:'惡', cat:'chain', power:82, cd:2.4 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.5 } ],
    358: [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'加農光炮', type:'鋼', cat:'beam', power:88, cd:3.0 }, { name:'魔法閃耀', type:'妖精', cat:'nova', power:84, cd:2.9 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    398: [ { name:'勇鳥猛攻', type:'飛行', cat:'leap', power:98, cd:3.0 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'電光一閃', type:'一般', cat:'teleport', power:74, cd:2.2 }, { name:'順風', type:'飛行', cat:'buff', power:0, cd:4.5 } ],
    478: [ { name:'暴風雪', type:'冰', cat:'aoe', power:96, cd:3.3 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'冰凍光束', type:'冰', cat:'beam', power:88, cd:3.0 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
    500: [ { name:'閃焰衝鋒', type:'火', cat:'dash', power:94, cd:2.6 }, { name:'重磅衝撞', type:'火', cat:'leap', power:96, cd:3.0 }, { name:'近身戰', type:'格鬥', cat:'melee', power:92, cd:2.4 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    545: [ { name:'超級角擊', type:'蟲', cat:'dash', power:94, cd:2.5 }, { name:'毒擊', type:'毒', cat:'melee', power:84, cd:2.0 }, { name:'地震', type:'地面', cat:'nova', power:92, cd:3.2 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    560: [ { name:'吸取拳', type:'格鬥', cat:'dash', power:82, cd:2.2 }, { name:'咬碎', type:'惡', cat:'melee', power:84, cd:2.0 }, { name:'飛膝踢', type:'格鬥', cat:'leap', power:96, cd:2.9 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.5 } ],
    604: [ { name:'瘋狂伏特', type:'電', cat:'dash', power:88, cd:2.4 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'噴射火焰', type:'火', cat:'cone', power:84, cd:2.5 }, { name:'放電', type:'電', cat:'nova', power:86, cd:3.0 } ],
    623: [ { name:'地震', type:'地面', cat:'nova', power:96, cd:3.2 }, { name:'暗影拳', type:'幽靈', cat:'homing', power:80, cd:2.3 }, { name:'重磅衝撞', type:'鋼', cat:'leap', power:94, cd:3.0 }, { name:'爆裂拳', type:'格鬥', cat:'melee', power:90, cd:2.5 } ],
    652: [ { name:'木槌', type:'草', cat:'leap', power:96, cd:3.0 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'種子炸彈', type:'草', cat:'aoe', power:86, cd:2.9 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    655: [ { name:'魔法火焰', type:'火', cat:'homing', power:82, cd:2.3 }, { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'精神強念', type:'超能力', cat:'vortex', power:88, cd:3.3 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    668: [ { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'噴射火焰', type:'火', cat:'sweep', power:86, cd:3.0 }, { name:'巨聲', type:'一般', cat:'cone', power:86, cd:2.5 }, { name:'過熱', type:'火', cat:'beam', power:100, cd:3.5 } ],
    670: [ { name:'破滅之光', type:'妖精', cat:'beam', power:108, cd:3.8 }, { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'能量球', type:'草', cat:'homing', power:80, cd:2.3 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    678: [ { name:'精神強念', type:'超能力', cat:'vortex', power:86, cd:3.3 }, { name:'精神衝擊', type:'超能力', cat:'boomerang', power:74, cd:2.3 }, { name:'暗影球', type:'幽靈', cat:'homing', power:80, cd:2.4 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    687: [ { name:'蠻力', type:'格鬥', cat:'melee', power:92, cd:2.4 }, { name:'暗襲要害', type:'惡', cat:'dash', power:84, cd:2.2 }, { name:'精神利刃', type:'超能力', cat:'boomerang', power:74, cd:2.2 }, { name:'惡之波動', type:'惡', cat:'cone', power:82, cd:2.5 } ],
    689: [ { name:'尖石攻擊', type:'岩石', cat:'meteor', power:94, cd:3.1 }, { name:'水流裂破', type:'水', cat:'dash', power:84, cd:2.2 }, { name:'十字劈', type:'格鬥', cat:'melee', power:90, cd:2.3 }, { name:'破殼', type:'一般', cat:'buff', power:0, cd:4.6 } ],
    691: [ { name:'污泥波', type:'毒', cat:'nova', power:92, cd:3.1 }, { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.7 }, { name:'龍之波動', type:'龍', cat:'beam', power:86, cd:3.0 }, { name:'毒菱', type:'毒', cat:'trap', power:82, cd:3.6 } ],
    701: [ { name:'飛身重壓', type:'格鬥', cat:'leap', power:96, cd:2.9 }, { name:'勇鳥猛攻', type:'飛行', cat:'dash', power:92, cd:2.6 }, { name:'近身戰', type:'格鬥', cat:'melee', power:92, cd:2.4 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    740: [ { name:'冰錘', type:'冰', cat:'leap', power:96, cd:3.0 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'吸取拳', type:'格鬥', cat:'dash', power:80, cd:2.2 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ],
    768: [ { name:'迎頭一擊', type:'蟲', cat:'teleport', power:90, cd:2.7 }, { name:'水流裂破', type:'水', cat:'dash', power:86, cd:2.2 }, { name:'鐵頭', type:'鋼', cat:'melee', power:84, cd:2.0 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
    780: [ { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.7 }, { name:'巨聲', type:'一般', cat:'cone', power:88, cd:2.5 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    801: [ { name:'花朵加農炮', type:'妖精', cat:'beam', power:110, cd:3.9 }, { name:'加農光炮', type:'鋼', cat:'sweep', power:88, cd:3.1 }, { name:'波導彈', type:'格鬥', cat:'homing', power:82, cd:2.4 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
    870: [ { name:'背水一戰', type:'格鬥', cat:'buff', power:0, cd:4.7 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'超級角擊', type:'蟲', cat:'dash', power:90, cd:2.5 }, { name:'撲擊', type:'格鬥', cat:'aoe', power:86, cd:2.9 } ],
    952: [ { name:'噴射火焰', type:'火', cat:'sweep', power:88, cd:3.0 }, { name:'日光束', type:'草', cat:'beam', power:98, cd:3.4 }, { name:'大字爆炎', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'大晴天', type:'火', cat:'buff', power:0, cd:4.6 } ],
    970: [ { name:'晶光轉轉', type:'毒', cat:'nova', power:86, cd:2.9 }, { name:'力量寶石', type:'岩石', cat:'beam', power:86, cd:2.9 }, { name:'污泥波', type:'毒', cat:'aoe', power:92, cd:3.1 }, { name:'隱形岩', type:'岩石', cat:'trap', power:82, cd:3.6 } ],
    978: [ { name:'流星群', type:'龍', cat:'meteor', power:100, cd:3.6 }, { name:'水炮', type:'水', cat:'sweep', power:90, cd:3.1 }, { name:'濁流', type:'水', cat:'aoe', power:88, cd:3.0 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ]
};

// 型態專屬考據技能組（切換型態後也固定一致）
export const FORM_MOVESETS = {
    479: {
        wash:  [ { name:'水炮', type:'水', cat:'sweep', power:90, cd:3.1 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
        heat:  [ { name:'過熱', type:'火', cat:'beam', power:102, cd:3.6 }, { name:'十萬伏特', type:'電', cat:'chain', power:88, cd:2.8 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
        mow:   [ { name:'飛葉風暴', type:'草', cat:'meteor', power:102, cd:3.6 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
        frost: [ { name:'暴風雪', type:'冰', cat:'aoe', power:96, cd:3.4 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ],
        fan:   [ { name:'空氣斬', type:'飛行', cat:'boomerang', power:74, cd:2.3 }, { name:'十萬伏特', type:'電', cat:'beam', power:88, cd:3.0 }, { name:'伏特替換', type:'電', cat:'teleport', power:76, cd:2.6 }, { name:'鬼火', type:'火', cat:'debuff', power:0, cd:3.8 } ]
    },
    646: {
        white: [ SIGNATURE_MOVES[646], { name:'交錯火焰', type:'火', cat:'aoe', power:98, cd:3.4 }, { name:'龍之波動', type:'龍', cat:'beam', power:86, cd:3.0 }, { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 } ],
        black: [ SIGNATURE_MOVES[646], { name:'交錯閃電', type:'電', cat:'dash', power:96, cd:2.8 }, { name:'逆鱗', type:'龍', cat:'nova', power:94, cd:3.2 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ]
    },
    718: {
        // 10% 型態：高速獵犬姿態（無核心懲罰者）
        z10:  [ { name:'千箭齊發', type:'地面', cat:'barrage', power:40, cd:2.0 }, { name:'神速', type:'一般', cat:'teleport', power:82, cd:2.5 }, { name:'逆鱗', type:'龍', cat:'dash', power:90, cd:2.6 }, { name:'大地神力', type:'地面', cat:'nova', power:88, cd:3.0 } ],
        // 100% 完全體：解鎖特招「核心懲罰者」（升空胸口刻畫 Z 字雷射）
        z100: [ SIGNATURE_MOVES[718], { name:'千箭齊發', type:'地面', cat:'barrage', power:42, cd:2.0 }, { name:'千波激盪', type:'地面', cat:'vortex', power:92, cd:3.4 }, { name:'大地神力', type:'地面', cat:'nova', power:96, cd:3.1 } ],
        // 超級基格爾德（Mega）：特招「核心懲罰者」覺醒為頭頂發射口蓄能的超大範圍直線毀滅光束！
        mega: [
            { name:'核心懲罰者', type:'龍', cat:'beam', power:132, cd:5.2, sigFx:'coreenforcer_mega', sigColor:'#4ade80' },
            { name:'千箭齊發', type:'地面', cat:'barrage', power:44, cd:1.9 },
            { name:'大地神力', type:'地面', cat:'meteor', power:100, cd:3.4 },
            { name:'龍之波動', type:'龍', cat:'sweep', power:94, cd:3.0 }
        ]
    },
    800: {
        dusk:  [ SIGNATURE_MOVES[800], { name:'流星閃衝', type:'鋼', cat:'dash', power:96, cd:2.8 }, { name:'地震', type:'地面', cat:'nova', power:94, cd:3.2 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ],
        dawn:  [ SIGNATURE_MOVES[800], { name:'暗影之光', type:'幽靈', cat:'beam', power:98, cd:3.4 }, { name:'月亮之力', type:'妖精', cat:'nova', power:92, cd:3.0 }, { name:'冥想', type:'超能力', cat:'buff', power:0, cd:4.6 } ],
        ultra: [ SIGNATURE_MOVES[800], { name:'光子噴湧', type:'超能力', cat:'aoe', power:102, cd:3.4 }, { name:'流星群', type:'龍', cat:'meteor', power:102, cd:3.8 }, { name:'龍之舞', type:'龍', cat:'buff', power:0, cd:4.6 } ]
    },
    892: {
        rapid: [ { name:'水流連打', type:'水', cat:'barrage', power:38, cd:2.1 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'水流噴射', type:'水', cat:'teleport', power:74, cd:2.3 }, { name:'健美', type:'格鬥', cat:'buff', power:0, cd:4.5 } ]
    },
    898: {
        ice:    [ SIGNATURE_MOVES[898], { name:'十萬馬力', type:'地面', cat:'dash', power:88, cd:2.4 }, { name:'近身戰', type:'格鬥', cat:'melee', power:94, cd:2.5 }, { name:'劍舞', type:'一般', cat:'buff', power:0, cd:4.4 } ],
        shadow: [ { name:'星碎', type:'幽靈', cat:'meteor', power:112, cd:4.8, sigFx:'astralbarrage', sigColor:'#c084fc' }, { name:'精神衝擊', type:'超能力', cat:'boomerang', power:74, cd:2.3 }, { name:'花粉團', type:'蟲', cat:'ranged', power:82, cd:2.2 }, { name:'詭計', type:'惡', cat:'buff', power:0, cd:4.6 } ]
    }
};

// ============================================================
