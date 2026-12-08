#!/usr/bin/env python3
"""Portable offline word-level transcriber using faster-whisper + FFmpeg PCM pipe.
Works across Python 3.10–3.14 without PyAV decode issues, writes words.json and optional words.ts.

Usage:
  python3 transcribe_voice.py <input.wav|mp3> <out_words.json> [--ts <out_words.ts>] [--model base.en] [--fps 30] [--offline]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import numpy as np


def _find_ffmpeg() -> str:
    p = shutil.which("ffmpeg")
    if p:
        return p
    for d in ("/opt/homebrew/bin", "/usr/local/bin"):
        cand = os.path.join(d, "ffmpeg")
        if os.path.isfile(cand):
            return cand
    raise FileNotFoundError("ffmpeg not found in PATH")


def main() -> int:
    ap = argparse.ArgumentParser(description="Transcribe narration to word-timed words.json (+ optional words.ts)")
    ap.add_argument("input_audio", help="Input narration audio (wav, mp3, m4a, etc.)")
    ap.add_argument("out_json", help="Output words.json path")
    ap.add_argument("--ts", dest="out_ts", help="Optional TypeScript words.ts output path")
    ap.add_argument("--model", default="base.en", help="faster-whisper model name (default: base.en)")
    ap.add_argument("--fps", type=int, default=30, help="Target video FPS (default: 30)")
    ap.add_argument("--offline", action="store_true", help="Force HF_HUB_OFFLINE=1 using cached model")
    args = ap.parse_args()

    if args.offline:
        os.environ["HF_HUB_OFFLINE"] = "1"

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("ERROR: faster-whisper not installed. Run: pip install faster-whisper", file=sys.stderr)
        return 1

    ffmpeg = _find_ffmpeg()
    pcm = subprocess.run(
        [ffmpeg, "-loglevel", "error", "-i", args.input_audio, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    audio = np.frombuffer(pcm, dtype=np.float32)
    dur = len(audio) / 16000.0

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    words = []
    for s in segs:
        for w in s.words:
            f0 = int(round(w.start * args.fps))
            f1 = max(int(round(w.end * args.fps)), f0 + 2)
            words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "f0": f0, "f1": f1})

    frames = int(round(dur * args.fps))
    payload = {"duration": round(dur, 3), "fps": args.fps, "frames": frames, "word_count": len(words), "words": words}
    os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2)

    if args.out_ts:
        rows = ",\n".join(f"  [{json.dumps(w['word'])}, {w['f0']}, {w['f1']}]" for w in words)
        os.makedirs(os.path.dirname(os.path.abspath(args.out_ts)), exist_ok=True)
        with open(args.out_ts, "w", encoding="utf-8") as fh:
            fh.write(
                f"// Auto-generated from {os.path.basename(args.out_json)} (word, f0, f1) @{args.fps}fps\n"
                f"export const DURATION_S = {round(dur, 3)};\n"
                f"export const WORDS: [string, number, number][] = [\n{rows},\n];\n"
            )

    print(f"Transcribed {args.input_audio}: {dur:.2f}s ({frames}f @ {args.fps}fps), {len(words)} words -> {args.out_json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
