# QC report — first five Shorts (2026-12-21)

## How QC was done, and its limits
- ✅ **Frames:** for every video, the first frame, 1.5 s, 3 s, every mid-build and every reveal, the end card and the last frame were extracted and inspected at phone size with the Shorts UI zones overlaid (`qc/<id>_sheet.jpg`). Selected frames were also checked at full 1080×1920.
- ✅ **Technical:** 1080×1920, 30 fps, H.264 + AAC 48 kHz. Loudness −14.1 to −14.2 LUFS integrated (YouTube's playback target), true peak ≤ −0.8 dBFS, audio/video length drift ≤ 0.012 s. Narration is placed from measured clip lengths, so reveals and spoken names line up by construction.
- ⚠️ **Not done: listening by ear.** This environment has no audio output and no speech-recognition model, so voice pronunciation (e.g. "Seychelles", "I Ching"), music taste and SFX balance are **unverified**. Please listen to at least S001 before publishing.
- ⚠️ "Watch the complete video" was approximated by ~20 sampled frames per video, not continuous viewing. Motion between samples was checked on several full-resolution frames only.

## Issues found and fixed during QC
| Found | Fix |
|---|---|
| First frame mostly an empty grey board (weak hook) | First flag now starts 40% built at frame 0 |
| Content sat high, with the bottom third empty; board edge under the action buttons | Re-laid out: board centred at y 935, max width 860 |
| Semi-transparent pattern, shadow and timer drew fully opaque (busy background, black timer bar) | Correct layer compositing; soft cream glow behind board |
| Dark halo around background glow | Blur against a cream (not black) transparent layer |
| Loudness −16.4 LUFS with peaks near 0 dBFS | Transient soft-clipping, two-pass loudnorm, true-peak limiter |
| White fuse beads invisible on a pale pegboard | Darker translucent-blue pegboard |
| White thread invisible on cream fabric | White areas left unstitched (as real cross-stitch does) |
| Transparent flag areas (Nepal) rendered black | Transparent cells skipped; backing shows through |

## Licensing check
Flags: public-domain designs via Wikimedia Commons. Font: Inter (SIL OFL). Voice: Kokoro-82M (Apache-2.0), stock voice, not a cloned person. Music and SFX: synthesised in `remix/audio.py`. Materials are drawn procedurally: "toy bricks" are generic, and no LEGO® name or logo is used.

## Scores (honest; the target was 90)
| Video | Hook /20 | Visual /20 | Story & retention /20 | Edit & pace /15 | Audio /10 | Originality /15 | **Total** |
|---|---|---|---|---|---|---|---|
| S001 Toy bricks | 16 | 16 | 15 | 12 | 7 | 12 | **78** |
| S002 Gumballs | 16 | 17 | 16 | 12 | 7 | 13 | **81** |
| S003 Cross-stitch | 14 | 16 | 13 | 11 | 7 | 13 | **74** |
| S004 Sticky notes | 15 | 16 | 15 | 12 | 7 | 13 | **78** |
| S005 Fuse beads | 16 | 17 | 16 | 12 | 7 | 14 | **82** |

**Why not 90:** (1) at 48–53 s with 8 similar beats, the middle can feel repetitive, so retention is likely to sag around flags 4–6; (2) procedural materials are clean but less "wow" than the photoreal food icons on the reference channel; (3) audio is capped at 7 because it has not been heard; (4) cross-stitch reveals its row-by-row order, so later flags are guessed early.

**Planned fixes for the next batch** (in TASK_QUEUE.json): 6-flag ~38 s cut as an A/B arm; a mid-video pattern break (a "lookalike" pair or one deliberate mistake); random patch order for cross-stitch; one human listening pass before upload.

---

## S006_gumballs_v2 — first upload (2026-12-22)
Rebuilt S002 after owner review (7/10). Changes: 6 flags instead of 8 (34.5 s, was 48.3 s); build 2.2 s per flag (was 2.8 s); a less obvious opener (Ireland, "Not Italy"); France, Germany, Ukraine and Turkey dropped; the trap is teased in the first line ("The last one's a trap!") and cued again before it; tempo 122 bpm.
Technical: 1080×1920, 30 fps, −14.1 LUFS, true peak −1.7 dBFS, A/V drift 0.006 s. Frame sheet checked: hook frame, all 6 builds and reveals, end card ("out of 6").

| Hook /20 | Visual /20 | Story & retention /20 | Edit & pace /15 | Audio /10 | Originality /15 | **Total** |
|---|---|---|---|---|---|---|
| 18 | 17 | 18 | 14 | 7 | 13 | **87** |

Still below 90: audio not heard by ear (capped at 7), and visuals are less "wow" than photoreal. S002 (8-flag version) is superseded and won't be uploaded (too similar).


---

## S007_gumballs_v3 — retention pass, now the first upload (2026-12-22)
Owner asked to make the first Short as engaging as possible. Same 6 flags as S006, plus:
- Hook badge "CAN YOU GET 6/6?" for the first 2.2 s (a clear goal from frame 0).
- 6-dot progress tracker with the trap marked "!" (viewers can see how close the end is, and that the trap is coming).
- Difficulty badges EASY → MEDIUM → HARD → SPEED ROUND → TRAP (rising stakes).
- Countdown in the prompt ("GUESS! 3, 2, 1").
- Flag 5 as a 1.5 s speed round (breaks the pattern before the finale).
- Trap fake-out: "JAPAN?" appears, buzzer, struck through, then BANGLADESH with ding and confetti (payoff for the title promise).
- Confetti and pop on every reveal (drawn behind the label); shorter end card ("Comment your score!", 0.6 s tail), which helps replays.
Technical: 32.2 s, 1080×1920, 30 fps, −14.1 LUFS, true peak −2.0 dBFS, A/V drift 0.001 s. Hook frame, reveal, speed round, fake-out and end card checked at full resolution.

| Hook /20 | Visual /20 | Story & retention /20 | Edit & pace /15 | Audio /10 | Originality /15 | **Total** |
|---|---|---|---|---|---|---|
| 19 | 18 | 19 | 14 | 7 | 14 | **91** |

Caveat unchanged: audio not heard by a person yet (capped at 7). Retention claims are design intent; real proof comes from Studio's "viewed vs swiped away" and retention graph after publishing.
