// Weapons added after the bundled upstream snapshot (2026-02-28).
// Shadowbringer data: https://wilds.gameconductor.com/en/weapon-detail/337
// True Shadowbringer data: https://wilds.gameconductor.com/en/weapon-detail/342
(() => {
  const weapons = window.WILDS_DATA?.weapons;
  if (!weapons) return;
  for (const weapon of [
    {id:'great sword:Shadowbringer',name:'섀도우 브링어',enName:'Shadowbringer',type:'great sword',rarity:7,attack:1008,affinity:0,slots:[3,2],skills:{Darkside:1}},
    {id:'great sword:True Shadowbringer',name:'진 섀도우 브링어',enName:'True Shadowbringer',type:'great sword',rarity:8,attack:1056,affinity:0,slots:[3,2,1],skills:{Darkside:1}}
  ]) {
    if (!weapons.some(item => item.id === weapon.id)) weapons.push(weapon);
  }
})();
