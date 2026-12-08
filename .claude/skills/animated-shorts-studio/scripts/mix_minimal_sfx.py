#!/usr/bin/env python3
"""Portable v2 minimal SFX + unchanged narration mixer (uses bundled templates/audio/dsp.py).
Mixes subtle cut whooshes and optional story SFX cues gently underneath 48 kHz narration (-15.5 LUFS, <= -1.2 dBTP).

Usage:
  python3 mix_minimal_sfx.py <narration.wav> <out_mix.wav> [--shots <shots.json>] [--cues <cues.json>] [--fps 30]
"""
import argparse
import json
import math
import os
import sys
import numpy as np

SKILL_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(SKILL_ROOT, "templates", "audio"))
from dsp import SR, ns, dbg, read_wav, write_wav, integrated, true_peak, lp, bp, hp, fades


def make_sfx(kind: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    t = np.linspace(0, dur, max(1, ns(dur)), endpoint=False)
    env = np.sin(np.linspace(0, math.pi, len(t)))
    if kind == "whoosh":
        return fades(bp(rng.normal(0, 0.5, len(t)), 240, 1300) * (env ** 1.2), 0.02, 0.05)
    if kind == "wind":
        return fades(bp(rng.normal(0, 0.55, len(t)), 260, 1800) * (env ** 0.9), 0.12, 0.22)
    if kind == "fire":
        rumble = lp(rng.normal(0, 0.4, len(t)), 240)
        crackle = hp(rng.normal(0, 0.4, len(t)), 2600) * (rng.random(len(t)) > 0.985)
        return fades(0.6 * rumble + 0.8 * crackle, 0.15, 0.25)
    if kind == "steam":
        return fades(bp(rng.normal(0, 0.45, len(t)), 1800, 6800) * (env ** 0.6), 0.1, 0.2)
    if kind == "chime":
        s = (0.6 * np.sin(2 * math.pi * 784 * t) + 0.35 * np.sin(2 * math.pi * 1176 * t)) * np.exp(-5.0 * t)
        return fades(s, 0.005, 0.1)
    if kind == "thud":
        freq = np.linspace(130, 48, len(t))
        return fades(np.sin(np.cumsum(2 * math.pi * freq / SR)) * np.exp(-18 * t), 0.003, 0.04)
    if kind == "rumble":
        low = lp(rng.normal(0, 0.7, len(t)), 210)
        mid = bp(rng.normal(0, 0.4, len(t)), 350, 1600)
        return fades((0.75 * low + 0.35 * mid) * (env ** 0.55), 0.12, 0.35)
    return fades(bp(rng.normal(0, 0.4, len(t)), 300, 1400) * env, 0.02, 0.05)


def put(buf: np.ndarray, sig: np.ndarray, t_sec: float, gain_db: float, pan: float = 0.0):
    i0 = max(0, ns(t_sec))
    n = min(len(sig), buf.shape[1] - i0)
    if n <= 0:
        return
    g = dbg(gain_db)
    ang = (pan + 1.0) * math.pi / 4.0
    buf[0, i0:i0 + n] += sig[:n] * (g * math.cos(ang))
    buf[1, i0:i0 + n] += sig[:n] * (g * math.sin(ang))


def main() -> int:
    ap = argparse.ArgumentParser(description="Mix subtle SFX under unchanged 48 kHz narration")
    ap.add_argument("narration_wav", help="Input 48 kHz narration WAV")
    ap.add_argument("out_wav", help="Output stereo 24-bit 48 kHz mix.wav")
    ap.add_argument("--shots", help="Optional shots.json to place soft cut whooshes")
    ap.add_argument("--cues", help="Optional JSON list of {type, frame|sec, dur, gain_db, pan}")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--target-lufs", type=float, default=-15.5)
    args = ap.parse_args()

    v_raw, sr = read_wav(args.narration_wav)
    if sr != SR:
        print(f"WARNING: expected {SR} Hz narration WAV, got {sr} Hz (convert with ffmpeg -ar 48000)", file=sys.stderr)
    v_mono = v_raw[0] if v_raw.ndim == 2 else v_raw
    N = len(v_mono)
    v = np.vstack([v_mono, v_mono]).astype(np.float64)
    v *= dbg(args.target_lufs - integrated(v))

    sfx = np.zeros((2, N), dtype=np.float64)
    rng = np.random.default_rng(20261209)

    if args.shots:
        shots = json.load(open(args.shots, encoding="utf-8")).get("shots", [])
        for s in shots[1:]:
            put(sfx, make_sfx("whoosh", 0.24, rng), s["a"] / args.fps, gain_db=-29.0)

    if args.cues:
        cues = json.load(open(args.cues, encoding="utf-8"))
        for c in cues:
            t_sec = c["sec"] if "sec" in c else c.get("frame", 0) / args.fps
            put(sfx, make_sfx(c.get("type", "whoosh"), float(c.get("dur", 0.4)), rng), t_sec, float(c.get("gain_db", -24.0)), float(c.get("pan", 0.0)))

    mix = v + sfx
    pk = true_peak(mix)
    if pk > -1.2:
        mix *= dbg(-1.2 - pk)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_wav)), exist_ok=True)
    write_wav(args.out_wav, mix)
    print(f"Wrote {args.out_wav}: {N / SR:.2f}s | LUFS={integrated(mix):.2f} | TruePeak={true_peak(mix):.2f} dBTP")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
