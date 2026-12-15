"""Match skill names exactly against saved public DB HTML; keep source ranges separate.
Usage: python3 scripts/import_skill_references.py /path/to/gacha-skills.html /path/to/build-skills.html
"""
from pathlib import Path
from bs4 import BeautifulSoup
import json
import re
import sys

root = Path(__file__).resolve().parents[1]
original = json.loads((root / 'data/equipment.json').read_text())
gacha = BeautifulSoup(Path(sys.argv[1]).read_text(), 'html.parser')
build = BeautifulSoup(Path(sys.argv[2]).read_text(), 'html.parser')
comparisons = {}
for skill in original['skills']:
    title = gacha.find('p', string=skill['name'])
    card = title.find_parent('li', id=True) if title else None
    refs = []
    if card:
        levels = [int(re.search(r'\d+', b.get_text()).group()) for b in card.select('[role=radio]')]
        refs.append({'source': 'gacha', 'url': 'https://www.gacha.gg/monster-hunter-outlanders/skills#' + card['id'],
                     'maxLevel': max(levels) if levels else None})
    title = build.find('h3', string=skill['name'])
    if title:
        refs.append({'source': 'build', 'url': 'https://mhoutlandersbuild.com/skills',
                     'maxLevel': len(title.parent.select('ol > li')) or None})
    comparisons[skill['slug']] = refs
assert all(any(r['source']=='gacha' for r in refs) for refs in comparisons.values())
audit = {
    'checkedAt': sys.argv[3] if len(sys.argv)>3 else '2026-10-30',
    'equipmentCheckedAt': '2026-10-30',
    'scope': '개별 장비의 부착 스킬과 효과. 무기종 액션·모험가 전투 스킬은 포함하지 않습니다.',
    'sources': {
        'gacha': {'name': 'gacha.gg', 'url': 'https://www.gacha.gg/monster-hunter-outlanders/skills',
                  'basis': '공개 DB · 기존 자료보다 높은 레벨과 테스트용 항목도 포함되어 있어 수록 범위를 따로 표시'},
        'build': {'name': 'MHOutlandersBuild', 'url': 'https://mhoutlandersbuild.com/skills',
                  'basis': '2026-10-28 갱신 · 3차 CBT 기준'},
        'wiki': {'name': 'MHO Wiki', 'url': 'https://monster-hunter-outlanders.wiki/skills/',
                 'basis': 'CBT 0.30.25 기준 · 현재 장비별 스킬로 합산하지 않음'},
    },
    'skills': comparisons,
    'equipmentUrl': 'https://www.gacha.gg/monster-hunter-outlanders/weapons',
    'sampledWeapons': ['jagras-blade','guild-crimson-crest-great-sword','blacksteel-chopper','flame-blade','radiant-maladys-kiss'],
    'equipmentFinding': 'gacha.gg에서 쟈그라스·지급·흑강·화룡·융광종 기르오스 계열의 확장 상세를 확인했으나 부착 스킬 표시는 확인되지 않았습니다. 무기별 추가 스킬은 확정하지 않습니다.',
}
(root / 'data/skill-references.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2)+'\n')
print('Exact-name matches:', len(comparisons), 'gacha;', sum(any(r['source']=='build' for r in a) for a in comparisons.values()), 'MHOutlandersBuild')
