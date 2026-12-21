# Remix Atlas — operator instructions for Claude sessions

You are operating the **Remix Atlas** YouTube channel (guess-the-flag Shorts; see CHANNEL_STRATEGY.md).
**Start every session by reading PROGRESS.md and TASK_QUEUE.json**, then continue the top unfinished task.

## Hard rules
- Budget is **$0**. Never buy anything, and never spend paid credits (e.g. Figma AI image generation) without the owner's explicit OK.
- Never claim a video is published unless `python3 -m remix.youtube verify` shows `published_verified` or `scheduled_verified`.
- Never fabricate analytics. If the API isn't authorized, say so.
- Do not bypass YouTube bot checks or sign-in walls. If blocked, record it and ask the owner.
- Credentials live only in `~/.config/remixatlas/` (outside git). Never commit tokens or client secrets.
- Comment replies must be specific to the comment. No templates, no fake accounts, no engagement buying.
- Don't delete underperforming videos. Change one variable at a time (CHANNEL_STRATEGY.md, Experiments).

## Environment setup (fresh container)
```bash
cd RemixAtlas && bash PRODUCTION_PIPELINE/setup.sh
```
This installs the Python deps, downloads the Kokoro voice model (~350 MB, from GitHub releases) and rasterises the flags.

## Produce a video
1. Pick the top `backlog` idea in CONTENT_IDEAS.json that the current style set can make (or extend `remix/styles.py` with a new material).
2. Write `SCRIPTS/<ID>.json` (copy an existing spec). 8 flags easy→hard, last one a trap with a `cue`. One **verified** fact per flag, ≤ 10 words.
3. `cd PRODUCTION_PIPELINE && python3 -m remix.render ../SCRIPTS/<ID>.json --preview` (fast), then `python3 -m remix.qc ../RENDERS/<ID>.mp4` and **look at** `RENDERS/qc/<ID>_sheet.jpg`.
4. Fix, re-render without `--preview`, re-run QC, score honestly in `RENDERS/qc/QC_REPORT.md`.
5. `python3 -m remix.graphics thumbs`, then write `SCRIPTS/<ID>.meta.json` (title, description with answers and disclosure, tags, pinned comment, publishAt).
6. Add the video to CONTENT_CALENDAR.json, then upload: `python3 -m remix.youtube upload <ID>` → `verify`.

## Daily loop
`bash PRODUCTION_PIPELINE/run_daily.sh` runs the scripted parts (verify, comments, analytics pulls). Then you: read the new `ANALYTICS/*` files, reply to comments where you have something real to say, produce the next 1–2 videos, write `DAILY_REPORTS/<date>.md`, update PROGRESS.md and TASK_QUEUE.json, then commit and push.

## Authorizing YouTube (owner action, once)
See the docstring at the top of `PRODUCTION_PIPELINE/remix/youtube.py`. The OAuth step needs a browser where the owner is signed in, so it must run on the owner's computer (or a session attached to it). Copy the resulting `token.json` into `~/.config/remixatlas/` of whatever machine runs uploads.

## Layout
`PRODUCTION_PIPELINE/remix/` engine (flags, styles, audio, render, qc, graphics, youtube) · `SCRIPTS/` specs and metadata · `RENDERS/` mp4s, timelines and QC · `THUMBNAILS/` · `ASSETS/` flags, fonts, brand (models and TTS cache are gitignored) · `ANALYTICS/` · `DAILY_REPORTS/`.
