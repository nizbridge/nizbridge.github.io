const test=require('node:test');
const assert=require('node:assert/strict');
const {calculate}=require('../simulator-core.js');
const data={weapons:[{slug:'blade',ko:'대검',rows:[['1','Blade','10','0%','—','Green','Stun Resistance Lv1']]}],skills:[{slug:'stun',name:'Stun Resistance',ko:'기절 내성',levels:[['Lv 1','60%'],['Lv 2','90%'],['Lv 3','immune']]}],armor:[
 {slug:'head',ko:'머리',part:'head',set:'one',rows:[['1','Head','12','Stun Resistance Lv1'],['2','Head','27','Stun Resistance Lv2']]},
 {slug:'arms',ko:'팔',part:'arms',set:'two',rows:[['1','Arms','12','Stun Resistance Lv1']]},
 {slug:'legs',ko:'다리',part:'legs',set:'one',rows:[['1','Legs','12','—']]}
],armorSets:['one','two'].map(slug=>({slug,skills:[{name:'Shared set',url:'https://example.com/shared',pieces:2,effect:'Stun Resistance +1',parts:['head','arms','legs']}]}))};
test('empty equipment contributes no stats or skills',()=>{
 const r=calculate(data,{});assert.equal(r.defense,0);assert.deepEqual(r.skills,[]);assert.deepEqual(r.sets,[]);
});
test('one piece does not trigger a set',()=>{
 const r=calculate(data,{slots:{head:{slug:'head',rarity:1}}});assert.equal(r.skills[0].level,1);assert.equal(r.sets[0].active,false);
});
test('pieces with the same set skill count across different set names; bonus triggers once',()=>{
 const r=calculate(data,{slots:{head:{slug:'head',rarity:1},arms:{slug:'arms',rarity:1},legs:{slug:'legs',rarity:1}}});
 assert.equal(r.defense,36);assert.equal(r.sets.length,1);assert.equal(r.sets[0].count,3);assert.equal(r.skills[0].base,2);assert.equal(r.skills[0].bonus,1);assert.equal(r.skills[0].effect,'immune');
});
test('rarity-specific skills, weapon skills and over-cap levels are handled',()=>{
 const r=calculate(data,{weapon:{slug:'blade',rarity:1},slots:{head:{slug:'head',rarity:2},arms:{slug:'arms',rarity:1}}});
 assert.equal(r.attack,10);assert.equal(r.defense,39);assert.equal(r.skills[0].total,5);assert.equal(r.skills[0].level,3);assert.equal(r.skills[0].excess,2);
});
test('unavailable rarity and wrong-part equipment are rejected',()=>{
 assert.throws(()=>calculate(data,{slots:{head:{slug:'head',rarity:7}}}),/희귀도/);
 assert.throws(()=>calculate(data,{slots:{arms:{slug:'head',rarity:1}}}),/부위/);
});
test('refreshed real Jagras set gives defense 470 and Stun Resistance 3 including its set bonus',()=>{
 const real=require('../data/equipment.json');const slots={};
 for(const armor of real.armor.filter(a=>a.set==='great-jagras'))slots[armor.part]={slug:armor.slug,rarity:Number(armor.rows.at(-1)[0])};
 const result=calculate(real,{slots});assert.equal(result.defense,470);
 const skill=result.skills.find(s=>s.slug==='stun-resistance');assert.equal(skill.base,2);assert.equal(skill.bonus,1);assert.equal(skill.level,3);
});
