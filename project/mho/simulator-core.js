/* Pure equipment-skill calculation, shared by the browser and Node validation. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MhoSimulator=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const PARTS=['head','chest','arms','waist','legs'];
  function parseSkills(value){
    if(!value||value==='—')return [];
    return value.split(' / ').map(text=>{
      const match=text.trim().match(/^(.*?)\s+Lv\s*(\d+)$/);
      if(!match)throw new Error('스킬 표기를 해석할 수 없습니다: '+text);
      return {name:match[1],level:Number(match[2])};
    });
  }
  function calculate(data,selection){
    const skills=new Map(),setGroups=new Map(),warnings=[],equipment=[];
    const skillMap=new Map(data.skills.map(s=>[s.name,s]));
    const add=(name,level,source,kind)=>{
      if(!skills.has(name))skills.set(name,{name,base:0,bonus:0,sources:[]});
      const item=skills.get(name);item[kind]+=level;item.sources.push({label:source,level,kind});
    };
    function select(list,pick,part){
      if(!pick?.slug)return null;
      const item=list.find(a=>a.slug===pick.slug);
      if(!item||(part&&item.part!==part))throw new Error('선택한 부위에 맞는 장비가 아닙니다: '+pick.slug);
      const row=item.rows.find(r=>Number(r[0])===Number(pick.rarity));
      if(!row)throw new Error('수록되지 않은 희귀도입니다: '+item.ko+' R'+pick.rarity);
      return {item,row};
    }
    let attack=0,defense=0,affinity='—',element='—';
    const weapon=select(data.weapons,selection.weapon);
    if(weapon){
      const {item,row}=weapon;attack=Number(row[2]);affinity=row[3];element=row[4];
      equipment.push({part:'weapon',slug:item.slug,rarity:Number(row[0]),name:item.ko});
      parseSkills(row[6]).forEach(s=>add(s.name,s.level,item.ko+' R'+row[0],'base'));
      if(row[6]==='—')warnings.push('선택한 무기의 부착 스킬은 미확인입니다. 스킬 없음으로 확정하지 않습니다.');
    }
    for(const part of PARTS){
      const selected=select(data.armor,selection.slots?.[part],part);if(!selected)continue;
      const {item,row}=selected;
      defense+=Number(row[2]);equipment.push({part,slug:item.slug,rarity:Number(row[0]),name:item.ko});
      parseSkills(row[3]).forEach(s=>add(s.name,s.level,item.ko+' R'+row[0],'base'));
      const aset=data.armorSets.find(a=>a.slug===item.set);
      const seen=new Set();
      for(const effect of aset?.skills||[]){
        if(!effect.parts.includes(part)||seen.has(effect.url))continue;
        seen.add(effect.url);
        if(!setGroups.has(effect.url))setGroups.set(effect.url,{...effect,count:0,equipment:[]});
        const group=setGroups.get(effect.url);group.count++;group.equipment.push(item.ko);
      }
    }
    const sets=[...setGroups.values()].map(group=>{
      const active=group.count>=group.pieces;
      if(active){
        const match=group.effect.match(/^(.*?)\s*\+(\d+)$/);
        if(match)add(match[1].trim(),Number(match[2]),group.name,'bonus');
        else warnings.push(group.name+'의 추가 효과는 자동 합산하지 못했습니다: '+group.effect);
      }
      return {...group,active};
    });
    const totals=[...skills.values()].map(item=>{
      const definition=skillMap.get(item.name);
      const levels=(definition?.levels||[]).map(r=>({level:Number(r[0].replace(/\D/g,'')),effect:r[1]})).filter(r=>r.level>0);
      const max=levels.length?Math.max(...levels.map(r=>r.level)):null;
      const total=item.base+item.bonus;
      const level=max?Math.min(total,max):total;
      const effect=levels.find(r=>r.level===level)?.effect||null;
      if(!definition)warnings.push(item.name+'은 스킬 사전에 없어 효과를 확인할 수 없습니다.');
      return {...item,slug:definition?.slug||null,ko:definition?.ko||item.name,total,level,max,excess:max?Math.max(0,total-max):0,effect};
    }).sort((a,b)=>b.level-a.level||a.ko.localeCompare(b.ko,'ko'));
    return {attack,defense,affinity,element,equipment,skills:totals,sets,warnings};
  }
  return {PARTS,parseSkills,calculate};
});
