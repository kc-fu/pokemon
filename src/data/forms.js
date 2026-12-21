import { TYPE_LIST } from './types.js';
import { getPunNameByDexId } from './punNames.js';

export const MEGA_OPTIONS = {
    3:   [ { id:'mega',   label:'超級妙蛙花',     spriteId:10033, types:['草','毒'],      atk:1.18, def:1.28, spd:1.00 } ],
    6:   [
        { id:'mega-x', label:'超級噴火龍X', spriteId:10034, types:['火','龍'],      atk:1.30, def:1.18, spd:1.08 },
        { id:'mega-y', label:'超級噴火龍Y', spriteId:10035, types:['火','飛行'],    atk:1.34, def:1.12, spd:1.10 }
    ],
    9:   [ { id:'mega',   label:'超級水箭龜',     spriteId:10036, types:['水'],           atk:1.26, def:1.22, spd:1.04 } ],
    65:  [ { id:'mega',   label:'超級胡地',       spriteId:10037, types:['超能力'],       atk:1.30, def:1.10, spd:1.24 } ],
    94:  [ { id:'mega',   label:'超級梗鬼',       spriteId:10038, types:['幽靈','毒'],    atk:1.30, def:1.15, spd:1.20 } ],
    130: [ { id:'mega',   label:'超級暴力龍',     spriteId:10041, types:['水','惡'],      atk:1.25, def:1.22, spd:1.06 } ],
    150: [
        { id:'mega-x', label:'超級超猛X',   spriteId:10043, types:['超能力','格鬥'], atk:1.32, def:1.15, spd:1.10 },
        { id:'mega-y', label:'超級超猛Y',   spriteId:10044, types:['超能力'],        atk:1.35, def:1.10, spd:1.20 }
    ],
    212: [ { id:'mega',   label:'超級巨鉗螳螂',   spriteId:10046, types:['蟲','鋼'],      atk:1.22, def:1.26, spd:1.08 } ],
    248: [ { id:'mega',   label:'超級班基拉斯',   spriteId:10049, types:['岩石','惡'],    atk:1.24, def:1.26, spd:1.12 } ],
    254: [ { id:'mega',   label:'超級蜥蜴王',     spriteId:10065, types:['草','龍'],      atk:1.28, def:1.12, spd:1.20 } ],
    257: [ { id:'mega',   label:'超級火焰肌',     spriteId:10050, types:['火','格鬥'],    atk:1.28, def:1.14, spd:1.18 } ],
    260: [ { id:'mega',   label:'超級巨沼怪',     spriteId:10064, types:['水','地面'],    atk:1.26, def:1.22, spd:1.12 } ],
    282: [ { id:'mega',   label:'超級沙奈朵',     spriteId:10051, types:['超能力','妖精'], atk:1.30, def:1.14, spd:1.16 } ],
    302: [ { id:'mega',   label:'超級勾魂眼',     spriteId:10066, types:['惡','幽靈'],    atk:1.15, def:1.42, spd:0.95 } ],
    303: [ { id:'mega',   label:'超級大嘴娃',     spriteId:10052, types:['鋼','妖精'],    atk:1.36, def:1.26, spd:1.02 } ],
    306: [ { id:'mega',   label:'超級波士可多拉', spriteId:10053, types:['鋼'],           atk:1.22, def:1.40, spd:1.02 } ],
    310: [ { id:'mega',   label:'超級雷電獸',     spriteId:10055, types:['電'],           atk:1.28, def:1.18, spd:1.22 } ],
    319: [ { id:'mega',   label:'超級巨牙鯊',     spriteId:10070, types:['水','惡'],      atk:1.26, def:1.20, spd:1.14 } ],
    334: [ { id:'mega',   label:'超級七夕青鳥',   spriteId:10067, types:['龍','妖精'],    atk:1.28, def:1.22, spd:1.10 } ],
    359: [
        { id:'mega',   label:'超級阿勃梭魯',   spriteId:10057, types:['惡'],           atk:1.28, def:1.10, spd:1.26 },
        { id:'mega-z', label:'超級阿勃梭魯Z',  spriteId:10307, types:['惡','幽靈'],    atk:1.22, def:1.02, spd:1.48, era:'za-dlc', isZMega:true }
    ],
    373: [ { id:'mega',   label:'超級暴飛龍',     spriteId:10089, types:['龍','飛行'],    atk:1.24, def:1.26, spd:1.16 } ],
    376: [ { id:'mega',   label:'超級巨金怪',     spriteId:10076, types:['鋼','超能力'],  atk:1.22, def:1.24, spd:1.24 } ],
    380: [ { id:'mega',   label:'超級拉帝亞斯',   spriteId:10062, types:['龍','超能力'],  atk:1.22, def:1.24, spd:1.10 } ],
    381: [ { id:'mega',   label:'超級拉帝歐斯',   spriteId:10063, types:['龍','超能力'],  atk:1.26, def:1.18, spd:1.12 } ],
    384: [ { id:'mega',   label:'超級烈空坐',     spriteId:10079, types:['龍','飛行'],    atk:1.30, def:1.15, spd:1.18 } ],
    428: [ { id:'mega',   label:'超級長耳兔',     spriteId:10088, types:['一般','格鬥'],  atk:1.32, def:1.12, spd:1.22 } ],
    445: [
        { id:'mega',   label:'超級烈咬路殺',   spriteId:10058, types:['龍','地面'],    atk:1.26, def:1.18, spd:1.02 },
        { id:'mega-z', label:'超級烈咬路殺Z',  spriteId:10309, types:['龍'],           atk:1.18, def:0.96, spd:1.44, era:'za-dlc', isZMega:true }
    ],
    448: [
        { id:'mega',   label:'超級路卡利歐巴',   spriteId:10059, types:['格鬥','鋼'],    atk:1.28, def:1.14, spd:1.18 },
        { id:'mega-z', label:'超級路卡利歐巴Z',  spriteId:10310, types:['格鬥','鋼'],    atk:1.40, def:1.02, spd:1.46, era:'za-dlc', isZMega:true }
    ],
    475: [ { id:'mega',   label:'超級艾路雷朵',   spriteId:10068, types:['超能力','格鬥'], atk:1.28, def:1.16, spd:1.22 } ],
    719: [ { id:'mega',   label:'超級蒂安希',     spriteId:10075, types:['岩石','妖精'],  atk:1.36, def:1.05, spd:1.32 } ],
    // === 補齊其餘 16 隻官方經典 Mega 進化（XY / ORAS 共 46 隻 / 48 種）===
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
    531: [ { id:'mega',   label:'超級差不多娃娃', spriteId:10069, types:['一般','妖精'],  atk:1.28, def:1.42, spd:1.02 } ],
    // === 《寶可夢傳說 Z-A》本篇新增 26 種 Mega 進化 ===
    36:  [ { id:'mega',   label:'超級皮可西',     spriteId:10278, types:['妖精','飛行'],  atk:1.42, def:1.24, spd:1.17, era:'za' } ],
    71:  [ { id:'mega',   label:'超級大食花',     spriteId:10279, types:['草','毒'],      atk:1.29, def:1.32, spd:1.00, era:'za' } ],
    121: [ { id:'mega',   label:'超級寶石海星',   spriteId:10280, types:['水','超能力'],  atk:1.40, def:1.24, spd:1.04, era:'za' } ],
    149: [ { id:'mega',   label:'超級快龍蝦',       spriteId:10281, types:['龍','飛行'],    atk:1.18, def:1.22, spd:1.24, era:'za' } ],
    154: [ { id:'mega',   label:'超級大竺葵',     spriteId:10282, types:['草','妖精'],    atk:1.44, def:1.16, spd:1.00, era:'za' } ],
    160: [ { id:'mega',   label:'超級大力鱷',     spriteId:10283, types:['水','龍'],      atk:1.44, def:1.20, spd:1.02, era:'za' } ],
    227: [ { id:'mega',   label:'超級盔甲鳥',     spriteId:10284, types:['鋼','飛行'],    atk:1.48, def:0.94, spd:1.42, era:'za' } ],
    478: [ { id:'mega',   label:'超級雪妖女',     spriteId:10285, types:['冰','幽靈'],    atk:1.46, def:1.20, spd:1.12, era:'za' } ],
    500: [ { id:'mega',   label:'超級炎武王',     spriteId:10286, types:['火','格鬥'],    atk:1.24, def:1.38, spd:1.15, era:'za' } ],
    530: [ { id:'mega',   label:'超級龍頭地鼠',   spriteId:10287, types:['地面','鋼'],    atk:1.24, def:1.28, spd:1.17, era:'za' } ],
    545: [ { id:'mega',   label:'超級蜈蚣王',     spriteId:10288, types:['蟲','毒'],      atk:1.38, def:1.44, spd:0.80, era:'za' } ],
    560: [ { id:'mega',   label:'超級頭巾混混',   spriteId:10289, types:['惡','格鬥'],    atk:1.40, def:1.18, spd:1.16, era:'za' } ],
    604: [ { id:'mega',   label:'超級麻麻鰻魚王', spriteId:10290, types:['電'],           atk:1.28, def:1.10, spd:1.40, era:'za' } ],
    609: [ { id:'mega',   label:'超級水晶燈火靈', spriteId:10291, types:['幽靈','火'],    atk:1.24, def:1.22, spd:1.12, era:'za' } ],
    652: [ { id:'mega',   label:'超級布里卡隆',   spriteId:10292, types:['草','格鬥'],    atk:1.28, def:1.42, spd:0.85, era:'za' } ],
    655: [ { id:'mega',   label:'超級妖火紅狐',   spriteId:10293, types:['火','超能力'],  atk:1.38, def:1.15, spd:1.28, era:'za' } ],
    658: [ { id:'mega',   label:'超級甲賀忍蛙',   spriteId:10294, types:['水','惡'],      atk:1.30, def:1.14, spd:1.18, era:'za' } ],
    668: [ { id:'mega',   label:'超級火炎獅',     spriteId:10295, types:['火','一般'],    atk:1.22, def:1.28, spd:1.20, era:'za' } ],
    670: [ { id:'mega',   label:'超級花葉蒂',     spriteId:10296, types:['妖精'],         atk:1.28, def:1.22, spd:1.12, era:'za' } ],
    687: [ { id:'mega',   label:'超級烏賊王',     spriteId:10297, types:['惡','超能力'],  atk:1.22, def:1.28, spd:1.20, era:'za' } ],
    689: [ { id:'mega',   label:'超級龜足巨鎧',   spriteId:10298, types:['岩石','格鬥'],  atk:1.34, def:1.18, spd:1.28, era:'za' } ],
    691: [ { id:'mega',   label:'超級毒藻龍',     spriteId:10299, types:['毒','龍'],      atk:1.36, def:1.28, spd:1.00, era:'za' } ],
    701: [ { id:'mega',   label:'超級摔角鷹人',   spriteId:10300, types:['格鬥','飛行'],  atk:1.46, def:1.38, spd:1.04, era:'za' } ],
    718: [ { id:'mega',   label:'超級基格爾德',   spriteId:10301, types:['龍','地面'],    atk:1.36, def:1.06, spd:1.16, era:'za' } ],
    780: [ { id:'mega',   label:'超級老翁龍',     spriteId:10302, types:['一般','龍'],    atk:1.22, def:1.28, spd:1.00, era:'za' } ],
    870: [ { id:'mega',   label:'超級列陣兵',     spriteId:10303, types:['格鬥'],         atk:1.35, def:1.25, spd:1.32, era:'za' } ],
    // === 《寶可夢傳說 Z-A：超次元爆湧》DLC 新增 Mega 進化（含雙型態與變體）===
    26:  [
        { id:'mega-x', label:'超級雷丘X',       spriteId:10304, types:['電'],           atk:1.46, def:1.38, spd:1.04, era:'za-dlc' },
        { id:'mega-y', label:'超級雷丘Y',       spriteId:10305, types:['電'],           atk:1.52, def:1.02, spd:1.20, era:'za-dlc' }
    ],
    358: [ { id:'mega',   label:'超級風鈴鈴',     spriteId:10306, types:['超能力','鋼'],  atk:1.42, def:1.35, spd:1.00, era:'za-dlc' } ],
    398: [ { id:'mega',   label:'超級姆克鷹',     spriteId:10308, types:['格鬥','飛行'],  atk:1.20, def:1.42, spd:1.12, era:'za-dlc' } ],
    485: [ { id:'mega',   label:'超級席多藍恩',   spriteId:10311, types:['火','鋼'],      atk:1.34, def:1.18, spd:0.90, era:'za-dlc' } ],
    491: [ { id:'mega',   label:'超級達克萊伊',   spriteId:10312, types:['惡'],           atk:1.24, def:1.40, spd:0.85, era:'za-dlc' } ],
    623: [ { id:'mega',   label:'超級泥偶巨人',   spriteId:10313, types:['地面','幽靈'],  atk:1.28, def:1.32, spd:1.00, era:'za-dlc' } ],
    678: [
        { id:'mega',   label:'超級超能妙喵（雄）', spriteId:10314, types:['超能力'],    atk:1.46, def:1.14, spd:1.20, era:'za-dlc' },
        { id:'mega-f', label:'超級超能妙喵（雌）', spriteId:10326, types:['超能力'],    atk:1.46, def:1.14, spd:1.20, era:'za-dlc' }
    ],
    740: [ { id:'mega',   label:'超級好勝毛蟹',   spriteId:10315, types:['格鬥','冰'],    atk:1.22, def:1.44, spd:0.88, era:'za-dlc' } ],
    768: [ { id:'mega',   label:'超級具甲武者',   spriteId:10316, types:['蟲','鋼'],      atk:1.22, def:1.28, spd:1.00, era:'za-dlc' } ],
    801: [
        { id:'mega',          label:'超級瑪機雅娜',           spriteId:10317, types:['鋼','妖精'], atk:1.32, def:1.05, spd:1.42, era:'za-dlc' },
        { id:'mega-original', label:'超級瑪機雅娜（500年前）', spriteId:10318, types:['鋼','妖精'], atk:1.32, def:1.05, spd:1.42, era:'za-dlc' }
    ],
    807: [ { id:'mega',   label:'超級捷拉奧拉',   spriteId:10319, types:['電'],           atk:1.40, def:1.02, spd:1.10, era:'za-dlc' } ],
    952: [ { id:'mega',   label:'超級狠辣椒',     spriteId:10320, types:['草','火'],      atk:1.28, def:1.30, spd:1.02, era:'za-dlc' } ],
    970: [ { id:'mega',   label:'超級晶光花',     spriteId:10321, types:['岩石','毒'],    atk:1.18, def:1.18, spd:1.18, era:'za-dlc' } ],
    978: [
        { id:'mega-curly',    label:'超級米立龍（上弓）', spriteId:10322, types:['龍','水'], atk:1.16, def:1.36, spd:1.12, era:'za-dlc' },
        { id:'mega-droopy',   label:'超級米立龍（下垂）', spriteId:10323, types:['龍','水'], atk:1.16, def:1.36, spd:1.12, era:'za-dlc' },
        { id:'mega-stretchy', label:'超級米立龍（平挺）', spriteId:10324, types:['龍','水'], atk:1.16, def:1.36, spd:1.12, era:'za-dlc' }
    ],
    998: [ { id:'mega',   label:'超級戟脊龍',     spriteId:10325, types:['龍','冰'],      atk:1.24, def:1.20, spd:1.04, era:'za-dlc' } ]
};

// 同步所有 97 種 Mega 型態顯示名稱為對應寶可夢的諧音梗名稱（保留 X/Y/Z 與括號變體後綴）
const MEGA_SUFFIX_MAP = {
    'mega-x': 'X',
    'mega-y': 'Y',
    'mega-z': 'Z',
    'mega-f': '（雌）',
    'mega-original': '（500年前）',
    'mega-curly': '（上弓）',
    'mega-droopy': '（下垂）',
    'mega-stretchy': '（平挺）',
};
for (const [dexIdStr, list] of Object.entries(MEGA_OPTIONS)) {
    const dexId = Number(dexIdStr);
    const basePun = getPunNameByDexId(dexId);
    for (const m of list) {
        const suffix = dexId === 678 && m.id === 'mega' ? '（雄）' : (MEGA_SUFFIX_MAP[m.id] || '');
        m.label = `超級${basePun}${suffix}`;
    }
}

export function getMegaSpeciesCount() {
    return Object.keys(MEGA_OPTIONS).length;
}

export function getMegaFormCount() {
    return Object.values(MEGA_OPTIONS).reduce((sum, list) => sum + list.length, 0);
}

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
    670: [
        { key:'base',    label:'永恆之花', spriteId:10061 },
        { key:'red',     label:'紅花型態', spriteId:670 }
    ],
    678: [
        { key:'base',   label:'雄性型態' },
        { key:'female', label:'雌性型態', spriteId:10025 }
    ],
    718: [
        { key:'base', label:'50% 型態（半血變100%）' },
        { key:'z10',  label:'10% 型態（半血變100%）', spriteId:10118, hp:0.86, atk:1.08, def:0.86, spd:1.26 },
        { key:'z100', label:'100% 完全體（解鎖核心懲罰者＆Mega）', spriteId:10120, hp:1.38, atk:1.15, def:1.18, spd:0.96 }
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
    801: [
        { key:'base',     label:'通常顏色' },
        { key:'original', label:'500年前的顏色', spriteId:10147 }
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
    ],
    978: [
        { key:'base',     label:'上弓姿勢' },
        { key:'droopy',   label:'下垂姿勢', spriteId:10258 },
        { key:'stretchy', label:'平挺姿勢', spriteId:10259 }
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
            const note = id === 718 ? '（100%完全體啟動）' : '（戰時啟動）';
            opts.push({
                key: m.id,
                label: `🧬 ${m.label}${note}`,
                isMega: true,
                megaId: m.id
            });
        }
    }
    return opts;
}

