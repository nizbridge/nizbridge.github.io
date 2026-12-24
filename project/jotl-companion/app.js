'use strict';
const KEY = 'jotl-character-journal-v1';
const playerConditionKeys = ['poison','wound','stun','disarm','muddle','immobilize','strengthen'];
const classes = {
  hatchet: {name:'도끼투척수', en:'Hatchet', symbol:'⚒', description:'멀리서 날리는 날카로운 한 방.', hp:8},
  redguard: {name:'적위병', en:'Red Guard', symbol:'✥', description:'동료를 지키며 전장을 이끄는 방패.', hp:10},
  voidwarden: {name:'공허감시자', en:'Voidwarden', symbol:'☽', description:'어둠의 힘으로 전투의 흐름을 바꾸다.', hp:6},
  demolitionist: {name:'철거전문가', en:'Demolitionist', symbol:'✹', description:'장애물을 부수고 길을 만들어 나가다.', hp:8}
};
// Use the original class symbols when the referenced icon images can be loaded.
const classIconFiles = {hatchet:'HA', redguard:'RG', voidwarden:'VW', demolitionist:'DE'};
function renderClassIcon(container, classId) {
  const info = classes[classId];
  container.dataset.iconClass = classId;
  container.textContent = info.symbol;
  const icon = document.createElement('img');
  icon.className = 'class-icon-image'; icon.alt = ''; icon.setAttribute('aria-hidden', 'true');
  icon.onload = () => { if (container.dataset.iconClass === classId) container.replaceChildren(icon); };
  icon.src = 'https://raw.githubusercontent.com/cmlenius/gloomhaven-card-browser/images/images/icons/characters/jotl/' + classIconFiles[classId] + '.png';
}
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
const itemSlotPaths = {
  '머리': 'M4 14v-2a8 8 0 0 1 16 0v2M3 14h18v3H3zM8 17v2m8-2v2M12 5v4',
  '몸': 'M8 3 4 6 2 10l3 2 2-2v10h10V10l2 2 3-2-2-4-4-3c0 2-2 3-4 3S8 5 8 3z',
  '발': 'M5 3h8v9l3 2 4 1v4H4v-4l1-2V3zm0 4h8m-8 8h9',
  '한 손': 'M7 12V6a1.5 1.5 0 0 1 3 0v4-6a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 4-2.5 6-6 6h-1c-2 0-3.5-1-4.5-2.5L4 13a1.5 1.5 0 0 1 2-2z',
  '양손': 'M4 12V7m3 4V4m3 7V5m4 6V5m3 6V4m3 8V7M4 12l-1 2 4 5h10l4-5-1-2M7 19h10v2H7z',
  '작은 아이템': 'M9 3h6M10 3v5l-5 8a3 3 0 0 0 3 5h8a3 3 0 0 0 3-5l-5-8V3M8 15h8'
};
const itemSlotLabel = slot => ({'한 손':'손', '작은 아이템':'아이템'}[slot] || slot);
function createItemNumber(id) {
  const badge = document.createElement('span');
  badge.className = 'item-number-badge';
  badge.textContent = '#' + String(id).padStart(2, '0');
  return badge;
}
function createItemSlotIcon(id) {
  const slot = itemData[id - 1][2];
  const icon = document.createElement('span');
  icon.className = 'item-slot-icon';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', itemSlotPaths[slot] || 'M12 3 21 12 12 21 3 12z');
  svg.append(path);
  icon.append(svg);
  icon.title = itemSlotLabel(slot);
  icon.setAttribute('role', 'img');
  icon.setAttribute('aria-label', itemSlotLabel(slot));
  return icon;
}
function normalize(c) {
  if (typeof c.resting !== 'boolean') c.resting = false;
  if (!Array.isArray(c.playerConditions)) c.playerConditions = [];
  c.playerConditions = [...new Set(c.playerConditions.filter(key => playerConditionKeys.includes(key)))];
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
    if (!Array.isArray(group.completedScenarios)) group.completedScenarios = [];
    group.completedScenarios = [...new Set(group.completedScenarios.filter(id => typeof id === 'string' && Object.hasOwn(scenarioData, id)))];
    if (!Array.isArray(group.unlockedItems)) group.unlockedItems = [];
    group.unlockedItems = [...new Set(group.unlockedItems.filter(id => Number.isInteger(id) && id >= 14 && id <= 26))];
    if (!Array.isArray(group.lockedItems)) group.lockedItems = [];
    group.lockedItems = [...new Set(group.lockedItems.filter(id => Number.isInteger(id) && id >= 14 && id <= 26))];
    if (!group.specialItemStock || typeof group.specialItemStock !== 'object' || Array.isArray(group.specialItemStock)) group.specialItemStock = {};
    for (const [id, count] of Object.entries(group.specialItemStock)) {
      if (!Number.isInteger(Number(id)) || Number(id) < 27 || Number(id) > 36 || !Number.isInteger(count) || count < 0 || count > 1) delete group.specialItemStock[id];
    }
    if (typeof group.settlementDone !== 'boolean') group.settlementDone = false;
    if (!(group.scenarioId && Object.hasOwn(scenarioData, group.scenarioId))) group.scenarioId = null;
    if (!(group.lastScenarioId && Object.hasOwn(scenarioData, group.lastScenarioId))) group.lastScenarioId = null;
    if (group.scenarioSelection !== '' && !Object.hasOwn(scenarioData, group.scenarioSelection)) delete group.scenarioSelection;
    if (!Number.isInteger(group.playerCount) || group.playerCount < 0) group.playerCount = 2;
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
const healthByClass = {
  hatchet: [8, 9, 11, 12, 14, 15, 17, 18, 20],
  demolitionist: [8, 9, 11, 12, 14, 15, 17, 18, 20],
  redguard: [10, 12, 14, 16, 18, 20, 22, 24, 26],
  voidwarden: [6, 7, 8, 9, 10, 11, 12, 13, 14]
};
function renderHealthStandardWarning(container, character) {
  const standard = healthByClass[character.classId]?.[character.level - 1];
  container.replaceChildren();
  container.hidden = !Number.isInteger(standard) || character.maxHealth === standard;
  if (container.hidden) return;
  const label = document.createElement('span');
  label.textContent = '기본 최대 생명력 ' + standard;
  const button = document.createElement('button');
  button.type = 'button'; button.textContent = '기본값 적용';
  button.setAttribute('aria-label', character.name + '의 최대 생명력을 기본값 ' + standard + '으로 변경');
  button.onclick = () => { character.maxHealth = standard; character.health = Math.min(character.health, standard); save(); render(); };
  container.append(label, button);
}
function changeLevel(c, value) {
  if (c.level === value) return;
  c.level = value;
  c.maxHealth = healthByClass[c.classId][value - 1];
  c.health = Math.min(c.health, c.maxHealth);
}
function setExperience(c, value) {
  const previous = c.xp;
  c.xp = value;
  if (value < previous) {
    let allowedLevel = 1;
    while (allowedLevel < 9 && value >= levelThresholds[allowedLevel]) allowedLevel++;
    if (allowedLevel < c.level) changeLevel(c, allowedLevel);
  }
}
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
  ['sidebar-toggle', 'sheet-sidebar-toggle'].forEach(id => {
    const button = $(id);
    button.setAttribute('aria-expanded', String(!sidebarCollapsed));
    button.setAttribute('aria-label', sidebarCollapsed ? '사이드바 펼치기' : '사이드바 접기');
    button.title = sidebarCollapsed ? '사이드바 펼치기' : '사이드바 접기';
  });
}
function toggleSidebar() {
  sidebarCollapsed = !sidebarCollapsed;
  try { localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed ? '1' : '0'); } catch (_) { /* 현재 화면에만 적용 */ }
  syncSidebar();
}
['sidebar-toggle', 'sheet-sidebar-toggle'].forEach(id => $(id).addEventListener('click', toggleSidebar));
syncSidebar();
let editing = false;
let view = 'overview';
const current = () => state.characters.find(c => c.id === state.selected);
let messageQueue = Promise.resolve();
function showMessage(message, mode = 'alert', initial = '') {
  const open = () => new Promise(resolve => {
    const dialog = $('message-dialog');
    const input = $('message-input');
    $('message-title').textContent = mode === 'alert' ? '알림' : mode === 'prompt' ? '그룹 이름' : '확인';
    $('message-text').textContent = message;
    $('message-cancel').hidden = mode === 'alert';
    input.hidden = mode !== 'prompt';
    input.value = initial;
    const finish = accepted => {
      dialog.oncancel = null;
      $('message-form').onsubmit = null;
      $('message-cancel').onclick = null;
      $('message-close').onclick = null;
      dialog.close();
      resolve(mode === 'prompt' ? (accepted ? input.value : null) : accepted);
    };
    $('message-form').onsubmit = event => { event.preventDefault(); finish(true); };
    $('message-cancel').onclick = $('message-close').onclick = () => finish(false);
    dialog.oncancel = event => { event.preventDefault(); finish(false); };
    dialog.showModal();
    if (mode === 'prompt') { input.focus(); input.select(); }
    else $('message-confirm').focus();
  });
  const result = messageQueue.then(open);
  messageQueue = result.catch(() => {});
  return result;
}
const showNotice = message => showMessage(message);
const askConfirmation = message => showMessage(message, 'confirm');
const askText = (message, initial = '') => showMessage(message, 'prompt', initial);
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (_) { showNotice('저장 공간에 기록하지 못했습니다. 브라우저 저장 설정을 확인하세요.'); }
}
let repeatTimer = null;
let repeatPointer = null;
function stopRepeating() {
  clearTimeout(repeatTimer);
  repeatTimer = null;
  repeatPointer = null;
}
window.addEventListener('pointerup', stopRepeating);
window.addEventListener('pointercancel', stopRepeating);
window.addEventListener('blur', stopRepeating);
window.addEventListener('pointermove', event => {
  if (!repeatPointer || event.pointerId !== repeatPointer.id) return;
  const rect = repeatPointer.rect;
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) stopRepeating();
});
function enableHold(button, action) {
  let repeated = false;
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || button.disabled) return;
    stopRepeating();
    repeated = false;
    repeatPointer = {id: event.pointerId, rect: button.getBoundingClientRect()};
    const repeat = () => {
      repeated = true;
      action();
      if (repeatPointer) repeatTimer = setTimeout(repeat, 120);
    };
    repeatTimer = setTimeout(repeat, 400);
  });
  button.addEventListener('click', event => {
    if (repeated && event.detail !== 0) { repeated = false; return; }
    action();
  });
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
  const restingCount = members.filter(character => character.resting).length;
  $('group-description').textContent = '함께하는 모험가 ' + members.length + '명' + (restingCount ? ' (휴식 ' + restingCount + '명)' : '');
  $('overview-empty').hidden = members.length > 0;
  const participants = members.filter(character => !character.resting);
  const overviewCards = $('overview-cards');
  const compactCards = participants.length >= 3;
  overviewCards.classList.toggle('overview-grid-compact', compactCards);
  overviewCards.replaceChildren();
  participants.forEach(character => overviewCards.append(makeOverviewCard(character)));
  renderMonsters(group);
  $('character-count').textContent = members.length;
  $('character-list').replaceChildren();
  members.forEach(character => {
    const info = classes[character.classId];
    const button = document.createElement('button');
    button.className = 'character-item' + (view === 'sheet' && character.id === state.selected ? ' active' : '');
    const icon = document.createElement('span'); icon.className = 'char-icon'; renderClassIcon(icon, character.classId);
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
  $('character-subtitle').textContent = info.name;
  renderClassIcon($('hero-emblem'), c.classId);
  $('sheet-level').textContent = '레벨 ' + c.level;
  $('sheet').dataset.class = c.classId;
  ['maxHealth','xp','gold','items','notes'].forEach(key => { $(key).value = c[key]; });
  $('xp-level-ready').hidden = !canLevelUp(c);
  renderHealthStandardWarning($('health-standard-warning'), c);
  renderXpProgress($('xp-progress-detail'), c);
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
    const label = document.createElement('span'); label.textContent = itemData[id - 1][0];
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', itemLabel(id) + ' 제거');
    remove.onclick = () => {
      c.selectedItems = c.selectedItems.filter(item => item !== id);
      c.equippedItems = c.equippedItems.filter(item => item !== id);
      save(); render();
    };
    row.append(createItemSlotIcon(id), createItemNumber(id), label, remove); $('selected-items').append(row);
  });
  const choices = c.classPerkChoices[c.classId];
  const budget = perkBudget(c);
  $('perk-count').textContent = budget.used + '개 선택';
  $('perk-budget-summary').textContent = '선택 가능 ' + budget.available + '개';
  $('perk-budget-detail').textContent = '획득 ' + budget.earned + '개 (레벨 ' + budget.levels + ' + 전투 목표 ' + budget.goals + ' + 보상 ' + budget.bonus + ') · 선택 ' + budget.used + '개';
  $('bonus-perks').value = budget.bonus;
  $('bonus-perks-minus').disabled = budget.bonus <= 0;
  $('bonus-perks-plus').disabled = budget.bonus >= 15;
  $('perk-budget-warning').hidden = budget.over === 0;
  $('perk-budget-warning').textContent = budget.over ? '획득한 수보다 ' + budget.over + '개 초과 선택되어 있습니다. 특혜 ' + budget.over + '개를 선택 해제하고 공격 보정 덱도 되돌려 주세요.' : '';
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
          showNotice('선택 가능한 특혜가 부족합니다. 전투 목표, 레벨 또는 추가 보상을 확인하세요.');
          render(); return;
        }
        choices[index] = next; save(); render();
      });
      const target = document.createElement('label'); target.className = 'perk-box-target';
      target.append(box); controls.append(target);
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
function xpProgressPercent(c) {
  if (c.level >= 9) return 100;
  const start = levelThresholds[c.level - 1];
  const target = levelThresholds[c.level];
  return Math.max(0, Math.min(100, Math.floor((c.xp - start) / (target - start) * 100)));
}
function renderXpProgress(container, character) {
  const percent = xpProgressPercent(character);
  const bar = document.createElement('progress');
  bar.max = 100;
  bar.value = percent;
  bar.setAttribute('aria-label', character.level >= 9 ? '최고 레벨' : '다음 레벨 경험치 진행률');
  container.replaceChildren(bar);
}
// 기본 몬스터만 포함합니다. 보스와 사용자 지정 이름은 직접 입력할 수 있습니다.
const monsterCatalog = ['버믈링 강습병','추종자','거대 독사','돌 골렘','혼돈 악마','쥐 변이체','핏빛 변이체','검은 찌꺼기','핏빛 임프','검은 임프','살아있는 시체','살아있는 영혼','버믈링 정찰병','핏빛 종양','핏빛 공포','교단의 수장'];
// 사자의 턱 구성물 목록: 일반 몬스터의 말 번호 범위.
const monsterNumberLimit = {
  '버믈링 강습병':6, '추종자':6, '거대 독사':10, '돌 골렘':6,
  '혼돈 악마':4, '쥐 변이체':10, '핏빛 변이체':6, '검은 찌꺼기':6,
  '핏빛 임프':10, '검은 임프':10, '살아있는 시체':6,
  '살아있는 영혼':4, '버믈링 정찰병':10, '핏빛 종양':1, '핏빛 공포':1, '교단의 수장':1, '돌 골렘 (22번 보스)':6, '거대 독사 (21번 특수)':10,
  '버믈링 강습병 (22번 특수)':6, '쥐 변이체 (16번 특수 1)':10, '쥐 변이체 (16번 특수 2)':10
};
const customMonster = '__custom__';
function monsterNameKey(name) {
  return name.trim().replace(/\s+/g, ' ').replace(/ \((16번 특수 [12]|21번 특수|22번 보스|22번 특수)\)$/, '').toLocaleLowerCase();
}
// Species colors identify the monster; grade remains on the card border and number.
const monsterTypeColors = {
  '버믈링 강습병':'#e9d7bf', '버믈링 정찰병':'#e3dfbd', '추종자':'#dfd1df',
  '거대 독사':'#cce1c7', '돌 골렘':'#d8d5d0', '혼돈 악마':'#ddd0ee',
  '핏빛 변이체':'#efd1ca', '쥐 변이체':'#e9d5ce', '검은 찌꺼기':'#cbd8d1',
  '검은 임프':'#cfd7e4', '핏빛 임프':'#f0d1d8', '살아있는 시체':'#d8ddc9',
  '살아있는 영혼':'#cfe3e5', '핏빛 종양':'#eec9be', '핏빛 공포':'#e2c8d3',
  '교단의 수장':'#d7d0e6'
};
function monsterTypeColor(name) {
  const key = monsterNameKey(name);
  if (Object.hasOwn(monsterTypeColors, key)) return monsterTypeColors[key];
  let hash = 0;
  for (const character of key) hash = (hash * 31 + character.codePointAt(0)) >>> 0;
  return 'hsl(' + (hash % 360) + ' 28% 86%)';
}
// Card artwork is displayed from the user-referenced Gloomhaven Cards site.
const monsterArtworkSlugs = {
  '버믈링 강습병':'vermling-raider', '버믈링 정찰병':'vermling-scout', '추종자':'zealot',
  '거대 독사':'giant-viper', '돌 골렘':'stone-golem', '혼돈 악마':'chaos-demon',
  '핏빛 변이체':'blood-monstrosity', '쥐 변이체':'rat-monstrosity', '검은 찌꺼기':'black-sludge',
  '검은 임프':'black-imp', '핏빛 임프':'blood-imp', '살아있는 시체':'living-corpse',
  '살아있는 영혼':'living-spirit', '핏빛 종양':'blood-tumor', '핏빛 공포':'blood-horror',
  '교단의 수장':'first-of-the-order'
};
function monsterArtwork(name) {
  const slug = monsterArtworkSlugs[monsterNameKey(name)];
  return slug ? 'https://raw.githubusercontent.com/cmlenius/gloomhaven-card-browser/images/images/monster-stat-cards/jaws-of-the-lion/jl-' + slug + '-0.png' : '';
}
const scenario22Golem = '돌 골렘 (22번 보스)'; // 기존 저장 데이터의 내부 식별자
function isSpecialGolem(name) { return name === scenario22Golem; }
function isTrueBoss(name) { return Object.hasOwn(bossHealthPerCharacter, name) && !isSpecialGolem(name); }
function monsterDisplayName(name) { return isSpecialGolem(name) ? '돌 골렘 (22번 특수)' : name; }
function initialMonsterHealth(name, level, grade, playerCount) {
  if (Object.hasOwn(bossHealthPerCharacter, name)) return bossHealthPerCharacter[name][level] * playerCount;
  return monsterHealth[name]?.[level]?.[grade === 'elite' ? 1 : 0];
}
function selectedMonsterName() {
  return ($('monster-name').value === customMonster ? $('monster-custom-name').value : $('monster-name').value).trim().replace(/\s+/g, ' ');
}
function updateMonsterHealth() {
  const level = Number($('monster-level').value);
  const name = selectedMonsterName();
  const boss = isTrueBoss(name);
  const specialGolem = isSpecialGolem(name);
  if (specialGolem) $('monster-grade').value = 'elite';
  const grade = boss ? 'boss' : $('monster-grade').value;
  const group = state.groups.find(g => g.id === state.selectedGroup);
  $('monster-grade').disabled = boss || specialGolem;
  const hp = initialMonsterHealth(name, level, grade, group.playerCount);
  $('monster-max').value = hp || '';
  const defaults = getMonsterBaseStats({name, level, grade, playerCountAtSpawn:group.playerCount >= 1 && group.playerCount <= 4 ? group.playerCount : undefined});
  $('monster-attack').value = defaults && Number.isInteger(defaults.attack) ? defaults.attack : '';
  $('monster-move').value = defaults && Number.isInteger(defaults.movement) ? defaults.movement : '';
}
let pendingMonsters = [];
function updateMonsterNumbers() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const name = selectedMonsterName();
  const used = new Set([...group.monsters, ...pendingMonsters].filter(m => monsterNameKey(m.name) === monsterNameKey(name)).map(m => m.number));
  const select = $('monster-number');
  const limit = name ? (monsterNumberLimit[name] || 10) : 0;
  const previous = select.value;
  select.replaceChildren();
  if (!limit) {
    const placeholder = document.createElement('option');
    placeholder.value = ''; placeholder.textContent = '몬스터를 선택하세요'; select.append(placeholder);
  }
  for (let number = 1; number <= limit; number++) {
    const option = document.createElement('option');
    option.value = String(number);
    option.textContent = number + '번' + (used.has(number) ? ' · 사용 중' : '');
    option.disabled = used.has(number);
    select.append(option);
  }
  const available = Array.from(select.options).find(option => option.value === previous && !option.disabled)
    || Array.from(select.options).find(option => option.value && !option.disabled);
  select.value = available ? available.value : '';
  select.disabled = !available;
  $('monster-add').disabled = !name || select.value === '';
}
function renderScenarioOptions() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const list = $('scenario-options');
  list.replaceChildren();
  for (let i = 1; i <= 25; i++) {
    const id = String(i);
    const completed = group.completedScenarios.includes(id);
    const row = document.createElement('div');
    row.className = 'scenario-option' + (completed ? ' completed' : '');
    const select = document.createElement('button');
    select.type = 'button'; select.className = 'scenario-option-select';
    select.textContent = '시나리오 ' + id;
    select.disabled = completed;
    select.onclick = () => {
      if (group.completedScenarios.includes(id)) return;
      group.scenarioSelection = id;
      save(); render(); $('scenario-dialog').close();
    };
    const label = document.createElement('label'); label.className = 'scenario-completion';
    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = completed;
    checkbox.disabled = group.scenarioId === id;
    checkbox.setAttribute('aria-label', '시나리오 ' + id + ' 완료 기록');
    checkbox.addEventListener('change', () => {
      if (group.scenarioId === id) return;
      if (checkbox.checked && !group.completedScenarios.includes(id)) group.completedScenarios.push(id);
      if (!checkbox.checked) group.completedScenarios = group.completedScenarios.filter(value => value !== id);
      save(); render(); renderScenarioOptions();
    });
    label.append(checkbox, document.createTextNode('완료'));
    row.append(select, label); list.append(row);
  }
}
$('scenario-select').onclick = () => { renderScenarioOptions(); $('scenario-dialog').showModal(); };
$('close-scenario-dialog').onclick = $('done-scenario-dialog').onclick = () => $('scenario-dialog').close();
$('scenario-start').addEventListener('click', async () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const id = group.scenarioSelection || '';
  const scenario = scenarioData[id];
  if (!scenario) { showNotice('시나리오를 선택해 주세요.'); return; }
  if (group.completedScenarios.includes(id)) { showNotice('완료한 시나리오는 다시 시작할 수 없습니다.'); return; }
  if (group.playerCount < 2 || group.playerCount > 4) { showNotice('시작 방을 배치하려면 그룹에 캐릭터가 2~4명 있어야 합니다.'); return; }
  const level = group.monsterLevel;
  const created = [];
  for (const entry of scenario.initial) {
    const grade = entry['player' + group.playerCount] || entry.type;
    if (!grade) continue;
    const isScaled = Object.hasOwn(bossHealthPerCharacter, entry.name);
    const hp = initialMonsterHealth(entry.name, level, grade, group.playerCount);
    const used = new Set(created.filter(m => monsterNameKey(m.name) === monsterNameKey(entry.name)).map(m => m.number));
    const limit = monsterNumberLimit[entry.name] || 10;
    let number = 1; while (number <= limit && used.has(number)) number++;
    if (!Number.isInteger(hp) || hp < 1 || number > limit) { showNotice('시작 방의 몬스터 정보가 올바르지 않아 배치하지 못했습니다.'); return; }
    created.push({id:'m-' + Date.now().toString(36) + Math.random().toString(36).slice(2), name:entry.name, grade, number, level, hp, maxHp:hp, conditions:[], ...(isScaled ? {playerCountAtSpawn:group.playerCount} : {})});
  }
  if (!await askConfirmation('시나리오 ' + id + '의 시작 방 몬스터 ' + created.length + '마리를 배치합니다.\n\n현재 그룹에 등록된 몬스터 ' + group.monsters.length + '마리는 삭제됩니다.\n계속할까요?')) return;
  group.monsters = created; group.scenarioId = id; group.scenarioSelection = id; group.settlementDone = false; save(); render();
});
const monsterConditions = [
  ['poison','☠','중독'], ['wound','✦','부상'], ['stun','✹','기절'],
  ['disarm','⚔','무장해제'], ['muddle','？','혼란'], ['immobilize','⛓','이동불가'],
  ['strengthen','✧','강화']
];
const playerConditions = [...monsterConditions];
const scenarioRules = [
  {gold:2, trap:2, xp:4}, {gold:2, trap:3, xp:6},
  {gold:3, trap:4, xp:8}, {gold:3, trap:5, xp:10},
  {gold:4, trap:6, xp:12}, {gold:4, trap:7, xp:14},
  {gold:5, trap:8, xp:16}, {gold:6, trap:9, xp:18}
];
function scenarioBonusExperience(group, level) {
  return ['1','2'].includes(group.scenarioId) ? 0 : scenarioRules[level].xp;
}
function getMonsterBaseStats(monster) {
  const table = monsterBaseStats[monster.name];
  const specialGolem = isSpecialGolem(monster.name);
  const gradeMatches = specialGolem ? ['elite','boss'].includes(monster.grade) : (monster.grade === 'boss') === isTrueBoss(monster.name);
  const compatible = table && gradeMatches && Number.isInteger(monster.level) && table[monster.level];
  const row = compatible ? table[monster.level][specialGolem ? 0 : monster.grade === 'elite' ? 1 : 0] : null;
  const hasAttackOverride = Number.isInteger(monster.baseAttackOverride);
  const hasMoveOverride = Number.isInteger(monster.baseMovementOverride);
  if (!row && !hasAttackOverride && !hasMoveOverride) return null;
  let movement = row ? row[0] : undefined;
  let attack = row ? row[1] : undefined;
  if (typeof attack === 'string' && /^C(?:[+-]\d+)?$/.test(attack)) {
    const modifier = Number(attack.slice(1) || 0);
    attack = Number.isInteger(monster.playerCountAtSpawn)
      ? monster.playerCountAtSpawn + modifier
      : '참여 인원' + (modifier > 0 ? '+' + modifier : modifier < 0 ? String(modifier) : '');
  }
  if (hasAttackOverride) attack = monster.baseAttackOverride;
  if (hasMoveOverride) movement = monster.baseMovementOverride;
  return {movement, attack};
}
function getMonsterBaseShield(monster) {
  if (!Number.isInteger(monster.level) || monster.level < 0 || monster.level > 7 || !monsterBaseStats[monster.name]) return null;
  const specialGolem = isSpecialGolem(monster.name);
  if (specialGolem && !['elite', 'boss'].includes(monster.grade)) return null;
  if (!specialGolem && !['normal', 'elite', 'boss'].includes(monster.grade)) return null;
  const key = specialGolem ? '돌 골렘' : monster.name;
  return monsterBaseShields[key]?.[monster.level]?.[specialGolem || monster.grade === 'elite' ? 1 : 0] ?? 0;
}
// Permanent attack conditions printed on Jaws of the Lion monster stat cards.
function getMonsterAttackEffects(monster) {
  const {name, level, grade} = monster;
  if (!Number.isInteger(level) || level < 0 || level > 7 || !['normal', 'elite'].includes(grade)) return [];
  const elite = grade === 'elite';
  if (name === '거대 독사' || name === '거대 독사 (21번 특수)') return ['중독'];
  if (name === '혼돈 악마') return ['혼란'];
  if (name === '추종자' && level >= (elite ? 1 : 3)) return ['부상'];
  if (name === '검은 찌꺼기' && level >= (elite ? 3 : 5)) return ['중독'];
  if (name === '검은 임프' && level >= (elite ? 0 : 1)) return ['중독'];
  if (name === '핏빛 임프' && level >= (elite ? 0 : 1)) return ['혼란'];
  if (name === '살아있는 시체' && level >= (elite ? 4 : 6)) return ['중독'];
  return [];
}
function getMonsterDeathEffect(monster) {
  const {name, level, grade} = monster;
  if (!Number.isInteger(level) || level < 0 || level > 7 || !['normal', 'elite'].includes(grade)) return '';
  if (name === '쥐 변이체') {
    const damage = (grade === 'elite' ? [1,2,2,2,3,3,3,4] : [1,1,1,2,2,2,3,3])[level];
    return '처치 시 인접한 모든 캐릭터·몬스터에게 피해 ' + damage;
  }
  if (name === '쥐 변이체 (16번 특수 1)' || name === '쥐 변이체 (16번 특수 2)') return '처치 효과: 시나리오 16 특수 규칙 확인';
  if (name === '핏빛 변이체') {
    const damage = (grade === 'elite' ? [1,3,3,4,4,5,5,5] : [1,2,2,3,3,3,3,4])[level];
    return '처치 시 인접한 모든 캐릭터·몬스터에게 피해 ' + damage;
  }
  return '';
}
function renderScenarioRules(level) {
  const rules = scenarioRules[level];
  $('scenario-trap-damage').textContent = rules.trap;
}
function isScenarioLevelLocked(group) {
  return Boolean(group.scenarioId || group.monsters.length);
}
function renderMonsters(group) {
  const previousLevel = $('monster-level').value;
  const members = state.characters.filter(character => character.groupId === group.id && !character.resting);
  group.playerCount = members.length;
  const recommendedLevel = members.length
    ? Math.ceil(members.reduce((sum, character) => sum + character.level, 0) / members.length / 2)
    : null;
  $('monster-level-label').textContent = recommendedLevel === null ? '난이도' : '난이도(' + recommendedLevel + ')';
  $('monster-level-label').title = recommendedLevel === null ? '' : '괄호 안 숫자는 그룹 기준 추천 난이도입니다.';
  if (!isScenarioLevelLocked(group) && !group.difficultyChosen) group.monsterLevel = recommendedLevel ?? 1;
  $('monster-level').value = String(group.monsterLevel);
  $('monster-level').disabled = false;

  renderScenarioRules(group.monsterLevel);
  const selectedScenario = group.scenarioSelection ?? group.scenarioId ?? group.lastScenarioId ?? '';
  const isCompleted = group.completedScenarios.includes(selectedScenario);
  $('scenario-select').textContent = selectedScenario ? '시나리오 ' + selectedScenario + (isCompleted ? ' · 완료' : '') : '선택하기';
  $('scenario-start').disabled = !selectedScenario || isCompleted;
  const list = $('monster-list'); list.replaceChildren();
  $('finish-scenario').disabled = group.settlementDone;
  $('finish-scenario').textContent = group.settlementDone ? '정산 완료' : '시나리오 종료';
  $('monster-empty').hidden = group.monsters.length > 0;
  const select = $('monster-name');
  const previous = select.value;
  select.replaceChildren();
  const placeholder = document.createElement('option'); placeholder.value = ''; placeholder.textContent = '몬스터 선택'; select.append(placeholder);
  const names = group.scenarioId ? scenarioData[group.scenarioId].monsters : [...new Set([...monsterCatalog, ...group.monsters.map(m => m.name)])];
  names.forEach(name => { const option = document.createElement('option'); option.value = name; option.textContent = isTrueBoss(name) ? '???' : monsterDisplayName(name); select.append(option); });
  if (!group.scenarioId) { const custom = document.createElement('option'); custom.value = customMonster; custom.textContent = '직접 입력'; select.append(custom); }
  select.value = ((!group.scenarioId && previous === customMonster) || names.includes(previous)) ? previous : '';
  if (previousLevel !== String(group.monsterLevel) || previous !== select.value || (!isScenarioLevelLocked(group) && Object.hasOwn(bossHealthPerCharacter, select.value))) updateMonsterHealth();
  $('monster-custom-name').hidden = select.value !== customMonster;
  $('monster-custom-name').required = select.value === customMonster;
  updateMonsterNumbers();
  const sortedMonsters = [...group.monsters].sort((a, b) =>
    monsterNameKey(a.name).localeCompare(monsterNameKey(b.name), 'ko') || a.number - b.number || a.name.localeCompare(b.name, 'ko')
  );
  sortedMonsters.forEach(monster => {
    const card = document.createElement('article');
    const displayName = monsterDisplayName(monster.name);
    const displayGrade = isSpecialGolem(monster.name) ? 'elite' : monster.grade;
    card.className = 'monster-card ' + (displayGrade === 'boss' ? 'monster-boss' : displayGrade === 'elite' ? 'monster-elite' : 'monster-normal') + (monster.hp === 0 ? ' monster-defeated' : '');
    const header = document.createElement('div'); header.className = 'monster-card-header';
    header.style.backgroundColor = monsterTypeColor(monster.name);
    const artwork = monsterArtwork(monster.name);
    let artworkLayer = null;
    if (artwork) {
      artworkLayer = document.createElement('span'); artworkLayer.className = 'monster-card-art';
      artworkLayer.setAttribute('aria-hidden', 'true');
      artworkLayer.style.backgroundImage = 'url("' + artwork + '")';
      header.classList.add('has-monster-art');
    }
    const number = document.createElement('select'); number.className = 'monster-number monster-number-select';
    number.setAttribute('aria-label', displayName + ' 번호 변경');
    number.title = '몬스터 번호 변경';
    const limit = monsterNumberLimit[monster.name] || 10;
    const usedNumbers = new Set(group.monsters.filter(m => m.id !== monster.id && monsterNameKey(m.name) === monsterNameKey(monster.name)).map(m => m.number));
    const numbers = Array.from({length: limit}, (_, i) => i + 1);
    if (!numbers.includes(monster.number)) numbers.push(monster.number);
    numbers.sort((a, b) => a - b).forEach(value => {
      const option = document.createElement('option'); option.value = String(value); option.textContent = String(value);
      option.disabled = value !== monster.number && usedNumbers.has(value);
      number.append(option);
    });
    number.value = String(monster.number);
    number.onchange = () => {
      const value = Number(number.value);
      if (!Number.isInteger(value) || value < 1 || value > limit || usedNumbers.has(value)) { render(); return; }
      monster.number = value; save(); render();
    };
    const identity = document.createElement('div'); identity.className = 'monster-identity';
    const name = document.createElement('strong'); name.textContent = displayName;
    const badges = document.createElement('div'); badges.className = 'monster-badges';
    const grade = document.createElement('span'); grade.className = 'monster-grade-badge';
    grade.textContent = displayGrade === 'boss' ? '보스' : displayGrade === 'elite' ? '정예' : '일반';
    badges.append(grade);
    if (Number.isInteger(monster.level)) {
      const level = document.createElement('span'); level.className = 'monster-level-badge';
      level.textContent = '레벨 ' + monster.level;
      badges.append(level);
    }
    identity.append(name, badges);
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'monster-remove'; remove.textContent = '×'; remove.setAttribute('aria-label', displayName + ' ' + monster.number + '번 삭제');
    remove.onclick = async () => {
      if (!await askConfirmation(displayName + ' ' + monster.number + '번을 목록에서 제거할까요?')) return;
      group.monsters = group.monsters.filter(m => m.id !== monster.id); save(); render();
    };
    header.append(number, identity, remove);
    if (artworkLayer) header.append(artworkLayer);
    const baseStats = getMonsterBaseStats(monster);
    const attributes = document.createElement('div'); attributes.className = 'monster-base-stats';
    attributes.title = '몬스터의 기본 수치입니다. 실제 이동과 공격은 능력 카드의 행동 및 보정을 확인하세요.';
    if (baseStats && typeof baseStats.attack === 'string') attributes.title += ' 참여 인원은 이 보스가 등장할 당시의 인원입니다.';
    if (baseStats) {
      const attack = document.createElement('span'); attack.className = 'monster-base-stat';
      const attackLabel = document.createElement('span'); attackLabel.textContent = '공격';
      const attackValue = document.createElement('strong'); attackValue.textContent = baseStats.attack === undefined ? '미입력' : baseStats.attack === null ? '—' : String(baseStats.attack);
      attack.append(attackLabel, attackValue);
      const movement = document.createElement('span'); movement.className = 'monster-base-stat';
      const movementLabel = document.createElement('span'); movementLabel.textContent = '이동';
      const movementValue = document.createElement('strong'); movementValue.textContent = baseStats.movement === undefined ? '미입력' : baseStats.movement === null ? '—' : String(baseStats.movement);
      movement.append(movementLabel, movementValue);
      const shield = document.createElement('span'); shield.className = 'monster-base-stat monster-shield-stat';
      const shieldLabel = document.createElement('span'); shieldLabel.textContent = '방어';
      const shieldValue = document.createElement('strong');
      const shieldAmount = getMonsterBaseShield(monster);
      if (shieldAmount > 0) shield.classList.add('monster-shield-active');
      shieldValue.textContent = shieldAmount === null ? '—' : String(shieldAmount);
      shield.title = '상시 방어. 공격 피해에 적용하며 함정과 부상 피해에는 적용하지 않습니다.';
      shield.append(shieldLabel, shieldValue);
      attributes.append(attack, movement, shield);
    } else {
      attributes.textContent = '공격·이동·방어: 실물 카드 확인';
    }
    const health = document.createElement('div'); health.className = 'monster-health';
    health.setAttribute('aria-label', displayName + ' ' + monster.number + '번 생명력 ' + monster.hp + ' / ' + monster.maxHp);
    const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−1'; minus.setAttribute('aria-label', displayName + ' ' + monster.number + '번 체력 1 감소');
    minus.disabled = monster.hp === 0;
    enableHold(minus, () => { monster.hp = Math.max(0, monster.hp - 1); save(); render(); });
    const value = document.createElement('div'); value.className = 'monster-health-value' + (String(monster.hp).length + String(monster.maxHp).length > 5 ? ' monster-health-long' : '');
    const hp = document.createElement('strong'); hp.textContent = monster.hp;
    const maximum = document.createElement('span'); maximum.textContent = ' / ' + monster.maxHp;
    value.append(hp, maximum);
    const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+1'; plus.setAttribute('aria-label', displayName + ' ' + monster.number + '번 체력 1 증가');
    plus.disabled = monster.hp >= monster.maxHp;
    enableHold(plus, () => { monster.hp = Math.min(monster.maxHp, monster.hp + 1); save(); render(); });
    health.append(minus, value, plus);
    const conditions = document.createElement('div'); conditions.className = 'monster-conditions'; conditions.setAttribute('aria-label', displayName + ' ' + monster.number + '번 상태 이상');
    const immunities = Object.hasOwn(bossImmunities, monster.name) ? bossImmunities[monster.name] : [];
    monsterConditions.forEach(([key, symbol, label]) => {
      const button = document.createElement('button'); button.type = 'button';
      const active = monster.conditions.includes(key);
      const immune = immunities.includes(key);
      button.className = 'condition condition-' + key + (active ? ' active' : '') + (immune ? ' immune' : '');
      button.disabled = immune && !active;
      button.title = immune ? (active ? '면역 상태입니다. 눌러 기존 표시를 해제하세요.' : '이 보스는 이 상태에 면역입니다.') : label;
      button.setAttribute('aria-pressed', active); button.setAttribute('aria-label', label + (immune ? active ? ' 면역, 기존 표시 해제' : ' 면역' : ''));
      const icon = document.createElement('span'); icon.className = 'condition-icon'; icon.textContent = symbol;
      const text = document.createElement('span'); text.textContent = label; button.append(icon, text);
      button.onclick = () => {
        monster.conditions = active ? monster.conditions.filter(c => c !== key) : [...monster.conditions, key];
        save(); render();
      };
      conditions.append(button);
    });
    card.append(header, attributes);
    const attackEffects = getMonsterAttackEffects(monster);
    if (monsterNameKey(monster.name) === '쥐 변이체' && monster.grade === 'elite' && Number.isInteger(monster.level) && monster.level >= 1 && monster.level <= 7) attackEffects.push('유리함');
    const defenderDisadvantage = monster.name === '검은 임프' && monster.grade === 'elite' && Number.isInteger(monster.level) && monster.level >= 3 && monster.level <= 7;
    const deathEffect = getMonsterDeathEffect(monster);
    const deathBadge = monster.name === '쥐 변이체 (16번 특수 1)' || monster.name === '쥐 변이체 (16번 특수 2)' ? '처치 효과' : '처치피해';
    {
      const effects = document.createElement('div'); effects.className = 'monster-attack-effects';
      const known = Object.hasOwn(monsterBaseStats, monster.name) && Number.isInteger(monster.level) && monster.level >= 0 && monster.level <= 7;
      const value = [...attackEffects, ...(deathEffect ? [deathBadge] : []), ...(defenderDisadvantage ? ['이 몬스터를 공격할 때 불리함'] : [])].join(', ') || (known ? '없음' : '확인 필요');
      effects.setAttribute('aria-label', '기본 공격 효과: ' + value);
      const label = document.createElement('span'); label.className = 'monster-attack-effects-label'; label.textContent = '공격 효과';
      effects.append(label);
      if (!attackEffects.length && !deathEffect && !defenderDisadvantage) {
        const empty = document.createElement('span'); empty.className = 'monster-attack-effect-empty'; empty.textContent = value; effects.append(empty);
      }
      attackEffects.forEach(effect => {
        const badge = document.createElement('span'); badge.className = 'monster-attack-effect';
        badge.textContent = effect; badge.title = '이 몬스터의 모든 공격에 적용'; effects.append(badge);
      });
      if (deathEffect) {
        const badge = document.createElement('span'); badge.className = 'monster-attack-effect monster-death-badge';
        badge.textContent = deathBadge; badge.title = deathEffect; effects.append(badge);
      }
      if (defenderDisadvantage) {
        const badge = document.createElement('span'); badge.className = 'monster-attack-effect';
        badge.textContent = '공격자 불리함'; badge.title = '이 몬스터를 공격하는 적은 불리함을 받습니다.'; effects.append(badge);
      }
      card.append(effects);
    }
    card.append(health, conditions);
    if (monster.name === '살아있는 영혼' && monster.grade === 'elite' && monster.level === 6 && monster.maxHp === 11) {
      const correction = document.createElement('div'); correction.className = 'monster-health-correction';
      const message = document.createElement('span'); message.textContent = '정예 레벨 6 기본 최대 체력 13 · 현재 체력 확인';
      const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = '최대 13 적용';
      apply.setAttribute('aria-label', displayName + ' ' + monster.number + '번의 기본 최대 체력 13 적용');
      apply.onclick = () => { monster.maxHp = 13; monster.hp = Math.min(13, monster.hp + 2); save(); render(); };
      correction.append(message, apply); card.append(correction);
    }
    if (monster.name === '거대 독사 (21번 특수)' && monster.maxHp !== 1) {
      const correction = document.createElement('div'); correction.className = 'monster-health-correction';
      const message = document.createElement('span'); message.textContent = '특수 독사 최대 체력 1 · 현재 체력 확인';
      const apply = document.createElement('button'); apply.type = 'button'; apply.textContent = '최대 1 적용';
      apply.setAttribute('aria-label', displayName + ' ' + monster.number + '번 최대 체력을 1로 적용');
      apply.onclick = () => { monster.maxHp = 1; monster.hp = Math.min(monster.hp, 1); save(); render(); };
      correction.append(message, apply); card.append(correction);
    }
    if (monster.hp === 0) {
      Array.from(card.children).forEach(child => { child.inert = true; });
      const overlay = document.createElement('div'); overlay.className = 'monster-defeated-overlay';
      const label = document.createElement('strong'); label.textContent = '처치됨';
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'exhausted-cancel';
      cancel.textContent = '×'; cancel.setAttribute('aria-label', displayName + ' ' + monster.number + '번 처치 취소, 생명력 1로 복원');
      cancel.onclick = () => { monster.hp = 1; save(); render(); };
      const removeDefeated = document.createElement('button'); removeDefeated.type = 'button'; removeDefeated.className = 'monster-defeated-remove';
      removeDefeated.textContent = '목록에서 제거';
      removeDefeated.onclick = remove.onclick;
      overlay.append(label);
      if (deathEffect) {
        const death = document.createElement('span'); death.className = 'monster-defeated-effect'; death.textContent = deathEffect; overlay.append(death);
      }
      overlay.append(cancel, removeDefeated); card.append(overlay);
    }
    list.append(card);
  });
}
$('monster-name').addEventListener('change', () => {
  $('monster-number').value = '';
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
  const group = state.groups.find(g => g.id === state.selectedGroup);
  group.monsterLevel = level;
  group.difficultyChosen = true;
  save(); updateMonsterHealth(); renderScenarioRules(level);
});
$('open-condition-help').onclick = () => $('condition-dialog').showModal();
$('close-condition-help').onclick = $('done-condition-help').onclick = () => $('condition-dialog').close();
let settlementDraft = null;
let settlementFieldId = 0;
function createSettlementNumber(labelText, characterName) {
  const field = document.createElement('div'); field.className = 'settlement-field';
  const label = document.createElement('label'); label.textContent = labelText;
  const input = document.createElement('input');
  input.id = 'settlement-number-' + (++settlementFieldId);
  input.type = 'number'; input.min = '0'; input.max = '999999'; input.step = '1'; input.value = '0'; input.required = true;
  input.setAttribute('aria-label', characterName + ' ' + labelText);
  label.htmlFor = input.id;
  const controls = document.createElement('div'); controls.className = 'settlement-number-controls';
  const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−';
  const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+';
  minus.setAttribute('aria-label', characterName + ' ' + labelText + ' 감소');
  plus.setAttribute('aria-label', characterName + ' ' + labelText + ' 증가');
  function change(delta) {
    if (input.disabled) return;
    const currentValue = settlementNumber(input) ?? 0;
    input.value = String(Math.max(0, Math.min(999999, currentValue + delta)));
    settlementPreview();
  }
  enableHold(minus, () => change(-1));
  enableHold(plus, () => change(1));
  controls.append(minus, input, plus);
  field.append(label, controls);
  return {label:field, input, minus, plus};
}
function syncSettlementNumber(field) {
  const value = settlementNumber(field.input);
  field.minus.disabled = field.input.disabled || value === 0;
  field.plus.disabled = field.input.disabled || value === 999999;
}
function settlementNumber(input) {
  if (input.value === '') return null;
  const value = Number(input.value);
  return Number.isSafeInteger(value) && value >= 0 && value <= 999999 ? value : null;
}
function settlementPreview() {
  if (!settlementDraft) return null;
  const outcome = settlementDraft.outcome;
  const success = outcome === 'success';
  const rules = scenarioRules[settlementDraft.level];
  const results = [];
  let invalid = false;
  settlementDraft.rows.forEach(row => {
    row.extraXp.input.disabled = !row.include.checked;
    row.extraGold.input.disabled = !row.include.checked;
    row.tokens.input.disabled = !row.include.checked;
    row.combatXp.input.disabled = !row.include.checked;
    [row.tokens, row.combatXp, row.extraXp, row.extraGold].forEach(syncSettlementNumber);
    row.element.classList.toggle('excluded', !row.include.checked);
    if (!row.include.checked) { row.summary.textContent = '정산에서 제외'; return; }
    const tokens = settlementNumber(row.tokens.input);
    const combatXp = settlementNumber(row.combatXp.input);
    const extraXp = settlementNumber(row.extraXp.input);
    const extraGold = settlementNumber(row.extraGold.input);
    if (tokens === null || combatXp === null || extraXp === null || extraGold === null) {
      invalid = true; row.summary.textContent = '0 이상의 정수를 입력해 주세요.'; return;
    }
    const xp = combatXp + (success ? scenarioBonusExperience(settlementDraft.group, settlementDraft.level) : 0) + extraXp;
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
function clearGroupPlayerConditions(groupId) {
  state.characters.filter(character => character.groupId === groupId).forEach(character => { character.playerConditions = []; });
}
async function openSettlement() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (group.settlementDone) return;
  const characters = state.characters.filter(c => c.groupId === group.id);
  if (!characters.length) {
    if (!await askConfirmation('정산할 캐릭터가 없습니다. 현재 그룹의 몬스터를 모두 정리하고 시나리오를 종료할까요?')) return;
    clearGroupPlayerConditions(group.id); group.monsters = []; group.settlementDone = true; group.lastScenarioId = group.scenarioId; group.scenarioSelection = group.scenarioId || group.scenarioSelection || ''; group.scenarioId = null; group.difficultyChosen = false; save(); render(); return;
  }
  settlementDraft = {group, level:group.monsterLevel, outcome:'', rows:[]};
  $('settlement-success').setAttribute('aria-pressed', 'false');
  $('settlement-failure').setAttribute('aria-pressed', 'false');
  $('settlement-context').textContent = (group.scenarioId ? '시나리오 ' + group.scenarioId + ' · ' : '') + '난이도 ' + group.monsterLevel;
  const rules = scenarioRules[group.monsterLevel];
  $('settlement-rules').textContent = '돈 토큰 1개  ' + rules.gold + 'G  ·  성공 보너스  ' + scenarioBonusExperience(group, group.monsterLevel) + ' XP';
  $('settlement-rows').replaceChildren();
  characters.forEach(character => {
    const element = document.createElement('section'); element.className = 'settlement-row class-' + character.classId;
    const header = document.createElement('label'); header.className = 'settlement-member';
    const include = document.createElement('input'); include.type = 'checkbox'; include.checked = !character.resting;
    const name = document.createElement('span'); name.textContent = character.name + ' · ' + classes[character.classId].name;
    header.append(include, name);
    const fields = document.createElement('div'); fields.className = 'settlement-fields';
    const tokens = createSettlementNumber('돈 토큰', character.name);
    const combatXp = createSettlementNumber('전투 중 획득 XP', character.name);
    const extraXp = createSettlementNumber('추가 획득 XP', character.name);
    const extraGold = createSettlementNumber('추가 획득 골드', character.name);
    fields.append(combatXp.label, tokens.label, extraXp.label, extraGold.label);
    const summary = document.createElement('p'); summary.className = 'settlement-preview';
    element.append(header, fields, summary); $('settlement-rows').append(element);
    const row = {character, element, include, tokens, combatXp, extraXp, extraGold, summary};
    settlementDraft.rows.push(row);
    include.addEventListener('change', settlementPreview);
    [tokens.input, combatXp.input, extraXp.input, extraGold.input].forEach(input => input.addEventListener('input', settlementPreview));
  });
  settlementPreview(); $('settlement-dialog').showModal();
}
$('close-level-up').onclick = () => $('level-up-dialog').close();
$('xp-level-ready').onclick = () => {
  const character = current();
  if (!character || !canLevelUp(character)) return;
  const from = character.level;
  changeLevel(character, from + 1);
  save(); render();
  const list = $('level-up-results'); list.replaceChildren();
  const item = document.createElement('li'); item.textContent = character.name + ' · 레벨 ' + from + ' → ' + character.level;
  list.append(item);
  $('level-up-five').hidden = character.level !== 5;
  $('level-up-dialog').showModal();
};
$('finish-scenario').addEventListener('click', openSettlement);
function selectSettlementOutcome(outcome) {
  if (!settlementDraft) return;
  settlementDraft.outcome = outcome;
  $('settlement-success').setAttribute('aria-pressed', String(outcome === 'success'));
  $('settlement-failure').setAttribute('aria-pressed', String(outcome === 'failure'));
  settlementPreview();
}
$('settlement-success').onclick = () => selectSettlementOutcome('success');
$('settlement-failure').onclick = () => selectSettlementOutcome('failure');
$('close-settlement').onclick = $('cancel-settlement').onclick = () => { $('settlement-dialog').close(); settlementDraft = null; };
$('settlement-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!settlementDraft || settlementDraft.group.settlementDone || state.selectedGroup !== settlementDraft.group.id) return;
  const results = settlementPreview();
  if (!results) return;
  const levelUps = [];
  results.forEach(({character, xp, gold}) => {
    character.xp += xp;
    character.gold += gold;
    const previousLevel = character.level;
    while (canLevelUp(character)) changeLevel(character, character.level + 1);
    character.health = character.maxHealth;
    if (character.level > previousLevel) {
      levelUps.push({name: character.name, from: previousLevel, to: character.level});
    }
  });
  if (settlementDraft.outcome === 'success' && settlementDraft.group.scenarioId && !settlementDraft.group.completedScenarios.includes(settlementDraft.group.scenarioId)) {
    settlementDraft.group.completedScenarios.push(settlementDraft.group.scenarioId);
  }
  clearGroupPlayerConditions(settlementDraft.group.id);
  settlementDraft.group.monsters = [];
  settlementDraft.group.settlementDone = true;
  settlementDraft.group.lastScenarioId = settlementDraft.group.scenarioId;
  settlementDraft.group.scenarioSelection = settlementDraft.group.scenarioId || settlementDraft.group.scenarioSelection || '';
  settlementDraft.group.scenarioId = null;
  settlementDraft.group.difficultyChosen = false;
  save(); $('settlement-dialog').close(); settlementDraft = null; render();
  if (levelUps.length) {
    const list = $('level-up-results');
    list.replaceChildren();
    levelUps.forEach(({name, from, to}) => {
      const item = document.createElement('li');
      item.textContent = name + ' · 레벨 ' + from + ' → ' + to + ' (+' + (to - from) + ')';
      list.append(item);
    });
    $('level-up-five').hidden = !levelUps.some(({from, to}) => from < 5 && to >= 5);
    $('level-up-dialog').showModal();
  }
});
function renderPendingMonsters() {
  const list = $('monster-queue-list'); list.replaceChildren();
  $('monster-queue-count').textContent = pendingMonsters.length + '마리';
  $('monster-queue-empty').hidden = pendingMonsters.length > 0;
  $('confirm-monster-dialog').disabled = pendingMonsters.length === 0;
  pendingMonsters.forEach(monster => {
    const row = document.createElement('li'); row.className = 'monster-queue-row';
    const label = document.createElement('span');
    const grade = monster.grade === 'boss' ? '보스' : monster.grade === 'elite' ? '정예' : '일반';
    label.textContent = monsterDisplayName(monster.name) + ' · ' + grade + ' · ' + monster.number + '번';
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'monster-queue-remove';
    remove.textContent = '×'; remove.setAttribute('aria-label', label.textContent + ' 목록에서 삭제');
    remove.onclick = () => { pendingMonsters = pendingMonsters.filter(item => item.id !== monster.id); renderPendingMonsters(); updateMonsterNumbers(); };
    row.append(label, remove); list.append(row);
  });
}
$('open-monster-dialog').onclick = () => { pendingMonsters = []; renderPendingMonsters(); updateMonsterNumbers(); updateMonsterHealth(); $('monster-dialog').showModal(); };
$('close-monster-dialog').onclick = $('cancel-monster-dialog').onclick = () => $('monster-dialog').close();
$('monster-dialog').addEventListener('close', () => { pendingMonsters = []; });
$('confirm-monster-dialog').onclick = () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (!pendingMonsters.length || !group) return;
  const used = new Set(group.monsters.map(m => monsterNameKey(m.name) + ':' + m.number));
  if (pendingMonsters.some(m => used.has(monsterNameKey(m.name) + ':' + m.number) || (group.scenarioId && !scenarioData[group.scenarioId].monsters.includes(m.name)))) {
    showNotice('몬스터 목록이 변경되었습니다. 번호와 시나리오를 확인해 주세요.'); return;
  }
  group.monsters.push(...pendingMonsters); group.settlementDone = false;
  pendingMonsters = []; save(); $('monster-dialog').close(); render();
};
$('monster-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = selectedMonsterName();
  const grade = isSpecialGolem(name) ? 'elite' : isTrueBoss(name) ? 'boss' : $('monster-grade').value;
  const number = Number($('monster-number').value);
  const level = Number($('monster-level').value);
  const maxHp = Number($('monster-max').value);
  const attackInput = $('monster-attack').value;
  const movementInput = $('monster-move').value;
  const attack = attackInput === '' ? null : Number(attackInput);
  const movement = movementInput === '' ? null : Number(movementInput);
  if ([attack, movement].some(value => value !== null && (!Number.isInteger(value) || value < 0 || value > 9999))) {
    showNotice('기본 공격력과 이동력은 0부터 9999까지 정수로 입력해 주세요.'); return;
  }
  if (!name || name.length > 40 || !['normal','elite','boss'].includes(grade) || !Number.isInteger(number) || number < 1 || number > 10 || !Number.isInteger(level) || level < 0 || level > 7 || !Number.isInteger(maxHp) || maxHp < 1 || maxHp > 9999) {
    showNotice('몬스터 이름, 등급, 번호와 최대 체력을 확인해 주세요.'); return;
  }
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (group.scenarioId && !scenarioData[group.scenarioId].monsters.includes(name)) { showNotice('이 시나리오에 등록되지 않은 몬스터입니다.'); return; }
  if (number > (monsterNumberLimit[name] || 10)) {
    showNotice('이 몬스터 종류에서 사용할 수 없는 번호입니다.'); return;
  }
  if ([...group.monsters, ...pendingMonsters].some(m => monsterNameKey(m.name) === monsterNameKey(name) && m.number === number)) {
    showNotice('같은 이름과 번호의 몬스터가 이미 있습니다.'); return;
  }
  const playerCountAtSpawn = group.playerCount >= 1 && group.playerCount <= 4 ? group.playerCount : null;
  const defaults = getMonsterBaseStats({name, grade, level, playerCountAtSpawn});
  const baseAttackOverride = attack !== null && (!defaults || defaults.attack !== attack) ? {baseAttackOverride:attack} : {};
  const baseMovementOverride = movement !== null && (!defaults || defaults.movement !== movement) ? {baseMovementOverride:movement} : {};
  pendingMonsters.push({id:'m-' + Date.now().toString(36) + Math.random().toString(36).slice(2), name, grade, number, level, hp:maxHp, maxHp, conditions:[], ...(Object.hasOwn(bossHealthPerCharacter, name) && playerCountAtSpawn !== null ? {playerCountAtSpawn} : {}), ...baseAttackOverride, ...baseMovementOverride});
  renderPendingMonsters(); updateMonsterNumbers();
});
function makeOverviewCard(c) {
  const card = document.createElement('article'); card.className = 'overview-card class-' + c.classId;
  const header = document.createElement('div'); header.className = 'overview-card-head';
  const identity = document.createElement('div'); identity.className = 'overview-identity';
  const icon = document.createElement('span'); icon.className = 'overview-icon'; renderClassIcon(icon, c.classId);
  const info = document.createElement('div');
  const name = document.createElement('h2'); name.textContent = c.name;
  const subtitle = document.createElement('p'); subtitle.textContent = classes[c.classId].name;
  const level = document.createElement('span'); level.className = 'overview-level'; level.textContent = '레벨 ' + c.level;
  info.append(name, subtitle, level); identity.append(icon, info);
  const detail = document.createElement('button'); detail.className = 'overview-detail'; detail.textContent = '상세 보기';
  detail.onclick = () => { state.selected = c.id; view = 'sheet'; save(); render(); };
  header.append(identity, detail); card.append(header);
  const stats = document.createElement('div'); stats.className = 'overview-stats';
  [['health','최대 생명력','♥'], ['xp','경험치','◆'], ['gold','골드','●']].forEach(([key, label, symbol]) => {
    const tile = document.createElement('div'); tile.className = 'overview-stat overview-stat-' + key;
    const title = document.createElement('div'); title.className = 'overview-stat-label'; title.textContent = symbol + ' ' + label;
    if (key === 'xp' && canLevelUp(c)) {
      const badge = document.createElement('span'); badge.className = 'xp-level-ready'; badge.textContent = '레벨업 가능'; title.append(badge);
    }
    const value = document.createElement('div');
    const valueText = String(key === 'health' ? c.maxHealth : c[key]);
    value.className = 'overview-stat-value' + (valueText.length > 6 ? ' stat-value-long' : '');
    value.textContent = valueText;
    tile.append(title, value);
    if (key === 'xp') {
      const progress = document.createElement('div'); progress.className = 'xp-progress';
      renderXpProgress(progress, c);
      tile.append(progress);
    }
    stats.append(tile);
  });
  card.append(stats);
  const conditions = document.createElement('div'); conditions.className = 'player-conditions';
  conditions.setAttribute('role', 'group'); conditions.setAttribute('aria-label', c.name + ' 상태 이상');
  playerConditions.forEach(([key, symbol, label]) => {
    const active = c.playerConditions.includes(key);
    const button = document.createElement('button'); button.type = 'button';
    button.className = 'condition player-condition condition-' + key + (active ? ' active' : '');
    button.setAttribute('aria-label', c.name + ' ' + label);
    button.setAttribute('aria-pressed', String(active));
    const icon = document.createElement('span'); icon.className = 'condition-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = symbol;
    const text = document.createElement('span'); text.textContent = label;
    button.append(icon, text);
    button.onclick = () => {
      c.playerConditions = active ? c.playerConditions.filter(condition => condition !== key) : [...c.playerConditions, key];
      save(); render();
    };
    conditions.append(button);
  });
  card.append(conditions);
  const healthWarning = document.createElement('div'); healthWarning.className = 'health-standard-warning overview-health-warning';
  renderHealthStandardWarning(healthWarning, c); card.append(healthWarning);
  const meta = document.createElement('div'); meta.className = 'overview-meta';
  const budget = perkBudget(c);
  meta.textContent = '전투 목표 ' + c.checks.filter(Boolean).length + ' / 18  ·  ' + (budget.over ? '특혜 ' + budget.over + '개 선택 해제 필요' : '특혜 선택 가능 ' + budget.available);
  if (budget.over) meta.classList.add('perk-over-budget');
  card.append(meta);
  if (c.notes.trim()) {
    const note = document.createElement('p'); note.className = 'overview-note'; note.textContent = '메모 · ' + c.notes; card.append(note);
  }
  return card;
}
function syncFullscreenButton() {
  const button = $('toggle-fullscreen');
  const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  const supported = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  button.textContent = active ? '⛶ 전체화면 종료' : '⛶ 전체화면';
  button.setAttribute('aria-pressed', String(active));
  button.disabled = !supported;
  button.title = supported ? '' : '이 브라우저에서는 전체화면을 지원하지 않습니다.';
}
$('toggle-fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) await exit.call(document);
    } else {
      const request = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (request) await request.call(document.documentElement);
    }
    syncFullscreenButton();
  } catch (error) {
    showNotice('전체화면으로 전환할 수 없습니다. 브라우저 설정을 확인해 주세요.');
  }
};
document.addEventListener('fullscreenchange', syncFullscreenButton);
document.addEventListener('webkitfullscreenchange', syncFullscreenButton);
syncFullscreenButton();
function renderSettingsParticipants() {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const members = state.characters.filter(character => character.groupId === group.id);
  const list = $('participants-list');
  list.replaceChildren();
  if (!members.length) {
    const empty = document.createElement('p'); empty.className = 'participants-empty';
    empty.textContent = '그룹에 캐릭터가 없습니다.'; list.append(empty);
  }
  members.forEach(character => {
    const row = document.createElement('label'); row.className = 'participant-row';
    const info = document.createElement('span'); info.className = 'participant-info';
    const name = document.createElement('strong'); name.textContent = character.name;
    const job = document.createElement('small'); job.textContent = classes[character.classId].name + ' · 레벨 ' + character.level;
    info.append(name, job);
    const choice = document.createElement('span'); choice.className = 'participant-choice';
    const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = character.resting;
    checkbox.setAttribute('aria-label', character.name + ' 휴식');
    checkbox.addEventListener('change', () => { character.resting = checkbox.checked; save(); render(); });
    choice.append(checkbox, document.createTextNode('휴식'));
    row.append(info, choice); list.append(row);
  });
}
$('open-settings').onclick = () => { renderSettingsParticipants(); $('settings-dialog').showModal(); };
$('close-settings').onclick = $('done-settings').onclick = () => $('settings-dialog').close();
$('group-select').addEventListener('change', e => { state.selectedGroup = e.target.value; view = 'overview'; save(); render(); });
$('show-overview').onclick = $('back-overview').onclick = () => { view = 'overview'; render(); };
$('add-group').onclick = async () => {
  const name = await askText('새 그룹 이름을 입력하세요.'); if (name === null || !name.trim()) return;
  const group = {id: 'g-' + Date.now().toString(36) + Math.random().toString(36).slice(2), name: name.trim().slice(0, 40), monsterLevel:1, playerCount:2, monsters:[], settlementDone:false};
  group.unlockedItems = []; group.lockedItems = []; group.specialItemStock = {}; group.completedScenarios = [];
  state.groups.push(group); state.selectedGroup = group.id; view = 'overview'; save(); render();
};
$('rename-group').onclick = async () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  const name = await askText('그룹 이름을 입력하세요.', group.name); if (name === null || !name.trim()) return;
  group.name = name.trim().slice(0,40); save(); render();
};
$('delete-group').onclick = async () => {
  const group = state.groups.find(g => g.id === state.selectedGroup);
  if (state.groups.length === 1) { showNotice('그룹은 최소 하나가 필요합니다.'); return; }
  if (state.characters.some(c => c.groupId === group.id) || group.monsters.length) { showNotice('캐릭터나 몬스터가 있는 그룹은 삭제할 수 없습니다. 먼저 목록에서 제거해 주세요.'); return; }
  if (!await askConfirmation('빈 그룹 “' + group.name + '”을 삭제할까요?')) return;
  state.groups = state.groups.filter(g => g.id !== group.id); state.selectedGroup = state.groups[0].id; view = 'overview'; save(); render();
};
for (const [id, delta] of [['bonus-perks-minus', -1], ['bonus-perks-plus', 1]]) {
  enableHold($(id), () => {
    const character = current();
    if (!character) return;
    const inputValue = Number($('bonus-perks').value);
    const value = Number.isFinite(inputValue) ? Math.floor(inputValue) : character.bonusPerks;
    character.bonusPerks = Math.min(15, Math.max(0, value + delta));
    save(); render();
  });
}
$('bonus-perks').addEventListener('change', e => {
  const value = Math.min(15, Math.max(0, Math.floor(Number(e.target.value) || 0)));
  current().bonusPerks = value; save(); render();
});
function usedClassesForGroup(excludedCharacterId = null) {
  return new Set(state.characters.filter(character => character.groupId === state.selectedGroup && character.id !== excludedCharacterId).map(character => character.classId));
}
function openDialog(isEditing) {
  const character = isEditing ? current() : null;
  if (isEditing && !character) return;
  const used = usedClassesForGroup(character?.id);
  const select = $('form-class');
  for (const option of select.options) {
    if (!option.dataset.baseLabel) option.dataset.baseLabel = option.textContent;
    const assigned = used.has(option.value) && option.value !== character?.classId;
    option.disabled = assigned;
    option.textContent = option.dataset.baseLabel + (assigned ? ' · 사용 중' : '');
  }
  const available = Array.from(select.options).find(option => !option.disabled);
  if (!available) { showNotice('이 그룹의 네 직업을 모두 사용 중입니다.'); return; }
  editing = isEditing;
  $('dialog-title').textContent = editing ? '캐릭터 수정' : '새 캐릭터 만들기';
  $('form-name').value = character ? character.name : '';
  select.value = character ? character.classId : available.value;
  $('character-dialog').showModal(); $('form-name').focus();
}
$('add-character').onclick = $('empty-add').onclick = $('overview-add').onclick = $('overview-empty-add').onclick = () => openDialog(false);
$('edit-character').onclick = () => openDialog(true);
$('close-dialog').onclick = $('cancel-dialog').onclick = () => $('character-dialog').close();
$('character-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('form-name').value.trim(); if (!name) return;
  const classId = $('form-class').value;
  const existing = editing ? current() : null;
  if (!Object.hasOwn(classes, classId) || (usedClassesForGroup(existing?.id).has(classId) && classId !== existing?.classId)) {
    showNotice('이 그룹에서 이미 사용 중인 직업입니다. 다른 직업을 선택해 주세요.'); return;
  }
  if (editing) {
    const character = current();
    character.name = name;
    if (character.classId !== classId) {
      character.classId = classId;
      character.maxHealth = healthByClass[classId][character.level - 1];
      character.health = Math.min(character.health, character.maxHealth);
    }
  }
  else {
    const hp = classes[classId].hp;
    const c = {id: Date.now().toString(36) + Math.random().toString(36).slice(2), name, classId, level:1, health:hp, maxHealth:hp, xp:0, gold:0, checks:Array(18).fill(false), perks:[], perkSlots:Array(15).fill(false), perkChoices:Array(9).fill(0), selectedItems:[], items:'', notes:''};
    c.groupId = state.selectedGroup; normalize(c); state.characters.push(c); state.selected = c.id; view = 'overview';
  }
  save(); $('character-dialog').close(); render();
});
$('delete-character').onclick = async () => {
  const c = current(); if (!await askConfirmation('“' + c.name + '” 캐릭터를 삭제할까요? 이 작업은 되돌릴 수 없습니다.')) return;
  state.characters = state.characters.filter(x => x.id !== c.id); state.selected = null; view = 'overview'; save(); render();
};
['maxHealth','xp','gold'].forEach(key => {
  $(key).addEventListener('change', e => {
    const c = current(); const max = key === 'level' ? 9 : key === 'health' ? c.maxHealth : 999999; const min = ['level','maxHealth'].includes(key) ? 1 : 0;
    const value = Math.min(max, Math.max(min, Math.floor(Number(e.target.value) || 0)));
    if (key === 'xp') setExperience(c, value); else c[key] = value;
    if (key === 'maxHealth') c.health = Math.min(c.health, c.maxHealth);
    save(); render();
  });
});
document.querySelectorAll('[data-step]').forEach(button => enableHold(button, () => {
  const [key, delta] = button.dataset.step.split(':'); const c = current();
  const value = Math.max(key === 'maxHealth' ? 1 : 0, Math.min(999999, c[key] + Number(delta)));
  if (key === 'xp') setExperience(c, value); else c[key] = value;
    if (key === 'maxHealth') c.health = Math.min(c.health, c.maxHealth);
  save(); render();
}));
['items','notes'].forEach(key => $(key).addEventListener('input', e => { current()[key] = e.target.value; save(); }));
function isItemUnlocked(group, id) {
  if (id <= 13) return true;
  if (group.lockedItems.includes(id)) return false;
  const scenarioUnlock = (id >= 15 && id <= 20 && group.completedScenarios.includes('9')) ||
    (id >= 21 && id <= 26 && group.completedScenarios.includes('15'));
  return group.unlockedItems.includes(id) || scenarioUnlock;
}
function itemOwnedInGroup(group, id) {
  return state.characters.filter(character => character.groupId === group.id && character.selectedItems.includes(id)).length;
}
function itemStock(group, id) {
  const available = Math.max(0, itemCounts[id - 1] - itemOwnedInGroup(group, id));
  return id >= 27 ? Math.min(available, group.specialItemStock[id] || 0) : available;
}
let itemShopMode = 'buy';
function renderItemShop() {
  const character = current();
  if (!character) return;
  const group = state.groups.find(g => g.id === character.groupId);
  const buying = itemShopMode === 'buy';
  const unlocking = itemShopMode === 'unlock';
  const acquiring = itemShopMode === 'acquire';
  $('item-shop-title').textContent = acquiring ? '아이템 획득' : unlocking ? '상점 아이템 해금' : buying ? '아이템 구입' : '아이템 판매';
  const gold = $('item-shop-gold');
  gold.hidden = acquiring;
  gold.replaceChildren();
  const goldLabel = document.createElement('span'); goldLabel.textContent = character.name + ' · 보유 골드';
  const goldAmount = document.createElement('strong'); goldAmount.textContent = character.gold + ' G';
  gold.append(goldLabel, goldAmount);
  const list = $('item-shop-list');
  list.replaceChildren();
  const ids = acquiring ? itemData.map((_, index) => index + 1) : unlocking ? Array.from({length: 13}, (_, i) => i + 14) : buying ? itemData.map((_, index) => index + 1).filter(id => id >= 27 ? itemStock(group, id) > 0 : isItemUnlocked(group, id)) : [...character.selectedItems].sort((a, b) => a - b);
  if (!ids.length) {
    const empty = document.createElement('p'); empty.className = 'item-shop-empty';
    empty.textContent = '판매할 아이템이 없습니다.';
    list.append(empty);
    return;
  }
  ids.forEach(id => {
    const item = itemData[id - 1];
    const price = buying ? item[3] : Math.ceil(item[3] / 2);
    const stock = acquiring ? Math.max(0, itemCounts[id - 1] - itemOwnedInGroup(group, id)) : itemStock(group, id);
    const owned = character.selectedItems.includes(id);
    const unlocked = id < 27 && isItemUnlocked(group, id);
    const row = document.createElement('div'); row.className = 'item-shop-row';
    if (owned && (buying || acquiring)) row.classList.add('item-owned');
    const info = document.createElement('div'); info.className = 'item-shop-item';
    const name = document.createElement('strong'); name.className = 'item-shop-name';
    name.append(createItemNumber(id), document.createTextNode(item[0]));
    const meta = document.createElement('span');
    const slot = itemSlotLabel(item[2]);
    const slotText = unlocking ? slot + ' · 총 ' + itemCounts[id - 1] + '개' : slot + (buying || acquiring ? ' · 남은 수량 ' + stock + '/' + itemCounts[id - 1] : '');
    const slotIcon = createItemSlotIcon(id); slotIcon.setAttribute('aria-hidden', 'true');
    meta.append(slotIcon, document.createTextNode(slotText));
    info.append(name, meta);
    if (!unlocking && !acquiring) {
      const priceLabel = document.createElement('strong'); priceLabel.className = 'item-shop-price';
      priceLabel.textContent = (buying ? '구입 ' : '판매 ') + price + ' G';
      info.append(priceLabel);
    }
    const button = document.createElement('button'); button.type = 'button'; button.className = buying ? 'primary' : 'outline';
    button.textContent = acquiring ? (owned ? '소지 중' : !stock ? '수량 없음' : '획득') : unlocking ? (unlocked ? '해금 취소' : '해금') : buying ? (owned ? '소지 중' : !stock ? '품절' : character.gold < price ? '골드 부족' : '구입') : '판매';
    button.disabled = acquiring ? owned || !stock : unlocking ? false : buying ? owned || !stock || character.gold < price : character.gold + price > 999999;
    button.setAttribute('aria-label', itemLabel(id) + (acquiring ? ' 획득 기록' : unlocking ? (unlocked ? ' 상점 해금 취소' : ' 상점 해금') : (buying ? ' 구입 ' : ' 판매 ') + price + '골드'));
    button.onclick = () => {
      if (acquiring) {
        if (character.selectedItems.includes(id) || itemOwnedInGroup(group, id) >= itemCounts[id - 1]) return;
        if (id >= 27 && group.specialItemStock[id] > 0) group.specialItemStock[id]--;
        character.selectedItems.push(id);
      } else if (unlocking) {
        if (isItemUnlocked(group, id)) {
          group.unlockedItems = group.unlockedItems.filter(itemId => itemId !== id);
          if (!group.lockedItems.includes(id)) group.lockedItems.push(id);
        } else {
          group.lockedItems = group.lockedItems.filter(itemId => itemId !== id);
          if (!group.unlockedItems.includes(id)) group.unlockedItems.push(id);
        }
      } else if (buying) {
        if (character.selectedItems.includes(id) || character.gold < price || !itemStock(group, id)) return;
        if (id >= 27) group.specialItemStock[id]--;
        character.gold -= price;
        character.selectedItems.push(id);
      } else {
        if (!character.selectedItems.includes(id) || character.gold + price > 999999) return;
        character.gold += price;
        if (id >= 27) group.specialItemStock[id] = (group.specialItemStock[id] || 0) + 1;
        else if (id >= 14) {
          group.lockedItems = group.lockedItems.filter(itemId => itemId !== id);
          if (!group.unlockedItems.includes(id)) group.unlockedItems.push(id);
        }
        character.selectedItems = character.selectedItems.filter(itemId => itemId !== id);
        character.equippedItems = character.equippedItems.filter(itemId => itemId !== id);
      }
      save(); render(); renderItemShop();
    };
    row.append(info, button); list.append(row);
  });
}
function openItemShop(mode) {
  itemShopMode = mode;
  renderItemShop();
  $('item-shop-dialog').showModal();
}
$('open-item-buy').onclick = () => openItemShop('buy');
$('open-item-sell').onclick = () => openItemShop('sell');
$('open-item-unlock').onclick = () => openItemShop('unlock');
$('open-item-acquire').onclick = () => openItemShop('acquire');
$('close-item-shop').onclick = $('done-item-shop').onclick = () => $('item-shop-dialog').close();
$('export-data').onclick = async () => {
  const backup = JSON.stringify(state, null, 2);
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({suggestedName:'jotl-characters.json', types:[{description:'JSON 백업', accept:{'application/json':['.json']}}]});
      const file = await handle.createWritable();
      await file.write(backup);
      await file.close();
    } catch (error) {
      if (error.name !== 'AbortError') showNotice('백업 파일을 저장하지 못했습니다. 저장 위치와 권한을 확인해 주세요.');
    }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backup], {type:'application/json'})); a.download = 'jotl-characters.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('import-button').addEventListener('click', () => $('import-data').click());
$('import-data').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const valid = data && Array.isArray(data.characters) && data.characters.every(c => c && typeof c.id === 'string' && typeof c.name === 'string' && classes[c.classId] && ['level','health','maxHealth','xp','gold'].every(k => Number.isInteger(c[k]) && c[k] >= (['level','maxHealth'].includes(k) ? 1 : 0) && c[k] <= (k === 'level' ? 9 : 999999)) && Array.isArray(c.checks) && c.checks.length === 18 && c.checks.every(x => typeof x === 'boolean') && Array.isArray(c.perks) && c.perks.every(x => typeof x === 'string') && typeof c.items === 'string' && typeof c.notes === 'string');
    if (!valid || new Set(data.characters.map(c => c.id)).size !== data.characters.length || data.characters.some(c =>
      (c.resting !== undefined && typeof c.resting !== 'boolean') ||
      (c.playerConditions !== undefined && (!Array.isArray(c.playerConditions) || c.playerConditions.some(key => !playerConditionKeys.includes(key)) || new Set(c.playerConditions).size !== c.playerConditions.length)) ||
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
      data.groups.some(g => g.lockedItems !== undefined && (!Array.isArray(g.lockedItems) || g.lockedItems.some(id => !Number.isInteger(id) || id < 14 || id > 26) || new Set(g.lockedItems).size !== g.lockedItems.length)) ||
      data.groups.some(g => g.completedScenarios !== undefined && (!Array.isArray(g.completedScenarios) || g.completedScenarios.some(id => typeof id !== 'string' || !Object.hasOwn(scenarioData, id)) || new Set(g.completedScenarios).size !== g.completedScenarios.length)) ||
      data.groups.some(g => g.scenarioId !== undefined && g.scenarioId !== null && (typeof g.scenarioId !== 'string' || !Object.hasOwn(scenarioData, g.scenarioId))) ||
      data.groups.some(g => g.playerCount !== undefined && (!Number.isInteger(g.playerCount) || g.playerCount < 0)) ||
      data.groups.some(g => g.settlementDone !== undefined && typeof g.settlementDone !== 'boolean') ||
      data.groups.some(g => g.monsterLevel !== undefined && (!Number.isInteger(g.monsterLevel) || g.monsterLevel < 0 || g.monsterLevel > 7)) ||
      data.groups.some(g => g.monsters !== undefined && (!Array.isArray(g.monsters) || g.monsters.some(m =>
        !m || typeof m.id !== 'string' || !m.id || typeof m.name !== 'string' || !m.name.trim() || m.name.length > 40 ||
        !['normal','elite','boss'].includes(m.grade) || (m.level !== undefined && (!Number.isInteger(m.level) || m.level < 0 || m.level > 7)) || (m.playerCountAtSpawn !== undefined && (!Number.isInteger(m.playerCountAtSpawn) || m.playerCountAtSpawn < 1 || m.playerCountAtSpawn > 4)) || (m.baseAttackOverride !== undefined && (!Number.isInteger(m.baseAttackOverride) || m.baseAttackOverride < 0 || m.baseAttackOverride > 9999)) || (m.baseMovementOverride !== undefined && (!Number.isInteger(m.baseMovementOverride) || m.baseMovementOverride < 0 || m.baseMovementOverride > 9999)) || !Number.isInteger(m.number) || m.number < 1 || m.number > 10 ||
        !Number.isInteger(m.maxHp) || m.maxHp < 1 || m.maxHp > 9999 || !Number.isInteger(m.hp) || m.hp < 0 || m.hp > m.maxHp ||
        (m.turnActive !== undefined && typeof m.turnActive !== 'boolean') || (m.turnConditions !== undefined && (!Array.isArray(m.turnConditions) || m.turnConditions.some(key => !['stun','disarm','muddle','immobilize'].includes(key)))) || !Array.isArray(m.conditions) || m.conditions.some(key => !monsterConditions.some(condition => condition[0] === key)) || new Set(m.conditions).size !== m.conditions.length
      ) || new Set(g.monsters.map(m => m.id)).size !== g.monsters.length || new Set(g.monsters.map(m => monsterNameKey(m.name) + ':' + m.number)).size !== g.monsters.length)) ||

      data.characters.some(c => c.groupId !== undefined && !data.groups.some(g => g.id === c.groupId)))) throw new Error('invalid');
    normalizeGroups(data);
    if (!await askConfirmation('현재 기록을 가져온 파일의 내용으로 교체할까요?')) return;
    state = {characters:data.characters, groups:data.groups, selectedGroup:data.selectedGroup, selected:data.characters.some(c => c.id === data.selected) ? data.selected : null}; view = 'overview'; save(); render();
  } catch (_) { showNotice('올바른 캐릭터 기록 파일을 선택해 주세요.'); }
  finally { e.target.value = ''; }
});
if (!current() && state.characters.length) state.selected = state.characters[0].id;
render();
