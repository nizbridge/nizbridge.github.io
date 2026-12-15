"""Refresh existing equipment and Korean effect tables from saved GameWith HTML.
Usage: python3 scripts/refresh_from_snapshots.py SNAPSHOT_DIRECTORY YYYY-MM-DD
Downloads are kept outside the project. Existing 2026-10-30 data is archived separately.
"""
from pathlib import Path
from copy import deepcopy
import json
import re
import sys
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parents[1]
BASE='https://gamewith.ai'
PARTS={'Head':'head','Chest':'chest','Arms':'arms','Waist':'waist','Legs':'legs'}
def text(el): return el.get_text(' ',strip=True) if el else ''
def rows(table,skill_column=None):
    if table is None: return []
    result=[]
    for tr in table.select('tbody tr'):
        cells=tr.select('td');row=[text(c) for c in cells]
        if skill_column is not None and cells[skill_column].select('li'):
            row[skill_column]=' / '.join(text(li) for li in cells[skill_column].select('li'))
        result.append(row)
    return result

def main(directory,date):
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',date): raise ValueError('Expected YYYY-MM-DD')
    folder=Path(directory)
    old=json.loads((ROOT/'data/equipment.json').read_text());new=deepcopy(old)
    local=json.loads((ROOT/'data/localization.ko.json').read_text())
    def page(lang,kind,slug):
        source=BeautifulSoup((folder/lang/(kind+'-'+slug+'.html')).read_text(),'html.parser')
        assert source.select_one('main h1'),(lang,kind,slug)
        return source
    changed={kind:[] for kind in ['weapons','armor','skills','armorSets']}
    for weapon in new['weapons']:
        for lang in ['en','ko']:
            p=page(lang,'weapon',weapon['slug'])
            values=rows(p.select_one('#stats table'),6);materials=rows(p.select_one('#materials table'))
            assert values and all(len(r)==7 and r[0].isdigit() and r[2].isdigit() for r in values),weapon['slug']
            if lang=='en':
                weapon.update(name=text(p.select_one('h1')),rows=values,materials=materials)
                weapon['skillLinks']=sorted({a['href'] for a in p.select('#stats a[href]') if '/skills/' in a['href']})
                weapon['unlock']=next((int(r[0]) for r in values if r[4]!='—'),None)
            else: local['weapons'][weapon['slug']]={'name':text(p.select_one('h1')),'rows':{r[0]:r for r in values},'materials':{r[0]:r for r in materials}}
    armor=[]
    for aset in new['armorSets']:
        for lang in ['en','ko']:
            p=page(lang,'armor',aset['slug']);effects=[]
            for a in p.select('#set-skill b a'):
                ps=[text(e) for e in a.find_parent('p').parent.select('p')]
                effect={'name':text(a),'effect':ps[1].removeprefix('→ '),'description':ps[2]}
                if lang=='en':
                    effect.update(url=BASE+a['href'],pieces=int(re.search(r'(\d+)\s+pieces',ps[0]).group(1)),parts=[PARTS[part.strip()] for part in ps[3].split(':',1)[1].split('/')])
                effects.append(effect)
            if lang=='en': aset.update(name=text(p.select_one('h1')),skills=effects)
            else: local['armorSets'][aset['slug']]={'name':text(p.select_one('h1')),'skills':effects}
            mats={h.select_one('a')['href'].rsplit('/',1)[-1]:rows(h.parent.select_one('table')) for h in p.select('#materials h3')}
            for h in p.select('#pieces h3'):
                a=h.select_one('a');part=a['href'].rsplit('/',1)[-1];slug=aset['slug']+'-'+part
                values=rows(h.parent.select_one('table'),3)
                assert values and all(len(r)==4 and r[0].isdigit() and r[2].isdigit() for r in values),slug
                assert [r[0] for r in values]==[r[0] for r in mats[part]],slug
                if lang=='en':
                    entry=deepcopy(next((e for e in old['armor'] if e['slug']==slug),{}))
                    entry.update(slug=slug,part=part,set=aset['slug'],name=text(a),ko=entry.get('ko',text(a)),url=BASE+a['href'],rows=values,materials=mats[part],skillLinks={e['href'].rsplit('/',1)[-1]:re.sub(r' Lv\d+$','',text(e)) for e in h.parent.select('table a[href]') if '/skills/' in e['href']})
                    armor.append(entry)
                else: local['armor'][slug]={'name':text(a),'rows':{r[0]:r for r in values},'materials':{r[0]:r for r in mats[part]}}
    new['armor']=armor
    for skill in new['skills']:
        for lang in ['en','ko']:
            p=page(lang,'skill',skill['slug']);level_rows=rows(p.select_one('#levels table'))
            header=p.select_one('main header');description=text(header.find_next_sibling('p'))
            assert level_rows,skill['slug']
            if lang=='en': skill.update(name=text(p.select_one('h1')),description=description,levels=level_rows)
            else:
                local['skills'][skill['slug']]={'name':text(p.select_one('h1')),'description':description,'levels':level_rows}
                if description: skill['summary']=description
    for lang in ['en','ko']:
        p=BeautifulSoup((folder/('skills.html' if lang=='en' else 'ko-skills.html')).read_text(),'html.parser')
        t=p.select_one('main table')
        if lang=='en': new['sets']=rows(t)
        else:
            local['setSkills']={tr.select_one('a')['href'].rsplit('/',1)[-1]:{'name':text(tr.select_one('a')),'row':[text(td) for td in tr.select('td')]} for tr in t.select('tbody tr')}
    for kind in changed:
        previous={e['slug']:e for e in old[kind]}
        for item in new[kind]:
            before=previous.get(item['slug'])
            keys=['rows','materials'] if kind in ['weapons','armor'] else ['levels','description'] if kind=='skills' else ['skills']
            if before is None or any(before.get(k)!=item.get(k) for k in keys):changed[kind].append(item['slug'])
    # Enforce source coverage before replacing any project data.
    assert len(new['weapons'])==25 and len(new['armorSets'])==31 and len(armor)>=149
    names={s['name'] for s in new['skills']}
    for a in armor:
        for row in a['rows']:
            for value in row[3].split(' / '):
                if value!='—':assert re.sub(r' Lv\d+$','',value) in names,(a['slug'],value)
    new.update(dataCheckedAt=date,armorCheckedAt=date,skillsCheckedAt=date)
    local['checkedAt']=date
    report={'checkedAt':date,'previousCheckedAt':old.get('dataCheckedAt','2026-10-30'),'sources':['https://gamewith.ai/monster-hunter-outlanders/en/armor','https://gamewith.ai/monster-hunter-outlanders/en/weapons/type/great-sword','https://gamewith.ai/monster-hunter-outlanders/ko/skills'],'counts':{k:len(new[k]) for k in changed},'changed':changed,'note':'변경 목록은 단계표·소재표·효과표·일반 설명을 비교한 결과입니다. 수록 개수와 확인일만 바뀐 경우는 성능 변경으로 계산하지 않습니다.'}
    for path,value in [('data/equipment.json',new),('data/localization.ko.json',local),('data/refresh-report.json',report)]:
        (ROOT/path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'counts':report['counts'],'changed':{k:len(v) for k,v in changed.items()}},ensure_ascii=False))

if __name__=='__main__':main(*sys.argv[1:])
