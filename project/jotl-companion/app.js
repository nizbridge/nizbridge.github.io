'use strict';
const KEY = 'jotl-character-journal-v1';
const classes = {
  hatchet: {name:'도끼투척수', en:'Hatchet', symbol:'⚒', description:'멀리서 날리는 날카로운 한 방.', hp:10},
  redguard: {name:'적위병', en:'Red Guard', symbol:'✥', description:'동료를 지키며 전장을 이끄는 방패.', hp:10},
  voidwarden: {name:'공허감시자', en:'Voidwarden', symbol:'☽', description:'어둠의 힘으로 전투의 흐름을 바꾸다.', hp:6},
  demolitionist: {name:'철거전문가', en:'Demolitionist', symbol:'✹', description:'장애물을 부수고 길을 만들어 나가다.', hp:8}
};
const $ = id => document.getElementById(id);
let state = {characters:[], selected:null};
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && Array.isArray(saved.characters)) state = saved;
} catch (_) { /* An invalid saved record leaves a clean sheet. */ }
const itemLabel = id => {
  const item = itemData[id - 1];
  return '#' + String(id).padStart(2, '0') + (item ? ' · ' + item[0] : ' · 이름 확인 필요');
};
function normalize(c) {
  if (!Number.isInteger(c.bonusPerks) || c.bonusPerks < 0) c.bonusPerks = 0;
  if (!Array.isArray(c.selectedItems)) c.selectedItems = [];
  if (!Array.isArray(c.equippedItems)) c.equippedItems = [];
  if (!Array.isArray(c.perkSlots)) c.perkSlots = Array(15).fill(false);
  if (!c.classPerkChoices || typeof c.classPerkChoices !== 'object' || Array.isArray(c.classPerkChoices)) c.classPerkChoices = {};
  for (const [id, options] of Object.entries(classPerks)) {
    if (!Array.isArray(c.classPerkChoices[id])) c.classPerkChoices[id] = options.map(() => 0);
  }
  if (!Array.isArray(c.perkChoices)) c.perkChoices = Array(9).fill(0);
}
function normalizeGroups(data) {
  if (!Array.isArray(data.groups) || !data.groups.length) {
    data.groups = [{id:'default', name:'나의 그룹'}];
  }
  data.groups.forEach(group => {
    if (!Array.isArray(group.monsters)) group.monsters = [];
    if (typeof group.settlementDone !== 'boolean') group.settlementDone = false;
    if (!Number.isInteger(group.monsterLevel) || group.monsterLevel < 0 || group.monsterLevel > 7) {
      const levels = [...new Set(group.monsters.map(m => m.level).filter(level => Number.isInteger(level) && level >= 0 && level <= 7))];
      group.monsterLevel = levels.length === 1 ? levels[0] : 1;
    }
  });
  const ids = new Set(data.groups.map(g => g.id));
  data.characters.forEach(c => {
    if (!ids.has(c.groupId)) c.groupId = data.groups[0].id;
    normalize(c);
  });
  if (!ids.has(data.selectedGroup)) {
    data.selectedGroup = data.characters.find(c => c.id === data.selected)?.groupId || data.groups[0].id;
  }
}
normalizeGroups(state);
function changeLevel(c, value) { c.level = value; return true; }
function perkBudget(c) {
  const goals = Math.floor(c.checks.filter(Boolean).length / 3);
  const levels = Math.max(0, c.level - 1);
  const bonus = c.bonusPerks;
  const used = c.classPerkChoices[c.classId].reduce((sum, n) => sum + n, 0);
  const maximum = classPerks[c.classId].reduce((sum, option) => sum + option[1], 0);
  const earned = levels + goals + bonus;
  return {goals, levels, bonus, used, earned, available: Math.max(0, Math.min(earned, maximum) - used), over: Math.max(0, used - earned)};
}
function perkSummary(effect, count) {
  return effect.replace(/(\d+)장/g, (_, amount) => Number(amount) * count + '장');
}
const SIDEBAR_KEY = 'jotl-sidebar-collapsed';
let sidebarCollapsed = false;
try { sidebarCollapsed = localStorage.getItem(SIDEBAR_KEY) === '1'; } catch (_) { /* 기본값 사용 */ }
function syncSidebar() {
  $('app').classList.toggle('sidebar-collapsed', sidebarCollapsed);
  $('sidebar-toggle').setAttribute('aria-expanded', String(!sidebarCollapsed));
  $('sidebar-toggle').setAttribute('aria-label', sidebarCollapsed ? '사이드바 펼치기' : '사이드바 접기');
  $('sidebar-toggle').title = sidebarCollapsed ? '사이드바 펼치기' : '사이드바 접기';
}
$('sidebar-toggle').addEventListener('click', () => {
  sidebarCollapsed = !sidebarCollapsed;
  try { localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed ? '1' : '0'); } catch (_) { /* 현재 화면에만 적용 */ }
  syncSidebar();
});
syncSidebar();
let editing = false;
let view = 'overview';
const current = () => state.characters.find(c => c.id === state.selected);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (_) { alert('저장 공간에 기록하지 못했습니다. 브라우저 저장 설정을 확인하세요.'); }
}
function render() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const members = state.characters.filter(character => character.groupId === group.id);
  const c = current();
  if (view === 'sheet' && (!c || c.groupId !== group.id)) view = 'overview';
  $('overview').hidden = view !== 'overview';
  $('empty').hidden = true;
  $('sheet').hidden = view !== 'sheet';
  $('show-overview').classList.toggle('active', view === 'overview');
  $('group-select').replaceChildren();
  state.groups.forEach(g => {
    const option = document.createElement('option'); option.value = g.id; option.textContent = g.name;
    option.selected = g.id === group.id; $('group-select').append(option);
  });
  $('group-title').textContent = group.name;
  $('group-description').textContent = '함께하는 모험가 ' + members.length + '명';
  $('overview-empty').hidden = members.length > 0;
  $('overview-cards').replaceChildren();
  members.forEach(character => $('overview-cards').append(makeOverviewCard(character)));
  renderMonsters(group);
  $('character-count').textContent = members.length;
  $('character-list').replaceChildren();
  members.forEach(character => {
    const info = classes[character.classId];
    const button = document.createElement('button');
    button.className = 'character-item' + (view === 'sheet' && character.id === state.selected ? ' active' : '');
    const icon = document.createElement('span'); icon.className = 'char-icon'; icon.textContent = info.symbol;
    const text = document.createElement('span'); text.className = 'char-text';
    const name = document.createElement('strong'); name.textContent = character.name;
    const detail = document.createElement('small'); detail.textContent = info.name + ' · 레벨 ' + character.level;
    text.append(name, detail); button.append(icon, text);
    button.addEventListener('click', () => { state.selected = character.id; view = 'sheet'; save(); render(); });
    $('character-list').append(button);
  });
  if (view !== 'sheet' || !c) return;
  const info = classes[c.classId];
  $('character-name').textContent = c.name;
  $('character-subtitle').textContent = info.name + ' · 레벨 ' + c.level + ' 모험가';
  $('hero-class').textContent = info.name;
  $('hero-description').textContent = info.description;
  $('hero-emblem').textContent = info.symbol;
  $('hero-level').textContent = c.level;
  $('hero-number').textContent = String(state.characters.indexOf(c) + 1).padStart(2, '0');
  ['health','maxHealth','xp','gold','level','items','notes'].forEach(key => { $(key).value = c[key]; });
  $('xp-level-ready').hidden = !canLevelUp(c);
  $('check-count').textContent = c.checks.filter(Boolean).length + ' 체크';
  $('checks').replaceChildren();
  c.checks.forEach((checked, index) => {
    const button = document.createElement('button'); button.className = 'check' + (checked ? ' checked' : '');
    button.textContent = checked ? '✓' : ''; button.setAttribute('aria-label', '전투 목표 체크 ' + (index + 1)); button.setAttribute('aria-pressed', checked);
    button.addEventListener('click', () => { c.checks[index] = !c.checks[index]; save(); render(); });
    $('checks').append(button);
  });
  $('legacy-items-wrap').hidden = !c.items;
  $('selected-items').replaceChildren();
  if (!c.selectedItems.length) {
    const empty = document.createElement('p'); empty.className = 'item-empty'; empty.textContent = '기록된 아이템이 없습니다.';
    $('selected-items').append(empty);
  }
  [...c.selectedItems].sort((a, b) => a - b).forEach(id => {
    const row = document.createElement('div'); row.className = 'list-item';
    const label = document.createElement('span'); label.textContent = itemLabel(id);
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', itemLabel(id) + ' 제거');
    remove.onclick = () => {
      c.selectedItems = c.selectedItems.filter(item => item !== id);
      c.equippedItems = c.equippedItems.filter(item => item !== id);
      save(); render();
    };
    row.append(label, remove); $('selected-items').append(row);
  });
  $('item-select').replaceChildren();
  for (let id = 1; id <= 36; id++) {
    const option = document.createElement('option'); option.value = id; option.textContent = itemLabel(id);
    option.disabled = c.selectedItems.includes(id); $('item-select').append(option);
  }
  const choices = c.classPerkChoices[c.classId];
  const budget = perkBudget(c);
  $('perk-count').textContent = budget.used + '개 선택';
  $('perk-budget-summary').textContent = '선택 가능 ' + budget.available + '개';
  $('perk-budget-detail').textContent = '획득 ' + budget.earned + '개 (레벨 ' + budget.levels + ' + 전투 목표 ' + budget.goals + ' + 보상 ' + budget.bonus + ') · 선택 ' + budget.used + '개';
  $('bonus-perks').value = budget.bonus;
  $('perk-budget-warning').hidden = budget.over === 0;
  $('perk-budget-warning').textContent = budget.over ? '획득한 수보다 ' + budget.over + '개 더 선택되어 있습니다. 보상 수나 기존 선택을 확인하세요.' : '';
  $('perk-options').replaceChildren();
  classPerks[c.classId].forEach(([effect, max], index) => {
    const row = document.createElement('div'); row.className = 'perk-effect' + (choices[index] ? ' is-selected' : '');
    const text = document.createElement('span'); text.className = 'perk-text';
    const label = document.createElement('span');
    label.textContent = choices[index] > 1 ? perkSummary(effect, choices[index]) : effect;
    text.append(label);
    if (choices[index] > 1) {
      const summary = document.createElement('small'); summary.className = 'perk-summary';
      summary.textContent = '(' + effect + ' ' + choices[index] + '회)'; text.append(summary);
    }
    const controls = document.createElement('span'); controls.className = 'perk-boxes';
    for (let n = 0; n < max; n++) {
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = n < choices[index];
      box.setAttribute('aria-label', effect + ' ' + (n + 1) + '번째 선택');
      box.addEventListener('change', () => {
        const next = box.checked ? n + 1 : n;
        const increase = next - choices[index];
        if (increase > perkBudget(c).available) {
          alert('선택 가능한 특혜가 부족합니다. 전투 목표, 레벨 또는 추가 보상을 확인하세요.');
          render(); return;
        }
        choices[index] = next; save(); render();
      });
      controls.append(box);
    }
    row.append(text, controls); $('perk-options').append(row);
  });
  if (c.perkChoices.some(Boolean)) {
    const note = document.createElement('p'); note.className = 'selection-help';
    note.textContent = '이전 버전에서 선택한 특혜입니다. 일부 효과가 잘못 표시되어 있었으므로 실물 시트와 비교해 위에서 다시 선택해 주세요.';
    $('perk-options').append(note);
    c.perkChoices.forEach((count, index) => {
      if (!count) return;
      const row = document.createElement('div'); row.className = 'list-item';
      const label = document.createElement('span'); label.textContent = oldDemoPerks[index] + ' · ' + count + '회';
      const remove = document.createElement('button'); remove.textContent = '×'; remove.type = 'button'; remove.setAttribute('aria-label', '이전 특혜 기록 삭제');
      remove.onclick = () => { c.perkChoices[index] = 0; save(); render(); };
      row.append(label, remove); $('perk-options').append(row);
    });
  }
  if (c.perkSlots.some(Boolean)) {
    const note = document.createElement('p'); note.className = 'selection-help';
    note.textContent = '이전에 번호로 표시한 특혜 기록입니다. 실제 효과와 자동 연결되지 않으므로 시트와 대조해 다시 선택하세요.';
    $('perk-options').append(note);
    c.perkSlots.forEach((checked, index) => {
      if (!checked) return;
      const label = document.createElement('label'); label.className = 'perk-choice';
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = true;
      box.addEventListener('change', () => { c.perkSlots[index] = false; save(); render(); });
      label.append(box, document.createTextNode('기존 특혜 칸 ' + (index + 1))); $('perk-options').append(label);
    });
  }
  $('perks').replaceChildren();
  c.perks.forEach((perk, index) => {
    const row = document.createElement('div'); row.className = 'list-item';
    const label = document.createElement('span'); label.textContent = perk;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', perk + ' 삭제');
    remove.addEventListener('click', () => { c.perks.splice(index, 1); save(); render(); });
    row.append(label, remove); $('perks').append(row);
  });
}
const levelThresholds = [0, 45, 95, 150, 210, 275, 345, 420, 500];
function canLevelUp(c) {
  return c.level < 9 && c.xp >= levelThresholds[c.level];
}
// 기본 몬스터만 포함합니다. 보스와 사용자 지정 이름은 직접 입력할 수 있습니다.
const monsterCatalog = ['버믈링 강습병','추종자','거대 독사','돌 골렘','혼돈 악마','쥐 변이체','핏빛 변이체','검은 찌꺼기','핏빛 임프','검은 임프','살아있는 시체','살아있는 영혼','버믈링 정찰병'];
// 사자의 턱 구성물 목록: 일반 몬스터의 말 번호 범위.
const monsterNumberLimit = {
  '버믈링 강습병':6, '추종자':6, '거대 독사':10, '돌 골렘':6,
  '혼돈 악마':4, '쥐 변이체':10, '핏빛 변이체':6, '검은 찌꺼기':6,
  '핏빛 임프':10, '검은 임프':10, '살아있는 시체':6,
  '살아있는 영혼':4, '버믈링 정찰병':10
};
const customMonster = '__custom__';
function monsterNameKey(name) { return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase(); }
function selectedMonsterName() {
  return ($('monster-name').value === customMonster ? $('monster-custom-name').value : $('monster-name').value).trim().replace(/\s+/g, ' ');
}
function updateMonsterHealth() {
  const level = Number($('monster-level').value);
  const grade = $('monster-grade').value;
  const table = monsterHealth[selectedMonsterName()];
  const hp = table && table[level] && table[level][grade === 'elite' ? 1 : 0];
  $('monster-max').value = hp || '';
}
function updateMonsterNumbers() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const name = selectedMonsterName();
  const used = new Set(group.monsters.filter(m => monsterNameKey(m.name) === monsterNameKey(name)).map(m => m.number));
  const select = $('monster-number');
  const limit = monsterNumberLimit[name] || 10;
  for (const option of select.options) {
    const number = Number(option.value);
    option.disabled = number > limit || used.has(number);
    option.hidden = number > limit;
  }
  $('monster-number-hint').textContent = name
    ? (monsterNumberLimit[name] ? '이 종류의 번호: 1~' + limit + '번' : '직접 입력한 종류: 1~10번')
    : '몬스터 종류를 먼저 선택해 주세요.';
  const current = select.options[select.selectedIndex];
  if (!current || current.disabled) {
    const available = Array.from(select.options).find(option => !option.disabled);
    select.value = available ? available.value : '';
  }
  $('monster-add').disabled = group.settlementDone || !name || select.value === '';
}
const monsterConditions = [
  ['poison','☠','중독'], ['wound','✦','부상'], ['stun','✹','기절'],
  ['disarm','⚔','무장해제'], ['muddle','？','혼란'], ['immobilize','⛓','이동불가']
];
const scenarioRules = [
  {gold:2, trap:2, xp:4}, {gold:2, trap:3, xp:6},
  {gold:3, trap:4, xp:8}, {gold:3, trap:5, xp:10},
  {gold:4, trap:6, xp:12}, {gold:4, trap:7, xp:14},
  {gold:5, trap:8, xp:16}, {gold:6, trap:9, xp:18}
];
function renderScenarioRules(level) {
  const rules = scenarioRules[level];
  $('scenario-monster-level').textContent = level;
  $('scenario-trap-damage').textContent = rules.trap + ' 피해';
  $('scenario-gold-conversion').textContent = rules.gold + '골드';
  $('scenario-bonus-xp').textContent = rules.xp + ' XP';
}
function renderMonsters(group) {
  const previousLevel = $('monster-level').value;
  $('monster-level').value = String(group.monsterLevel);
  renderScenarioRules(group.monsterLevel);
  const list = $('monster-list'); list.replaceChildren();
  $('monster-count').textContent = group.monsters.length + '마리';
  $('finish-scenario').disabled = group.settlementDone;
  $('finish-scenario').textContent = group.settlementDone ? '정산 완료' : '시나리오 종료';
  $('next-scenario').hidden = !group.settlementDone;
  $('monster-empty').hidden = group.monsters.length > 0;
  const select = $('monster-name');
  const previous = select.value;
  select.replaceChildren();
  const placeholder = document.createElement('option'); placeholder.value = ''; placeholder.textContent = '몬스터 선택'; select.append(placeholder);
  const names = [...new Set([...monsterCatalog, ...group.monsters.map(m => m.name)])];
  names.forEach(name => { const option = document.createElement('option'); option.value = name; option.textContent = name; select.append(option); });
  const custom = document.createElement('option'); custom.value = customMonster; custom.textContent = '직접 입력'; select.append(custom);
  select.value = previous === customMonster || names.includes(previous) ? previous : '';
  if (previousLevel !== String(group.monsterLevel) || previous !== select.value) updateMonsterHealth();
  $('monster-custom-name').hidden = select.value !== customMonster;
  $('monster-custom-name').required = select.value === customMonster;
  updateMonsterNumbers();
  group.monsters.forEach(monster => {
    const card = document.createElement('article');
    card.className = 'monster-card ' + (monster.grade === 'elite' ? 'monster-elite' : 'monster-normal') + (monster.hp === 0 ? ' monster-defeated' : '');
    const header = document.createElement('div'); header.className = 'monster-card-header';
    const number = document.createElement('span'); number.className = 'monster-number'; number.textContent = monster.number;
    const identity = document.createElement('div'); identity.className = 'monster-identity';
    const name = document.createElement('strong'); name.textContent = monster.name;
    const grade = document.createElement('span'); grade.textContent = (monster.grade === 'elite' ? '정예' : '일반') + (Number.isInteger(monster.level) ? ' · 레벨 ' + monster.level : '');
    identity.append(name, grade);
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'monster-remove'; remove.textContent = '×'; remove.setAttribute('aria-label', monster.name + ' ' + monster.number + '번 삭제');
    remove.onclick = () => {
      if (!confirm(monster.name + ' ' + monster.number + '번을 목록에서 제거할까요?')) return;
      group.monsters = group.monsters.filter(m => m.id !== monster.id); save(); render();
    };
    header.append(number, identity, remove);
    const health = document.createElement('div'); health.className = 'monster-health';
    const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−1'; minus.setAttribute('aria-label', monster.name + ' ' + monster.number + '번 체력 1 감소');
    minus.disabled = monster.hp === 0;
    minus.onclick = () => { monster.hp = Math.max(0, monster.hp - 1); save(); render(); };
    const value = document.createElement('div'); value.className = 'monster-health-value';
    const hp = document.createElement('strong'); hp.textContent = monster.hp;
    const maximum = document.createElement('span'); maximum.textContent = ' / ' + monster.maxHp;
    value.append(hp, maximum);
    const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+1'; plus.setAttribute('aria-label', monster.name + ' ' + monster.number + '번 체력 1 증가');
    plus.disabled = monster.hp >= monster.maxHp;
    plus.onclick = () => { monster.hp = Math.min(monster.maxHp, monster.hp + 1); save(); render(); };
    health.append(minus, value, plus);
    const status = document.createElement('div'); status.className = 'monster-status';
    status.textContent = monster.hp === 0 ? '처치됨' : '생명력';
    const turn = document.createElement('button'); turn.type = 'button'; turn.className = 'monster-turn' + (monster.turnActive ? ' active' : '');
    turn.textContent = monster.turnActive ? '턴 종료' : '턴 시작';
    turn.disabled = monster.hp === 0 && !monster.turnActive;
    turn.onclick = () => {
      if (monster.turnActive) {
        const expired = monster.turnConditions || [];
        monster.conditions = monster.conditions.filter(key => !expired.includes(key));
        monster.turnActive = false; monster.turnConditions = [];
      } else {
        monster.turnActive = true;
        monster.turnConditions = monster.conditions.filter(key => ['stun','disarm','muddle','immobilize'].includes(key));
        if (monster.conditions.includes('wound')) monster.hp = Math.max(0, monster.hp - 1);
      }
      save(); render();
    };
    const conditions = document.createElement('div'); conditions.className = 'monster-conditions'; conditions.setAttribute('aria-label', monster.name + ' ' + monster.number + '번 상태 이상');
    monsterConditions.forEach(([key, symbol, label]) => {
      const button = document.createElement('button'); button.type = 'button';
      const active = monster.conditions.includes(key);
      button.className = 'condition condition-' + key + (active ? ' active' : '');
      button.setAttribute('aria-pressed', active); button.setAttribute('aria-label', label);
      const icon = document.createElement('span'); icon.className = 'condition-icon'; icon.textContent = symbol;
      const text = document.createElement('span'); text.textContent = label; button.append(icon, text);
      button.onclick = () => {
        monster.conditions = active ? monster.conditions.filter(c => c !== key) : [...monster.conditions, key];
        if (active && monster.turnActive && Array.isArray(monster.turnConditions)) monster.turnConditions = monster.turnConditions.filter(c => c !== key);
        save(); render();
      };
      conditions.append(button);
    });
    card.append(header, health, status, turn, conditions); list.append(card);
  });
}
for (let number = 1; number <= 10; number++) {
  const option = document.createElement('option'); option.value = number; option.textContent = number + '번'; $('monster-number').append(option);
}
$('monster-name').addEventListener('change', () => {
  const custom = $('monster-name').value === customMonster;
  $('monster-custom-name').hidden = !custom;
  $('monster-custom-name').required = custom;
  updateMonsterNumbers(); updateMonsterHealth();
});
$('monster-custom-name').addEventListener('input', () => { updateMonsterNumbers(); updateMonsterHealth(); });
$('monster-grade').addEventListener('change', updateMonsterHealth);
$('monster-level').addEventListener('change', event => {
  const level = Number(event.target.value);
  if (!Number.isInteger(level) || level < 0 || level > 7) return;
  state.groups.find(g => g.id === state.selectedGroup).monsterLevel = level;
  save(); updateMonsterHealth(); renderScenarioRules(level);
});
$('open-condition-help').onclick = () => $('condition-dialog').showModal();
$('close-condition-help').onclick = $('done-condition-help').onclick = () => $('condition-dialog').close();
let settlementDraft = null;
function createSettlementNumber(labelText) {
  const label = document.createElement('label'); label.textContent = labelText;
  const input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = '999999'; input.step = '1'; input.value = '0'; input.required = true;
  input.setAttribute('aria-label', labelText); label.append(input);
  return {label, input};
}
function settlementNumber(input) {
  if (input.value === '') return null;
  const value = Number(input.value);
  return Number.isSafeInteger(value) && value >= 0 && value <= 999999 ? value : null;
}
function settlementPreview() {
  if (!settlementDraft) return null;
  const outcome = $('settlement-outcome').value;
  const success = outcome === 'success';
  const rules = scenarioRules[settlementDraft.level];
  const results = [];
  let invalid = false;
  settlementDraft.rows.forEach(row => {
    row.extraXp.input.disabled = !success || !row.include.checked;
    row.extraGold.input.disabled = !success || !row.include.checked;
    row.tokens.input.disabled = !row.include.checked;
    row.element.classList.toggle('excluded', !row.include.checked);
    if (!row.include.checked) { row.summary.textContent = '정산에서 제외'; return; }
    const tokens = settlementNumber(row.tokens.input);
    const extraXp = success ? settlementNumber(row.extraXp.input) : 0;
    const extraGold = success ? settlementNumber(row.extraGold.input) : 0;
    if (tokens === null || extraXp === null || extraGold === null) {
      invalid = true; row.summary.textContent = '0 이상의 정수를 입력해 주세요.'; return;
    }
    const xp = (success ? rules.xp : 0) + extraXp;
    const gold = tokens * rules.gold + extraGold;
    if (row.character.xp + xp > 999999 || row.character.gold + gold > 999999) {
      invalid = true; row.summary.textContent = '정산 후 경험치 또는 골드가 저장 한도를 넘습니다.'; return;
    }
    if (!outcome) { row.summary.textContent = '성공 또는 실패를 선택해 주세요.'; return; }
    row.summary.textContent = '경험치 +' + xp + ' (기존 ' + row.character.xp + ' → ' + (row.character.xp + xp) + ') · 골드 +' + gold + ' (기존 ' + row.character.gold + ' → ' + (row.character.gold + gold) + ')';
    results.push({character:row.character, xp, gold});
  });
  const error = $('settlement-error');
  const message = invalid ? '입력한 수치를 확인해 주세요.' : outcome && !settlementDraft.rows.some(row => row.include.checked) ? '참여한 캐릭터를 한 명 이상 선택해 주세요.' : '';
  error.hidden = !message; error.textContent = message;
  $('apply-settlement').disabled = !outcome || invalid || results.length === 0;
  return !outcome || invalid || results.length === 0 ? null : results;
}
function openSettlement() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (group.settlementDone) return;
  const characters = state.characters.filter(c => c.groupId === group.id);
  if (!characters.length) {
    if (!confirm('정산할 캐릭터가 없습니다. 현재 그룹의 몬스터를 모두 정리하고 시나리오를 종료할까요?')) return;
    group.monsters = []; group.settlementDone = true; save(); render(); return;
  }
  settlementDraft = {group, level:group.monsterLevel, rows:[]};
  $('settlement-outcome').value = '';
  const rules = scenarioRules[group.monsterLevel];
  $('settlement-rules').textContent = '레벨 ' + group.monsterLevel + ' · 토큰 1개 ' + rules.gold + '골드 · 성공 보너스 ' + rules.xp + ' XP';
  $('settlement-rows').replaceChildren();
  characters.forEach(character => {
    const element = document.createElement('section'); element.className = 'settlement-row';
    const header = document.createElement('label'); header.className = 'settlement-member';
    const include = document.createElement('input'); include.type = 'checkbox'; include.checked = true;
    const name = document.createElement('span'); name.textContent = character.name + ' · ' + classes[character.classId].name;
    header.append(include, name);
    const fields = document.createElement('div'); fields.className = 'settlement-fields';
    const tokens = createSettlementNumber('돈 토큰');
    const extraXp = createSettlementNumber('추가 보상 XP');
    const extraGold = createSettlementNumber('추가 보상 골드');
    fields.append(tokens.label, extraXp.label, extraGold.label);
    const summary = document.createElement('p'); summary.className = 'settlement-preview';
    element.append(header, fields, summary); $('settlement-rows').append(element);
    const row = {character, element, include, tokens, extraXp, extraGold, summary};
    settlementDraft.rows.push(row);
    include.addEventListener('change', settlementPreview);
    [tokens.input, extraXp.input, extraGold.input].forEach(input => input.addEventListener('input', settlementPreview));
  });
  settlementPreview(); $('settlement-dialog').showModal();
}
$('finish-scenario').addEventListener('click', openSettlement);
$('settlement-outcome').addEventListener('change', settlementPreview);
$('close-settlement').onclick = $('cancel-settlement').onclick = () => { $('settlement-dialog').close(); settlementDraft = null; };
$('settlement-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!settlementDraft || settlementDraft.group.settlementDone || state.selectedGroup !== settlementDraft.group.id) return;
  const results = settlementPreview();
  if (!results) return;
  results.forEach(({character, xp, gold}) => { character.xp += xp; character.gold += gold; });
  settlementDraft.group.monsters = [];
  settlementDraft.group.settlementDone = true;
  save(); $('settlement-dialog').close(); settlementDraft = null; render();
});
$('next-scenario').addEventListener('click', () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (!group.settlementDone) return;
  if (!confirm('다음 시나리오를 시작할까요? 정산 완료 상태가 해제됩니다.')) return;
  group.settlementDone = false; save(); render();
});
$('monster-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = selectedMonsterName();
  const grade = $('monster-grade').value;
  const number = Number($('monster-number').value);
  const level = Number($('monster-level').value);
  const maxHp = Number($('monster-max').value);
  if (!name || name.length > 40 || !['normal','elite'].includes(grade) || !Number.isInteger(number) || number < 1 || number > 10 || !Number.isInteger(level) || level < 0 || level > 7 || !Number.isInteger(maxHp) || maxHp < 1 || maxHp > 9999) {
    alert('몬스터 이름, 등급, 번호와 최대 체력을 확인해 주세요.'); return;
  }
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (group.settlementDone) { alert('먼저 다음 시나리오를 시작해 주세요.'); return; }
  if (number > (monsterNumberLimit[name] || 10)) {
    alert('이 몬스터 종류에서 사용할 수 없는 번호입니다.'); return;
  }
  if (group.monsters.some(m => monsterNameKey(m.name) === monsterNameKey(name) && m.number === number)) {
    alert('같은 이름과 번호의 몬스터가 이미 있습니다.'); return;
  }
  group.monsters.push({id:'m-' + Date.now().toString(36) + Math.random().toString(36).slice(2), name, grade, number, level, hp:maxHp, maxHp, conditions:[]});
  save(); render();
});
function makeOverviewCard(c) {
  const card = document.createElement('article'); card.className = 'overview-card class-' + c.classId;
  const header = document.createElement('div'); header.className = 'overview-card-head';
  const identity = document.createElement('div'); identity.className = 'overview-identity';
  const icon = document.createElement('span'); icon.className = 'overview-icon'; icon.textContent = classes[c.classId].symbol;
  const info = document.createElement('div');
  const name = document.createElement('h2'); name.textContent = c.name;
  const subtitle = document.createElement('p'); subtitle.textContent = classes[c.classId].name + ' · 레벨 ' + c.level;
  info.append(name, subtitle); identity.append(icon, info);
  const detail = document.createElement('button'); detail.className = 'overview-detail'; detail.textContent = '상세 보기';
  detail.onclick = () => { state.selected = c.id; view = 'sheet'; save(); render(); };
  header.append(identity, detail); card.append(header);
  const stats = document.createElement('div'); stats.className = 'overview-stats';
  [['health','생명력','♥'], ['xp','경험치','◆'], ['gold','골드','●']].forEach(([key, label, symbol]) => {
    const tile = document.createElement('div'); tile.className = 'overview-stat';
    const title = document.createElement('div'); title.className = 'overview-stat-label'; title.textContent = symbol + ' ' + label;
    if (key === 'xp' && canLevelUp(c)) {
      const badge = document.createElement('span'); badge.className = 'xp-level-ready'; badge.textContent = '레벨업 가능'; title.append(badge);
    }
    const value = document.createElement('div'); value.className = 'overview-stat-value'; value.textContent = c[key] + (key === 'health' ? ' / ' + c.maxHealth : '');
    const controls = document.createElement('div'); controls.className = 'overview-stat-controls';
    [-1,1].forEach(delta => {
      const button = document.createElement('button'); button.textContent = delta < 0 ? '−' : '+'; button.setAttribute('aria-label', c.name + ' ' + label + (delta < 0 ? ' 감소' : ' 증가'));
      button.onclick = () => { c[key] = Math.max(0, Math.min(key === 'health' ? c.maxHealth : 999999, c[key] + delta)); save(); render(); };
      controls.append(button);
    });
    tile.append(title, value, controls);
    if (key === 'health') {
      const track = document.createElement('div'); track.className = 'health-track'; track.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span'); fill.style.width = Math.max(0, Math.min(100, c.maxHealth ? c.health / c.maxHealth * 100 : 0)) + '%';
      track.append(fill); tile.append(track);
    }
    stats.append(tile);
  });
  card.append(stats);
  const meta = document.createElement('div'); meta.className = 'overview-meta';
  const budget = perkBudget(c);
  meta.textContent = '전투 목표 ' + c.checks.filter(Boolean).length + ' / 18  ·  특혜 선택 가능 ' + budget.available;
  card.append(meta);
  const inventory = document.createElement('div'); inventory.className = 'overview-inventory';
  const title = document.createElement('h3'); title.textContent = '소지 아이템'; inventory.append(title);
  const items = document.createElement('div'); items.className = 'inventory-chips';
  if (!c.selectedItems.length) {
    const empty = document.createElement('span'); empty.className = 'inventory-empty'; empty.textContent = '기록된 아이템 없음'; items.append(empty);
  }
  [...c.selectedItems].sort((a, b) => a - b).forEach(id => {
    const chip = document.createElement('span'); chip.className = 'inventory-chip';
    const number = document.createElement('b'); number.textContent = String(id).padStart(2, '0');
    const name = document.createElement('span'); name.textContent = itemData[id - 1][0];
    chip.append(number, name); items.append(chip);
  });
  inventory.append(items); card.append(inventory);
  if (c.notes.trim()) {
    const note = document.createElement('p'); note.className = 'overview-note'; note.textContent = '메모 · ' + c.notes; card.append(note);
  }
  return card;
}
$('group-select').addEventListener('change', e => { state.selectedGroup = e.target.value; view = 'overview'; save(); render(); });
$('show-overview').onclick = $('back-overview').onclick = () => { view = 'overview'; render(); };
$('add-group').onclick = () => {
  const name = prompt('새 그룹 이름을 입력하세요.'); if (name === null || !name.trim()) return;
  const group = {id: 'g-' + Date.now().toString(36) + Math.random().toString(36).slice(2), name: name.trim().slice(0, 40), monsterLevel:1, monsters:[], settlementDone:false};
  state.groups.push(group); state.selectedGroup = group.id; view = 'overview'; save(); render();
};
$('rename-group').onclick = () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const name = prompt('그룹 이름을 입력하세요.', group.name); if (name === null || !name.trim()) return;
  group.name = name.trim().slice(0,40); save(); render();
};
$('delete-group').onclick = () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (state.groups.length === 1) { alert('그룹은 최소 하나가 필요합니다.'); return; }
  if (state.characters.some(c => c.groupId === group.id) || group.monsters.length) { alert('캐릭터나 몬스터가 있는 그룹은 삭제할 수 없습니다. 먼저 목록에서 제거해 주세요.'); return; }
  if (!confirm('빈 그룹 “' + group.name + '”을 삭제할까요?')) return;
  state.groups = state.groups.filter(g => g.id !== group.id); state.selectedGroup = state.groups[0].id; view = 'overview'; save(); render();
};
$('bonus-perks').addEventListener('change', e => {
  const value = Math.min(15, Math.max(0, Math.floor(Number(e.target.value) || 0)));
  current().bonusPerks = value; save(); render();
});
function openDialog(isEditing) {
  editing = isEditing;
  $('dialog-title').textContent = editing ? '캐릭터 수정' : '새 캐릭터 만들기';
  $('form-name').value = editing ? current().name : '';
  $('form-class').value = editing ? current().classId : 'hatchet';
  $('character-dialog').showModal(); $('form-name').focus();
}
$('add-character').onclick = $('empty-add').onclick = $('overview-add').onclick = $('overview-empty-add').onclick = () => openDialog(false);
$('edit-character').onclick = () => openDialog(true);
$('close-dialog').onclick = $('cancel-dialog').onclick = () => $('character-dialog').close();
$('character-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('form-name').value.trim(); if (!name) return;
  const classId = $('form-class').value;
  if (editing) { current().name = name; current().classId = classId; }
  else {
    const hp = classes[classId].hp;
    const c = {id: Date.now().toString(36) + Math.random().toString(36).slice(2), name, classId, level:1, health:hp, maxHealth:hp, xp:0, gold:0, checks:Array(18).fill(false), perks:[], perkSlots:Array(15).fill(false), perkChoices:Array(9).fill(0), selectedItems:[], items:'', notes:''};
    c.groupId = state.selectedGroup; normalize(c); state.characters.push(c); state.selected = c.id; view = 'overview';
  }
  save(); $('character-dialog').close(); render();
});
$('delete-character').onclick = () => {
  const c = current(); if (!confirm('“' + c.name + '” 캐릭터를 삭제할까요? 이 작업은 되돌릴 수 없습니다.')) return;
  state.characters = state.characters.filter(x => x.id !== c.id); state.selected = null; view = 'overview'; save(); render();
};
['health','maxHealth','xp','gold','level'].forEach(key => {
  $(key).addEventListener('change', e => {
    const c = current(); const max = key === 'level' ? 9 : key === 'health' ? c.maxHealth : 999999; const min = ['level','maxHealth'].includes(key) ? 1 : 0;
    const value = Math.min(max, Math.max(min, Math.floor(Number(e.target.value) || 0)));
    if (key === 'level') changeLevel(c, value); else c[key] = value;
    if (key === 'maxHealth') c.health = Math.min(c.health, c.maxHealth);
    save(); render();
  });
});
document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
  const [key, delta] = button.dataset.step.split(':'); const c = current();
  const value = Math.max(key === 'level' ? 1 : 0, Math.min(key === 'level' ? 9 : key === 'health' ? c.maxHealth : 999999, c[key] + Number(delta)));
  if (key === 'level') changeLevel(c, value); else c[key] = value;
    if (key === 'maxHealth') c.health = Math.min(c.health, c.maxHealth);
  save(); render();
}));
['items','notes'].forEach(key => $(key).addEventListener('input', e => { current()[key] = e.target.value; save(); }));
$('item-form').addEventListener('submit', e => {
  e.preventDefault(); const id = Number($('item-select').value);
  if (id && !current().selectedItems.includes(id)) { current().selectedItems.push(id); save(); render(); }
});
$('export-data').onclick = () => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], {type:'application/json'})); a.download = 'jotl-characters.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('import-button').addEventListener('click', () => $('import-data').click());
$('import-data').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const valid = data && Array.isArray(data.characters) && data.characters.every(c => c && typeof c.id === 'string' && typeof c.name === 'string' && classes[c.classId] && ['level','health','maxHealth','xp','gold'].every(k => Number.isInteger(c[k]) && c[k] >= (['level','maxHealth'].includes(k) ? 1 : 0) && c[k] <= (k === 'level' ? 9 : 999999)) && Array.isArray(c.checks) && c.checks.length === 18 && c.checks.every(x => typeof x === 'boolean') && Array.isArray(c.perks) && c.perks.every(x => typeof x === 'string') && typeof c.items === 'string' && typeof c.notes === 'string');
    if (!valid || new Set(data.characters.map(c => c.id)).size !== data.characters.length || data.characters.some(c =>
      (c.bonusPerks !== undefined && (!Number.isInteger(c.bonusPerks) || c.bonusPerks < 0 || c.bonusPerks > 15)) ||
      (c.selectedItems !== undefined && (!Array.isArray(c.selectedItems) || c.selectedItems.some(id => !Number.isInteger(id) || id < 1 || id > 36) || new Set(c.selectedItems).size !== c.selectedItems.length)) ||
      (c.equippedItems !== undefined && (!Array.isArray(c.equippedItems) || c.equippedItems.some(id => !Number.isInteger(id) || !Array.isArray(c.selectedItems) || !c.selectedItems.includes(id)) || new Set(c.equippedItems).size !== c.equippedItems.length)) ||
      (c.perkSlots !== undefined && (!Array.isArray(c.perkSlots) || c.perkSlots.length !== 15 || c.perkSlots.some(x => typeof x !== 'boolean'))) ||
      (c.perkChoices !== undefined && (!Array.isArray(c.perkChoices) || c.perkChoices.length !== 9 || c.perkChoices.some((x, i) => !Number.isInteger(x) || x < 0 || x > [1,2,1,2,1,2,2,2,2][i])))
    || (c.classPerkChoices !== undefined && (
      !c.classPerkChoices || typeof c.classPerkChoices !== 'object' || Array.isArray(c.classPerkChoices) ||
      Object.entries(c.classPerkChoices).some(([id, values]) => !classPerks[id] || !Array.isArray(values) || values.length !== classPerks[id].length || values.some((x, i) => !Number.isInteger(x) || x < 0 || x > classPerks[id][i][1]))
    )))) throw new Error('invalid');
    if (data.groups !== undefined && (!Array.isArray(data.groups) || data.groups.length === 0 ||
      data.groups.some(g => !g || typeof g.id !== 'string' || !g.id || typeof g.name !== 'string' || !g.name.trim() || g.name.length > 40) ||
      new Set(data.groups.map(g => g.id)).size !== data.groups.length ||
      data.groups.some(g => g.settlementDone !== undefined && typeof g.settlementDone !== 'boolean') ||
      data.groups.some(g => g.monsterLevel !== undefined && (!Number.isInteger(g.monsterLevel) || g.monsterLevel < 0 || g.monsterLevel > 7)) ||
      data.groups.some(g => g.monsters !== undefined && (!Array.isArray(g.monsters) || g.monsters.some(m =>
        !m || typeof m.id !== 'string' || !m.id || typeof m.name !== 'string' || !m.name.trim() || m.name.length > 40 ||
        !['normal','elite'].includes(m.grade) || (m.level !== undefined && (!Number.isInteger(m.level) || m.level < 0 || m.level > 7)) || !Number.isInteger(m.number) || m.number < 1 || m.number > 10 ||
        !Number.isInteger(m.maxHp) || m.maxHp < 1 || m.maxHp > 9999 || !Number.isInteger(m.hp) || m.hp < 0 || m.hp > m.maxHp ||
        (m.turnActive !== undefined && typeof m.turnActive !== 'boolean') || (m.turnConditions !== undefined && (!Array.isArray(m.turnConditions) || m.turnConditions.some(key => !['stun','disarm','muddle','immobilize'].includes(key)))) || !Array.isArray(m.conditions) || m.conditions.some(key => !monsterConditions.some(condition => condition[0] === key)) || new Set(m.conditions).size !== m.conditions.length
      ) || new Set(g.monsters.map(m => m.id)).size !== g.monsters.length || new Set(g.monsters.map(m => m.name.trim().replace(/\s+/g, ' ').toLocaleLowerCase() + ':' + m.number)).size !== g.monsters.length)) ||

      data.characters.some(c => c.groupId !== undefined && !data.groups.some(g => g.id === c.groupId)))) throw new Error('invalid');
    normalizeGroups(data);
    if (!confirm('현재 기록을 가져온 파일의 내용으로 교체할까요?')) return;
    state = {characters:data.characters, groups:data.groups, selectedGroup:data.selectedGroup, selected:data.characters.some(c => c.id === data.selected) ? data.selected : null}; view = 'overview'; save(); render();
  } catch (_) { alert('올바른 캐릭터 기록 파일을 선택해 주세요.'); }
  finally { e.target.value = ''; }
});
if (!current() && state.characters.length) state.selected = state.characters[0].id;
render();
