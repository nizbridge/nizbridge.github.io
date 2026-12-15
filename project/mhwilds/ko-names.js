(() => {
  'use strict';
  const cacheKey = 'mhwilds-ko-equipment-names-v1';
  const kinds = ['armor', 'weapons', 'decorations', 'charms'];
  const normalize = name => String(name || '').normalize('NFKC').toLowerCase()
    .replace(/α/g, 'alpha').replace(/β/g, 'beta').replace(/γ/g, 'gamma')
    .replace(/[^a-z0-9]/g, '');
  // Names verified against the Inven Wilds armor database. These remain usable offline.
  function verifiedArmorName(name) {
    const standard = /^(Ajarakan|Conga|Doshaguma|G Doshaguma) (Helm|Mail|Vambraces|Coil|Greaves)(?: (Alpha|Beta|Gamma))?$/i.exec(name);
    const rey = /^Rey Sand(helm|mail|braces|coil|greaves)(?: (Alpha|Beta|Gamma))?$/i.exec(name);
    if (!standard && !rey) return null;
    const family = rey ? '레다젤트' : ({Ajarakan:'아자라', Conga:'콩가', Doshaguma:'도샤구마', 'G Doshaguma':'호벽수'})[standard[1]];
    const part = (rey ? {helm:'헬름', mail:'메일', braces:'암', coil:'코일', greaves:'그리브'} : {Helm:'헬름', Mail:'메일', Vambraces:'암', Coil:'코일', Greaves:'그리브'})[rey ? rey[1].toLowerCase() : standard[2]];
    const variant = rey ? rey[2] : standard[3];
    return family + part + ({Alpha:'α', Beta:'β', Gamma:'γ'}[variant] || '');
  }

  function readCache() {
    try { return JSON.parse(localStorage.getItem(cacheKey)) || {}; }
    catch { return {}; }
  }
  function apply(db, maps) {
    const counts = {};
    for (const kind of kinds) {
      const names = maps[kind] || {};
      counts[kind] = 0;
      for (const item of db[kind]) {
        const english = item.enName || item.name;
        const korean = kind === 'armor' ? window.WILDS_KO_ARMOR?.[normalize(english)] || verifiedArmorName(english) || names[normalize(english)]
          : kind === 'decorations' ? window.WILDS_KO_DECORATIONS?.[normalize(english)] || names[normalize(english)]
          : names[normalize(english)];
        if (!korean || !/[가-힣]/.test(korean)) continue;
        item.enName = english;
        item.name = korean;
        counts[kind]++;
      }
    }
    return counts;
  }
  async function fetchList(locale, kind) {
    const url = new URL(`https://wilds.mhdb.io/${locale}/${kind}`);
    url.searchParams.set('limit', '5000');
    url.searchParams.set('p', JSON.stringify({id:true, name:true, kind:true, 'ranks.name':true, 'ranks.level':true}));
    const response = await fetch(url, {signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error(`${kind}: HTTP ${response.status}`);
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.length) throw new Error(`${kind}: empty response`);
    return rows;
  }
  function createMap(kind, english, korean) {
    const byId = new Map(korean.map(item => [item.id, item]));
    const names = {};
    for (const original of english) {
      const translated = byId.get(original.id);
      if (!translated) continue;
      if (kind === 'charms') {
        const ranks = new Map((translated.ranks || []).map(rank => [rank.level, rank.name]));
        for (const rank of original.ranks || []) {
          const koName = ranks.get(rank.level);
          if (rank.name && koName) names[normalize(rank.name)] = koName;
        }
      } else if (original.name && translated.name) {
        names[normalize(original.name)] = translated.name;
      }
    }
    return names;
  }
  async function refresh(db, onUpdate) {
    const cached = readCache();
    const maps = cached.maps || {};
    if (cached.updated && Date.now() - cached.updated < 7 * 86400000 && kinds.every(kind => maps[kind])) return;
    await Promise.allSettled(kinds.map(async kind => {
      const [en, ko] = await Promise.all([fetchList('en', kind), fetchList('ko', kind)]);
      const names = createMap(kind, en, ko);
      if (!Object.keys(names).length) throw new Error(`${kind}: no matching names`);
      maps[kind] = names;
      try { localStorage.setItem(cacheKey, JSON.stringify({updated:Date.now(), maps})); } catch {}
      onUpdate(apply(db, maps));
    }));
  }
  window.WILDS_KO_NAMES = {applyCached(db) { return apply(db, readCache().maps || {}); }, refresh};
})();
