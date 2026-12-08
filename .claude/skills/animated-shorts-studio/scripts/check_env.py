#!/usr/bin/env python3
"""Pre-flight environment checker for Animated Shorts Studio (Claude Code skill)."""
import importlib
import os
import platform
import shutil
import subprocess
import sys

EXTRA_PATHS = ["/opt/homebrew/bin", "/usr/local/bin"]


def find_bin(name: str) -> str | None:
    p = shutil.which(name)
    if p:
        return p
    for d in EXTRA_PATHS:
        cand = os.path.join(d, name)
        if os.path.isfile(cand) and os.access(cand, os.X_OK):
            return cand
    return None


def find_chrome() -> str | None:
    env = os.environ.get("CHROME_PATH")
    if env and os.path.isfile(env):
        return env
    sys_name = platform.system()
    candidates = []
    if sys_name == "Darwin":
        candidates = [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
        ]
    elif sys_name == "Linux":
        candidates = [find_bin(b) for b in ("google-chrome", "chromium", "chromium-browser")]
    elif sys_name == "Windows":
        candidates = [
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        ]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    return None


def version_of(cmd: list[str]) -> str:
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
        line = (r.stdout or r.stderr).strip().splitlines()[0]
        return line[:80]
    except Exception as e:
        return f"error: {e}"


def main() -> int:
    ok = True
    print("=== Animated Shorts Studio — Environment Check ===")
    print(f"OS: {platform.system()} {platform.release()} ({platform.machine()})")
    print(f"Python: {sys.version.split()[0]} ({sys.executable})")

    for b in ("node", "npm", "npx", "ffmpeg", "ffprobe"):
        p = find_bin(b)
        if p:
            ver = version_of([p, "-version" if b.startswith("ff") else "--version"])
            print(f"[OK]   {b:8s} -> {p} ({ver})")
        else:
            print(f"[MISS] {b:8s} -> NOT FOUND in PATH")
            ok = False

    chrome = find_chrome()
    if chrome:
        print(f"[OK]   {'chrome':8s} -> {chrome}")
    else:
        print("[WARN] chrome   -> Not found (Remotion will download headless Chromium automatically)")

    for mod, req in (("numpy", True), ("scipy", True), ("PIL", True), ("faster_whisper", False)):
        try:
            importlib.import_module(mod)
            print(f"[OK]   py:{mod:14s} installed")
        except ImportError:
            tag = "[MISS]" if req else "[OPT] "
            print(f"{tag} py:{mod:14s} not installed")
            if req:
                ok = False

    print("==================================================")
    print("Status:", "READY" if ok else "MISSING REQUIRED DEPENDENCIES (see DEPENDENCIES.md)")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
