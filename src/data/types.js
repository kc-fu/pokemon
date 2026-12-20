export const TYPE_LIST = ['火','水','草','電','冰','格鬥','毒','地面','飛行','超能力','蟲','岩石','幽靈','龍','惡','鋼','妖精','一般'];

export const EN_TYPE_TO_ZH = {
    normal:'一般', fire:'火', water:'水', grass:'草', electric:'電', ice:'冰',
    fighting:'格鬥', poison:'毒', ground:'地面', flying:'飛行', psychic:'超能力',
    bug:'蟲', rock:'岩石', ghost:'幽靈', dragon:'龍', dark:'惡', steel:'鋼', fairy:'妖精'
};

export const TYPE_COLORS = {
    '火':'#ef4444', '水':'#3b82f6', '草':'#22c55e', '電':'#eab308', '冰':'#06b6d4',
    '格鬥':'#c2410c', '毒':'#9333ea', '地面':'#b45309', '飛行':'#6366f1', '超能力':'#ec4899',
    '蟲':'#65a30d', '岩石':'#78716c', '幽靈':'#6d28d9', '龍':'#4338ca', '惡':'#334155',
    '鋼':'#64748b', '妖精':'#f472b6', '一般':'#737373'
};

export const TYPE_CHART = {
    '一般':   { '岩石':0.5, '鋼':0.5, '幽靈':0 },
    '火':     { '草':2, '冰':2, '蟲':2, '鋼':2, '火':0.5, '水':0.5, '岩石':0.5, '龍':0.5 },
    '水':     { '火':2, '地面':2, '岩石':2, '水':0.5, '草':0.5, '龍':0.5 },
    '草':     { '水':2, '地面':2, '岩石':2, '火':0.5, '草':0.5, '毒':0.5, '飛行':0.5, '蟲':0.5, '龍':0.5, '鋼':0.5 },
    '電':     { '水':2, '飛行':2, '電':0.5, '草':0.5, '龍':0.5, '地面':0 },
    '冰':     { '草':2, '地面':2, '飛行':2, '龍':2, '火':0.5, '水':0.5, '冰':0.5, '鋼':0.5 },
    '格鬥':   { '一般':2, '冰':2, '岩石':2, '惡':2, '鋼':2, '毒':0.5, '飛行':0.5, '超能力':0.5, '蟲':0.5, '妖精':0.5, '幽靈':0 },
    '毒':     { '草':2, '妖精':2, '毒':0.5, '地面':0.5, '岩石':0.5, '幽靈':0.5, '鋼':0 },
    '地面':   { '火':2, '電':2, '毒':2, '岩石':2, '鋼':2, '草':0.5, '蟲':0.5, '飛行':0 },
    '飛行':   { '草':2, '格鬥':2, '蟲':2, '電':0.5, '岩石':0.5, '鋼':0.5 },
    '超能力': { '格鬥':2, '毒':2, '超能力':0.5, '鋼':0.5, '惡':0 },
    '蟲':     { '草':2, '超能力':2, '惡':2, '火':0.5, '格鬥':0.5, '毒':0.5, '飛行':0.5, '幽靈':0.5, '鋼':0.5, '妖精':0.5 },
    '岩石':   { '火':2, '冰':2, '飛行':2, '蟲':2, '格鬥':0.5, '地面':0.5, '鋼':0.5 },
    '幽靈':   { '超能力':2, '幽靈':2, '惡':0.5, '一般':0 },
    '龍':     { '龍':2, '鋼':0.5, '妖精':0 },
    '惡':     { '超能力':2, '幽靈':2, '格鬥':0.5, '惡':0.5, '妖精':0.5 },
    '鋼':     { '冰':2, '岩石':2, '妖精':2, '火':0.5, '水':0.5, '電':0.5, '鋼':0.5 },
    '妖精':   { '格鬥':2, '龍':2, '惡':2, '火':0.5, '毒':0.5, '鋼':0.5 }
};

export function getEffectiveness(atkType, defTypes) {
    const row = TYPE_CHART[atkType] || {};
    let mult = 1;
    for (const dt of (defTypes || [])) {
        if (row[dt] !== undefined) mult *= row[dt];
    }
    return mult;
}

export const CAT_META = {
    melee:     { label:'近距離', bg:'bg-rose-500/25 text-rose-200 border-rose-400/60' },
    ranged:    { label:'遠距離', bg:'bg-sky-500/25 text-sky-200 border-sky-400/60' },
    barrage:   { label:'連射型', bg:'bg-cyan-500/25 text-cyan-200 border-cyan-400/60' },
    dash:      { label:'位移型', bg:'bg-emerald-500/25 text-emerald-200 border-emerald-400/60' },
    aoe:       { label:'大範圍', bg:'bg-orange-500/25 text-orange-200 border-orange-400/60' },
    beam:      { label:'光束型', bg:'bg-indigo-500/25 text-indigo-200 border-indigo-400/60' },
    meteor:    { label:'天降型', bg:'bg-amber-500/25 text-amber-200 border-amber-400/60' },
    leap:      { label:'飛躍型', bg:'bg-lime-500/25 text-lime-200 border-lime-400/60' },
    cone:      { label:'扇形型', bg:'bg-teal-500/25 text-teal-200 border-teal-400/60' },
    boomerang: { label:'迴旋型', bg:'bg-yellow-500/25 text-yellow-200 border-yellow-400/60' },
    homing:    { label:'追蹤型', bg:'bg-violet-500/25 text-violet-200 border-violet-400/60' },
    nova:      { label:'環形型', bg:'bg-red-500/25 text-red-200 border-red-400/60' },
    vortex:    { label:'漩渦型', bg:'bg-blue-500/25 text-blue-200 border-blue-400/60' },
    chain:     { label:'連鎖型', bg:'bg-amber-400/25 text-amber-100 border-amber-300/60' },
    teleport:  { label:'瞬移型', bg:'bg-purple-500/25 text-purple-200 border-purple-400/60' },
    sweep:     { label:'橫掃型', bg:'bg-pink-500/25 text-pink-200 border-pink-400/60' },
    trap:      { label:'陷阱型', bg:'bg-stone-500/35 text-stone-200 border-stone-400/60' },
    buff:      { label:'自身增幅', bg:'bg-yellow-400/25 text-yellow-200 border-yellow-300/60' },
    debuff:    { label:'敵方削弱', bg:'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/60' }
};

