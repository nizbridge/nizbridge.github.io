"""Extract Korean names from saved GameWith pages, without changing equipment stats.
Usage: python3 scripts/import_korean_names.py /path/to/ko-details /path/to/ko-skills.html
"""
from pathlib import Path
import json
import re
import sys
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
def soup(path): return BeautifulSoup(Path(path).read_text(), 'html.parser')
def text(el): return el.get_text(' ', strip=True)
def rows(table):
    output = {}
    for tr in table.select('tbody tr'):
        cells = tr.select('td')
        row = [text(c) for c in cells]
        if cells[-1].select('li'):
            row[-1] = ' / '.join(text(li) for li in cells[-1].select('li'))
        output[row[0]] = row
    return output

def main(directory, skills_path):
    data = json.loads((ROOT / 'data/equipment.json').read_text())
    result = {'source': 'https://gamewith.ai/monster-hunter-outlanders/ko',
              'checkedAt': '2026-10-30', 'weapons': {}, 'armor': {}, 'armorSets': {}, 'skills': {}, 'setSkills': {}}
    skills = soup(skills_path)
    for a in skills.select('main a[href]'):
        href = a['href']
        if '/ko/skills/' in href:
            target = 'setSkills' if '/skills/set/' in href else 'skills'
            result[target][href.rsplit('/', 1)[-1]] = {'name': text(a)}
            if target == 'setSkills':
                result[target][href.rsplit('/', 1)[-1]]['row'] = [text(td) for td in a.find_parent('tr').select('td')]
    for w in data['weapons']:
        s = soup(Path(directory) / (w['slug'] + '.html'))
        result['weapons'][w['slug']] = {'name': text(s.select_one('h1')), 'rows': rows(s.select_one('#stats table')), 'materials': rows(s.select_one('#materials table'))}
    for aset in data['armorSets']:
        s = soup(Path(directory) / (aset['slug'] + '.html'))
        effects = []
        for a in s.select('#set-skill b a'):
            ps = [text(p) for p in a.find_parent('p').parent.select('p')]
            effects.append({'name': text(a), 'effect': ps[1].removeprefix('→ '), 'description': ps[2]})
        result['armorSets'][aset['slug']] = {'name': text(s.select_one('h1')), 'skills': effects}
        materials = {h.select_one('a')['href'].rsplit('/', 1)[-1]: rows(h.parent.select_one('table')) for h in s.select('#materials h3')}
        for h in s.select('#pieces h3'):
            a = h.select_one('a')
            part = a['href'].rsplit('/', 1)[-1]
            result['armor'][aset['slug'] + '-' + part] = {'name': text(a), 'rows': rows(h.parent.select_one('table')), 'materials': materials[part]}
    for page in Path(directory).glob('*.html'):
        for a in soup(page).select('a[href]'):
            if '/ko/skills/' in a['href'] and '/skills/set/' not in a['href']:
                result['skills'][a['href'].rsplit('/', 1)[-1]] = {'name': re.sub(r' Lv\d+$', '', text(a))}
    assert len(result['armor']) == len(data['armor'])
    for page in Path(directory).glob('skill-*.html'):
        result['skills'][page.stem.removeprefix('skill-')] = {'name': text(soup(page).select_one('h1'))}
    missing = [s['slug'] for s in data['skills'] if s['slug'] not in result['skills']]
    assert not missing, missing
    # Localization must never silently replace different material quantities.
    for kind in ['weapons', 'armor']:
        for entry in data[kind]:
            local = result[kind][entry['slug']]
            for r in entry['materials']:
                assert re.findall(r'×\s*(\d+)', r[-1]) == re.findall(r'×\s*(\d+)', local['materials'][r[0]][-1]), (entry['slug'], r[0])
    (ROOT / 'data/localization.ko.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print('Localized:', {key: len(result[key]) for key in ['weapons', 'armor', 'armorSets', 'skills', 'setSkills']})

if __name__ == '__main__': main(*sys.argv[1:])
