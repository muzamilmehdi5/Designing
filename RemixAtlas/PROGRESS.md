# PROGRESS — Flagstruct (formerly Remix Atlas)

_Append newest entries at the top. Every session: read this and TASK_QUEUE.json first._

## Current state (2026-12-21)
- **Channel:** moving to a NEW channel **Flagstruct** (@Flagstruct), which the owner is creating (NEW_CHANNEL_SETUP.md). The old @RemixAtlas (UCLRCd9dvQJqT9WLZxtWe68A) stays unused.
- **Uploads:** none. YouTube API not authorized (T02). **Nothing has been published.**
- **Videos ready:** 5 Shorts rendered and QC'd (scores 74–82, see RENDERS/qc/QC_REPORT.md), with metadata in SCRIPTS/*.meta.json and thumbnails in THUMBNAILS/.
- **Money spent:** $0.

## Log
### 2026-12-22 — S007 retention pass (new first upload)
- Owner asked for maximum engagement on video 1. Added engine features (spec flags): progress_dots, difficulty badges, hook_badge, countdown, speed-round build override, fake-out label ("fake"), confetti, outro_tail.
- S007_gumballs_v3: 32.2 s, QC 91/100. Replaces S006 in the first slot (22 Dec 15:00 UTC). UPLOAD_SHEET.md and NEW_CHANNEL_SETUP.md updated.

### 2026-12-21 — Flagstruct channel creation (attempt from cloud session)
- Owner asked Claude to create the channel with a browser. This cloud session has no browser tool (no built-in browser, no Claude in Chrome) and no owner computer attached, so the channel was **not** created and nothing was uploaded.
- Re-checked handles on youtube.com (HTTP 404 = no channel): @Flagstruct, @FlagstructShorts, @Flagstruct.TV all still free.
- Queued a local-session card ("Create Flagstruct YouTube channel") with the full task, for the owner to start on their own computer.
- CONTENT_CALENDAR.json and youtube.py CHANNEL_ID unchanged: no handle, channel ID or video ID exists yet to record.

### 2026-12-22 — rename to Flagstruct
- Owner asked for a new channel on a new email. Claude can't create Google accounts (phone verification and CAPTCHA are owner-only; no browser here), so wrote NEW_CHANNEL_SETUP.md for the owner.
- Checked 19 names on YouTube (handles and channel search). Chose **Flagstruct**: @Flagstruct free, and no channel by that name.
- Rebranded the banner, channel description, all video descriptions and UPLOAD_SHEET.md. Videos needed no re-render (they don't show the channel name). Uploader CHANNEL_ID reset to None until the new channel exists.
- The verification check (22 Dec 15:30 UTC) now reads the handle from CONTENT_CALENDAR.json.

### 2026-12-22 — S006 (first upload)
- Owner rated S002 7/10. Rebuilt it as S006_gumballs_v2: 6 flags, 34.5 s, faster builds, trap teased up front. QC 87/100.
- S006 takes the first slot (22 Dec 15:00 UTC). S002 superseded. Others shifted: S001, then S004, S005, S003. UPLOAD_SHEET.md regenerated.

### 2026-12-21 — session 1 (continued)
- Owner reports the channel is created. Lookup: @RemixAtlas is a channel titled "remix atlantis" (UCLRCd9dvQJqT9WLZxtWe68A), 0 videos. **Unconfirmed that it is ours.**
- Still no API token in the container, and no owner computer attached, so uploads can't be automated yet.
- Owner confirmed @RemixAtlas / UCLRCd9dvQJqT9WLZxtWe68A is ours.
- Owner chose to upload manually via UPLOAD_SHEET.md. A check is scheduled for 2026-12-22 15:30 UTC to verify the first Short through the public listing.
- Wrote UPLOAD_SHEET.md so the owner can upload and schedule all 5 manually in Studio now.

### 2026-12-21 — session 1
- Checked the environment: cloud container, no browser login, no YouTube account access. ffmpeg, Python and Node available; no GPU.
- Network: YouTube hosts were blocked; the owner approved adding www.youtube.com, youtube.com and i.ytimg.com. Video pages still hit YouTube's "confirm you're not a bot" wall from the cloud IP, so research used the channel listing, thumbnails and web search (REFERENCE_RESEARCH.md).
- Reference: A Small Channel has 6 long-form videos ("I Turned App Icons Into FOOD" 848K and 816K; others 2K–60K). Formula: famous symbol → themed transformation.
- Decision: own format = **public-domain world flags rebuilt from materials, as a guessing game** (no trademark risk, endless subjects, retention mechanic).
- Brand: Remix Atlas, with palette, type, avatar, banner and channel description (BRAND_GUIDELINES.md, ASSETS/brand/).
- Built the pipeline in PRODUCTION_PIPELINE/remix: flag sampling, 5 procedural material styles, Kokoro TTS narration, synthesised SFX and music, auto-ducking, two-pass loudness, frame renderer, QC sheets, thumbnails, and YouTube upload/verify/comments/analytics.
- Rejected Figma AI image generation: it consumes paid credits ($0 rule).
- Produced S001–S005. QC found and fixed 8 issues (see QC_REPORT.md). Audio not verified by ear.
- 50 ranked ideas in CONTENT_IDEAS.json; schedule in CONTENT_CALENDAR.json; run_daily.sh created.
- No recurring scheduled task created yet. It would have nothing to publish or measure until T01/T02 are done (T11).
