#!/usr/bin/env python3
"""Merge isolated look-match sandboxes back into main video folder by file ownership.
Portable replacement for bridge_merge.py (uses --root / CWD, zero hardcoded paths).

Usage:
  python3 sandbox_merge.py --slug <video_slug> [--boxes cam,world,mat,char,post] [--root .]
"""
import argparse
import filecmp
import os
import shutil
import time

DEFAULT_OWN = {
    "cam": ["story.ts"],
    "world": ["world.ts", "lights.ts", "shade.ts", "grade.ts", "setsA.ts", "setsB.ts"],
    "mat": ["paint.ts", "build.ts", "kit.ts", "common.ts"],
    "char": ["toon.ts", "cast.ts", "cardshade.ts", "actor.ts"],
    "post": ["ink.ts", "lensblur.ts"],
}


def main() -> int:
    ap = argparse.ArgumentParser(description="Merge owned sandbox files back into src/videos/<slug>")
    ap.add_argument("--slug", required=True, help="Video folder name under src/videos/")
    ap.add_argument("--boxes", default="cam,world,mat,char,post", help="Comma-separated sandbox names")
    ap.add_argument("--root", default=".", help="Remotion project root (default: current directory)")
    args = ap.parse_args()

    root = os.path.abspath(args.root)
    main_dir = os.path.join(root, "src", "videos", args.slug)
    if not os.path.isdir(main_dir):
        raise SystemExit(f"ERROR: main folder not found: {main_dir}")

    bak = os.path.join(root, "backup", time.strftime(f"{args.slug}_%Y%m%d_%H%M%S"))
    shutil.copytree(main_dir, bak)
    print("backup ->", bak)

    for box in [b.strip() for b in args.boxes.split(",") if b.strip()]:
        src_dir = os.path.join(root, "src", "videos", f"{args.slug}_{box}")
        if not os.path.isdir(src_dir):
            print(f"  {box}: sandbox {src_dir} not found (skipped)")
            continue
        for fname in DEFAULT_OWN.get(box, []):
            a, b = os.path.join(src_dir, fname), os.path.join(main_dir, fname)
            if not os.path.exists(a):
                continue
            if os.path.exists(b) and filecmp.cmp(a, b, shallow=False):
                print(f"  {box}: {fname} unchanged")
                continue
            shutil.copy2(a, b)
            print(f"  {box}: {fname} -> main")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
