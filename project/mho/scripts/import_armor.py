"""Import GameWith armor set HTML snapshots. Requires beautifulsoup4.
Usage: python3 scripts/import_armor.py /path/to/set-html-directory
This does not fetch URLs or change the original weapon/skill snapshot.
"""
from pathlib import Path
import json
import sys
import subprocess
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://gamewith.ai'
NAMES = {
    'great-jagras': '도스쟈그라스', 'kulu-ya-ku': '쿠루루야크',
    'pukei-pukei': '푸케푸케', 'chainmail': '체인', 'leather': '레더',
    'vespoid': '랑고', 'barroth': '볼보로스', 'jyuratodus': '쥬라토도스',
    'great-girros': '도스기르오스', 'bone': '본', 'hunter': '헌터',
    'alloy': '얼로이', 'anjanath': '안쟈나프', 'rathian': '리오레이아',
    'hornetaur': '칸타로스', 'butterfly': '파피메루', 'king-beetle': '오우비트',
    'high-metal': '하이메탈', 'adventurers-guild': '모험가 길드',
    'kadachi': '토비카가치', 'ingot': '잉곳', 'rathalos': '리오레우스',
    'odogaron': '오도가론',
}
PARTS = {'head': '머리', 'chest': '상의', 'arms': '팔', 'waist': '허리', 'legs': '다리'}
ENPARTS = {'Head': 'head', 'Chest': 'chest', 'Arms': 'arms', 'Waist': 'waist', 'Legs': 'legs'}


def text(el):
    return el.get_text(' ', strip=True)


def rows(table):
    return [[text(td) for td in tr.select('td')] for tr in table.select('tbody tr')]


def import_sets(directory):
    equipment = json.loads((ROOT / 'data/original-weapons-skills.json').read_text())
    sets, armor = [], []
    for path in sorted(Path(directory).glob('*.html')):
        s = BeautifulSoup(path.read_text(), 'html.parser')
        slug = path.stem
        base_slug = slug.removeprefix('radiant-')
        ko = ('융광종 ' if slug.startswith('radiant-') else '') + NAMES[base_slug]
        aset = {'slug': slug, 'name': text(s.select_one('h1')), 'ko': ko + ' 세트',
                'url': f'{BASE}/monster-hunter-outlanders/en/armor/{slug}', 'skills': []}
        section = s.select_one('#set-skill')
        if section:
            for a in section.select('b a'):
                paragraphs = [text(p) for p in a.find_parent('p').parent.select('p')]
                aset['skills'].append({'name': text(a), 'url': BASE + a['href'],
                    'pieces': int(paragraphs[0].split()[-2]),
                    'effect': paragraphs[1].removeprefix('→ '),
                    'description': paragraphs[2],
                    'parts': [ENPARTS[p.strip()] for p in paragraphs[3].split(':', 1)[1].split('/')]})
        material_tables = {}
        for h in s.select('#materials h3'):
            link = h.select_one('a[href]')
            assert link, f'No material part link: {path}'
            material_tables[link['href'].split('/')[-1]] = rows(h.parent.select_one('table'))
        for h in s.select('#pieces h3'):
            link = h.select_one('a[href]')
            part = link['href'].split('/')[-1]
            t = h.parent.select_one('table')
            statrows = rows(t)
            for tr, row in zip(t.select('tbody tr'), statrows):
                row[3] = ' / '.join(text(li) for li in tr.select('td')[-1].select('li')) or '—'
            assert statrows and all(len(r) == 4 and r[0].isdigit() and r[2].isdigit() for r in statrows), path
            mats = material_tables[part]
            assert [r[0] for r in mats] == [r[0] for r in statrows], path
            skill_links = {a['href'].split('/')[-1]: text(a).rsplit(' Lv', 1)[0] for a in t.select('a[href]')}
            armor.append({'slug': slug + '-' + part, 'set': slug, 'part': part,
                'name': text(link), 'ko': ko + ' · ' + PARTS[part], 'url': BASE + link['href'],
                'rows': statrows, 'materials': mats, 'skillLinks': skill_links})
        sets.append(aset)
    assert len(sets) == 31 and len(armor) == 149, (len(sets), len(armor))
    equipment.update(armor=armor, armorSets=sets, armorCheckedAt='2026-10-30')
    (ROOT / 'data/equipment.json').write_text(json.dumps(equipment, ensure_ascii=False, indent=2) + '\n')
    (ROOT / 'data.js').write_text('const DATA=' + json.dumps(equipment, ensure_ascii=False, separators=(',', ':')) + ';\n')
    if (ROOT / 'data/localization.ko.json').exists():
        subprocess.run([sys.executable, str(ROOT / 'scripts/build_data.py')], check=True)
    print(f'{len(sets)} sets / {len(armor)} pieces / {sum(len(a["rows"]) for a in armor)} rarity rows')


if __name__ == '__main__':
    import_sets(sys.argv[1])
