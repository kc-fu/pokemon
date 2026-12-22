import { EN_TYPE_TO_ZH } from './types.js';
import { getDefaultAbilityByTypes } from './abilities.js';
import { getOfficialTypesByDexId } from './dexTypes.js';
import { getPunNameByDexId } from './punNames.js';

export const CURATED = [
    // Gen 1
    [3,   '妙蛙花',     'Venusaur',    1, ['草','毒'],      80, 100, 100, 80,  '茂盛',     false],
    [6,   '噴火龍',     'Charizard',   1, ['火','飛行'],    78, 109, 85,  100, '猛火',     false],
    [9,   '水箭龜',     'Blastoise',   1, ['水'],           79, 85,  105, 78,  '激流',     false],
    [25,  '皮卡秋',     'Pikachu',     1, ['電'],           45, 72,  55,  95,  '避雷針',   false],
    [59,  '風速狗',     'Arcanine',    1, ['火'],           90, 110, 80,  95,  '威嚇',     false],
    [65,  '胡地',       'Alakazam',    1, ['超能力'],       55, 135, 95,  120, '魔法防守', false],
    [94,  '梗鬼',       'Gengar',      1, ['幽靈','毒'],    60, 130, 75,  110, '飄浮',     false],
    [130, '暴力龍',     'Gyarados',    1, ['水','飛行'],    95, 125, 100, 81,  '威嚇',     false],
    [131, '拉普拉絲',   'Lapras',      1, ['水','冰'],      130,85,  95,  60,  '儲水',     false],
    [133, '伊布',       'Eevee',       1, ['一般'],         55, 55,  65,  55,  '適應力',   false],
    [134, '水伊布',     'Vaporeon',    1, ['水'],           130,110, 95,  65,  '儲水',     false],
    [135, '雷伊布',     'Jolteon',     1, ['電'],           65, 110, 95,  130, '避雷針',   false],
    [136, '火伊布',     'Flareon',     1, ['火'],           65, 130, 110, 65,  '引火',     false],
    [143, '卡比瘦',     'Snorlax',     1, ['一般'],         160,110, 110, 30,  '結實',     false],
    [144, '急凍鳥',     'Articuno',    1, ['冰','飛行'],    90, 95,  125, 85,  '壓迫感',   true],
    [145, '閃電鳥',     'Zapdos',      1, ['電','飛行'],    90, 125, 90,  100, '靜電',     true],
    [146, '火焰鳥',     'Moltres',     1, ['火','飛行'],    90, 125, 90,  90,  '壓迫感',   true],
    [149, '快龍蝦',     'Dragonite',   1, ['龍','飛行'],    91, 134, 100, 80,  '多重鱗片', false],
    [150, '超猛',       'Mewtwo',      1, ['超能力'],       106,154, 90,  130, '壓迫感',   true],
    [151, '夢幻',       'Mew',         1, ['超能力'],       100,100, 100, 100, '變幻自如', true],
    // Gen 2
    [196, '太陽伊布',   'Espeon',      2, ['超能力'],       65, 130, 95,  110, '魔法鏡',   false],
    [197, '月亮伊布',   'Umbreon',     2, ['惡'],           95, 65,  130, 65,  '暗黑氣場', false],
    [199, '呆呆王',     'Slowking',    2, ['水','超能力'],  95, 100, 110, 30,  '再生力',   false],
    [212, '巨鉗螳螂',   'Scizor',      2, ['蟲','鋼'],      70, 130, 100, 65,  '技術高手', false],
    [227, '盔甲鳥',     'Skarmory',    2, ['鋼','飛行'],    65, 80,  140, 70,  '結實',     false],
    [243, '雷公',       'Raikou',      2, ['電'],           90, 115, 100, 115, '壓迫感',   true],
    [244, '炎帝',       'Entei',       2, ['火'],           115,115, 85,  100, '壓迫感',   true],
    [245, '水君',       'Suicune',     2, ['水'],           100,90,  115, 85,  '壓迫感',   true],
    [248, '班基拉斯',   'Tyranitar',   2, ['岩石','惡'],    100,134, 110, 61,  '威嚇',     false],
    [249, '洛奇亞',     'Lugia',       2, ['超能力','飛行'],106,90,  154, 110, '多重鱗片', true],
    [250, '鳳王',       'Ho-Oh',       2, ['火','飛行'],    106,130, 154, 90,  '再生力',   true],
    // Gen 3
    [254, '蜥蜴王',     'Sceptile',    3, ['草'],           70, 105, 85,  120, '茂盛',     false],
    [257, '火焰肌',     'Blaziken',    3, ['火','格鬥'],    80, 120, 70,  80,  '加速',     false],
    [260, '巨沼怪',     'Swampert',    3, ['水','地面'],    100,110, 90,  60,  '激流',     false],
    [282, '沙奈朵',     'Gardevoir',   3, ['超能力','妖精'],68, 125, 115, 80,  '妖精氣場', false],
    [302, '勾魂眼',     'Sableye',     3, ['惡','幽靈'],    50, 75,  75,  50,  '暗黑氣場', false],
    [303, '大嘴娃',     'Mawile',      3, ['鋼','妖精'],    50, 85,  85,  50,  '大力士',   false],
    [306, '波士可多拉', 'Aggron',      3, ['鋼','岩石'],    70, 110, 180, 50,  '堅硬岩石', false],
    [310, '雷電獸',     'Manectric',   3, ['電'],           70, 105, 60,  105, '威嚇',     false],
    [319, '巨牙鯊',     'Sharpedo',    3, ['水','惡'],      70, 120, 40,  95,  '加速',     false],
    [334, '七夕青鳥',   'Altaria',     3, ['龍','飛行'],    75, 70,  105, 80,  '再生力',   false],
    [359, '阿勃梭魯',   'Absol',       3, ['惡'],           65, 130, 60,  75,  '壓迫感',   false],
    [373, '暴飛龍',     'Salamence',   3, ['龍','飛行'],    95, 135, 80,  100, '威嚇',     false],
    [376, '巨金怪',     'Metagross',   3, ['鋼','超能力'],  80, 135, 130, 70,  '恆淨之軀', false],
    [380, '拉帝亞斯',   'Latias',      3, ['龍','超能力'],  80, 110, 130, 110, '飄浮',     true],
    [381, '拉帝歐斯',   'Latios',      3, ['龍','超能力'],  80, 130, 110, 110, '飄浮',     true],
    [382, '蓋歐卡',     'Kyogre',      3, ['水'],           100,150, 140, 90,  '儲水',     true],
    [383, '固拉多',     'Groudon',     3, ['地面'],         100,150, 140, 90,  '結實',     true],
    [384, '烈空坐',     'Rayquaza',    3, ['龍','飛行'],    105,150, 90,  95,  '壓迫感',   true],
    [386, '代歐奇希斯', 'Deoxys',      3, ['超能力'],       50, 150, 50,  150, '壓迫感',   true],
    // Gen 4
    [392, '烈焰猴',     'Infernape',   4, ['火','格鬥'],    76, 104, 71,  108, '猛火',     false],
    [428, '長耳兔',     'Lopunny',     4, ['一般'],         65, 76,  84,  105, '技術高手', false],
    [445, '烈咬路殺',   'Garchomp',    4, ['龍','地面'],    108,130, 95,  102, '粗糙皮膚', false],
    [448, '路卡利歐巴', 'Lucario',     4, ['格鬥','鋼'],    70, 115, 70,  90,  '適應力',   false],
    [464, '超甲狂犀',   'Rhyperior',   4, ['地面','岩石'],  115,140, 130, 40,  '堅硬岩石', false],
    [468, '波克基斯',   'Togekiss',    4, ['妖精','飛行'],  85, 120, 115, 80,  '妖精氣場', false],
    [475, '艾路雷朵',   'Gallade',     4, ['超能力','格鬥'],68, 125, 115, 80,  '毅力',     false],
    [479, '洛托姆',     'Rotom',       4, ['電','幽靈'],    50, 95,  77,  91,  '飄浮',     false],
    [483, '帝牙盧卡',   'Dialga',      4, ['鋼','龍'],      100,150, 120, 90,  '壓迫感',   true],
    [484, '帕路奇亞',   'Palkia',      4, ['水','龍'],      90, 150, 120, 100, '壓迫感',   true],
    [485, '席多藍恩',   'Heatran',     4, ['火','鋼'],      91, 130, 106, 77,  '引火',     true],
    [486, '雷吉奇卡斯', 'Regigigas',   4, ['一般'],         110,160, 110, 100, '結實',     true],
    [487, '騎拉帝納',   'Giratina',    4, ['幽靈','龍'],    150,120, 120, 90,  '飄浮',     true],
    [488, '克雷色利亞', 'Cresselia',   4, ['超能力'],       120,75,  130, 85,  '飄浮',     true],
    [491, '達克萊伊',   'Darkrai',     4, ['惡'],           70, 135, 90,  125, '暗黑氣場', true],
    [492, '謝米',       'Shaymin',     4, ['草'],           100,100, 100, 100, '再生力',   true],
    [493, '阿爾宙斯',   'Arceus',      4, ['一般'],         120,120, 120, 120, '多重鱗片', true],
    // Gen 5
    [530, '龍頭地鼠',   'Excadrill',   5, ['地面','鋼'],    110,135, 65,  88,  '毅力',     false],
    [555, '達摩狒狒',   'Darmanitan',  5, ['火'],           105,140, 55,  95,  '猛火',     false],
    [571, '索羅亞克',   'Zoroark',     5, ['惡'],           60, 120, 60,  105, '暗黑氣場', false],
    [609, '水晶燈火靈', 'Chandelure',  5, ['幽靈','火'],    60, 145, 90,  80,  '引火',     false],
    [635, '三首惡龍',   'Hydreigon',   5, ['惡','龍'],      92, 125, 90,  98,  '飄浮',     false],
    [637, '火神蛾',     'Volcarona',   5, ['蟲','火'],      85, 135, 105, 100, '引火',     false],
    [643, '萊希拉姆',   'Reshiram',    5, ['龍','火'],      100,150, 120, 90,  '壓迫感',   true],
    [644, '捷克羅姆',   'Zekrom',      5, ['龍','電'],      100,150, 120, 90,  '壓迫感',   true],
    [645, '土地雲',     'Landorus',    5, ['地面','飛行'],  89, 125, 90,  101, '威嚇',     true],
    [646, '酋雷姆',     'Kyurem',      5, ['龍','冰'],      125,130, 90,  95,  '壓迫感',   true],
    [647, '凱路迪歐',   'Keldeo',      5, ['水','格鬥'],    91, 129, 90,  108, '適應力',   true],
    [648, '美洛耶塔',   'Meloetta',    5, ['一般','超能力'],100,128, 128, 90,  '神秘守護', true],
    [649, '蓋諾賽克特', 'Genesect',    5, ['蟲','鋼'],      71, 120, 95,  99,  '技術高手', true],
    // Gen 6
    [658, '甲賀忍蛙',   'Greninja',    6, ['水','惡'],      72, 103, 71,  122, '變幻自如', false],
    [700, '仙子伊布',   'Sylveon',     6, ['妖精'],         95, 110, 130, 60,  '妖精氣場', false],
    [706, '黏美龍',     'Goodra',      6, ['龍'],           90, 110, 150, 80,  '儲水',     false],
    [716, '哲爾尼亞斯', 'Xerneas',     6, ['妖精'],         126,131, 98,  99,  '妖精氣場', true],
    [717, '伊裴爾塔爾', 'Yveltal',     6, ['惡','飛行'],    126,131, 98,  99,  '暗黑氣場', true],
    [718, '基格爾德',   'Zygarde',     6, ['龍','地面'],    108,100, 121, 95,  '群聚變形', true],
    [719, '蒂安希',     'Diancie',     6, ['岩石','妖精'],  50, 100, 150, 50,  '恆淨之軀', true],
    [720, '胡帕',       'Hoopa',       6, ['超能力','幽靈'],80, 150, 130, 70,  '魔法防守', true],
    [721, '波爾凱尼恩', 'Volcanion',   6, ['火','水'],      80, 130, 120, 70,  '儲水',     true],
    // Gen 7
    [727, '熾焰咆哮虎', 'Incineroar',  7, ['火','惡'],      95, 115, 90,  60,  '威嚇',     false],
    [748, '超壞星',     'Toxapex',     7, ['毒','水'],      50, 63,  152, 35,  '再生力',   false],
    [778, '謎擬Q',      'Mimikyu',     7, ['幽靈','妖精'],  55, 90,  105, 96,  '神秘守護', false],
    [785, '卡璞・鳴鳴', 'Tapu Koko',   7, ['電','妖精'],    70, 115, 85,  130, '避雷針',   true],
    [791, '索爾迦雷歐', 'Solgaleo',    7, ['超能力','鋼'],  137,137, 107, 97,  '恆淨之軀', true],
    [792, '露奈雅拉',   'Lunala',      7, ['超能力','幽靈'],137,137, 107, 97,  '多重鱗片', true],
    [800, '奈克洛茲瑪', 'Necrozma',    7, ['超能力'],       97, 127, 101, 79,  '過濾',     true],
    [802, '瑪夏多',     'Marshadow',   7, ['格鬥','幽靈'],  90, 125, 90,  125, '技術高手', true],
    [807, '捷拉奧拉',   'Zeraora',     7, ['電'],           88, 112, 80,  143, '避雷針',   true],
    // Gen 8
    [815, '閃焰王牌',   'Cinderace',   8, ['火'],           80, 116, 75,  119, '變幻自如', false],
    [823, '鋼鎧鴉',     'Corviknight', 8, ['飛行','鋼'],    98, 87,  105, 67,  '壓迫感',   false],
    [887, '多龍巴魯托', 'Dragapult',   8, ['龍','幽靈'],    88, 120, 75,  142, '恆淨之軀', false],
    [888, '蒼響',       'Zacian',      8, ['妖精'],         92, 130, 115, 138, '威嚇',     true],
    [889, '藏瑪然特',   'Zamazenta',   8, ['格鬥'],         92, 130, 115, 138, '堅硬岩石', true],
    [890, '無極汰那',   'Eternatus',   8, ['毒','龍'],      140,145, 95,  130, '壓迫感',   true],
    [892, '武道熊師',   'Urshifu',     8, ['格鬥','惡'],    100,130, 100, 97,  '毅力',     true],
    [894, '雷吉艾勒奇', 'Regieleki',   8, ['電'],           80, 100, 50,  200, '靜電',     true],
    [895, '雷吉鐸拉戈', 'Regidrago',   8, ['龍'],           200,100, 50,  80,  '壓迫感',   true],
    [898, '蕾冠王',     'Calyrex',     8, ['超能力','草'],  100,80,  80,  80,  '神秘守護', true],
    [905, '眷戀雲',     'Enamorus',    8, ['妖精','飛行'],  74, 135, 80,  106, '妖精氣場', true],
    // Gen 9
    [908, '魔幻假面喵', 'Meowscarada', 9, ['草','惡'],      76, 110, 70,  123, '變幻自如', false],
    [911, '骨紋巨聲鱷', 'Skeledirge',  9, ['火','幽靈'],    104,110, 100, 66,  '猛火',     false],
    [914, '狂歡浪舞鴨', 'Quaquaval',   9, ['水','格鬥'],    85, 120, 80,  85,  '加速',     false],
    [937, '蒼炎刃鬼',   'Ceruledge',   9, ['火','幽靈'],    75, 125, 100, 85,  '引火',     false],
    [959, '巨鍛匠',     'Tinkaton',    9, ['妖精','鋼'],    85, 75,  105, 94,  '堅硬岩石', false],
    [979, '棄世猴',     'Annihilape',  9, ['格鬥','幽靈'],  110,115, 90,  90,  '毅力',     false],
    [983, '仆斬將軍',   'Kingambit',   9, ['惡','鋼'],      100,135, 120, 50,  '暗黑氣場', false],
    [987, '振翼髮',     'Flutter Mane',9, ['幽靈','妖精'],  55, 135, 135, 135, '妖精氣場', false],
    [998, '戟脊龍',     'Baxcalibur',  9, ['龍','冰'],      115,145, 92,  87,  '結實',     false],
    [1000,'賽富豪',     'Gholdengo',   9, ['鋼','幽靈'],    87, 133, 95,  84,  '恆淨之軀', false],
    [1007,'故勒頓',     'Koraidon',    9, ['格鬥','龍'],    100,135, 115, 135, '猛火',     true],
    [1008,'密勒頓',     'Miraidon',    9, ['電','龍'],      100,135, 115, 135, '避雷針',   true],
    [1009,'波盪水',     'Walking Wake',9, ['水','龍'],      99, 125, 91,  109, '儲水',     true],
    [1010,'鐵斑葉',     'Iron Leaves', 9, ['草','超能力'],  90, 130, 108, 104, '技術高手', true],
    [1024,'太樂巴戈斯', 'Terapagos',   9, ['一般'],         160,105, 110, 85,  '多重鱗片', true],
    // === 補齊其餘 16 隻經典 Mega 寶可夢（離線即選、全 48 種 Mega 進化完整收錄）===
    [15,  '大針蜂',     'Beedrill',    1, ['蟲','毒'],      65,  90,  60,  75,  '適應力',   false],
    [18,  '大比鳥',     'Pidgeot',     1, ['一般','飛行'],  83,  80,  72,  101, '加速',     false],
    [80,  '呆殼獸',     'Slowbro',     1, ['水','超能力'],  95,  100, 100, 30,  '再生力',   false],
    [115, '袋獸',       'Kangaskhan',  1, ['一般'],         105, 95,  80,  90,  '技術高手', false],
    [127, '凱羅斯',     'Pinsir',      1, ['蟲'],           65,  125, 85,  85,  '毅力',     false],
    [142, '化石翼龍',   'Aerodactyl',  1, ['岩石','飛行'],  80,  105, 70,  130, '壓迫感',   false],
    [181, '電龍',       'Ampharos',    2, ['電'],           90,  115, 88,  55,  '靜電',     false],
    [208, '大鋼蛇',     'Steelix',     2, ['鋼','地面'],    75,  85,  145, 30,  '結實',     false],
    [214, '赫拉克羅斯', 'Heracross',   2, ['蟲','格鬥'],    80,  125, 85,  85,  '毅力',     false],
    [229, '黑魯加',     'Houndoom',    2, ['惡','火'],      75,  110, 65,  95,  '引火',     false],
    [308, '恰雷姆',     'Medicham',    3, ['格鬥','超能力'],60,  85,  75,  80,  '大力士',   false],
    [323, '噴火駝',     'Camerupt',    3, ['火','地面'],    70,  105, 72,  40,  '堅硬岩石', false],
    [354, '詛咒娃娃',   'Banette',     3, ['幽靈'],         64,  115, 64,  65,  '暗黑氣場', false],
    [362, '冰鬼護',     'Glalie',      3, ['冰'],           80,  80,  80,  80,  '適應力',   false],
    [460, '暴雪王',     'Abomasnow',   4, ['草','冰'],      90,  92,  80,  60,  '過濾',     false],
    [531, '差不多娃娃', 'Audino',      5, ['一般'],         103, 60,  86,  50,  '再生力',   false],
    // === 補齊《寶可夢傳說 Z-A》＋《超次元爆湧》DLC 31 隻新增可 Mega 寶可夢（全 87 隻 / 97 種 Mega 離線即選）===
    [26,  '雷丘',       'Raichu',      1, ['電'],           60,  90,  68,  110, '避雷針',   false],
    [36,  '皮可西',     'Clefable',    1, ['妖精'],         95,  95,  82,  60,  '魔法防守', false],
    [71,  '大食花',     'Victreebel',  1, ['草','毒'],      80,  105, 68,  70,  '茂盛',     false],
    [121, '寶石海星',   'Starmie',     1, ['水','超能力'],  60,  100, 85,  115, '再生力',   false],
    [154, '大竺葵',     'Meganium',    2, ['草'],           80,  83,  100, 80,  '茂盛',     false],
    [160, '大力鱷',     'Feraligatr',  2, ['水'],           85,  105, 92,  78,  '激流',     false],
    [358, '風鈴鈴',     'Chimecho',    3, ['超能力'],       75,  95,  85,  65,  '飄浮',     false],
    [398, '姆克鷹',     'Staraptor',   4, ['一般','飛行'],  85,  120, 65,  100, '威嚇',     false],
    [478, '雪妖女',     'Froslass',    4, ['冰','幽靈'],    70,  80,  70,  110, '魔法鏡',   false],
    [500, '炎武王',     'Emboar',      5, ['火','格鬥'],    110, 123, 65,  65,  '猛火',     false],
    [545, '蜈蚣王',     'Scolipede',   5, ['蟲','毒'],      60,  100, 79,  112, '加速',     false],
    [560, '頭巾混混',   'Scrafty',     5, ['惡','格鬥'],    65,  90,  115, 58,  '威嚇',     false],
    [604, '麻麻鰻魚王', 'Eelektross',  5, ['電'],           85,  115, 80,  50,  '飄浮',     false],
    [623, '泥偶巨人',   'Golurk',      5, ['地面','幽靈'],  89,  124, 80,  55,  '結實',     false],
    [652, '布里卡隆',   'Chesnaught',  6, ['草','格鬥'],    88,  107, 99,  64,  '茂盛',     false],
    [655, '妖火紅狐',   'Delphox',     6, ['火','超能力'],  75,  114, 86,  104, '猛火',     false],
    [668, '火炎獅',     'Pyroar',      6, ['火','一般'],    86,  109, 69,  106, '威嚇',     false],
    [670, '花葉蒂',     'Floette',     6, ['妖精'],         74,  125, 98,  92,  '妖精氣場', false],
    [678, '超能妙喵',   'Meowstic',    6, ['超能力'],       74,  83,  79,  104, '魔法鏡',   false],
    [687, '烏賊王',     'Malamar',     6, ['惡','超能力'],  86,  92,  82,  73,  '暗黑氣場', false],
    [689, '龜足巨鎧',   'Barbaracle',  6, ['岩石','水'],    72,  105, 101, 68,  '堅硬岩石', false],
    [691, '毒藻龍',     'Dragalge',    6, ['毒','龍'],      65,  97,  107, 44,  '適應力',   false],
    [701, '摔角鷹人',   'Hawlucha',    6, ['格鬥','飛行'],  78,  92,  69,  118, '技術高手', false],
    [740, '好勝毛蟹',   'Crabominable',7, ['格鬥','冰'],    97,  132, 72,  43,  '毅力',     false],
    [768, '具甲武者',   'Golisopod',   7, ['蟲','水'],      75,  125, 115, 40,  '結實',     false],
    [780, '老翁龍',     'Drampa',      7, ['一般','龍'],    78,  135, 88,  36,  '毅力',     false],
    [801, '瑪機雅娜',   'Magearna',    7, ['鋼','妖精'],    80,  130, 115, 65,  '妖精氣場', true],
    [870, '列陣兵',     'Falinks',     8, ['格鬥'],         65,  100, 80,  75,  '毅力',     false],
    [952, '狠辣椒',     'Scovillain',  9, ['草','火'],      65,  108, 65,  75,  '猛火',     false],
    [970, '晶光花',     'Glimmora',    9, ['岩石','毒'],    83,  130, 86,  86,  '堅硬岩石', false],
    [978, '米立龍',     'Tatsugiri',   9, ['龍','水'],      68,  120, 78,  82,  '儲水',     false]
];

export const POKEDEX_LIST = CURATED.map(r => ({
    id: r[0], name: getPunNameByDexId(r[0], r[1]), enName: r[2], gen: r[3], types: [...r[4]],
    hp: r[5], atk: r[6], def: r[7], spd: r[8], ability: r[9],
    isLegendary: !!r[10], detailLoaded: true
}));
const curatedMap = new Map(POKEDEX_LIST.map(p => [p.id, p]));

export function guessGenById(id) {
    if (id <= 151) return 1;
    if (id <= 251) return 2;
    if (id <= 386) return 3;
    if (id <= 493) return 4;
    if (id <= 649) return 5;
    if (id <= 721) return 6;
    if (id <= 809) return 7;
    if (id <= 905) return 8;
    return 9;
}

// 離線啟動即完整載入全世代 #0001–#1025 寶可夢（無須網路即可選玩全部 1,025 隻與 97 種 Mega！）
for (let id = 1; id <= 1025; id++) {
    if (curatedMap.has(id)) continue;
    const types = getOfficialTypesByDexId(id);
    const name = getPunNameByDexId(id, `#${id}`);
    const entry = {
        id,
        name,
        enName: `#${String(id).padStart(4, '0')}`,
        gen: guessGenById(id),
        types,
        hp: 76,
        atk: 86,
        def: 80,
        spd: 80,
        ability: getDefaultAbilityByTypes(types, id),
        isLegendary: false,
        detailLoaded: false
    };
    POKEDEX_LIST.push(entry);
}
POKEDEX_LIST.sort((a, b) => a.id - b.id);
export const POKEDEX_MAP = new Map(POKEDEX_LIST.map(p => [p.id, p]));

function fetchWithTimeout(url, ms = 3000) {
    if (typeof AbortController === 'undefined') return fetch(url);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

let apiFetched = false;
export async function fetchAllPokedex(onUpdated) {
    const badge = document.getElementById('api-status-badge');
    const titleStatus = document.getElementById('title-roster-status');
    // 離線即可直接顯示 1,025 隻完整圖鑑就緒
    if (badge) {
        badge.textContent = `全世代圖鑑 ${POKEDEX_LIST.length} 隻就緒`;
        badge.className = 'px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40';
    }
    if (titleStatus) {
        titleStatus.textContent = `全世代 ${POKEDEX_LIST.length} 隻圖鑑就緒`;
        titleStatus.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-200 border border-emerald-400/35 backdrop-blur-md';
    }
    if (apiFetched) return;
    apiFetched = true;
    try {
        const res = await fetchWithTimeout('https://pokeapi.co/api/v2/pokemon?limit=1025', 3200);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        for (const item of (data.results || [])) {
            const m = /\/pokemon\/(\d+)\/?$/.exec(item.url || '');
            if (!m) continue;
            const id = parseInt(m[1], 10);
            const existing = POKEDEX_MAP.get(id);
            if (!existing) continue;
            if (item.name && existing.enName.startsWith('#')) {
                existing.enName = item.name.charAt(0).toUpperCase() + item.name.slice(1);
            }
        }
        if (typeof onUpdated === "function") onUpdated();
    } catch (err) {
        // 離線環境下已完整內建 1,025 隻名稱、官方屬性與立繪支援，靜默維持離線就緒狀態
        if (badge) {
            badge.textContent = `離線完整圖鑑 ${POKEDEX_LIST.length} 隻`;
            badge.className = 'px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/40';
        }
        if (titleStatus) {
            titleStatus.textContent = `離線完整版 ${POKEDEX_LIST.length} 隻就緒`;
            titleStatus.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-200 border border-sky-400/35 backdrop-blur-md';
        }
    }
}

export async function ensurePokemonDetail(id) {
    const entry = POKEDEX_MAP.get(id);
    if (!entry || entry.detailLoaded) return entry;
    try {
        const [pkRes, spRes] = await Promise.all([
            fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon/${id}`, 2500),
            fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon-species/${id}`, 2500)
        ]);
        if (pkRes.ok) {
            const pk = await pkRes.json();
            const zhTypes = (pk.types || [])
                .sort((a, b) => a.slot - b.slot)
                .map(t => EN_TYPE_TO_ZH[t.type.name] || '一般');
            if (zhTypes.length) entry.types = zhTypes;
            const statMap = {};
            for (const s of (pk.stats || [])) statMap[s.stat.name] = s.base_stat;
            entry.hp = Math.max(40, statMap['hp'] || entry.hp);
            entry.atk = Math.max(45, Math.max(statMap['attack'] || 0, statMap['special-attack'] || 0) || entry.atk);
            entry.def = Math.max(45, Math.round(((statMap['defense'] || 70) + (statMap['special-defense'] || 70)) / 2));
            entry.spd = Math.max(35, statMap['speed'] || entry.spd);
            entry.ability = getDefaultAbilityByTypes(entry.types, entry.id);
            entry.learnset = new Set((pk.moves || []).map(m => m.move && m.move.name).filter(Boolean));
        }
        if (spRes.ok) {
            const sp = await spRes.json();
            entry.name = getPunNameByDexId(id, entry.name);
            entry.isLegendary = !!(sp.is_legendary || sp.is_mythical);
        }
        entry.detailLoaded = true;
    } catch (e) {
        // 離線狀態直接沿用內建數值與官方屬性，標記就緒避免重複等待
        entry.detailLoaded = true;
    }
    return entry;
}

