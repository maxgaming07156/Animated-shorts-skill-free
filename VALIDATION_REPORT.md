# Validation Report — Animated Shorts Studio (Claude Code Port)

**Date:** 2026-12-09  
**Port Location:** `claude-code-port/` (`139` files, `19 MB`)  
**Environment Tested:** macOS (`Darwin 27.0.0 arm64`), Node `v24.18.0`, Python `3.14.6`, FFmpeg `9.1`, Google Chrome.

## Summary of Tests Performed

| # | Validation Check | Command / Target | Result |
|---|---|---|---|
| 1 | Pre-flight environment check | `python3 .../scripts/check_env.py` | **PASS** — Detected `node`, `npm`, `npx`, `ffmpeg`, `ffprobe`, Chrome, `numpy`, `scipy`, `PIL`, `faster_whisper` (`Status: READY`). |
| 2 | Python syntax & bytecode compilation | `python3 -m py_compile .../scripts/*.py .../templates/audio/*.py` | **PASS** — All 15 Python scripts compiled cleanly with 0 errors. |
| 3 | Node ESM syntax validation | `node --check .../scripts/render_stills.mjs` | **PASS** — Valid ESM syntax. |
| 4 | Claude Code YAML frontmatter | Checked `SKILL.md` + 3 `.claude/agents/*.md` | **PASS** — All 4 files contain valid `---` YAML frontmatter with required `name` and `description` (plus `tools`/`model` on agents). |
| 5 | Relative file references | Verified all 17 core script/template/reference paths cited in `SKILL.md` | **PASS** — 17/17 files present at exact relative paths. |
| 6 | Hardcoded path & Antigravity leak scan | Scanned `SKILL.md`, `scripts/`, `templates/v2-hybrid-pbr/`, `references/V2_STUDIO_PLAYBOOK.md`, `SUBAGENT_WORKFLOW.md`, `.claude/agents/` | **PASS** — 0 occurrences of `/Users/apple`, `C:\Users`, `your Remotion project`, `SendUserFile`, or `invoke_subagent`. |
| 7 | `extract_shots.py` smoke test (v2 + v1) | Tested on `templates/v2-hybrid-pbr/story.ts` & `templates/v1-toon-bridge/story.ts` | **PASS** — Exported 40 shots (`total=2299`) for v2 and 15 shots (`total=2025`, plus `xfade`/`flash`/`planned`) for v1. |
| 8 | `mix_minimal_sfx.py` live audio mix | Mixed `narration.wav` + v2 `shots.json` | **PASS** — Output `76.62s`, `LUFS=-16.06`, `TruePeak=-1.20 dBTP`. |
| 9 | `sbs_sheet.py` comparison sheet | Combined preview still + reference frame (`--h 480`) | **PASS** — Output valid JPEG (`270×976`). |
| 10 | `short_qa.py` live video QA | Ran on `out/library-alexandria/final.mp4` without `PATH` override | **PASS** — Auto-discovered `/opt/homebrew/bin/ffmpeg` & `ffprobe`; verified `1440×2560`, 30 fps, 2299 frames, `-16.1 LUFS`, `-1.2 dBFS`, 0 black/white/frozen spans. |
| 11 | `render_stills.mjs` live Remotion render | `COMP_ID=LibraryAlexandriaShort node .../render_stills.mjs <tmp> 24 0.5` | **PASS** — Bundled and rendered frame 24 in `1.1s` (`88 KB` JPEG) with 0 browser errors. |
| 12 | CLI argument parsing | `transcribe_voice.py --help` and `sandbox_merge.py --help` | **PASS** — Clean exit code 0. |

## Original Workspace Safety
- Original `.agents/skills/cartoon-3d-short/`, `~/.agents/skills/cartoon-3d-short/`, `AGENTS.md`, `scripts/`, `projects/`, and `src/videos/*/` were **not modified**.

## Limitations Not Tested
- **Live Claude Code CLI Session:** The `claude` CLI binary is not installed in this environment (`which claude` returned not found), so interactive skill auto-discovery and slash-command invocation inside a live Claude Code terminal session could not be executed directly. All directory conventions (`.claude/skills/animated-shorts-studio/SKILL.md`, `.claude/agents/*.md`) and tool names match Claude Code's documented specification.
- **Full `transcribe_voice.py` Model Run:** Verified CLI syntax/imports and FFmpeg PCM pipe logic (identical to the production `projects/library-alexandria/audio/transcribe.py` run that produced `words.json`), but skipped re-running Whisper inference during smoke testing to avoid redundant CPU time.
