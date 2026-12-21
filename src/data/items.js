export const HELD_ITEMS = [
    { id:'',                 name:'無攜帶道具',         group:'基本' },
    { id:'leftovers',        name:'🍃 吃剩的東西（持續回血）', group:'泛用對戰' },
    { id:'life-orb',         name:'🔮 生命寶珠（增傷30%/微反傷）', group:'泛用對戰' },
    { id:'focus-sash',       name:'🎗️ 氣勢披帶（滿血保留1HP）', group:'泛用對戰' },
    { id:'choice-band',      name:'🎀 講究頭帶（攻擊+32%）', group:'泛用對戰' },
    { id:'choice-specs',     name:'🥽 講究眼鏡（招式傷害+28%）', group:'泛用對戰' },
    { id:'assault-vest',     name:'🦺 突擊背心（防禦+30%）', group:'泛用對戰' },
    { id:'expert-belt',      name:'🥋 達人帶（絕佳傷害+25%）', group:'泛用對戰' },
    { id:'shell-bell',       name:'🐚 貝殼之鈴（攻擊吸血）', group:'泛用對戰' },
    { id:'rocky-helmet',     name:'🪨 凸凸頭盔（反傷近戰）', group:'泛用對戰' },
    { id:'sitrus-berry',     name:'🫐 文柚果（半血回28%HP）', group:'泛用對戰' },
    { id:'weakness-policy',  name:'💎 弱點保險（受剋制攻擊+2）', group:'泛用對戰' },
    { id:'black-sludge',     name:'⬛ 黑色污泥（毒系持續回血）', group:'泛用對戰' },
    { id:'muscle-band',      name:'💪 力量頭帶（近戰/突進+20%）', group:'泛用對戰' },
    { id:'wise-glasses',     name:'👓 博識眼鏡（遠程/橫掃+20%）', group:'泛用對戰' },
    { id:'heavy-duty-boots', name:'🥾 厚底靴（移速+14%）', group:'泛用對戰' },
    { id:'light-ball',       name:'⚡ 電氣球（皮卡秋傷害1.8x）', group:'專屬/型態轉換' },
    { id:'lustrous-globe',   name:'💧 水起源石頭（帕路奇亞起源）', group:'專屬/型態轉換' },
    { id:'adamant-crystal',  name:'⏰ 大金剛寶珠（帝牙盧卡起源）', group:'專屬/型態轉換' },
    { id:'griseous-core',    name:'🌑 白金寶珠（騎拉帝納起源）', group:'專屬/型態轉換' },
    { id:'rusted-sword',     name:'⚔️ 腐朽的劍（蒼響劍之王）', group:'專屬/型態轉換' },
    { id:'rusted-shield',    name:'🛡️ 腐朽的盾（藏瑪然特盾之王）', group:'專屬/型態轉換' },
    { id:'blue-orb',         name:'🔵 靛藍色寶珠（蓋歐卡原始回歸）', group:'專屬/型態轉換' },
    { id:'red-orb',          name:'🔴 朱紅色寶珠（固拉多原始回歸）', group:'專屬/型態轉換' }
];
export const ITEM_MAP = Object.fromEntries(HELD_ITEMS.map(it => [it.id, it]));

