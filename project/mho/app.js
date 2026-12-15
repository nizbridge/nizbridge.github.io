const W=DATA.weapons,S=DATA.skills,L=DATA.localization,REF=DATA.skillReferences;
function weaponSkills(w){
  return S.filter(s=>w.skillLinks.some(link=>link.split('/').at(-1)===s.slug)&&w.rows.some(r=>r[6].includes(s.name)));
}
function sourceReferences(skill){
  const refs=REF?.skills[skill.slug]||[];
  if(!refs.length)return '';
  const current=Math.max(...skill.levels.map(r=>Number(r[0].replace(/\D/g,''))));
  return '<div class="source-refs"><b>다른 DB에서 같은 영문명 찾아보기</b><p class="muted">현재 도감: 최대 Lv '+current+' · 아래 레벨은 각 출처의 수록 범위이며 현재 장비에 적용된다는 뜻은 아닙니다.</p>'+refs.map(r=>{
    const source=REF.sources[r.source];
    return '<p><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(source.name)+' ↗</a> · '+(r.maxLevel?'수록 최대 Lv '+r.maxLevel:'레벨표 미수록')+(r.maxLevel&&r.maxLevel!==current?' <span class="badge">수록 레벨 차이</span>':'')+'<small>'+esc(source.basis)+'</small></p>';
  }).join('')+'</div>';
}
function weaponSkillDetails(w){
  const skills=weaponSkills(w);
  const external='<p><a href="'+esc(REF.equipmentUrl)+'" target="_blank" rel="noopener">gacha.gg · 장비 목록에서 영문명으로 대조 ↗</a></p>';
  if(!skills.length)return '<div class="hint"><b>부착 스킬 미확인</b><p>현재 수록 단계의 원문은 —입니다. 추가 조사에서도 이 무기에 붙는 별도 스킬을 확정하지 못했습니다. 실제로 스킬이 없다는 뜻은 아닙니다.</p></div>'+external;
  return skills.map(skill=>{
    const r=last(w),level=Number(r[6].match(/Lv(\d+)/)?.[1]||0);
    const effect=skill.levels.find(row=>Number(row[0].replace(/\D/g,''))===level);
    const summary=skill.slug==='guild-might-weapon'?'모험가 랭크에 따라 장비 희귀도가 성장하는 지급 장비 스킬입니다. 공격력 증가 배율이나 모험가 랭크 조건값은 이 자료에 없습니다.':skill.summary;
    const currentEffect=skill.slug==='guild-might-weapon'?'해당 모험가 랭크에 도달하면 이 장비가 희귀도 '+level+'로 성장합니다.':effect?.[1]||'현재 단계의 효과를 확인하지 못했습니다.';
    return '<div class="weapon-skill-info"><span class="badge">부착 표기 확인 · Lv '+level+'</span><h3>'+esc(skill.ko)+'</h3><div class="en">'+esc(skill.name)+'</div><p>'+esc(summary)+'</p><p><b>이 무기의 마지막 수록 단계:</b> '+esc(currentEffect)+'</p><button class="skill-link" data-skill="'+esc(skill.slug)+'">전체 레벨별 효과와 출처 보기 ↗</button>'+sourceReferences(skill)+'</div>';
  }).join('')+external;
}
function weaponSkillEquipment(skill){
  const equipment=W.filter(w=>weaponSkills(w).some(s=>s.slug===skill.slug));
  if(!equipment.length)return '';
  return '<div class="source-refs"><b>이 스킬의 부착 표기가 있는 무기 · '+equipment.length+'종</b>'+equipment.map(w=>'<p><button class="skill-link" data-skill-weapon="'+esc(w.slug)+'">'+esc(w.ko)+' · '+esc(localSkillText(last(w)[6]))+' ↗</button></p>').join('')+'</div>';
}
function localSkillText(value){
  return value.split(' / ').map(v=>{
    const name=v.replace(/ Lv\d+$/,'');
    const skill=S.find(s=>s.name===name);
    return skill?v.replace(name,skill.ko):v;
  }).join(' / ');
}
function localRows(kind,item){
  const names=L[kind][item.slug].rows;
  return item.rows.map(row=>row.map((value,index)=>{
    if(index===1)return (names[row[0]]?.[1]||value)+' / '+value;
    if(index===(kind==='armor'?3:6))return localSkillText(value);
    return value;
  }));
}
function materialRows(kind,item){
  const names=L[kind][item.slug].materials;
  return item.materials.map(r=>[r[0],r[1]==='Craft'?'생산':'강화',names[r[0]]?.[2]||r[2]]);
}
const E={Water:'물',Fire:'불',Ice:'얼음',Thunder:'번개',Dragon:'용',Poison:'독',Paralyzed:'마비',Paralysis:'마비',Sleep:'수면',Blast:'폭파',Green:'초록',Yellow:'노랑',Blue:'파랑'};
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const tr=s=>{let v=s;for(const [a,b]of Object.entries(E))v=v.replace(new RegExp(a,'g'),b);return v};const last=w=>w.rows.at(-1),etype=w=>last(w)[4].split(' ')[0];
function table(headers,rows){return '<table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td class="'+(i===1?'effect':'num')+'">'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
$('metrics').innerHTML=[[W.length,'대검 · 속성 변형 포함'],[DATA.armor.length,'방어구 부위'],[DATA.armorSets.length,'방어구 세트'],[S.length,'장비 스킬']].map(([n,t])=>'<div class="metric"><b>'+n+'</b><small>'+t+'</small></div>').join('');
[...new Set(W.map(etype))].sort().forEach(e=>{let o=document.createElement('option');o.value=e;o.textContent=e==='—'?'무속성':E[e]||e;$('element').append(o)});
function render(){
  const query=$('q').value.trim().toLowerCase();
  const list=W.filter(w=>[w.ko,w.name,...(w.aliases||[]),...weaponSkills(w).flatMap(s=>[s.ko,s.name,s.summary])].join(' ').toLowerCase().includes(query)&&(!$('wskill').value||($('wskill').value==='known'?weaponSkills(w).length>0:weaponSkills(w).length===0))&&(!$('element').value||etype(w)===$('element').value)&&(!$('family').value||($('family').value==='radiant'?w.radiant:$('family').value==='guild'?w.guild:!w.radiant&&!w.guild)));
  if($('sort').value!=='default'){
    const i={attack:2,affinity:3,rarity:0}[$('sort').value];
    list.sort((a,b)=>parseFloat(last(b)[i])-parseFloat(last(a)[i]));
  }
  $('count').textContent=list.length+' / '+W.length+'개 항목 · 부착 표기 '+list.filter(w=>weaponSkills(w).length).length+'종 / 미확인 '+list.filter(w=>!weaponSkills(w).length).length+'종 · 마지막 수록 단계 기준';
  $('cards').innerHTML=list.map(w=>{
    const r=last(w);
    return '<article class="card equipment-row"><div class="row-name"><span class="badge">R'+w.rows[0][0]+'–'+r[0]+'</span><span class="badge">'+(w.guild?'길드 지급':w.radiant?'융광종':'일반')+'</span><h3>'+esc(w.ko)+'</h3><div class="en">'+esc(w.name)+'</div></div><div class="statrow"><div><small>공격력 · R'+r[0]+'</small><b>'+r[2]+'</b></div><div><small>회심</small><b>'+r[3]+'</b></div></div><div class="row-meta"><div class="elem">'+(r[4]==='—'?'무속성':esc(tr(r[4])))+'</div><small>속성·상태이상 '+(w.unlock?'최초 표기 R'+w.unlock:'표기 없음')+' · 예리도 '+tr(r[5])+'</small><small>무기 스킬: '+esc(r[6]==='—'?'부착 스킬 미확인':localSkillText(r[6]))+'</small></div><button class="open" data-weapon="'+w.slug+'">강화 단계 · 상세 보기 ↗</button></article>';
  }).join('')||'<div class="empty">검색 결과가 없습니다.</div>';
}
function show(slug){
  const w=W.find(w=>w.slug===slug);if(!w)return;
  $('detail').className='detail';
  $('detail').innerHTML='<div class="detailhead"><div><div class="eyebrow">WEAPON DETAIL</div><h2>'+esc(w.ko)+'</h2><div class="en">'+esc(w.name)+'</div></div><button class="close" id="closeDetail">닫기 ×</button></div><p><a href="'+esc(w.url)+'" target="_blank" rel="noopener">무기 원문 상세 ↗</a></p><p><button class="skill-link" data-sim-weapon="'+esc(w.slug)+'">시뮬레이터에 이 무기 넣기 ↗</button></p><h3>무기에 붙는 장비 스킬 · 효과</h3>'+weaponSkillDetails(w)+'<h3>단계별 능력치</h3><div class="tablewrap">'+table(['레어도','무기명 · 한국어 / English','공격력','회심','속성·상태이상','예리도','장비 스킬'],localRows('weapons',w).map(r=>r.map((c,i)=>[4,5].includes(i)?tr(c):c)))+'</div><div class="hint">'+(w.unlock?'속성·상태이상은 이 DB에서 R'+w.unlock+'부터 표기됩니다.':'수록된 단계에 속성·상태이상이 표기되지 않았습니다.')+' 무기명 Ⅰ·Ⅱ와 레어도 R은 다른 구분입니다.</div><details><summary>단계별 제작·강화 소재</summary><p class="muted">단계마다 필요한 소재입니다. 누적 합계가 아닙니다.</p><div class="tablewrap">'+table(['레어도','종류','필요 소재'],materialRows('weapons',w))+'</div></details>';
  $('closeDetail').onclick=()=>$('detail').className='hidden';
  $('detail').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderSkills(){let q=$('sq').value.toLowerCase(),f=$('skillfilter').value;let list=S.filter(s=>(f==='all'||f==='weapon'&&W.some(w=>weaponSkills(w).some(skill=>skill.slug===s.slug))||f==='relevant'&&s.relevant)&&(s.name+' '+s.ko+' '+(s.aliases||[]).join(' ')+' '+s.summary+' '+s.description).toLowerCase().includes(q));$('scount').textContent=list.length+'개 스킬 · 설명을 클릭하면 레벨별 효과가 펼쳐집니다.';$('skillcards').innerHTML=list.map(s=>'<details class="skill"><summary><span class="badge">최대 Lv '+(s.levels.length||'?')+'</span><span class="skillname">'+esc(s.ko)+'</span><span class="en">'+esc(s.name)+'</span></summary><div class="skillbody"><p>'+esc(s.summary)+'</p><p class="muted">'+esc(s.description)+'</p><a href="'+s.url+'" target="_blank" rel="noopener">스킬 원문 ↗</a>'+weaponSkillEquipment(s)+sourceReferences(s)+(s.levels.length?'<div class="tablewrap">'+table(['레벨','효과 · 한국어'],L.skills[s.slug]?.levels||s.levels)+'</div>':'<p class="muted">레벨별 효과표를 수집하지 못했습니다. 원문을 참고하세요.</p>')+'</div></details>').join('')||'<div class="empty">검색 결과가 없습니다.</div>'}
$('sets').innerHTML=table(['세트 스킬','요구 개수','효과'],DATA.sets.map(r=>{const effect=DATA.armorSets.flatMap(s=>s.skills).find(s=>s.name===r[0]);const slug=effect?.url.split('/').at(-1);return L.setSkills[slug]?.row||r}));function selectTab(tab){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});['weapons','armor','simulator','skills','updates','notes'].forEach(id=>$(id).classList.toggle('hidden',id!==tab))} document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>selectTab(b.dataset.tab));['q','element','family','sort','wskill'].forEach(id=>$(id).addEventListener('input',render));['sq','skillfilter'].forEach(id=>$(id).addEventListener('input',renderSkills));$('cards').onclick=e=>{let b=e.target.closest('[data-weapon]');if(b)show(b.dataset.weapon)};render();renderSkills();


// Armor names use Korean DB names; source names remain visible.
const A=DATA.armor, AS=DATA.armorSets;
const PART={head:'머리',chest:'몸통',arms:'팔',waist:'허리',legs:'다리'};
const skillByName=new Map(S.map(s=>[s.name,s]));
const setBySlug=new Map(AS.map(s=>[s.slug,s]));
function translatedSkills(value){
  return value.split(' / ').map(v=>{
    const name=v.replace(/ Lv\d+$/,'');
    const skill=skillByName.get(name);
    return skill?v.replace(name,skill.ko):v;
  }).join(' / ');
}
function armorSearchText(a){
  const set=setBySlug.get(a.set);
  const skills=a.rows.map(r=>r[3]).join(' ');
  return [a.ko,a.name,...(a.aliases||[]),set.ko,set.name,...(set.aliases||[]),skills,...a.rows.map(r=>translatedSkills(r[3])),...set.skills.map(s=>s.name),...L.armorSets[a.set].skills.map(s=>s.name)].join(' ').toLowerCase();
}
const armorSearch=new Map(A.map(a=>[a.slug,armorSearchText(a)]));
AS.forEach(s=>{const o=document.createElement('option');o.value=s.slug;o.textContent=s.ko+' / '+s.name;$('aset').append(o)});
function renderArmor(){
  const q=$('aq').value.trim().toLowerCase();
  const list=A.filter(a=>armorSearch.get(a.slug).includes(q)&&(!$('apart').value||a.part===$('apart').value)&&(!$('aset').value||a.set===$('aset').value)&&(!$('ags').checked||Object.keys(a.skillLinks).some(slug=>S.some(s=>s.slug===slug&&s.relevant))));
  if($('asort').value!=='default')list.sort((a,b)=>Number(last(b)[$('asort').value==='defense'?2:0])-Number(last(a)[$('asort').value==='defense'?2:0]));
  $('acount').textContent=list.length+' / '+A.length+'개 부위 · '+AS.length+'개 세트 · 검색은 모든 수록 단계의 스킬을 포함합니다.';
  $('armorCards').innerHTML=list.map(a=>{
    const r=last(a),set=setBySlug.get(a.set);
    const effects=L.armorSets[a.set].skills;
    return '<article class="card equipment-row"><div class="row-name"><span class="badge">'+PART[a.part]+'</span><span class="badge">R'+a.rows[0][0]+'–'+r[0]+'</span><h3>'+esc(a.ko)+'</h3><div class="en">'+esc(a.name)+'</div></div><div class="statrow"><div><small>방어력 · R'+r[0]+'</small><b>'+esc(r[2])+'</b></div></div><div class="row-meta"><div class="armor-skills">'+esc(translatedSkills(r[3]))+'</div><div class="armor-set">'+esc(set.ko)+'</div><small>세트 스킬: '+esc(set.skills.map((s,i)=>s.parts.includes(a.part)?effects[i].name+' ('+s.pieces+'부위)':'').filter(Boolean).join(' / ')||'표기 없음')+'</small></div><button class="open" data-armor="'+a.slug+'">강화 단계 · 스킬 · 소재 ↗</button></article>';
  }).join('')||'<div class="empty">검색 결과가 없습니다. 검색어나 필터를 바꿔보세요.</div>';
}
function skillButtons(a){
  return Object.entries(a.skillLinks).map(([slug,name])=>{
    const s=S.find(s=>s.slug===slug);
    return s?'<p><button class="skill-link" data-skill="'+esc(slug)+'">'+esc(s.ko)+' · '+esc(name)+' ↗</button></p>':'<p><a href="https://gamewith.ai/monster-hunter-outlanders/en/skills/'+encodeURIComponent(slug)+'" target="_blank" rel="noopener">'+esc(name)+' · 원문 ↗</a><small> (기존 사전 미수록)</small></p>';
  }).join('');
}
function showArmor(slug){
  const a=A.find(a=>a.slug===slug);if(!a)return;
  const set=setBySlug.get(a.set),effects=set.skills.map((s,i)=>({...s,...L.armorSets[a.set].skills[i]})).filter(s=>s.parts.includes(a.part));
  const el=$('armorDetail');el.className='detail';
  el.innerHTML='<div class="detailhead"><div><div class="eyebrow">ARMOR DETAIL / '+PART[a.part]+'</div><h2>'+esc(a.ko)+'</h2><div class="en">'+esc(a.name)+' · '+esc(set.name)+'</div></div><button class="close" id="closeArmor">닫기 ×</button></div><p><a href="'+esc(a.url)+'" target="_blank" rel="noopener">부위 원문 ↗</a> / <a href="'+esc(set.url)+'" target="_blank" rel="noopener">세트 원문 ↗</a></p><p><button class="skill-link" data-sim-armor="'+esc(a.slug)+'">시뮬레이터에 이 방어구 넣기 ↗</button></p><h3>단계별 방어력 · 장비 스킬</h3><div class="tablewrap">'+table(['레어도','방어구명 · 한국어 / English','방어력','장비 스킬'],localRows('armor',a))+'</div><h3>장비 스킬 효과 찾아보기</h3>'+skillButtons(a)+'<h3>세트 스킬</h3>'+effects.map(s=>'<div class="hint"><b>'+esc(s.name)+' · '+s.pieces+'부위</b><p>'+esc(s.effect)+'</p><p>'+esc(s.description)+'</p><small>적용 부위: '+s.parts.map(p=>PART[p]).join(' / ')+'</small><p><a href="'+esc(s.url)+'" target="_blank" rel="noopener">세트 스킬 원문 ↗</a></p></div>').join('')+'<details class="skill"><summary>단계별 제작 · 강화 소재</summary><p class="muted">각 단계에 필요한 소재이며 누적 합계가 아닙니다. 소재명은 한국어 DB 표기를 제공합니다.</p><div class="tablewrap">'+table(['레어도','종류','필요 소재'],materialRows('armor',a))+'</div></details><h3>같은 세트의 다른 부위</h3>'+A.filter(b=>b.set===a.set&&b.slug!==a.slug).map(b=>'<p><button class="skill-link" data-armor="'+b.slug+'">'+esc(b.ko)+' · '+esc(b.name)+' ↗</button></p>').join('');
  $('closeArmor').onclick=()=>{el.className='hidden';const b=$('armorCards').querySelector('[data-armor="'+a.slug+'"]');if(b)b.focus()};
  el.focus({preventScroll:true});el.scrollIntoView({behavior:'smooth',block:'start'});
}
['aq','apart','aset','asort','ags'].forEach(id=>$(id).addEventListener('input',renderArmor));
$('areset').onclick=()=>{['aq','apart','aset'].forEach(id=>$(id).value='');$('asort').value='defense';$('ags').checked=false;$('armorDetail').className='hidden';renderArmor()};
function armorClick(e){
  const a=e.target.closest('[data-armor]');if(a)showArmor(a.dataset.armor);
  const b=e.target.closest('[data-skill]');
  if(b){const skill=S.find(s=>s.slug===b.dataset.skill);$('sq').value=skill.name;$('skillfilter').value='all';renderSkills();selectTab('skills');const detail=$('skillcards').querySelector('details');if(detail){detail.open=true;detail.scrollIntoView({behavior:'smooth',block:'start'})}}
}
$('armorCards').addEventListener('click',armorClick);$('armorDetail').addEventListener('click',armorClick);
renderArmor();

function openEquipmentSkill(slug){
  const skill=S.find(s=>s.slug===slug);if(!skill)return;
  $('sq').value=skill.name;$('skillfilter').value='all';renderSkills();selectTab('skills');
  const detail=$('skillcards').querySelector('details');if(detail){detail.open=true;detail.scrollIntoView({behavior:'smooth',block:'start'})}
}
$('detail').addEventListener('click',e=>{const b=e.target.closest('[data-skill]');if(b)openEquipmentSkill(b.dataset.skill)});
$('skillcards').addEventListener('click',e=>{const b=e.target.closest('[data-skill-weapon]');if(b){selectTab('weapons');show(b.dataset.skillWeapon)}});
