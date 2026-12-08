#!/usr/bin/env python3
"""Universal shots.json exporter for both v2 (string IDs) and v1 (numeric IDs + XFADE/FLASH_AT/KICKS) story.ts files.

Usage:
  python3 extract_shots.py <path/to/story.ts> <out/slug/shots.json>
"""
import json
import os
import re
import sys


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: python3 extract_shots.py <story.ts> <shots.json>", file=sys.stderr)
        return 2

    story_path, out_path = sys.argv[1], sys.argv[2]
    src = open(story_path, encoding="utf-8").read()

    m_total = re.search(r"TOTAL\s*=\s*(\d+)", src)
    total = int(m_total.group(1)) if m_total else 0

    # Match both string IDs (v2) and numeric IDs (v1)
    shots = []
    for m in re.finditer(r'\{\s*id:\s*(?:"([^"]+)"|(\d+))\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL)', src):
        sid = m.group(1) if m.group(1) is not None else int(m.group(2))
        a = int(m.group(3))
        b = total if m.group(4) == "TOTAL" else int(m.group(4))
        shots.append({"id": sid, "a": a, "b": b})

    out: dict = {"shots": shots}

    # Optional v1 metadata (XFADE, FLASH_AT, cuts, KICKS)
    m_xf = re.search(r"XFADE[^=]*=\s*\{([^}]*)\}", src)
    if m_xf:
        xf = {int(k): int(v) for k, v in re.findall(r"(\d+)\s*:\s*(\d+)", m_xf.group(1))}
        out["xfade"] = [[s["a"] - xf[s["id"]] // 2, s["a"] + xf[s["id"]] // 2] for s in shots if isinstance(s["id"], int) and s["id"] in xf]

    m_fl = re.search(r"FLASH_AT\s*=\s*(\d+)", src)
    if m_fl:
        fl = int(m_fl.group(1))
        out["flash"] = [fl, fl + 4]

    cuts = [[int(f), int(f)] for f in re.findall(r"\{\s*f:\s*(\d+)\s*,\s*cut:\s*true", src)]
    consts = {k: float(v) for k, v in re.findall(r"(SNAP|DROP0|DROP1)\s*=\s*([\d.]+)", src)}
    kicks = []
    m_k = re.search(r"const\s+KICKS[^=]*=\s*\[(.*?)\];", src, re.S)
    if m_k:
        for t0, _ in re.findall(r"\[([\w.]+)\s*,\s*([\d.]+)\]", m_k.group(1)):
            f0 = round((consts[t0] if t0 in consts else float(t0)) * 30)
            kicks.append([f0, f0 + 8])
    if cuts or kicks:
        out["planned"] = cuts + kicks

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2)
    print(f"Wrote {out_path}: {len(shots)} shots (total={total})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
