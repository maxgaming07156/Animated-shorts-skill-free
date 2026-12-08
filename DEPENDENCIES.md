# Dependencies & Environment Setup

This skill renders 100% locally with **zero paid video-generation APIs**. No private keys or credentials are required.

## 1. Required System Tools

| Tool | Recommended Version | Install Command |
|---|---|---|
| **Node.js & npm** | Node 20+ (tested on Node 24) | `brew install node` (macOS) / https://nodejs.org |
| **Python 3** | Python 3.10–3.14 | `brew install python` (macOS) / https://python.org |
| **FFmpeg & FFprobe** | FFmpeg 6+ (with `libx264`, `aac`, `ebur128`) | `brew install ffmpeg` (macOS) / `sudo apt install ffmpeg` (Ubuntu) / `winget install Gyan.FFmpeg` (Windows) |
| **Google Chrome / Chromium** | Current stable (optional — Remotion auto-downloads Chromium if absent) | `brew install --cask google-chrome` (macOS) |

## 2. Required Python Packages

```bash
pip install numpy scipy pillow
```

### Optional Python Package (Offline Word-Level Transcription)
```bash
pip install faster-whisper
```
- `scripts/transcribe_voice.py` uses `faster-whisper` with an FFmpeg PCM pipe so it works cleanly on Python 3.10–3.14 without PyAV decode issues.
- The first run downloads the selected model (default `base.en`, ~145 MB) to `~/.cache/huggingface/hub/`. Subsequent runs can pass `--offline` (`HF_HUB_OFFLINE=1`).

## 3. Required Node / Remotion Packages (Project Workspace)

Already listed in `templates/scaffold/package.json` — installed via `npm install`:
- `remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/three` (`^4.0.0`)
- `three` (`^0.170.0`), `@types/three` (`^0.170.0`)
- `react`, `react-dom` (`^18.3.1`), `@types/react` (`^18.3.12`)
- `@react-three/fiber` (`^8.17.10`)
- `@react-three/postprocessing` (`^2.16.3`), `postprocessing` (`^6.36.6`) *(needed for v1 ink/DOF/bloom pipeline)*
- `typescript` (`^5.7.2`)

## 4. Environment Variables (Optional)

| Variable | Purpose | Default |
|---|---|---|
| `REMOTION_TMP` / `TMPDIR` | Directory for Remotion webpack bundles (keeps OS temp drive from filling up) | `./.remotion-tmp` |
| `CHROME_PATH` | Explicit Chrome/Chromium binary path for `render_stills.mjs` | Auto-detected by OS |
| `GL_BACKEND` | Chromium WebGL backend (`angle`, `swiftshader`, `egl`) | `angle` |
| `COMP_ID` | Remotion composition ID passed to `render_stills.mjs` | `LibraryAlexandriaShort` |
| `BRIDGE_ENTRY` | Custom entry file for isolated sandbox renders | `src/index.ts` |
| `HF_HUB_OFFLINE` | Set `1` to force offline `faster-whisper` using cached models | Unset |

## 5. Pre-Flight Check
Run at any time:
```bash
python3 .claude/skills/animated-shorts-studio/scripts/check_env.py
```
