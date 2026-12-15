"""Regenerate browser data, including Korean names and previous-name search aliases."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
data = json.loads((root / 'data/equipment.json').read_text())
localization = json.loads((root / 'data/localization.ko.json').read_text())
for kind in ['weapons', 'armor', 'armorSets', 'skills']:
    for entry in data[kind]:
        translated = localization[kind].get(entry['slug'])
        if translated:
            entry['aliases'] = [entry['ko']]
            entry['ko'] = translated['name']
data['localization'] = localization
report_path = root / 'data/refresh-report.json'
if report_path.exists():
    data['refreshReport'] = json.loads(report_path.read_text())
references_path = root / 'data/skill-references.json'
if references_path.exists():
    data['skillReferences'] = json.loads(references_path.read_text())
(root / 'data.js').write_text('const DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('Updated data.js with Korean names')
