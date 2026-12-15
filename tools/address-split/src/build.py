"""Builds ../address-split.js from address-split.src.js and jp_data.txt (Japanese municipality names).
Run: python3 tools/address-split/src/build.py"""
import json, pathlib
here = pathlib.Path(__file__).resolve().parent
src = (here / "address-split.src.js").read_text(encoding="utf-8")
data = (here / "jp_data.txt").read_text(encoding="utf-8").strip()
assert '"@@JPDATA@@"' in src
out = src.replace('"@@JPDATA@@"', json.dumps(data, ensure_ascii=False))
(here.parent / "address-split.js").write_text(out, encoding="utf-8")
print("built", len(out.encode("utf-8")), "bytes")
