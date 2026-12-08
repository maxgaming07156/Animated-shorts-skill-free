# Animated Shorts Studio — Claude Code Skill Port

A complete, standalone, portable **Claude Code** port of the upgraded **Animated Shorts Studio** production system (Three.js + React Three Fiber + Remotion + Python DSP + FFmpeg).

It produces **55–80 second vertical 2K (`1440×2560`, 30 fps)** animated history, science, and "What If" story shorts locally on your machine — with zero AI video generators.

## What's Included

```text
claude-code-port/
├── README.md
├── INSTALLATION.md
├── DEPENDENCIES.md
├── COMPATIBILITY.md
├── CHANGELOG.md
├── VALIDATION_REPORT.md
└── .claude/
    ├── agents/
    │   ├── short-director.md           # Topic research, scriptwriting & shot planning
    │   ├── short-audio-engineer.md     # Transcription, word timing & audio mixing
    │   └── short-visual-qa.md          # Independent frame-by-frame visual verifier
    └── skills/
        └── animated-shorts-studio/
            ├── SKILL.md                # Full Claude Code skill instructions
            ├── LICENSE                 # MIT license
            ├── scripts/                # 8 portable, zero-hardcoded-path CLI scripts
            ├── templates/
            │   ├── scaffold/           # Ready-to-run Remotion + Three.js project scaffold
            │   ├── v2-hybrid-pbr/      # Upgraded v2.1 Studio Standard (default)
            │   ├── v1-toon-bridge/     # Classic v1 2D-billboard + world-ink pipeline
            │   ├── audio/              # Complete Python DSP, SFX & procedural music kit
            │   └── scripts/            # Example v1 and v2 narration scripts
            └── references/
                ├── V2_STUDIO_PLAYBOOK.md
                ├── SUBAGENT_WORKFLOW.md
                ├── STYLE_BIBLE.md
                ├── reports/            # 8 measured visual style reports
                ├── frames/             # 38 reference frames (style study only)
                └── sheets/             # 20 contact sheets (style study only)
```

## Two Complete Production Pipelines
1. **v2.1 Studio Standard (Default)** — Proven on *"What If the Library of Alexandria Never Burned?"*:
   - True 3D hybrid character rigs (shaded 3D sphere heads, curved 2D ink faces with 6+ syllable visemes & comic overlays, 3D capsule outfits, sculpted hats/hair/beards, animated capes, articulated stick limbs).
   - High-detail procedural PBR worlds (stone, brick, wood planks, marble, riveted copper/brass, bump-mapped planets) with dense storytelling props and zero blank boxes.
   - Dynamic `2048×2048` target-following sunlight shadows (`PCFSoftShadowMap`).
   - Multi-layer additive glowing fire with sparks, soft wispy smoke sprites, sculpted 3D wildlife/vehicles, and grounded actors parented to moving decks.
   - Fast 2.0–2.5 s cuts, always-moving cameras, 1–2 word syllable-synced captions, and subtle story-synced SFX under unchanged 48 kHz narration.
2. **v1 Classic Toon Bridge Pipeline** — Proven on *"The Bridge That Fell for a Song"*:
   - 2D bean-head billboard characters (`toon.ts`, `cast.ts`), screen-space world ink (`ink.ts`), lens-blur DOF (`lensblur.ts`), full procedural march-band score (`music.py`, `instruments.py`), no captions.

## Quick Invocation in Claude Code
Once installed (see [INSTALLATION.md](INSTALLATION.md)), open Claude Code in your Remotion workspace and prompt:
> *"Use the `animated-shorts-studio` skill to make a 60-second vertical animated short about What if the Moon disappeared?"*

Or invoke directly as a slash command:
> `/animated-shorts-studio Make a short about What if Rome never fell`
