(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slots=['weapon',...MhoSimulator.PARTS];
  const labels={weapon:'대검',head:'머리',chest:'몸통',arms:'팔',waist:'허리',legs:'다리'};
  const storageKey='mho.skill-simulator.v1';
  const empty=()=>({version:1,weapon:null,slots:{}});
  let state=empty();
  function itemList(part){return part==='weapon'?DATA.weapons:DATA.armor.filter(a=>a.part===part)}
  function pick(part){return part==='weapon'?state.weapon:state.slots[part]}
  function setPick(part,value){if(part==='weapon')state.weapon=value;else state.slots[part]=value}
  function validate(value){
    if(!value||value.version!==1)throw new Error('지원하지 않는 구성 형식입니다.');
    MhoSimulator.calculate(DATA,value);return {version:1,weapon:value.weapon||null,slots:value.slots||{}};
  }
  let initialMessage='';
  try{
    if(location.hash.startsWith('#sim='))state=validate(JSON.parse(decodeURIComponent(location.hash.slice(5))));
    else{const saved=localStorage.getItem(storageKey);if(saved)state=validate(JSON.parse(saved))}
  }catch(error){initialMessage='저장된 구성을 불러오지 못해 빈 구성으로 시작합니다. '+error.message}
  function relevant(item,part,target){
    if(!target)return true;
    const skill=DATA.skills.find(s=>s.slug===target);if(!skill)return true;
    const column=part==='weapon'?6:3;
    if(item.rows.some(row=>MhoSimulator.parseSkills(row[column]).some(s=>s.name===skill.name)))return true;
    if(part==='weapon')return false;
    const set=DATA.armorSets.find(s=>s.slug===item.set);
    return set.skills.some(s=>s.parts.includes(part)&&s.effect.replace(/\s*\+\d+$/,'').trim()===skill.name);
  }
  function refreshOptions(part){
    const current=pick(part),query=$('simSearch').value.trim().toLowerCase(),target=$('simTarget').value;
    const matches=item=>{
      const text=[item.ko,item.name,...(item.aliases||[]),...item.rows.map(r=>r[part==='weapon'?6:3]),...item.rows.flatMap(r=>MhoSimulator.parseSkills(r[part==='weapon'?6:3]).map(s=>DATA.skills.find(d=>d.name===s.name)?.ko||s.name))].join(' ').toLowerCase();
      return (!query||text.includes(query))&&relevant(item,part,target);
    };
    const candidates=itemList(part).filter(matches);
    const list=itemList(part).filter(item=>item.slug===current?.slug||matches(item)).sort((a,b)=>Number(b.rows.at(-1)[2])-Number(a.rows.at(-1)[2])||a.ko.localeCompare(b.ko,'ko'));
    $('sim-'+part).innerHTML='<option value="">미장착</option>'+list.map(item=>'<option value="'+escape(item.slug)+'">'+escape(item.ko)+' · R'+item.rows[0][0]+'–'+item.rows.at(-1)[0]+(matches(item)?'':' · 현재 장착 / 필터 외')+'</option>').join('');
    $('sim-'+part).value=current?.slug||'';
    updateRarity(part);
    $('sim-'+part+'-count').textContent=candidates.length+'개 후보';
  }
  function updateRarity(part){
    const current=pick(part),item=itemList(part).find(a=>a.slug===current?.slug),el=$('sim-'+part+'-rarity');
    el.disabled=!item;
    el.innerHTML=item?item.rows.map(r=>'<option value="'+r[0]+'">R'+r[0]+'</option>').join(''):'<option value="">—</option>';
    el.value=current?.rarity||'';
  }
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify(state));$('simStorage').textContent='현재 구성은 이 브라우저에 자동 저장됩니다.'}
    catch(error){$('simStorage').textContent='이 환경에서는 자동 저장이 제한됩니다. 구성 링크로 보관할 수 있습니다.'}
    if(location.hash.startsWith('#sim=')){try{history.replaceState(null,'',location.pathname+location.search+'#sim='+encodeURIComponent(JSON.stringify(state)))}catch(error){/* Auto-save still works if URL updates are restricted. */}}
  }
  function render(){
    const result=MhoSimulator.calculate(DATA,state);
    persist();
    $('simMetrics').innerHTML=[[result.attack,'무기 기본 공격력'],[result.defense,'방어구 기본 방어력'],[result.equipment.filter(e=>e.part!=='weapon').length+' / 5','장착한 방어구'],[result.skills.length,'합산한 장비 스킬']].map(([value,label])=>'<div class="metric"><b>'+escape(value)+'</b><small>'+label+'</small></div>').join('');
    $('simWeaponStats').textContent=state.weapon?'회심 '+result.affinity+' · 속성 '+result.element:'무기를 선택하면 기본 공격력·회심·속성을 함께 표시합니다.';
    const target=DATA.skills.find(s=>s.slug===$('simTarget').value),required=Number($('simTargetLevel').value||1);
    const achieved=target?result.skills.find(s=>s.slug===target.slug)?.level||0:0;
    $('simGoal').textContent=target?target.ko+' Lv '+required+' 목표 · 현재 Lv '+achieved+' · '+(achieved>=required?'달성':'미달성'):'목표 스킬을 고르면 해당 스킬을 주는 장비와 세트 효과의 후보를 좁힙니다.';
    $('simGoal').className=target&&achieved>=required?'sim-goal reached':'sim-goal';
    $('simWarnings').innerHTML=result.warnings.map(w=>'<p class="hint">'+escape(w)+'</p>').join('');
    $('simSkills').innerHTML=result.skills.map(skill=>{
      const localized=DATA.localization.skills[skill.slug];
      const effect=localized?.levels?.find(r=>Number(r[0].replace(/\D/g,''))===skill.level)?.[1]||skill.effect||'현재 레벨의 효과가 수록되지 않았습니다.';
      return '<article class="sim-skill"><div class="sim-skill-title"><h3>'+escape(skill.ko)+'</h3><strong>Lv '+skill.level+(skill.max?' / '+skill.max:'')+'</strong></div><div class="en">'+escape(skill.name)+'</div><p>'+escape(effect)+'</p><small>장비 '+skill.base+' + 세트 '+skill.bonus+(skill.excess?' · 최대 레벨 초과 '+skill.excess:'')+'</small><details><summary>어떤 장비에서 얻었나요?</summary><ul>'+skill.sources.map(s=>'<li>'+escape(s.label)+' +'+s.level+'</li>').join('')+'</ul></details></article>';
    }).join('')||'<div class="empty">장비를 선택하면 합산한 스킬과 현재 레벨의 효과가 여기에 표시됩니다.</div>';
    $('simSets').innerHTML=result.sets.map(set=>{
      const slug=set.url.split('/').at(-1),localized=DATA.localization.setSkills[slug];
      return '<div class="sim-set '+(set.active?'active':'')+'"><div><b>'+escape(localized?.name||set.name)+'</b><span class="badge">'+set.count+' / '+set.pieces+'부위 · '+(set.active?'발동':'미발동')+'</span></div><p>'+escape(localized?.row?.[2]||set.effect+' · '+set.description)+'</p><small>'+set.equipment.map(escape).join(' / ')+'</small></div>';
    }).join('')||'<p class="muted">방어구를 고르면 세트 스킬의 요구 부위 수를 확인할 수 있습니다.</p>';
  }
  $('simSlots').innerHTML=slots.map(part=>'<div class="sim-slot"><label for="sim-'+part+'">'+labels[part]+'</label><select id="sim-'+part+'" aria-label="'+labels[part]+' 장비 선택"></select><select id="sim-'+part+'-rarity" aria-label="'+labels[part]+' 희귀도 선택"></select><small id="sim-'+part+'-count"></small></div>').join('');
  $('simTarget').innerHTML='<option value="">목표 스킬 없음 · 전체 장비</option>'+[...DATA.skills].sort((a,b)=>a.ko.localeCompare(b.ko,'ko')).map(s=>'<option value="'+escape(s.slug)+'">'+escape(s.ko)+'</option>').join('');
  for(const part of slots){
    refreshOptions(part);
    $('sim-'+part).addEventListener('change',()=>{
      const item=itemList(part).find(a=>a.slug===$('sim-'+part).value);
      setPick(part,item?{slug:item.slug,rarity:Number(item.rows.at(-1)[0])}:null);
      updateRarity(part);render();
    });
    $('sim-'+part+'-rarity').addEventListener('change',()=>{const current=pick(part);if(current)current.rarity=Number($('sim-'+part+'-rarity').value);render()});
  }
  $('simSearch').addEventListener('input',()=>slots.forEach(refreshOptions));
  $('simTarget').addEventListener('change',()=>{
    const skill=DATA.skills.find(s=>s.slug===$('simTarget').value);
    $('simTargetLevel').innerHTML=skill?skill.levels.map(r=>{const level=Number(r[0].replace(/\D/g,''));return '<option value="'+level+'">목표 Lv '+level+'</option>'}).join(''):'<option value="1">목표 Lv 1</option>';
    $('simTargetLevel').disabled=!skill;slots.forEach(refreshOptions);render();
  });
  $('simTargetLevel').addEventListener('change',render);
  $('simReset').onclick=()=>{state=empty();$('simSearch').value='';$('simTarget').value='';$('simTargetLevel').disabled=true;if(location.hash.startsWith('#sim='))history.replaceState(null,'',location.pathname+location.search);slots.forEach(refreshOptions);$('simMessage').textContent='모든 장비를 해제했습니다.';render()};
  $('simExample').onclick=()=>{
    state=empty();
    const weapon=DATA.weapons.find(w=>w.slug==='jagras-blade');if(weapon)state.weapon={slug:weapon.slug,rarity:Number(weapon.rows.at(-1)[0])};
    for(const part of MhoSimulator.PARTS){const item=DATA.armor.find(a=>a.set==='great-jagras'&&a.part===part);if(item)state.slots[part]={slug:item.slug,rarity:Number(item.rows.at(-1)[0])}}
    $('simSearch').value='';$('simTarget').value='';$('simTargetLevel').disabled=true;slots.forEach(refreshOptions);$('simMessage').textContent='쟈그라스 세트를 각 부위의 마지막 수록 단계로 불러왔습니다.';render();
  };
  $('simShare').onclick=async()=>{
    const url=new URL(location.href);url.hash='sim='+encodeURIComponent(JSON.stringify(state));
    $('simShareLink').value=url.href;$('simShareLink').classList.remove('hidden');
    try{await navigator.clipboard.writeText(url.href);$('simMessage').textContent='구성 링크를 복사했습니다. 이 링크로 열면 같은 장비·희귀도를 불러옵니다.'}
    catch(error){$('simMessage').textContent='아래 구성 링크를 선택해서 복사하세요.';$('simShareLink').focus();$('simShareLink').select()}
  };
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-sim-weapon],[data-sim-armor]');if(!button)return;
    const part=button.dataset.simWeapon?'weapon':DATA.armor.find(a=>a.slug===button.dataset.simArmor)?.part;
    const item=part&&itemList(part).find(a=>a.slug===(button.dataset.simWeapon||button.dataset.simArmor));if(!item)return;
    setPick(part,{slug:item.slug,rarity:Number(item.rows.at(-1)[0])});slots.forEach(refreshOptions);render();selectTab('simulator');
    $('simMessage').textContent=item.ko+'을(를) 마지막 수록 단계로 장착했습니다.';
  });
  window.addEventListener('hashchange',()=>{
    if(!location.hash.startsWith('#sim='))return;
    try{state=validate(JSON.parse(decodeURIComponent(location.hash.slice(5))));slots.forEach(refreshOptions);render();selectTab('simulator')}
    catch(error){$('simMessage').textContent='구성 링크를 불러오지 못했습니다. '+error.message}
  });
  $('simMessage').textContent=initialMessage;render();
  if(location.hash.startsWith('#sim='))selectTab('simulator');
})();
