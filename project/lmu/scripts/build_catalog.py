#!/usr/bin/env python3
"""Build the manual-entry website catalog from normalized settings."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/normalized/manual-setups.json"
OUTPUT = ROOT / "data/derived/catalog.json"

catalog = json.loads(SOURCE.read_text(encoding="utf-8"))
assert catalog["entryMode"] == "manual"
assert all(item["settings"] and "file" not in item for item in catalog["setups"])
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Wrote {len(catalog['setups'])} manual setups to {OUTPUT}")
