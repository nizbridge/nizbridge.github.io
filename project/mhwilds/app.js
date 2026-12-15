(() => {
  'use strict';
  const db = window.WILDS_DATA;
  const PARTS = ['head', 'chest', 'arms', 'waist', 'legs'];
  const PART_KO = {head:'머리',chest:'몸통',arms:'팔',waist:'허리',legs:'다리',weapon:'무기',charm:'호석'};
  const WEAPON_KO = {'great sword':'대검','long sword':'태도','sword & shield':'한손검','dual blades':'쌍검','hammer':'해머','hunting horn':'수렵피리','lance':'랜스','gunlance':'건랜스','switch axe':'슬래시액스','charge blade':'차지액스','insect glaive':'조충곤','light bowgun':'라이트보우건','heavy bowgun':'헤비보우건','bow':'활'};
  const SKILL_KO = {
    'Adaptability':'환경 적응','Adrenaline Rush':'교격','Agitator':'도전자','Airborne':'비연','Ambush':'급습','Antivirus':'무아지경','Aquatic/Oilsilt Mobility':'물가/기름 진흙 적응','Artillery':'포술','Attack Boost':'공격','Ballistics':'탄도 강화','Bind Resistance':'속박 내성','Blast Attack':'폭파속성 강화','Blast Resistance':'폭파 피해 내성','Bleeding Resistance':'열상 내성','Blight Resistance':'속성 피해 내성','Blindsider':'섬광 강화','Bludgeoner':'둔기 사용','Bombardier':'보머','Botanist':'식생학','Burst':'연격','Charge Master':'차지 마스터','Cliffhanger':'클라이머','Coalescence':'전화위복','Constitution':'체술','Convert Element':'속성 변환','Counterstrike':'역습','Critical Boost':'슈퍼회심','Critical Draw':'발도술【기】','Critical Element':'회심격【속성】','Critical Eye':'간파','Critical Status':'회심격【특수】','Defense Boost':'방어','Divine Blessing':'정령의 가호','Dragon Attack':'용속성 공격 강화','Dragon Resistance':'용 내성','Earplugs':'귀마개','Elemental Absorption':'속성 흡수','Entomologist':'곤충박사','Evade Extender':'회피 거리 UP','Evade Window':'회피 성능','Fire Attack':'불속성 공격 강화','Fire Resistance':'불 내성','Flayer':'쇄인자격','Flinch Free':'움찔 감소','Focus':'집중','Foray':'공세','Free Meal':'만족감','Geologist':'지질학','Guard':'가드 성능','Guard Up':'가드 강화','Handicraft':'장인','Heroics':'재난대처능력','Horn Maestro':'피리 명인','Hunger Resistance':'배고픔 내성','Ice Attack':'얼음속성 공격 강화','Ice Resistance':'얼음 내성','Intimidator':'위협','Iron Skin':'방어력 DOWN 내성','Item Prolonger':'아이템 사용 강화','Jump Master':'점프 철인','Latent Power':'힘의 해방','Leap of Faith':'뛰어들기','Load Shells':'포탄 장전','Marathon Runner':'런너',"Master's Touch":'달인의 재주','Maximum Might':'혼신',"Mind's Eye":'심안','Mushroomancer':'버섯 애호가','Normal Shots':'통상탄/통상화살 강화','Offensive Guard':'공격적인 방어','Opening Shot':'퍼스트샷','Palico Rally':'동반자 지휘','Paralysis Attack':'마비속성 강화','Paralysis Resistance':'마비 내성','Partbreaker':'파괴왕','Peak Performance':'완전 충전','Piercing Shots':'관통탄/용화살 강화','Poison Attack':'독속성 강화','Poison Resistance':'독 내성','Power Prolonger':'강화 지속','Protective Polish':'칼날 연마','Punishing Draw':'발도술【힘】','Quick Sheathe':'납도술','Rapid Fire Up':'속사 강화','Rapid Morph':'고속 변형','Razor Sharp':'명검','Recovery Speed':'회복 속도','Recovery Up':'체력 회복량 UP','Resentment':'앙심','Shock Absorber':'완충','Sleep Attack':'수면속성 강화','Sleep Resistance':'수면 내성','Slugger':'KO술','Special Ammo Boost':'특수 사격 강화','Speed Eating':'빨리 먹기','Speed Sharpening':'숫돌 사용 고속화','Spread/Power Shots':'산탄/강사 강화','Stamina Surge':'스태미나 급속 회복','Stamina Thief':'스태미나 탈취','Stench Resistance':'악취 내성','Stun Resistance':'기절 내성','Survival Expert':'환경 이용 지식','Thunder Attack':'번개속성 공격 강화','Thunder Resistance':'번개 내성','Tool Specialist':'정비','Tremor Resistance':'내진','Water Attack':'물속성 공격 강화','Water Resistance':'물 내성','Weakness Exploit':'약점 특효','Wide-Range':'광역화','Windproof':'풍압 내성'
  };
  const koreanSkills = window.WILDS_KO_SKILLS || {};
  for (const [english, translation] of Object.entries(koreanSkills)) {
    if (translation.name) SKILL_KO[english] = translation.name;
    if (db?.skills[english] && translation.description) {
      db.skills[english].enDescription ||= db.skills[english].description;
      db.skills[english].description = translation.description;
    }
  }
  if (!db) { document.querySelector('main').innerHTML = '<div class="empty-state">데이터를 불러오지 못했습니다.</div>'; return; }
  const localizedCounts = window.WILDS_KO_NAMES?.applyCached(db) || {};
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label = s => SKILL_KO[s] || s;
  const skillLabel = s => SKILL_KO[s] ? `${SKILL_KO[s]} <small>${esc(s)}</small>` : esc(s);
  const skillMax = s => Math.max(1,db.skills[s]?.levels?.length || 1);
  const SKILL_GROUPS = [
    {name:'공격 · 회심',skills:'Airborne|Ambush|Attack Boost|Bludgeoner|Burst|Charge Master|Counterstrike|Critical Boost|Critical Draw|Critical Element|Critical Eye|Critical Status|Flayer|Foray|Heroics|Latent Power|Maximum Might|Offensive Guard|Partbreaker|Peak Performance|Punishing Draw|Resentment|Slugger|Stamina Thief|Weakness Exploit|Agitator|Adrenaline Rush'},
    {name:'속성 공격',skills:'Blast Attack|Dragon Attack|Fire Attack|Ice Attack|Paralysis Attack|Poison Attack|Sleep Attack|Thunder Attack|Water Attack|Convert Element|Elemental Absorption|Convert Thunder Resistance|Whiteflame Torrent'},
    {name:'상태이상 · 특수 효과',skills:'Antivirus|Blast Functionality|Coalescence|Darkside|Exhaust Functionality|Para Functionality|Poison Duration Up|Poison Functionality|Sleep Functionality|Synergy'},
    {name:'무기 운용 · 탄환',skills:"Artillery|Ballistics|Bladescale Honing|Bladescale Loading|Charge Up|Crackling Cornpopper|Evading Reload|Focus|Guard|Guard Up|Handicraft|Horn Maestro|Load Shells|Master's Touch|Mind's Eye|Normal Shots|Opening Shot|Piercing Shots|Power Prolonger|Power Stone|Protective Polish|Rapid Fire Up|Rapid Morph|Razor Sharp|Slicked Blade|Special Ammo Boost|Speed Sharpening|Spread/Power Shots|Synthetic Shield|Tetrad Shot"},
    {name:'방어 · 내성 · 회복',skills:'Bind Resistance|Blast Resistance|Bleeding Resistance|Blight Resistance|Defense Boost|Divine Blessing|Dragon Resistance|Earplugs|Fire Resistance|Flinch Free|Hunger Resistance|Ice Resistance|Iron Skin|Paralysis Resistance|Poison Resistance|Recovery Speed|Recovery Up|Shock Absorber|Sleep Resistance|Stench Resistance|Stun Resistance|Thunder Resistance|Tremor Resistance|Water Resistance|Windproof'},
    {name:'회피 · 스태미나 · 이동',skills:'Aquatic/Oilsilt Mobility|Cliffhanger|Constitution|Evade Extender|Evade Window|Jump Master|Leap of Faith|Marathon Runner|Stamina Surge'},
    {name:'지원 · 채집 · 편의',skills:'Adaptability|Blindsider|Bombardier|Botanist|Catburglar|Entomologist|Free Meal|Geologist|Grillmaster|Intimidator|Item Prolonger|Mushroomancer|Outdoorsman|Palico Rally|Quick Sheathe|Rice Ball|Self-Improvement|Speed Eating|Survival Expert|Tool Specialist|Wide-Range'}
  ].map(group=>({...group,skills:new Set(group.skills.split('|'))}));
  const skillGroup = s => SKILL_GROUPS.find(group=>group.skills.has(s))?.name || '기타 스킬';
  const skillTooltip = s => db.skills[s]?.description || '스킬 설명이 없습니다.';
  const bonusLabel = s => window.WILDS_KO_BONUSES?.[s]?.[0] || s;
  const bonusTooltip = b => `${bonusLabel(b.name)} · ${b.thresholds.join('·')}개 장비 발동${b.weaponBonus?' (거극 아티어 포함)':''}\n${window.WILDS_KO_BONUSES?.[b.name]?.[1] || db.bonuses[b.name]?.description || '효과 설명이 없습니다.'}`;
  const searchable = (name, query) => (name+' '+(SKILL_KO[name]||'')).toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const slotTemplates = [[3,3,3],[3,3,2],[3,2,1],[3,3],[2,2,2],[2,2,1],[1,1,1]].map(slots=>({id:'template:'+slots.join('-'),name:'슬롯 프리셋 '+slots.map(s=>'◇'+s).join(' '),type:'great sword',rarity:0,attack:0,slots,skills:{}}));
  const armorById = new Map(db.armor.map(x=>[x.id,x]));
  const weaponById = new Map([...db.weapons,...slotTemplates].map(x=>[x.id,x]));
  const ARTIAN_R8_NAMES = new Set('Angelbein|Chrono Gear|Tiltkreise|Varianza|Argenesis|Moteurvankel|Greifen|Omiltika|Diprielcha|Skyscraper|Animilater|Dimensius|Mundus Altus|Verdoloto'.split('|'));
  const isArtianR8 = weaponId => {const weapon=weaponById.get(weaponId);return weapon?.rarity===8&&ARTIAN_R8_NAMES.has(weapon.enName||weapon.name)};
  const isArtianWeapon = weapon => Boolean(weapon&&(/Artian/i.test(weapon.enName||weapon.name)||isArtianR8(weapon.id)));
  const weaponAlias = weapon => isArtianR8(weapon.id)?'아티어 거극아티어 거극 Gogma Artian':isArtianWeapon(weapon)?'아티어 Artian':'';
  const weaponMatches = (weapon,query) => searchable(weapon.name,query)||searchable(weapon.enName||'',query)||weaponAlias(weapon).toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const weaponLabel = weapon => weapon.name+(isArtianR8(weapon.id)?' · 아티어 R8':'');
  const charmById = new Map(db.charms.map(x=>[x.id,x]));
  const decoById = new Map(db.decorations.map(x=>[x.id,x]));
  const byPart = Object.fromEntries(PARTS.map(p=>[p,db.armor.filter(a=>a.part===p)]));
  const monsterSeries = (window.WILDS_MONSTER_ARMOR || []).filter(m => db.armor.some(a => a.id.slice(a.id.indexOf(':')+1).startsWith(m.prefix)));
  const monsterByArmorId = new Map(db.armor.map(a => [a.id, monsterSeries.find(m => a.id.slice(a.id.indexOf(':')+1).startsWith(m.prefix))?.id || null]));
  const monsterCounts = new Map(monsterSeries.map(m => [m.id, db.armor.filter(a => monsterByArmorId.get(a.id) === m.id).length]));
  const storageKey = 'mhwilds-forge-builds-v1';
  const saved = (() => { try {const v=JSON.parse(localStorage.getItem(storageKey));return Array.isArray(v)?v:[]}catch{return []} })();
  const blank = () => ({id:null,name:'',weaponId:null,charmId:null,gogma:{enabled:false,set:null,group:null},armor:Object.fromEntries(PARTS.map(p=>[p,null])),decos:{weapon:[],...Object.fromEntries(PARTS.map(p=>[p,[]]))}});
  let build = blank();
  const state = {page:'search',weaponType:'great sword',weaponId:null,gogma:{enabled:false,set:null,group:null},rank:'high',minDefense:0,charmId:null,pinned:Object.fromEntries(PARTS.map(p=>[p,null])),targets:{},results:[],resultPage:1,dataKind:'armor',dataQuery:'',dataPart:'all',dataPage:1,picker:null,pendingSkills:new Set(),excludedMonsters:new Set(),excludedArmor:new Set(),excludeTab:'monster',draftExcludedMonsters:new Set(),draftExcludedArmor:new Set()};
  let toastTimer;
  function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
  function options(items,selected,empty='선택 안 함'){return `<option value="">${esc(empty)}</option>`+items.map(x=>`<option value="${esc(x.id)}" ${x.id===selected?'selected':''}>${esc(x.name)}</option>`).join('')}
  function slotText(slots){return slots?.length?slots.map(s=>`◇${s}`).join(' '):'슬롯 없음'}
  function showPage(page){state.page=page;document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===page+'-page'));document.querySelectorAll('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.page===page));window.scrollTo({top:0,behavior:'smooth'});if(page==='builder')renderBuilder();if(page==='database')renderDatabase()}

  function setupSearch(){
    $('#weapon-type').innerHTML=Object.keys(WEAPON_KO).map(k=>`<option value="${esc(k)}">${WEAPON_KO[k]}</option>`).join('');
    $('#weapon-type').value=state.weaponType;refreshWeapons();renderGogmaOptions($('#search-gogma-options'),state.weaponId,state.gogma);
    $('#search-charm').innerHTML=options(db.charms,null,'호석 없음');
    renderPinned();renderExcludedSummary();renderTargets();renderResults();
    document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
    $('#weapon-type').addEventListener('change',e=>{state.weaponType=e.target.value;state.weaponId=null;state.gogma={enabled:false,set:null,group:null};$('#weapon-query').value='';refreshWeapons();renderGogmaOptions($('#search-gogma-options'),state.weaponId,state.gogma);state.results=[];renderResults()});
    $('#weapon-query').addEventListener('input',refreshWeapons);
    $('#weapon-select').addEventListener('change',e=>{state.weaponId=e.target.value||null;state.gogma={enabled:false,set:null,group:null};renderGogmaOptions($('#search-gogma-options'),state.weaponId,state.gogma);state.results=[];renderResults()});
    $('#search-gogma-options').addEventListener('change',e=>{const key=e.target.dataset.gogma;if(!key)return;state.gogma[key]=key==='enabled'?e.target.checked:e.target.value||null;renderGogmaOptions($('#search-gogma-options'),state.weaponId,state.gogma);state.results=[];renderResults()});
    $('#rank-filter').addEventListener('change',e=>{state.rank=e.target.value;renderPinned()});
    $('#min-defense').addEventListener('input',e=>{state.minDefense=Number(e.target.value);$('#min-defense-value').textContent=state.minDefense});
    $('#search-charm').addEventListener('change',e=>state.charmId=e.target.value||null);
    $('#pinned-controls').addEventListener('change',e=>{if(e.target.dataset.part)state.pinned[e.target.dataset.part]=e.target.value||null});
    $('#open-exclude-picker').addEventListener('click',openExcludePicker);
    $('#exclude-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-exclude-tab]');if(!b)return;state.excludeTab=b.dataset.excludeTab;$('#exclude-query').value='';renderExcludePicker()});
    $('#exclude-query').addEventListener('input',renderExcludePicker);
    $('#exclude-list').addEventListener('change',e=>{const input=e.target.closest('input[data-exclude]');if(!input)return;const draft=input.dataset.kind==='monster'?state.draftExcludedMonsters:state.draftExcludedArmor;if(input.checked)draft.add(input.dataset.exclude);else draft.delete(input.dataset.exclude);renderExcludeCount()});
    $('#exclude-modal').addEventListener('click',e=>{if(e.target.closest('[data-close-excludes]'))closeExcludePicker()});
    $('#exclude-cancel').addEventListener('click',closeExcludePicker);
    $('#exclude-confirm').addEventListener('click',applyExclusions);
    $('#excluded-summary').addEventListener('click',e=>{const b=e.target.closest('button[data-exclude]');if(!b)return;(b.dataset.kind==='monster'?state.excludedMonsters:state.excludedArmor).delete(b.dataset.exclude);renderPinned();renderExcludedSummary();state.results=[];renderResults()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#exclude-modal').hidden)closeExcludePicker()});
    $('#open-skill-picker').addEventListener('click',openSkillPicker);
    $('#skill-modal-query').addEventListener('input',renderSkillPicker);
    $('#skill-modal-list').addEventListener('change',e=>{const input=e.target.closest('input[data-skill]');if(!input)return;if(input.checked)state.pendingSkills.add(input.dataset.skill);else state.pendingSkills.delete(input.dataset.skill);renderSkillPickerCount()});
    $('#skill-modal').addEventListener('click',e=>{if(e.target.closest('[data-close-skills]'))closeSkillPicker()});
    $('#skill-modal-cancel').addEventListener('click',closeSkillPicker);
    $('#skill-modal-confirm').addEventListener('click',()=>{for(const s of state.pendingSkills)state.targets[s]=state.targets[s]||1;closeSkillPicker();renderTargets()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#skill-modal').hidden)closeSkillPicker()});
    $('#target-skills').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const s=b.dataset.skill;if(b.dataset.action==='remove')delete state.targets[s];else state.targets[s]=Math.max(1,Math.min(skillMax(s),state.targets[s]+(b.dataset.action==='plus'?1:-1)));renderTargets()});
    $('#run-search').addEventListener('click',runSearch);
    $('#reset-search').addEventListener('click',()=>{state.targets={};state.pinned=Object.fromEntries(PARTS.map(p=>[p,null]));state.excludedMonsters.clear();state.excludedArmor.clear();state.charmId=null;state.gogma={enabled:false,set:null,group:null};state.minDefense=0;state.results=[];$('#rank-filter').value=state.rank='high';$('#search-charm').value='';$('#min-defense').value=0;$('#min-defense-value').textContent='0';renderGogmaOptions($('#search-gogma-options'),state.weaponId,state.gogma);renderPinned();renderExcludedSummary();renderTargets();renderResults()});
    $('#results').addEventListener('click',e=>{const b=e.target.closest('button[data-result]');if(!b){const page=e.target.closest('button[data-result-page]');if(page){state.resultPage=Number(page.dataset.resultPage);renderResults();$('#results').scrollIntoView({block:'start',behavior:'smooth'})}return}const r=state.results[Number(b.dataset.result)];build={...blank(),weaponId:state.weaponId,charmId:state.charmId,gogma:structuredClone(state.gogma),armor:{...r.armor},decos:structuredClone(r.decos)};showPage('builder');toast('검색 결과를 내 세트에 불러왔습니다')});
  }
  function refreshWeapons(){const query=$('#weapon-query').value.trim();const list=db.weapons.filter(w=>w.type===state.weaponType&&(!query||weaponMatches(w,query))).sort((a,b)=>b.rarity-a.rarity||a.name.localeCompare(b.name));const templates=slotTemplates.filter(w=>!query||weaponMatches(w,query));const selected=weaponById.get(state.weaponId);if(selected&&!list.some(w=>w.id===selected.id)&&!templates.some(w=>w.id===selected.id))list.unshift(selected);$('#weapon-select').innerHTML=options([...templates,...list].map(w=>({...w,name:weaponLabel(w)})),state.weaponId,'무기 없음 / 슬롯 0');$('#weapon-select').value=state.weaponId||''}
  function bonusOptions(kind,selected){
    return '<option value="">선택 안 함</option>'+Object.entries(db.bonuses).filter(([,meta])=>meta.kind===kind).sort(([a],[b])=>bonusLabel(a).localeCompare(bonusLabel(b),'ko')).map(([name])=>'<option value="'+esc(name)+'" '+(name===selected?'selected':'')+'>'+esc(bonusLabel(name))+'</option>').join('');
  }
  function renderGogmaOptions(root,weaponId,gogma){
    root.hidden=!isArtianR8(weaponId);
    if(root.hidden){root.innerHTML='';return}
    root.innerHTML='<label class="gogma-toggle"><input type="checkbox" data-gogma="enabled" '+(gogma?.enabled?'checked':'')+'> 거극 아티어로 강화</label>'+
      (gogma?.enabled?'<div class="gogma-fields"><label>시리즈 효과<select data-gogma="set">'+bonusOptions('set',gogma.set)+'</select></label><label>그룹 효과<select data-gogma="group">'+bonusOptions('group',gogma.group)+'</select></label></div><p class="field-help">보유한 무기에 부여된 효과를 선택하세요. 무기도 세트 수에 1개로 계산됩니다.</p>':'');
  }
  function renderPinned(){
    $('#pinned-controls').innerHTML=PARTS.map(p=>{const items=byPart[p].filter(a=>(state.rank==='all'||a.rank===state.rank)&&!isExcludedArmor(a)).sort((a,b)=>a.name.localeCompare(b.name));if(state.pinned[p]&&!items.some(a=>a.id===state.pinned[p]))state.pinned[p]=null;return `<div class="pinned-row"><span>${PART_KO[p]}</span><select data-part="${p}">${options(items,state.pinned[p],'고정 없음')}</select></div>`}).join('')
  }
  function isExcludedArmor(armor){return state.excludedArmor.has(armor.id)||state.excludedMonsters.has(monsterByArmorId.get(armor.id))}
  function renderExcludedSummary(){
    const monsterChips=[...state.excludedMonsters].map(id=>{const m=monsterSeries.find(x=>x.id===id);return m?`<button type="button" data-kind="monster" data-exclude="${esc(id)}" title="제외 해제">${esc(m.name)} ×</button>`:''}).join('');
    const armorChips=[...state.excludedArmor].map(id=>{const a=armorById.get(id);return a?`<button type="button" data-kind="armor" data-exclude="${esc(id)}" title="제외 해제">${esc(a.name)} ×</button>`:''}).join('');
    $('#excluded-summary').innerHTML=monsterChips+armorChips;
  }
  function openExcludePicker(){
    state.draftExcludedMonsters=new Set(state.excludedMonsters);
    state.draftExcludedArmor=new Set(state.excludedArmor);
    state.excludeTab='monster';$('#exclude-query').value='';$('#exclude-modal').hidden=false;
    renderExcludePicker();$('#exclude-query').focus();
  }
  function closeExcludePicker(){$('#exclude-modal').hidden=true;$('#open-exclude-picker').focus()}
  function renderExcludeCount(){$('#exclude-count').textContent=`몬스터 ${state.draftExcludedMonsters.size}종 · 방어구 ${state.draftExcludedArmor.size}개 선택`}
  function renderExcludePicker(){
    const q=$('#exclude-query').value.trim().toLocaleLowerCase();
    document.querySelectorAll('#exclude-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.excludeTab===state.excludeTab));
    const list=$('#exclude-list');
    if(state.excludeTab==='monster'){
      const items=monsterSeries.filter(m=>!q||(m.name+' '+m.english).toLocaleLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
      list.innerHTML=items.length?items.map(m=>`<label class="skill-modal-item"><input type="checkbox" data-kind="monster" data-exclude="${esc(m.id)}" ${state.draftExcludedMonsters.has(m.id)?'checked':''}><span><strong>${esc(m.name)}</strong><small>${esc(m.english)}</small></span><span class="exclude-item-meta">방어구 ${monsterCounts.get(m.id)}개</span></label>`).join(''):'<p class="skill-modal-empty">일치하는 몬스터가 없습니다.</p>';
    }else{
      const items=db.armor.filter(a=>!q||(a.name+' '+(a.enName||'')).toLocaleLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
      list.innerHTML=items.length?items.map(a=>`<label class="skill-modal-item"><input type="checkbox" data-kind="armor" data-exclude="${esc(a.id)}" ${state.draftExcludedArmor.has(a.id)?'checked':''}><span><strong>${esc(a.name)}</strong><small>${PART_KO[a.part]} · ${a.rank==='high'?'상위':'하위'}</small></span></label>`).join(''):'<p class="skill-modal-empty">일치하는 방어구가 없습니다.</p>';
    }
    renderExcludeCount();
  }
  function applyExclusions(){
    state.excludedMonsters=new Set(state.draftExcludedMonsters);
    state.excludedArmor=new Set(state.draftExcludedArmor);
    const pinnedBefore=Object.values(state.pinned).filter(Boolean).length;
    renderPinned();renderExcludedSummary();state.results=[];renderResults();closeExcludePicker();
    if(Object.values(state.pinned).filter(Boolean).length<pinnedBefore)toast('제외된 방어구의 고정을 해제했습니다');
  }
  function openSkillPicker(){state.pendingSkills=new Set();$('#skill-modal-query').value='';$('#skill-modal').hidden=false;renderSkillPicker();$('#skill-modal-query').focus()}
  function closeSkillPicker(){$('#skill-modal').hidden=true;state.pendingSkills.clear();$('#open-skill-picker').focus()}
  function renderSkillPickerCount(){$('#skill-modal-count').textContent=`${state.pendingSkills.size}개 선택`}
  function renderSkillPicker(){
    const q=$('#skill-modal-query').value.trim();
    const matches=Object.keys(db.skills).filter(s=>!state.targets[s]&&(!q||searchable(s,q))).sort((a,b)=>label(a).localeCompare(label(b),'ko'));
    const grouped=new Map();
    for(const skill of matches){const group=skillGroup(skill);if(!grouped.has(group))grouped.set(group,[]);grouped.get(group).push(skill)}
    const names=[...SKILL_GROUPS.map(group=>group.name),'기타 스킬'];
    $('#skill-modal-list').innerHTML=matches.length?names.filter(name=>grouped.has(name)).map(name=>{
      const skills=grouped.get(name);
      const items=skills.map(s=>'<label class="skill-modal-item"><input type="checkbox" data-skill="'+esc(s)+'" '+(state.pendingSkills.has(s)?'checked':'')+'><span><strong>'+esc(label(s))+'</strong><small>'+esc(s)+' · '+(db.skills[s]?.type==='weapon'?'무기':'방어구')+' 스킬 · 최대 Lv'+skillMax(s)+'</small></span></label>').join('');
      return '<details class="skill-group" '+(q?'open':'')+'><summary><span>'+esc(name)+'</span><small>'+skills.length+'개</small></summary><div>'+items+'</div></details>';
    }).join(''):'<p class="skill-modal-empty">'+(q?'일치하는 스킬이 없습니다.':'추가할 수 있는 스킬이 없습니다.')+'</p>';
    renderSkillPickerCount();
  }
  function renderTargets(){const entries=Object.entries(state.targets);$('#target-skills').innerHTML=entries.length?entries.map(([s,l])=>`<div class="target-item"><span class="target-name" title="${esc(s)}">${esc(label(s))}</span><button class="step-button" data-action="minus" data-skill="${esc(s)}" aria-label="${esc(label(s))} 레벨 낮추기">−</button><span class="target-level">Lv${l}</span><button class="step-button" data-action="plus" data-skill="${esc(s)}" aria-label="${esc(label(s))} 레벨 높이기">+</button><button class="remove-button" data-action="remove" data-skill="${esc(s)}" aria-label="삭제">×</button></div>`).join(''):'<p class="field-help">스킬을 추가하면 목표 레벨을 조절할 수 있습니다.</p>'}

  function addSkills(total,skills){for(const [s,n] of Object.entries(skills||{}))total[s]=(total[s]||0)+Number(n||0)}
  function evaluate(armor,weaponId,charmId,decos,gogma=null){const skills={};let defense=0;const res=[0,0,0,0,0],setCounts={},groupCounts={};const weapon=weaponById.get(weaponId);if(weapon)addSkills(skills,weapon.skills);if(isArtianR8(weaponId)&&gogma?.enabled){if(db.bonuses[gogma.set]?.kind==='set')setCounts[gogma.set]=(setCounts[gogma.set]||0)+1;if(db.bonuses[gogma.group]?.kind==='group')groupCounts[gogma.group]=(groupCounts[gogma.group]||0)+1}const charm=charmById.get(charmId);if(charm)addSkills(skills,charm.skills);for(const p of PARTS){const a=armorById.get(armor[p]);if(!a)continue;addSkills(skills,a.skills);defense+=a.defense||0;a.res.forEach((v,i)=>res[i]+=v);for(const s of a.setSkills||[])setCounts[s]=(setCounts[s]||0)+1;for(const s of a.groupSkills||[])groupCounts[s]=(groupCounts[s]||0)+1}for(const ids of Object.values(decos||{}))for(const id of ids){const d=decoById.get(id);if(d)addSkills(skills,d.skills)}for(const s of Object.keys(skills))skills[s]=Math.min(skills[s],skillMax(s));const bonuses=[...Object.entries(setCounts),...Object.entries(groupCounts)].map(([name,count])=>{const meta=db.bonuses[name];return {name,count,thresholds:meta?.thresholds||[],skill:meta?.skill||'',weaponBonus:isArtianR8(weaponId)&&gogma?.enabled&&(gogma.set===name||gogma.group===name),active:(meta?.thresholds||[]).filter(n=>count>=n).length}}).sort((a,b)=>b.active-a.active||b.count-a.count);return {skills,defense,res,bonuses}}
  function availableSlots(armor,weaponId){const slots=[];const w=weaponById.get(weaponId);(w?.slots||[]).forEach((size,index)=>slots.push({part:'weapon',index,size,type:'weapon'}));for(const part of PARTS){const a=armorById.get(armor[part]);(a?.slots||[]).forEach((size,index)=>slots.push({part,index,size,type:'armor'}))}return slots}
  function allocate(armor,weaponId,charmId,targets,gogma=null){const decos={weapon:[],...Object.fromEntries(PARTS.map(p=>[p,[]]))};const base=evaluate(armor,weaponId,charmId,decos,gogma);const current={...base.skills};const slots=availableSlots(armor,weaponId).sort((a,b)=>b.size-a.size);for(const slot of slots){let best=null,bestScore=0;for(const d of db.decorations){if(d.type!==slot.type||d.slot>slot.size)continue;let score=0;for(const [s,n] of Object.entries(d.skills)){const missing=Math.max(0,(targets[s]||0)-(current[s]||0));score+=Math.min(missing,n)*12}score-=Math.max(0,slot.size-d.slot)*.08;if(score>bestScore){best=d;bestScore=score}}if(best){decos[slot.part][slot.index]=best.id;addSkills(current,best.skills)}}return {decos,eval:evaluate(armor,weaponId,charmId,decos,gogma)}}
  function armorScore(a,targets){let score=0;for(const [s,want] of Object.entries(targets))score+=Math.min(want,a.skills[s]||0)*21;score+=(a.slots||[]).reduce((v,s)=>v+s*3,0);score+=(a.defense||0)/25;return score}
  function partialScore(ids,targets){const total={};let score=0,slots=0,defense=0;const sets={},groups={};for(const id of ids){const a=armorById.get(id);if(!a)continue;addSkills(total,a.skills);slots+=(a.slots||[]).reduce((v,s)=>v+s,0);defense+=a.defense||0;for(const s of a.setSkills||[])sets[s]=(sets[s]||0)+1;for(const s of a.groupSkills||[])groups[s]=(groups[s]||0)+1}for(const [s,want] of Object.entries(targets))score+=Math.min(want,total[s]||0)*25;score+=slots*2.7+defense/45;score+=Object.values(sets).reduce((v,n)=>v+(n>=2?6:0)+(n>=4?5:0),0);if(isArtianR8(state.weaponId)&&state.gogma?.enabled){if(state.gogma.set)score+=(sets[state.gogma.set]||0)*18;if(state.gogma.group)score+=(groups[state.gogma.group]||0)*18}return score}
  function runSearch(){if(!Object.keys(state.targets).length&&!(isArtianR8(state.weaponId)&&state.gogma?.enabled&&(state.gogma.set||state.gogma.group))){toast('필요한 스킬을 먼저 추가해 주세요');openSkillPicker();return}const weaponSkills=Object.keys(state.targets).filter(s=>db.skills[s]?.type==='weapon');if(weaponSkills.length&&!state.weaponId){state.results=[];$('#result-count').textContent='무기 선택 필요';$('#results').innerHTML=`<div class="empty-state"><strong>무기를 먼저 선택해 주세요</strong><p>${esc(weaponSkills.map(label).join(' · '))}은(는) 무기 스킬입니다. 무기 또는 무기 슬롯 프리셋을 선택해야 무기 스킬과 장식품을 계산할 수 있습니다.</p></div>`;$('#weapon-select').focus();return}$('#result-count').textContent='계산 중…';$('#results').innerHTML='<div class="empty-state"><span class="empty-icon">✦</span><strong>장비 조합을 계산하고 있습니다</strong></div>';setTimeout(computeSearch,20)}
  function computeSearch(){const pools=[];for(const part of PARTS){if(state.pinned[part]){pools.push([state.pinned[part]]);continue}const all=byPart[part].filter(a=>(state.rank==='all'||a.rank===state.rank)&&!isExcludedArmor(a));const scored=all.slice().sort((a,b)=>armorScore(b,state.targets)-armorScore(a,state.targets));const defense=all.slice().sort((a,b)=>b.defense-a.defense).slice(0,4);pools.push([...new Set([...scored.slice(0,25),...defense].map(a=>a.id))])}if(pools.some(pool=>!pool.length)){state.results=[];renderResults();toast('제외 조건 때문에 선택 가능한 방어구가 없습니다');return}let beam=[[]];for(const pool of pools){const next=[];for(const path of beam)for(const id of pool)next.push([...path,id]);next.sort((a,b)=>partialScore(b,state.targets)-partialScore(a,state.targets));beam=next.slice(0,420)}let found=[];for(const path of beam){const armor=Object.fromEntries(PARTS.map((p,i)=>[p,path[i]]));const plan=allocate(armor,state.weaponId,state.charmId,state.targets,state.gogma);if(plan.eval.defense<state.minDefense)continue;const regularMissing=Object.entries(state.targets).reduce((n,[s,want])=>n+Math.max(0,want-(plan.eval.skills[s]||0)),0);const selectedBonuses=isArtianR8(state.weaponId)&&state.gogma?.enabled?[state.gogma.set,state.gogma.group].filter(Boolean):[];const missing=regularMissing+selectedBonuses.filter(name=>!plan.eval.bonuses.some(b=>b.name===name&&b.active)).length;const used=Object.values(plan.decos).flat().filter(Boolean).length;const free=availableSlots(armor,state.weaponId).length-used;found.push({armor,decos:plan.decos,eval:plan.eval,missing,free})}found.sort((a,b)=>a.missing-b.missing||(isArtianR8(state.weaponId)&&state.gogma?.enabled?b.eval.bonuses.filter(x=>x.weaponBonus&&x.active).length-a.eval.bonuses.filter(x=>x.weaponBonus&&x.active).length:0)||b.free-a.free||b.eval.defense-a.eval.defense);const complete=found.filter(r=>r.missing===0);state.results=complete.length?complete:found;state.resultPage=1;renderResults();if(!complete.length&&found.length)toast('목표를 모두 만족하는 후보가 없어 가까운 조합을 표시합니다')}
  function renderResults(){const root=$('#results');const hasTarget=Object.keys(state.targets).length||isArtianR8(state.weaponId)&&state.gogma?.enabled&&(state.gogma.set||state.gogma.group);if(!state.results.length){$('#result-count').textContent=hasTarget?'결과 없음':'조건을 설정해 주세요';root.innerHTML=`<div class="empty-state"><span class="empty-icon">✦</span><strong>${hasTarget?'검색된 세트가 없습니다':'원하는 스킬로 조합을 찾아보세요'}</strong><p>${hasTarget?'방어구 고정이나 최소 방어력 조건을 낮춰 다시 검색해 보세요.':'왼쪽에서 스킬을 선택하고 목표 레벨을 설정한 뒤 조합 검색을 누르세요.'}</p></div>`;return}$('#result-count').textContent=`${state.results.length}개 후보 · ${state.results[0].missing?'일부 목표 미달':'목표 충족'}`;const pageSize=12,pageCount=Math.ceil(state.results.length/pageSize);state.resultPage=Math.min(Math.max(1,state.resultPage),pageCount);const first=(state.resultPage-1)*pageSize;root.innerHTML=state.results.slice(first,first+pageSize).map((r,i)=>{const gear=PARTS.map(p=>{const a=armorById.get(r.armor[p]);return `<div class="gear-cell"><small>${PART_KO[p]}</small><strong title="${esc(a?.name||'')}">${esc(a?.name||'없음')}</strong><div class="slot-dots">${slotText(a?.slots)}</div></div>`}).join('');const skillPills=Object.entries(state.targets).map(([s,want])=>{const actual=r.eval.skills[s]||0;return `<span class="skill-pill ${actual>=want?'target':'missing'}" data-tooltip="${esc(skillTooltip(s))}" tabindex="0">${esc(label(s))} ${actual}/${skillMax(s)}${actual>=want?'':' · 미충족'}</span>`}).join('');const extra=Object.entries(r.eval.skills).filter(([s,v])=>!state.targets[s]&&v>0).slice(0,8).map(([s,v])=>`<span data-tooltip="${esc(skillTooltip(s))}" tabindex="0">${esc(label(s))} Lv${v}/${skillMax(s)}</span>`).join(' · ');const bonuses=r.eval.bonuses.filter(b=>b.active).map(b=>`<span data-tooltip="${esc(bonusTooltip(b))}" tabindex="0">${esc(bonusLabel(b.name))} ${b.count}${b.weaponBonus?'개 장비(무기 포함)':'부위'}</span>`).join(' · ');return `<article class="result-card"><div class="result-top"><span class="result-index">SET ${String(i+1).padStart(2,'0')}</span><h3>${r.missing?'근접 조합':'조건 충족 조합'}</h3><div class="result-stats"><span>기본 방어력 <b>${r.eval.defense}</b></span><span>빈 슬롯 <b>${r.free}</b></span></div></div><div class="result-body"><div class="gear-grid">${gear}<div class="gear-cell"><small>호석 / 무기</small><strong>${esc(charmById.get(state.charmId)?.name||'호석 없음')}</strong><div class="slot-dots">${esc(weaponById.get(state.weaponId)?.name||'무기 없음')}${isArtianR8(state.weaponId)&&state.gogma?.enabled?' · 거극 아티어':''}</div></div></div>${skillPills?`<div class="result-skill-label">요청한 스킬 · 붉은색은 미충족</div><div class="result-skills">${skillPills}</div>`:''}<div class="result-extra">장식품 ${Object.values(r.decos).flat().filter(Boolean).map(x=>esc(decoById.get(x)?.name||x)).join(' · ')||'없음'}${extra?`<br>추가 스킬 ${extra}`:''}${bonuses?`<br>세트 효과 ${bonuses}`:''}</div></div><div class="result-actions"><button class="outline-button" data-result="${first+i}">내 세트에서 편집 ↗</button></div></article>`}).join('')+(pageCount>1?`<div class="pagination result-pagination">${state.resultPage>1?`<button data-result-page="${state.resultPage-1}" aria-label="이전 결과 페이지">‹</button>`:''}${Array.from({length:Math.min(5,pageCount)},(_,i)=>Math.max(1,Math.min(state.resultPage-2,pageCount-4))+i).map(n=>`<button data-result-page="${n}" class="${n===state.resultPage?'active':''}">${n}</button>`).join('')}${state.resultPage<pageCount?`<button data-result-page="${state.resultPage+1}" aria-label="다음 결과 페이지">›</button>`:''}</div>`:'')}

  function setupBuilder(){
    $('#builder-slots').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const {action,part,index}=b.dataset;if(action==='pick'){openPicker(part)}else if(action==='clear'){if(part==='weapon'){build.weaponId=null;build.gogma={enabled:false,set:null,group:null}}else if(part==='charm')build.charmId=null;else build.armor[part]=null;build.decos[part]=[];renderBuilder()}else if(action==='deco'){openPicker('deco',part,Number(index))}});
    $('#builder-gogma-options').addEventListener('change',e=>{const key=e.target.dataset.gogma;if(!key)return;build.gogma ||= {enabled:false,set:null,group:null};build.gogma[key]=key==='enabled'?e.target.checked:e.target.value||null;renderGogmaOptions($('#builder-gogma-options'),build.weaponId,build.gogma);renderSummary()});
    $('#preview-build').addEventListener('click',()=>openBuildOverview(build));
    $('#build-overview-modal').addEventListener('click',e=>{if(e.target.closest('[data-close-overview]'))closeBuildOverview()});
    $('#copy-overview-image').addEventListener('click',()=>exportOverviewImage('copy'));
    $('#save-overview-image').addEventListener('click',()=>exportOverviewImage('save'));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#build-overview-modal').hidden)closeBuildOverview()});
    $('#new-build').addEventListener('click',()=>{build=blank();renderBuilder();toast('새 세트를 시작했습니다')});
    $('#save-build').addEventListener('click',saveBuild);
    $('#build-name').addEventListener('input',e=>build.name=e.target.value);
    $('#saved-builds').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const i=saved.findIndex(x=>x.id===b.dataset.id);if(i<0)return;if(b.dataset.action==='preview'){openBuildOverview(saved[i])}else if(b.dataset.action==='load'){build=structuredClone(saved[i]);renderBuilder();window.scrollTo({top:0,behavior:'smooth'});toast('세트를 불러왔습니다')}else if(b.dataset.action==='delete'){if(!confirm('이 세트를 삭제할까요?'))return;saved.splice(i,1);persist();renderSaved();toast('세트를 삭제했습니다')}});
    $('#export-builds').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({app:'HuntersForgeWilds',version:1,builds:saved},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='mhwilds-saved-builds.json';a.click();URL.revokeObjectURL(url)});
    $('#import-builds').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const json=JSON.parse(await file.text());if(!Array.isArray(json.builds))throw Error('형식 오류');let count=0;for(const item of json.builds){if(!item||typeof item.name!=='string'||!item.armor)continue;saved.push({...blank(),...item,id:crypto.randomUUID()});count++}persist();renderSaved();toast(`${count}개 세트를 가져왔습니다`)}catch{toast('올바른 세트 JSON 파일이 아닙니다')}e.target.value=''});
    renderBuilder()
  }
  function slotsForPart(part){if(part==='weapon')return weaponById.get(build.weaponId)?.slots||[];return armorById.get(build.armor[part])?.slots||[]}
  function buildCombatStats(e,weaponId){
    const weapon=weaponById.get(weaponId),level=name=>e.skills[name]||0;
    const attackBoost=[null,'기초 공격력 +3','기초 공격력 +5','기초 공격력 +7','기초 공격력 +2% · 추가 +8','기초 공격력 +4% · 추가 +9'][Math.min(level('Attack Boost'),5)];
    const defenseBoost=[null,[0,5],[0,10],[.05,10],[.05,20],[.08,20],[.08,35],[.10,35]][Math.min(level('Defense Boost'),7)];
    const defense=defenseBoost?Math.floor(e.defense*(1+defenseBoost[0]))+defenseBoost[1]:e.defense;
    const resistanceBonus=level('Defense Boost')>=6?5:level('Defense Boost')>=4?3:0;
    const conditions=[];
    const conditional={attack:0,attackPercent:0,affinity:0};
    const addCondition=(text,attack=0,affinity=0,attackPercent=0)=>{conditions.push(text);conditional.attack+=attack;conditional.affinity+=affinity;conditional.attackPercent+=attackPercent};
    if(level('Agitator')){const attack=level('Agitator')*4,affinity=[0,3,5,7,10,15][level('Agitator')];addCondition(`도전자 · 분노 시 공격 +${attack}, 회심 +${affinity}%`,attack,affinity)}
    if(level('Weakness Exploit')){const weak=[0,5,10,15,20,30][level('Weakness Exploit')],wound=[0,3,5,10,15,20][level('Weakness Exploit')];addCondition(`약점 특효 · 약점 회심 +${weak}% (상처 추가 +${wound}%)`,0,weak+wound)}
    if(level('Maximum Might')){const affinity=level('Maximum Might')*10;addCondition(`혼신 · 발동 시 회심 +${affinity}%`,0,affinity)}
    if(level('Latent Power')){const affinity=level('Latent Power')*10;addCondition(`힘의 해방 · 발동 시 회심 +${affinity}%`,0,affinity)}
    if(level('Resentment')){const attack=level('Resentment')*5;addCondition(`앙심 · 발동 시 공격 +${attack}`,attack)}
    if(level('Peak Performance')){const attack=[0,3,6,10,15,20][level('Peak Performance')];addCondition(`완전 충전 · 발동 시 공격 +${attack}`,attack)}
    if(level('Foray')){const attack=[0,6,8,10,12,15][level('Foray')],affinity=[0,0,5,10,15,20][level('Foray')];addCondition(`공세 · 독/마비 중 공격 +${attack}${affinity?`, 회심 +${affinity}%`:''}`,attack,affinity)}
    if(level('Antivirus')){const affinity=[0,3,6,10][level('Antivirus')];addCondition(`무아지경 · 광룡 바이러스 극복 후 회심 +${affinity}%`,0,affinity)}
    if(level('Critical Draw')){const affinity=[0,50,75,100][level('Critical Draw')];addCondition(`발도술【기】 · 발도 공격 회심 +${affinity}%`,0,affinity)}
    if(level('Adrenaline Rush')){const attack=[0,10,15,20,25,30][level('Adrenaline Rush')];addCondition(`교격 · 회피 성공 후 공격 +${attack}`,attack)}
    if(level('Counterstrike')){const attack=[0,10,15,25][level('Counterstrike')];addCondition(`역습 · 발동 시 공격 +${attack}`,attack)}
    if(level('Ambush')){const percent=level('Ambush')*5;addCondition(`급습 · 발동 시 공격 +${percent}%`,0,0,percent)}
    if(level('Offensive Guard')){const percent=level('Offensive Guard')*5;addCondition(`공격적인 방어 · 발동 시 공격 +${percent}%`,0,0,percent)}
    if(level('Heroics')>=2){const percent=[0,0,5,5,10,30][level('Heroics')];addCondition(`재난대처능력 · 발동 시 공격 +${percent}%`,0,0,percent)}
    return {attack:weapon?.attack||0,attackBoost,affinity:(weapon?.affinity||0)+Math.min(level('Critical Eye'),5)*4,weaponAffinity:weapon?.affinity||0,defense,res:e.res.map(value=>value+resistanceBonus),conditions,conditional};
  }
  function renderBuilder(){const weapon=weaponById.get(build.weaponId),charm=charmById.get(build.charmId);const rows=['weapon',...PARTS,'charm'].map(part=>{const item=part==='weapon'?weapon:part==='charm'?charm:armorById.get(build.armor[part]);const slots=slotsForPart(part);const skills=Object.entries(item?.skills||{}).map(([s,n])=>`${label(s)} Lv${n}`).join(' · ');const decoHtml=slots.map((size,i)=>{const id=build.decos[part]?.[i],d=decoById.get(id);return `<button class="outline-button" data-action="deco" data-part="${part}" data-index="${i}">◇${size} ${esc(d?.name||'장식품 선택')}</button>`}).join('');return `<div class="builder-slot"><div class="builder-slot-top"><span class="slot-part">${PART_KO[part]}</span><button class="slot-choice ${item?'':'placeholder'}" data-action="pick" data-part="${part}">${esc(item?.name||`${PART_KO[part]} 선택 +`)}</button>${item?`<button class="slot-clear" data-action="clear" data-part="${part}" aria-label="${PART_KO[part]} 제거">×</button>`:''}</div>${item?`<div class="builder-slot-meta">${esc(skills||'고유 스킬 없음')}${part!=='charm'?` · ${slotText(slots)}`:''}</div>`:''}${decoHtml?`<div class="builder-decos">${decoHtml}</div>`:''}</div>`}).join('');$('#builder-slots').innerHTML=rows;renderGogmaOptions($('#builder-gogma-options'),build.weaponId,build.gogma);$('#build-name').value=build.name||'';$('#build-status').textContent=build.id?'저장됨':'편집 중';renderSummary();renderSaved()}
  function renderSummary(){const e=evaluate(build.armor,build.weaponId,build.charmId,build.decos,build.gogma),stat=buildCombatStats(e,build.weaponId);$('#builder-stats').innerHTML=`<div class="combat-stat-grid"><div><small>무기 공격력</small><strong>${build.weaponId?stat.attack.toLocaleString():'—'}</strong></div><div><small>회심률 · 상시</small><strong>${stat.affinity}%</strong></div><div><small>방어력 · 방어 스킬 포함</small><strong>${stat.defense}</strong></div></div>${stat.attackBoost?`<p class="combat-stat-note">공격 스킬 Lv${e.skills['Attack Boost']}: ${stat.attackBoost} <span>무기 표시 공격력에 별도 적용</span></p>`:''}${stat.weaponAffinity!==stat.affinity?`<p class="combat-stat-note">회심률: 무기 ${stat.weaponAffinity}% + 간파 ${stat.affinity-stat.weaponAffinity}%</p>`:''}<div class="res-grid">${['불','물','번개','얼음','용'].map((x,i)=>`<div><small>${x}</small>${stat.res[i]>0?'+':''}${stat.res[i]}</div>`).join('')}</div>${stat.conditions.length?`<details class="combat-conditions"><summary>조건부 공격·회심 효과 ${stat.conditions.length}개</summary><div class="combat-condition-total"><strong>전부 발동 시</strong><span>회심 +${stat.conditional.affinity}% · 상시 포함 ${stat.affinity+stat.conditional.affinity}%</span><span>공격력 +${stat.conditional.attack}${stat.conditional.attackPercent?` · 공격력 +${stat.conditional.attackPercent}%`:''}</span></div>${stat.conditions.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}<p class="combat-stat-footnote">방어구 기본 방어력 기준 · 조건부 합계는 이론상 동시 발동 값이며 공격 스킬과 별도</p>`;const skills=Object.entries(e.skills).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]||label(a[0]).localeCompare(label(b[0])));$('#builder-skills').innerHTML=skills.length?skills.map(([s,v])=>`<div class="summary-skill" data-tooltip="${esc(skillTooltip(s))}" tabindex="0"><span>${esc(label(s))}</span><span>Lv ${v} / ${skillMax(s)}</span></div>`).join(''):'<p class="muted">장비를 선택하면 스킬이 표시됩니다.</p>';$('#builder-bonuses').innerHTML=e.bonuses.length?e.bonuses.map(b=>`<p class="summary-bonus ${b.active?'active':''}" data-tooltip="${esc(bonusTooltip(b))}" tabindex="0">${esc(bonusLabel(b.name))} · ${b.count}/${b.thresholds[0]||3}${b.weaponBonus?'개 장비(무기 포함)':'부위'} ${b.active?'— 효과 발동':''}</p>`).join(''):'<p class="muted">세트 / 그룹 스킬 없음</p>'}
  function openBuildOverview(item){
    const modal=$('#build-overview-modal');
    modal.dataset.imageName=item.name?.trim()||'이름 없는 세트';
    const result=evaluate(item.armor||{},item.weaponId,item.charmId,item.decos||{},item.gogma);
    const stat=buildCombatStats(result,item.weaponId);
    const parts=['weapon',...PARTS,'charm'];
    const gear=parts.map(part=>{
      const equipment=part==='weapon'?weaponById.get(item.weaponId):part==='charm'?charmById.get(item.charmId):armorById.get(item.armor?.[part]);
      const slots=part==='weapon'?equipment?.slots||[]:part==='charm'?[]:equipment?.slots||[];
      const decorations=slots.map((size,index)=>{
        const deco=decoById.get(item.decos?.[part]?.[index]);
        return '<span class="overview-deco">◇'+size+' '+esc(deco?.name||'빈 슬롯')+'</span>';
      }).join('');
      const ownSkills=Object.entries(equipment?.skills||{}).map(([name,level])=>esc(label(name))+' Lv'+level).join(' · ');
      const gogmaEffects=part==='weapon'&&isArtianR8(item.weaponId)&&item.gogma?.enabled?['거극 아티어',item.gogma.set&&bonusLabel(item.gogma.set),item.gogma.group&&bonusLabel(item.gogma.group)].filter(Boolean).join(' · '):'';
      return '<div class="overview-gear-row"><span class="overview-part">'+PART_KO[part]+'</span><div class="overview-gear-detail"><strong>'+esc(equipment?.name||'미선택')+'</strong><small>'+esc(ownSkills||'고유 스킬 없음')+'</small>'+(gogmaEffects?'<small class="overview-gogma">'+esc(gogmaEffects)+'</small>':'')+(decorations?'<div class="overview-decos">'+decorations+'</div>':'')+'</div></div>';
    }).join('');
    const skills=Object.entries(result.skills).filter(([,level])=>level>0).sort((a,b)=>b[1]-a[1]||label(a[0]).localeCompare(label(b[0]),'ko')).map(([name,level])=>
      '<div class="overview-skill"><span>'+esc(label(name))+'</span><b>'+level+'/'+skillMax(name)+'</b></div>'
    ).join('')||'<p class="overview-empty">발동 스킬 없음</p>';
    const bonuses=result.bonuses.map(b=>'<div class="overview-bonus '+(b.active?'active':'')+'"><span>'+esc(bonusLabel(b.name))+(b.weaponBonus?' · 무기 포함':'')+'</span><b>'+b.count+'/'+(b.thresholds[0]||3)+'</b></div>').join('')||'<p class="overview-empty">세트 / 그룹 효과 없음</p>';
    const conditional=stat.conditions.length?'<section class="overview-conditional"><h3>조건부 공격 · 회심 효과</h3><div class="overview-conditional-total"><strong>전부 발동 시</strong><span>회심률 '+(stat.affinity+stat.conditional.affinity)+'% <small>(조건부 +'+stat.conditional.affinity+'%)</small></span><span>공격력 +'+stat.conditional.attack+(stat.conditional.attackPercent?' · 공격력 +'+stat.conditional.attackPercent+'%':'')+'</span></div><div class="overview-conditional-list">'+stat.conditions.map(text=>'<span>'+esc(text)+'</span>').join('')+'</div><p>조건부 합계는 이론상 동시 발동 값이며 공격 스킬의 상시 보정과 별도입니다.</p></section>':'';
    const resist=['불','물','번개','얼음','용'].map((name,index)=>'<span>'+name+' '+(result.res[index]>0?'+':'')+result.res[index]+'</span>').join('');
    $('#build-overview-card').innerHTML=
      '<div class="overview-header"><div><small>HUNTER’S FORGE · SET OVERVIEW</small><h2>'+esc(item.name?.trim()||'이름 없는 세트')+'</h2></div><div class="overview-defense"><span>기본 방어력</span><strong>'+result.defense+'</strong></div></div>'+
      '<div class="overview-resists">'+resist+'</div>'+
      '<div class="overview-columns"><section><h3>장비 · 장식품</h3><div class="overview-gear">'+gear+'</div></section><section><h3>발동 스킬</h3><div class="overview-skills">'+skills+'</div><h3>세트 · 그룹 효과</h3><div class="overview-bonuses">'+bonuses+'</div></section></div>'+conditional;
    modal.hidden=false;
    modal.querySelector('[data-close-overview]').focus();
  }
  function closeBuildOverview(){$('#build-overview-modal').hidden=true}
  async function overviewImageBlob(){
    const card=$('#build-overview-card');
    await document.fonts?.ready;
    if(!window.html2canvas)throw new Error('이미지 캡처 기능을 불러오지 못했습니다');
    const canvas=await window.html2canvas(card,{backgroundColor:'#192629',scale:2,useCORS:true,logging:false,scrollY:-window.scrollY});
    return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG 변환에 실패했습니다')),'image/png'));
  }
  async function exportOverviewImage(action){
    const button=$(action==='copy'?'#copy-overview-image':'#save-overview-image');
    button.disabled=true;
    try{
      const blob=await overviewImageBlob();
      if(action==='copy'){
        if(!navigator.clipboard?.write||!window.ClipboardItem)throw new Error('이 브라우저에서는 이미지 클립보드를 사용할 수 없습니다. PNG 저장을 이용해 주세요.');
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
        toast('세트 요약 이미지를 클립보드에 복사했습니다');
      }else{
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;link.download=(($('#build-overview-modal').dataset.imageName||'세트 요약').replace(/[\\/:*?"<>|]/g,'_'))+'.png';
        document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
        toast('세트 요약 PNG를 저장했습니다');
      }
    }catch(error){console.error(error);toast(error.message||'이미지 생성에 실패했습니다')}
    finally{button.disabled=false}
  }
  function persist(){localStorage.setItem(storageKey,JSON.stringify(saved))}
  function saveBuild(){build.name=$('#build-name').value.trim();if(!build.name){toast('세트 이름을 입력해 주세요');$('#build-name').focus();return}if(!Object.values(build.armor).some(Boolean)&&!build.weaponId){toast('장비를 한 개 이상 선택해 주세요');return}if(!build.id)build.id=crypto.randomUUID();const copy=structuredClone(build);const i=saved.findIndex(x=>x.id===build.id);if(i>=0)saved[i]=copy;else saved.unshift(copy);persist();renderBuilder();toast('세트를 저장했습니다')}
  function renderSaved(){$('#saved-count').textContent=`${saved.length}개`;$('#saved-builds').innerHTML=saved.length?saved.map(item=>{const count=Object.values(item.armor||{}).filter(Boolean).length;return `<div class="saved-item"><div class="saved-item-info"><strong>${esc(item.name)}</strong><small>방어구 ${count}/5 · ${esc(weaponById.get(item.weaponId)?.name||'무기 없음')}${isArtianR8(item.weaponId)&&item.gogma?.enabled?' · 거극 아티어':''}</small></div><button data-action="preview" data-id="${esc(item.id)}">요약보기</button><button data-action="load" data-id="${esc(item.id)}">불러오기</button><button class="danger" data-action="delete" data-id="${esc(item.id)}">삭제</button></div>`}).join(''):'<p class="muted">저장된 세트가 없습니다.</p>'}

  function openPicker(kind,part=null,index=null){state.picker={kind,part,index};$('#picker-modal').hidden=false;$('#picker-title').textContent=kind==='deco'?`${PART_KO[part]} 장식품 선택`:`${PART_KO[kind]} 선택`;$('#picker-query').value='';renderPicker();$('#picker-query').focus()}
  function closePicker(){$('#picker-modal').hidden=true;state.picker=null}
  function renderPicker(){const {kind,part,index}=state.picker||{};if(!kind)return;const query=$('#picker-query').value.trim().toLocaleLowerCase();let items=[];if(kind==='weapon')items=[...slotTemplates,...db.weapons];else if(kind==='charm')items=db.charms;else if(kind==='deco'){const size=slotsForPart(part)[index];items=db.decorations.filter(d=>d.type===(part==='weapon'?'weapon':'armor')&&d.slot<=size)}else items=byPart[kind];if(query)items=items.filter(x=>(searchable(x.name,query)||searchable(x.enName||'',query)||(kind==='weapon'&&weaponMatches(x,query)))||Object.keys(x.skills||{}).some(s=>searchable(s,query)));items=items.slice(0,120);$('#picker-list').innerHTML=`<button class="picker-item" data-pick=""><strong>선택 안 함</strong></button>`+items.map(x=>`<button class="picker-item" data-pick="${esc(x.id)}"><strong>${esc(kind==='weapon'?weaponLabel(x):x.name)}</strong><small>${x.type&&kind==='weapon'?esc(WEAPON_KO[x.type]||x.type)+' · ':''}${x.rarity?`희귀도 ${x.rarity} · `:''}${x.slot?`◇${x.slot} · `:''}${Object.entries(x.skills||{}).map(([s,v])=>`${esc(label(s))} Lv${v}`).join(' · ')||slotText(x.slots)}</small></button>`).join('')+(items.length===120?'<p class="muted" style="padding:10px">더 구체적인 이름이나 스킬로 검색해 주세요.</p>':'')}
  function setupPicker(){$('#picker-query').addEventListener('input',renderPicker);$('#picker-modal').addEventListener('click',e=>{if(e.target.closest('[data-close-picker]'))closePicker();const b=e.target.closest('[data-pick]');if(!b)return;const {kind,part,index}=state.picker,id=b.dataset.pick||null;if(kind==='weapon'){if(build.weaponId!==id)build.gogma={enabled:false,set:null,group:null};build.weaponId=id;build.decos.weapon=[]}else if(kind==='charm')build.charmId=id;else if(kind==='deco'){build.decos[part] ||= [];build.decos[part][index]=id}else{build.armor[kind]=id;build.decos[kind]=[]}closePicker();renderBuilder()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#picker-modal').hidden)closePicker()})}

  function setupDatabase(){$('#data-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-kind]');if(!b)return;state.dataKind=b.dataset.kind;state.dataPage=1;document.querySelectorAll('#data-tabs button').forEach(x=>x.classList.toggle('active',x===b));$('#data-part').hidden=state.dataKind!=='armor';renderDatabase()});$('#data-query').addEventListener('input',e=>{state.dataQuery=e.target.value.trim();state.dataPage=1;renderDatabase()});$('#data-part').addEventListener('change',e=>{state.dataPart=e.target.value;state.dataPage=1;renderDatabase()});$('#data-pagination').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(!b)return;state.dataPage=Number(b.dataset.page);renderDatabase();$('#data-list').scrollIntoView({behavior:'smooth',block:'start'})});renderDatabase()}
  function renderDatabase(){const kind=state.dataKind,q=state.dataQuery;let items=kind==='armor'?db.armor:kind==='deco'?db.decorations:Object.entries(db.skills).map(([name,meta])=>({name,...meta}));if(kind==='armor'&&state.dataPart!=='all')items=items.filter(x=>x.part===state.dataPart);if(q)items=items.filter(x=>(searchable(x.name,q)||searchable(x.enName||'',q))||Object.keys(x.skills||{}).some(s=>searchable(s,q)));items.sort((a,b)=>kind==='armor'?(b.rarity-a.rarity||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));$('#data-count').textContent=`${items.length.toLocaleString()}개 항목`;const pageCount=Math.max(1,Math.ceil(items.length/24));state.dataPage=Math.min(state.dataPage,pageCount);const page=items.slice((state.dataPage-1)*24,state.dataPage*24);$('#data-list').innerHTML=page.length?page.map(x=>{const title=kind==='skill'?label(x.name):x.name;const meta=kind==='armor'?`${PART_KO[x.part]} · ${x.rank==='high'?'상위':'하위'} · 희귀도 ${x.rarity}`:kind==='deco'?`${x.type==='weapon'?'무기':'방어구'} 장식품 · ◇${x.slot}`:`${x.type==='weapon'?'무기':'방어구'} 스킬 · 최대 Lv${x.levels?.length||1}`;const skillText=kind==='skill'?x.description:Object.entries(x.skills||{}).map(([s,v])=>`${label(s)} Lv${v}`).join(' · ');return `<article class="data-card"><div class="data-card-top"><h3>${esc(title)}</h3><small>${esc(meta)}</small></div>${kind==='skill'&&SKILL_KO[x.name]?`<p>${esc(x.name)}</p>`:''}<p>${esc(skillText||'스킬 없음')}</p>${kind==='armor'?`<p>방어력 ${x.defense} · ${slotText(x.slots)}${x.setSkills?.length?` · 세트 ${esc(x.setSkills.join(', '))}`:''}</p>`:''}</article>`}).join(''):'<div class="empty-state">검색 결과가 없습니다.</div>';const start=Math.max(1,state.dataPage-2),end=Math.min(pageCount,start+4);$('#data-pagination').innerHTML=(state.dataPage>1?`<button data-page="${state.dataPage-1}" aria-label="이전 페이지">‹</button>`:'')+Array.from({length:end-start+1},(_,i)=>start+i).map(n=>`<button class="${n===state.dataPage?'active':''}" data-page="${n}">${n}</button>`).join('')+(state.dataPage<pageCount?`<button data-page="${state.dataPage+1}" aria-label="다음 페이지">›</button>`:'')}

  function showLocalizationStatus(counts) {
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    $('#ko-name-status').textContent = total ? `한글 장비명 ${total.toLocaleString()}개 적용` : '한글 장비명을 불러오지 못했습니다';
  }
  function refreshLocalizedViews(counts) {
    showLocalizationStatus(counts);
    refreshWeapons();renderPinned();renderExcludedSummary();renderResults();renderBuilder();renderDatabase();
    if (state.picker) renderPicker();
    if (!$('#exclude-modal').hidden) renderExcludePicker();
  }
  function setupTooltips(){
    const tip=$('#info-tooltip');
    let active=null;
    function hide(){active=null;tip.hidden=true}
    function show(target){
      active=target;
      tip.textContent=target.dataset.tooltip;
      tip.hidden=false;
      const rect=target.getBoundingClientRect();
      const width=tip.offsetWidth,height=tip.offsetHeight;
      tip.style.left=`${Math.max(10,Math.min(rect.left,window.innerWidth-width-10))}px`;
      tip.style.top=`${rect.bottom+10+height>window.innerHeight?Math.max(10,rect.top-height-10):rect.bottom+10}px`;
    }
    document.addEventListener('pointerover',e=>{const target=e.target.closest?.('[data-tooltip]');if(target&&target!==active)show(target)});
    document.addEventListener('pointerout',e=>{if(active&&(e.target===active||active.contains(e.target))&&!active.contains(e.relatedTarget))hide()});
    document.addEventListener('focusin',e=>{const target=e.target.closest?.('[data-tooltip]');if(target)show(target)});
    document.addEventListener('focusout',e=>{if(active&&(e.target===active||active.contains(e.target)))hide()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
    window.addEventListener('scroll',hide,{passive:true});
  }
  setupTooltips();
  setupSearch();setupBuilder();setupPicker();setupDatabase();
  if (window.WILDS_KO_NAMES) {
    showLocalizationStatus(localizedCounts);
    window.WILDS_KO_NAMES.refresh(db, refreshLocalizedViews).catch(() => showLocalizationStatus(localizedCounts));
  }
})();
