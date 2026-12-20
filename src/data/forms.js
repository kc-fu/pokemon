import { TYPE_LIST } from './types.js';

export const MEGA_OPTIONS = {
    3:   [ { id:'mega',   label:'超級妙蛙花',     spriteId:10033, types:['草','毒'],      atk:1.18, def:1.28, spd:1.00 } ],
    6:   [
        { id:'mega-x', label:'超級噴火龍X', spriteId:10034, types:['火','龍'],      atk:1.30, def:1.18, spd:1.08 },
        { id:'mega-y', label:'超級噴火龍Y', spriteId:10035, types:['火','飛行'],    atk:1.34, def:1.12, spd:1.10 }
    ],
    9:   [ { id:'mega',   label:'超級水箭龜',     spriteId:10036, types:['水'],           atk:1.26, def:1.22, spd:1.04 } ],
    65:  [ { id:'mega',   label:'超級胡地',       spriteId:10037, types:['超能力'],       atk:1.30, def:1.10, spd:1.24 } ],
    94:  [ { id:'mega',   label:'超級耿鬼',       spriteId:10038, types:['幽靈','毒'],    atk:1.30, def:1.15, spd:1.20 } ],
    130: [ { id:'mega',   label:'超級暴鯉龍',     spriteId:10041, types:['水','惡'],      atk:1.25, def:1.22, spd:1.06 } ],
    150: [
        { id:'mega-x', label:'超級超夢X',   spriteId:10043, types:['超能力','格鬥'], atk:1.32, def:1.15, spd:1.10 },
        { id:'mega-y', label:'超級超夢Y',   spriteId:10044, types:['超能力'],        atk:1.35, def:1.10, spd:1.20 }
    ],
    212: [ { id:'mega',   label:'超級巨鉗螳螂',   spriteId:10046, types:['蟲','鋼'],      atk:1.22, def:1.26, spd:1.08 } ],
    248: [ { id:'mega',   label:'超級班基拉斯',   spriteId:10049, types:['岩石','惡'],    atk:1.24, def:1.26, spd:1.12 } ],
    254: [ { id:'mega',   label:'超級蜥蜴王',     spriteId:10065, types:['草','龍'],      atk:1.28, def:1.12, spd:1.20 } ],
    257: [ { id:'mega',   label:'超級火焰雞',     spriteId:10050, types:['火','格鬥'],    atk:1.28, def:1.14, spd:1.18 } ],
    260: [ { id:'mega',   label:'超級巨沼怪',     spriteId:10064, types:['水','地面'],    atk:1.26, def:1.22, spd:1.12 } ],
    282: [ { id:'mega',   label:'超級沙奈朵',     spriteId:10051, types:['超能力','妖精'], atk:1.30, def:1.14, spd:1.16 } ],
    302: [ { id:'mega',   label:'超級勾魂眼',     spriteId:10066, types:['惡','幽靈'],    atk:1.15, def:1.42, spd:0.95 } ],
    303: [ { id:'mega',   label:'超級大嘴娃',     spriteId:10052, types:['鋼','妖精'],    atk:1.36, def:1.26, spd:1.02 } ],
    306: [ { id:'mega',   label:'超級波士可多拉', spriteId:10053, types:['鋼'],           atk:1.22, def:1.40, spd:1.02 } ],
    310: [ { id:'mega',   label:'超級雷電獸',     spriteId:10055, types:['電'],           atk:1.28, def:1.18, spd:1.22 } ],
    319: [ { id:'mega',   label:'超級巨牙鯊',     spriteId:10070, types:['水','惡'],      atk:1.26, def:1.20, spd:1.14 } ],
    334: [ { id:'mega',   label:'超級七夕青鳥',   spriteId:10067, types:['龍','妖精'],    atk:1.28, def:1.22, spd:1.10 } ],
    359: [ { id:'mega',   label:'超級阿勃梭魯',   spriteId:10057, types:['惡'],           atk:1.28, def:1.10, spd:1.26 } ],
    373: [ { id:'mega',   label:'超級暴飛龍',     spriteId:10089, types:['龍','飛行'],    atk:1.24, def:1.26, spd:1.16 } ],
    376: [ { id:'mega',   label:'超級巨金怪',     spriteId:10076, types:['鋼','超能力'],  atk:1.22, def:1.24, spd:1.24 } ],
    380: [ { id:'mega',   label:'超級拉帝亞斯',   spriteId:10062, types:['龍','超能力'],  atk:1.22, def:1.24, spd:1.10 } ],
    381: [ { id:'mega',   label:'超級拉帝歐斯',   spriteId:10063, types:['龍','超能力'],  atk:1.26, def:1.18, spd:1.12 } ],
    384: [ { id:'mega',   label:'超級烈空坐',     spriteId:10079, types:['龍','飛行'],    atk:1.30, def:1.15, spd:1.18 } ],
    428: [ { id:'mega',   label:'超級長耳兔',     spriteId:10088, types:['一般','格鬥'],  atk:1.32, def:1.12, spd:1.22 } ],
    445: [ { id:'mega',   label:'超級烈咬陸鯊',   spriteId:10058, types:['龍','地面'],    atk:1.26, def:1.18, spd:1.02 } ],
    448: [ { id:'mega',   label:'超級路卡利歐',   spriteId:10059, types:['格鬥','鋼'],    atk:1.28, def:1.14, spd:1.18 } ],
    475: [ { id:'mega',   label:'超級艾路雷朵',   spriteId:10068, types:['超能力','格鬥'], atk:1.28, def:1.16, spd:1.22 } ],
    719: [ { id:'mega',   label:'超級蒂安希',     spriteId:10075, types:['岩石','妖精'],  atk:1.36, def:1.05, spd:1.32 } ],
    // === 補齊其餘 16 隻官方經典 Mega 進化（共 46 隻寶可夢 / 48 種 Mega 型態全收錄）===
    15:  [ { id:'mega',   label:'超級大針蜂',     spriteId:10090, types:['蟲','毒'],      atk:1.48, def:1.00, spd:1.42 } ],
    18:  [ { id:'mega',   label:'超級大比鳥',     spriteId:10073, types:['一般','飛行'],  atk:1.44, def:1.08, spd:1.20 } ],
    80:  [ { id:'mega',   label:'超級呆殼獸',     spriteId:10071, types:['水','超能力'],  atk:1.26, def:1.44, spd:1.00 } ],
    115: [ { id:'mega',   label:'超級袋獸',       spriteId:10039, types:['一般'],         atk:1.34, def:1.22, spd:1.12 } ],
    127: [ { id:'mega',   label:'超級凱羅斯',     spriteId:10040, types:['蟲','飛行'],    atk:1.26, def:1.18, spd:1.22 } ],
    142: [ { id:'mega',   label:'超級化石翼龍',   spriteId:10042, types:['岩石','飛行'],  atk:1.28, def:1.22, spd:1.16 } ],
    181: [ { id:'mega',   label:'超級電龍',       spriteId:10045, types:['電','龍'],      atk:1.38, def:1.22, spd:0.96 } ],
    208: [ { id:'mega',   label:'超級大鋼蛇',     spriteId:10072, types:['鋼','地面'],    atk:1.38, def:1.28, spd:1.00 } ],
    214: [ { id:'mega',   label:'超級赫拉克羅斯', spriteId:10047, types:['蟲','格鬥'],    atk:1.42, def:1.22, spd:0.92 } ],
    229: [ { id:'mega',   label:'超級黑魯加',     spriteId:10048, types:['惡','火'],      atk:1.28, def:1.28, spd:1.20 } ],
    308: [ { id:'mega',   label:'超級恰雷姆',     spriteId:10054, types:['格鬥','超能力'],atk:1.34, def:1.14, spd:1.22 } ],
    323: [ { id:'mega',   label:'超級噴火駝',     spriteId:10087, types:['火','地面'],    atk:1.36, def:1.36, spd:0.86 } ],
    354: [ { id:'mega',   label:'超級詛咒娃娃',   spriteId:10056, types:['幽靈'],         atk:1.40, def:1.18, spd:1.15 } ],
    362: [ { id:'mega',   label:'超級冰鬼護',     spriteId:10074, types:['冰'],           atk:1.42, def:1.05, spd:1.24 } ],
    460: [ { id:'mega',   label:'超級暴雪王',     spriteId:10060, types:['草','冰'],      atk:1.38, def:1.28, spd:0.84 } ],
    531: [ { id:'mega',   label:'超級差不多娃娃', spriteId:10069, types:['一般','妖精'],  atk:1.28, def:1.42, spd:1.02 } ]
};

export const ARCEUS_FILTERS = {
    '一般':'none',
    '火':'sepia(0.8) saturate(3) hue-rotate(-30deg)',
    '水':'sepia(0.6) saturate(3) hue-rotate(175deg)',
    '電':'sepia(0.8) saturate(3.5) hue-rotate(12deg)',
    '草':'sepia(0.7) saturate(3) hue-rotate(70deg)',
    '冰':'sepia(0.5) saturate(2.5) hue-rotate(148deg)',
    '格鬥':'sepia(0.7) saturate(2.8) hue-rotate(-18deg)',
    '毒':'sepia(0.7) saturate(3) hue-rotate(245deg)',
    '地面':'sepia(0.9) saturate(2.2) hue-rotate(-5deg) brightness(0.92)',
    '飛行':'sepia(0.4) saturate(2.2) hue-rotate(195deg) brightness(1.06)',
    '超能力':'sepia(0.6) saturate(3) hue-rotate(288deg)',
    '蟲':'sepia(0.7) saturate(2.8) hue-rotate(48deg)',
    '岩石':'sepia(0.65) saturate(1.4) brightness(0.86)',
    '幽靈':'sepia(0.6) saturate(2.6) hue-rotate(228deg) brightness(0.82)',
    '龍':'sepia(0.7) saturate(3) hue-rotate(205deg) brightness(0.92)',
    '惡':'contrast(1.25) brightness(0.65) saturate(0.8)',
    '鋼':'saturate(0.15) brightness(1.02) contrast(1.15)',
    '妖精':'sepia(0.5) saturate(2.8) hue-rotate(302deg) brightness(1.06)'
};

export const SPECIAL_FORMS = {
    382: [
        { key:'base',   label:'一般型態' },
        { key:'primal', label:'原始回歸', spriteId:10077, types:['水'], atk:1.24, def:1.16, itemLink:'blue-orb' }
    ],
    383: [
        { key:'base',   label:'一般型態' },
        { key:'primal', label:'原始回歸', spriteId:10078, types:['地面','火'], atk:1.24, def:1.18, itemLink:'red-orb' }
    ],
    386: [
        { key:'base',    label:'普通型態' },
        { key:'attack',  label:'攻擊型態', spriteId:10001, atk:1.26, def:0.78, spd:1.10 },
        { key:'defense', label:'防禦型態', spriteId:10002, atk:0.78, def:1.38, spd:0.90 },
        { key:'speed',   label:'速度型態', spriteId:10003, atk:0.96, def:0.98, spd:1.32 }
    ],
    479: [
        { key:'base', label:'洛托姆（電/幽靈）' },
        { key:'wash', label:'清洗洛托姆（電/水）', spriteId:10009, types:['電','水'], atk:1.06, def:1.12 },
        { key:'heat', label:'加熱洛托姆（電/火）', spriteId:10008, types:['電','火'], atk:1.08, def:1.10 },
        { key:'mow',  label:'切割洛托姆（電/草）', spriteId:10012, types:['電','草'], atk:1.06, def:1.10 },
        { key:'frost',label:'結冰洛托姆（電/冰）', spriteId:10010, types:['電','冰'], atk:1.06, def:1.12 },
        { key:'fan',  label:'旋轉洛托姆（電/飛）', spriteId:10011, types:['電','飛行'], atk:1.04, def:1.12 }
    ],
    483: [
        { key:'base',   label:'一般型態' },
        { key:'origin', label:'起源型態', spriteId:10245, atk:1.14, def:1.10, itemLink:'adamant-crystal' }
    ],
    484: [
        { key:'base',   label:'一般型態' },
        { key:'origin', label:'起源型態', spriteId:10246, atk:1.15, spd:1.12, itemLink:'lustrous-globe' }
    ],
    487: [
        { key:'base',   label:'別種型態' },
        { key:'origin', label:'起源型態', spriteId:10007, atk:1.16, spd:1.10, itemLink:'griseous-core' }
    ],
    492: [
        { key:'base', label:'陸上型態' },
        { key:'sky',  label:'天空型態', spriteId:10006, types:['草','飛行'], atk:1.18, def:0.90, spd:1.22 }
    ],
    493: TYPE_LIST.map(t => ({
        key: t === '一般' ? 'base' : `arceus-${t}`,
        label: `${t}屬性型態`,
        types: [t],
        cssFilter: ARCEUS_FILTERS[t] || 'none'
    })),
    646: [
        { key:'base',  label:'酋雷姆（一般）' },
        { key:'white', label:'焰白酋雷姆', spriteId:10023, atk:1.20, def:1.06, spd:1.04 },
        { key:'black', label:'闇黑酋雷姆', spriteId:10022, atk:1.22, def:1.08, spd:1.04 }
    ],
    718: [
        { key:'base', label:'50% 型態' },
        { key:'z10',  label:'10% 型態',   spriteId:10118, hp:0.86, atk:1.08, def:0.86, spd:1.26 },
        { key:'z100', label:'100% 完全體', spriteId:10120, hp:1.38, atk:1.12, def:1.18, spd:0.96 }
    ],
    720: [
        { key:'base',    label:'懲戒胡帕' },
        { key:'unbound', label:'解放胡帕', spriteId:10086, types:['超能力','惡'], atk:1.28, spd:1.14 }
    ],
    800: [
        { key:'base',  label:'通常型態' },
        { key:'dusk',  label:'黃昏之鬃', spriteId:10155, types:['超能力','鋼'],   atk:1.22, def:1.16 },
        { key:'dawn',  label:'拂曉之翼', spriteId:10156, types:['超能力','幽靈'], atk:1.22, def:1.12 },
        { key:'ultra', label:'究極奈克洛茲瑪', spriteId:10157, types:['超能力','龍'], atk:1.32, spd:1.24 }
    ],
    888: [
        { key:'base',    label:'百戰勇者' },
        { key:'crowned', label:'劍之王', spriteId:10188, types:['妖精','鋼'], atk:1.24, def:1.10, itemLink:'rusted-sword' }
    ],
    889: [
        { key:'base',    label:'百戰勇者' },
        { key:'crowned', label:'盾之王', spriteId:10189, types:['格鬥','鋼'], def:1.28, atk:1.08, itemLink:'rusted-shield' }
    ],
    892: [
        { key:'base',  label:'一擊流（格鬥/惡）' },
        { key:'rapid', label:'連擊流（格鬥/水）', spriteId:10191, types:['格鬥','水'], atk:1.02, spd:1.04 }
    ],
    898: [
        { key:'base',   label:'蕾冠王（一般）' },
        { key:'ice',    label:'白馬蕾冠王', spriteId:10193, types:['超能力','冰'],   atk:1.30, def:1.22, spd:0.90 },
        { key:'shadow', label:'黑馬蕾冠王', spriteId:10194, types:['超能力','幽靈'], atk:1.32, spd:1.30 }
    ]
};

export function getFormOptionsForDex(id) {
    const opts = [];
    if (SPECIAL_FORMS[id]) {
        for (const f of SPECIAL_FORMS[id]) opts.push({ ...f });
    } else {
        opts.push({ key:'base', label:'一般型態' });
    }
    if (MEGA_OPTIONS[id]) {
        for (const m of MEGA_OPTIONS[id]) {
            opts.push({
                key: m.id,
                label: `🧬 ${m.label}（戰時啟動）`,
                isMega: true,
                megaId: m.id
            });
        }
    }
    return opts;
}

