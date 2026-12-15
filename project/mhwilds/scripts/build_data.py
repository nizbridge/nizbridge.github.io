"""Build a compact, attributed Wilds data snapshot from the upstream MIT data files.

Usage: python3 scripts/build_data.py /path/to/mhwilds-set-search-master
"""
import json
import sys
from pathlib import Path


def main(root: Path) -> None:
    source = root / "src/data/detailed"
    def read(name):
        return json.loads((source / f"{name}.json").read_text(encoding="utf-8"))

    armor = []
    for part in ("head", "chest", "arms", "waist", "legs"):
        for name, item in read(part).items():
            armor.append({
                "id": f"{part}:{name}", "name": name, "part": part,
                "rank": item.get("rank", "high"), "rarity": item.get("rarity", 0),
                "defense": item.get("defense", 0), "slots": item.get("slots", []),
                "skills": item.get("skills", {}),
                "setSkills": item.get("setSkill", []), "groupSkills": item.get("groupSkill", []),
                "res": [item.get(f"{e}Resistance", 0) for e in ("fire", "water", "thunder", "ice", "dragon")],
            })

    weapons = []
    for file in sorted((source / "weapons").glob("*.json")):
        for item in json.loads(file.read_text(encoding="utf-8")):
            weapons.append({
                "id": f"{file.stem}:{item['name']}", "name": item["name"], "type": file.stem,
                "rarity": item.get("rarity", 0), "attack": item.get("attack", 0),
                "affinity": item.get("affinity", 0), "slots": item.get("slots", []),
                "skills": {s["name"]: s.get("level", 1) for s in item.get("skills", []) if isinstance(s, dict) and "name" in s},
            })

    skills = {name: {"description": item.get("description", ""), "levels": item.get("levels", []),
                     "type": item.get("type", "armor")} for name, item in read("skills").items()}
    decorations = [{"id": name, "name": name, "slot": item.get("slot", 1),
                    "type": item.get("type", "armor"), "skills": item.get("skills", {})}
                   for name, item in read("decoration").items()]
    charms = [{"id": name, "name": name, "skills": item.get("skills", {})}
              for name, item in read("talisman").items()]
    bonuses = {}
    for kind, filename in (("set", "set-skills"), ("group", "group-skills")):
        for name, item in read(filename).items():
            bonuses[name] = {"kind": kind, "skill": item.get("skill", name),
                             "thresholds": item.get("piecesPerLevel", [item.get("pieces", 3)]),
                             "description": item.get("description", item.get("effect", ""))}

    data = {"source": "cecilbowen/mhwilds-set-search", "sourceCommit": "2cf89ea3baa8f7494b81d68fb00c427eeadc3860",
            "snapshot": "2026-02-28", "armor": armor, "weapons": weapons,
            "skills": skills, "decorations": decorations, "charms": charms, "bonuses": bonuses}
    output = Path(__file__).resolve().parents[1] / "data/wilds.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (output.parent / "wilds.js").write_text("window.WILDS_DATA=" + output.read_text(encoding="utf-8") + ";", encoding="utf-8")
    print(f"Wrote {output}: {len(armor)} armor, {len(weapons)} weapons, {len(decorations)} decorations")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: build_data.py /path/to/mhwilds-set-search-master")
    main(Path(sys.argv[1]))
