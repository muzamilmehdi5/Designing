# APNA GB — Citizen Self-Resolution with Photo-Based Community Verification

**Figma:** file `4arLQ8Y2x4lRsg6pENSYit`, page **Screens** (`79:106`), new section **App · H Citizen self-resolution**.

## The rule we designed

Any signed-in resident can fix a reported problem and prove it with a live after photo. They do not need to be in a group or NGO.

The proof works in three steps:

1. **Before and after photos.** The after photo must be live and taken within 100 m.
2. **Three nearby neighbours confirm it.** Each one answers once. They must be within 1 km, and they cannot be the person who fixed it.
3. **A reviewer checks it.**

Only after all three steps does the report become **Resolved** and points are added.

The organisation path (F6 → claim → F7 → F8 → D3) is unchanged.

**Totals after this work**

| Measure | Count |
|---|---|
| Screens on the Screens page | 277 (27 new) |
| Prototype actions | 1,935 |
| Broken links | 0 |
| Dead elements in the new section | 0 |

---

## 1. New screens (section H)

| Code | Screen | Status shown |
|---|---|---|
| H1 | Report detail · Reported (unclaimed report, with **I fixed this**) | Reported |
| H2 | I fixed this · before you start (original report, before photo, rules) | — |
| H3 | After photo · live camera (before photo as guide, 12 m from report) | — |
| H4 | After photo · too far (GPS check failed, 340 m, shutter disabled) | — |
| H5 | Review your fix (before/after side by side, location verified, optional note) | — |
| H6 | Review your fix · submitting | — |
| H7 | Resolution pending confirmation (contributor's view) | Resolution submitted |
| H8 | Report detail · check the fix (another resident) | Pending community confirmation |
| H9 | Compare before and after (full screen, Yes / No) | Pending community confirmation |
| H10 | Check the fix · you said fixed (2/3) | Pending community confirmation |
| H11 | Check the fix · you said not fixed (totals shown) | Pending community confirmation |
| H12 | Community confirmation complete · final review (3/3) | Community confirmation complete |
| H13 | Under review · neighbours disagree (3 yes, 2 no) | Under review |
| H14 | Report detail · Resolved by a resident | Resolved |
| H15 | Before / after · fixed by a resident | Resolved |
| H16 | Fix not accepted · problem still visible | Verification rejected |
| H17 | Fix not accepted · photo doesn't show the repair | Verification rejected |
| H18 | Under review · two fixes sent (group and resident) | Under review |
| P65 | What's still wrong? (reason chips for "No") | — |
| P66 | Toast: You can't confirm your own fix | — |
| P67 | Toast: You already answered (one answer per person) | — |
| P68 | Sheet: Gojal Volunteers claimed this (continue with my fix) | — |
| P69 | Sheet: Your fix was verified · +120 points | — |
| E1 | My reports · fix submitted (new row with status) | Resolution submitted |
| E3 | Notifications · your fix verified | — |
| E3 | Notifications · fix needs attention | — |
| G15 | Contribution history · resident fix added (+120) | Resolved |

**Status coverage:**
- **Reported:** H1
- **Claimed:** D1, unchanged
- **Resolution submitted:** H7, E1
- **Pending community confirmation:** H8–H11
- **Community confirmation complete:** H12
- **Under review:** H13, H18
- **Resolved:** H14, H15, G15
- **Verification rejected:** H16, H17

**Design system:** five variants were added to the existing **Status badge** component:
- Fix submitted
- Confirming
- Final review
- Under review
- Rejected

Everything else uses the existing components:
- buttons (including the Disabled state)
- chips
- icons
- toast and bottom-sheet layouts
- the D1, D2, D3, E1, E3 and G15 layouts
- colour variables and text styles

All new screens use Auto Layout at 390 px width.

## 2. Modified screens

| Screen | Change |
|---|---|
| D1 Report detail | The bottom "Share" button is now **I fixed this**. Share is still in the top bar. Because D1 is claimed by Gojal Volunteers, the button opens P68 first. |
| Status badge component | 5 new variants. Existing variants are unchanged. |
| Prototype flows | 6 "Self-resolution" starting points added. Duplicate flow starts left over from earlier state clones were removed (B1 states, F1 NGO, G1 periods). |

No other existing screen or connection was changed.

## 3. Connections

**Submit a fix**
- D1 **I fixed this** → P68 → **Continue with my fix** → H2.
- H1 **I fixed this** → H2 → **Take after photo** → H3.
- H3 shutter → H5. H3 distance line → H4; H4 → back to H3.
- H5 **Retake** → H3; **Submit fix** → H6.
- H6 moves to H7 automatically after 1.2 s.

**Contributor's view (H7)**
- Bell → E3 (your fix verified).
- **Done** → E1 · fix submitted.
- The disabled Yes / No buttons → P66.

**Another resident checks the fix**
- H8 photos or **Compare** → H9.
- H8 or H9 **Yes, it's fixed** → H10.
- H8 or H9 **No, the issue still exists** → P65 → **Send answer** → H11.
- H10 or H11 "Your answer" → P67.

**Notifications**
- E3 (your fix verified):
  - Verified → P69 → **See contribution history** → G15 state → new row → H14 → **See before / after** → H15.
  - "3 neighbours confirmed" → H12.
  - "A neighbour confirmed" → H7.
- E3 (fix needs attention):
  - Disputed → H13.
  - Not accepted → H16.
  - Photo unclear → H17.
  - Two fixes → H18.

**Rejected fixes**
- H16 / H17 **Send a new after photo** → H3, which continues to H5 → H6 → H7.
- H16 / H17 **Leave the report open** → E1.

**My reports**
- E1 · fix submitted, new row → H7.

## 4. Journeys tested

Each journey was checked by following its links in Figma. All of them reach the expected screen.

| # | Journey | Path | Result |
|---|---|---|---|
| 1 | Resident submits a fix | H1 → H2 → H3 → H5 → H6 → H7 | ✅ |
| 2 | Another resident says fixed | H8 → (H9) → Yes → H10 | ✅ |
| 3 | Another resident says not fixed | H8 → No → P65 → H11 | ✅ |
| 4 | Three confirmations → final review | E3 → "3 neighbours confirmed" → H12 | ✅ |
| 5 | Final approval → Resolved → points | E3 → P69 (+100, +20 bonus) → G15 → H14 → H15 | ✅ |
| 6 | Disputed proof | E3 (needs attention) → H13 | ✅ |
| 7 | Rejected → resubmit | E3 → H16 / H17 → Send a new after photo → H3 → H5 → H7 | ✅ |
| 8 | Contributor tries to verify own fix | H7 → Yes / No (disabled) → P66 | ✅ |
| 9 | Same user tries to answer twice | H10 / H11 → "Your answer" → P67 | ✅ |
| — | GPS check fails | H3 → H4 (shutter disabled) → H3 | ✅ |
| — | Group and resident both send a fix | D1 → P68 → H2 …; outcome shown in H18 | ✅ |

**Rules shown in the UI:**
- The report never becomes Resolved straight after submission. H7 says "Not resolved yet".
- After 3/3 confirmations the report goes to the reviewer, not to Resolved (H12).
- When neighbours disagree, totals are shown and the report stays open (H13).
- Points appear only after the reviewer approves (P69). The copy says they are added "once per fix".

## 5. Pending product decisions

1. **Resubmission limit.** H16/H17 allow a new photo, but how many tries are allowed is not decided. The design currently allows it with no stated limit.
2. **Answers after a resubmission.** Should neighbours' earlier answers be cleared, and should the same neighbours be asked again?
3. **Dispute threshold.** H13 shows 3 yes and 2 no as an example. Decide when a fix becomes "Under review", for example any "No" answer or a set ratio.
4. **Evidence bonus.** P69 shows +20 for clear before/after evidence, from the approved points table. Confirm this applies to resident fixes, and whether the severity bonus applies too.
5. **Two fixes for one report.** If both the group's and the resident's fixes pass review, who gets the +100? H18 only says the reviewer decides.
6. **Fixing a claimed report.** Residents can fix a report a group has claimed (P68). Confirm this is allowed, or limit it to unclaimed reports.
7. **Showing the fixer's name.** Should the person who fixed it be shown by name ("Fixed by Karim Ali") or allowed to stay anonymous, like reporters?
8. **Screen codes.** The product overview uses "H2" and "H5" for admin panel screens, which are not in this Figma file. The new resident screens also use H1–H18. Rename one set before development to avoid confusion.
9. **Wording of the D1 button.** D1's bottom Share button became "I fixed this", because Share is already in the top bar. Confirm.

## 6. Backend dependencies (designed only)

None of these work yet. The screens show the intended behaviour only.

**Photo and location**
- Live-camera capture and upload of the after photo.
- GPS distance check (100 m for the fixer, 1 km for confirmers).
- Photo checks: reused photo, photo dated before the fix.

**Confirmations**
- One answer per user per fix.
- Blocking the contributor's own answers, and self or group confirmations.
- Tracking the confirmation count and dispute totals.

**Review and points**
- Reviewer queue and decision (approve, reject with reason, settle conflicts).
- Status changes on the report, in My reports, notifications and contribution history.
- Adding points once per verified fix, with no duplicates.
- Push notifications for each update.
- Keeping both submissions when a group and a resident both send a fix.

## 7. Not changed

- Urdu RTL, the admin panel and the backend.
- The organisation claim-and-resolve flow (F6 → F7 → F8 → D3).
- The 5-tab navigation.
- Branding, colours, typography and spacing.
