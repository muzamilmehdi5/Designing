# APNA GB: Final Mobile App Refinement and QA Report

| | |
|---|---|
| **Figma file** | `4arLQ8Y2x4lRsg6pENSYit`, edited in place; no new project created |
| **Pages touched** | *App · Screens & prototype* (sections A–G, P, S) and *Apna GB · Style Guide* (one new component set) |
| **Date** | 3 December 2026 |
| **Scope** | English mobile app and its prototype only |
| **Not touched** | Urdu RTL (section R), admin, backend, the 10 proposed features, the citizen bottom navigation |

## Status key used in this report

| Tag | Meaning |
|---|---|
| **✅ Fixed & verified** | Changed in Figma and confirmed afterwards by a node read-back and/or a rendered screenshot |
| **🟡 Fixed, not fully tested** | Changed, but not exercised in Figma's presentation (play) mode |
| **⏳ Pending** | Known issue, not changed |
| **🔶 Needs owner approval** | A product, policy or design-system decision I should not make on my own |

## How testing was done

These are the only methods behind the claims in this report.

1. **Per-interaction read-back.** A script listed every prototype reaction on all 141 English screens with:
   - the visible label of the tapped element
   - the trigger
   - the action
   - the destination screen

   I read these lists screen by screen (sections A–G, P and S) and judged whether each destination is the correct next step in the journey.
2. **Structural checks** by script:
   - every destination exists and is a screen
   - every back and close icon has an action
   - every citizen nav tab goes to its matching screen
   - every screen has at least one way out
   - reachability from the 8 flow starts
   - text overflow and clipping
   - image fill modes
   - tap-target sizes
   - colour contrast computed from the variable values
3. **Visual review** of rendered screenshots: sections A, B, E and F in full, plus G1, G14, every org navigation bar and the new component set.
4. **Limits.**
   - The prototype was **not** played click by click in Figma's presentation viewer, because that viewer isn't available from this environment.
   - The "While pressing" state animation was set up but not seen running in play mode.
   - Sections P and S were checked through the read-back and scans, not as whole-sheet screenshots. The P sheet is 13,576 px tall.

---

## 1. Issues discovered (this pass)

| # | Area | Issue |
|---|---|---|
| D1 | Org navigation | Only the active tab showed a label. Find, Claimed and Our group (or Dashboard) were 48 px icon-only boxes on all 6 org screens (F5, F6, F7, F11, F12, F13). The tabs had uneven widths (132 / 87 / 114 / 126 px vs 48 px) and were loose frames, not a component. |
| D2 | Org navigation | On F12 and F13 (sub-screens of Our group), the active "Our group" tab had no action, so there was no one-tap way back to the team list. |
| D3 | Member profile | The E4b group card read "Admin · open group dashboard". It didn't say that this switches the user from personal (citizen) mode to group mode. |
| D4 | Prototype | Flow 7 started on F5, so the citizen → group mode transition was not part of any flow. |
| D5 | Prototype | P18 "Keep editing" had two conflicting actions: Back and → C1. |
| D6 | Prototype | P38 "Later" had two conflicting actions: Back and → F5. |
| D7 | Prototype | P43 "Take photo" had two conflicting actions: Back and → D3. |
| D8 | Prototype | P7 (wrong phone number), P8 (wrong OTP) and P14 (category required) had no interactions at all, so they were dead ends. |
| D9 | Prototype | B2 Map had no interactions except the bottom nav. The search bar did nothing. |
| D10 | Content | The weekly deadline "Sunday 23:59" appeared in 5 places with no time zone. The rule is Sunday 23:59 PKT. |
| D11 | Content | G18 used a gendered pronoun for a member: "Nasir. He keeps the credit". |
| D12 | Data | Earlier this session: G14 was sorted by "Most verified fixes" but listed 38 above 64. |
| D13 | Accessibility | Header icon buttons are drawn at 40 × 40 px (their layers are named "48 hit"). Several text links (e.g. "See all", "Add update") are 16–20 px tall hotspots. |
| D14 | Data | E4b (Imran) links to the shared E5 Edit profile and E6 Trust level screens, which show Karim's data. |
| D15 | Map | B2 pins and the peek card ("Electric pole leaning over road") have no destination, because no detail screen exists for that report. |

Issues found and fixed in the previous QA pass (photos, points/leaderboard consistency, about 30 wrong links, 25 overflowing texts, E4b/F12/F13 creation, copy fixes) are kept in the appendix at the end. They remain in place.

---

## 2. Issues fixed

| # | Fix | Status |
|---|---|---|
| D1 | New **Nav tab · Organisation** component set with State = Active, Inactive and Pressed. It replaced the tabs in all 6 org navs. Labels are always visible, all 4 tabs are 94 px wide, and each tab's existing link was kept. | ✅ Fixed & verified |
| D2 | F12 and F13 "Our group" tab → F11 Team | ✅ Fixed & verified |
| D3 | E4b card subtitle changed to **"Admin · switch to group mode"**. The F5 return row "Switch to my personal account" → E4b already existed and was confirmed. | ✅ Fixed & verified |
| D4 | Flow 7 renamed **"7 · Group member → group mode"** and now starts on E4b | ✅ Fixed & verified |
| D5–D7 | Each button now has one action: P18 Keep editing → Back, P38 Later → F5 Dashboard, P43 Take photo → D3 Camera | ✅ Fixed & verified |
| D8 | P7, P8 and P14: tapping the screen goes Back, returning to the form to correct the input | ✅ Fixed & verified |
| D9 | B2 search bar → B3 Search | ✅ Fixed & verified |
| D10 | "PKT" added in G1, G5, G8, G20 and S12. The wording of the rules is otherwise unchanged. | ✅ Fixed & verified |
| D11 | G18 now reads "They keep the credit" | ✅ Fixed & verified |
| D12 | G14 rows reordered to 64, 38, 29, 24, 19; the AY → F9 link was kept | ✅ Fixed & verified |
| Pressed state | The Inactive variant has a "While pressing" → Pressed interaction (an interactive component) | 🟡 Fixed, not tested in play mode |

---

## 3. Screens modified (this pass)

| Screen | Change |
|---|---|
| F5 Organisation dashboard | New nav |
| F6 Find problems | New nav |
| F7 Claimed by us | New nav |
| F11 Team | New nav |
| F12 Team member | New nav, plus Our group tab → F11 |
| F13 Invited member | New nav, plus Our group tab → F11 |
| E4b Profile · group member | Card subtitle; now the start of flow 7 |
| B2 Map | Search link |
| P7, P8, P14 | Exit added |
| P18, P38, P43 | Duplicate actions resolved |
| G1, G5, G8, G20, S12 | PKT added |
| G18 | Pronoun |
| G14 | Row order |
| Style Guide page | New frame "Organisation bottom navigation · components", holding the **Nav tab · Organisation** set (138:3431) |

No other screens were changed in this pass.

---

## 4. Organisation navigation changes

**Component:** `Nav tab · Organisation` (Style Guide page, beside the Photo library).

| Property | Value |
|---|---|
| Variants | State = **Active**, **Inactive**, **Pressed** |
| Properties | `Label` (text) and `Icon` (instance swap) |
| Layout | Vertical: icon in a 56 × 32 indicator, a 2 px gap, then a 12 px label (EN/Caption strong, single line, truncates instead of wrapping) |
| Active | Indicator fill `brand/green-100`; icon and label `brand/green-700`. Contrast 5.2 : 1. |
| Inactive | No indicator; icon and label `neutral/text-secondary`. Contrast 6.0 : 1 on surface. |
| Pressed | Indicator fill `neutral/subtle`; icon and label `neutral/text-primary`. Contrast 14.9 : 1. |
| Bar | 390 × 76. Padding 6 top, 20 bottom (safe area), 8 at the sides. 4 tabs, each 94 px wide with a ≥ 50 px touch height. |

No new colours or fonts were introduced; everything is bound to existing variables and text styles.

**Labels at 390 px:** "Our group", the longest, fits with room to spare at 94 px, as do the other three. Labels are set to truncate rather than wrap on narrower screens. Rendering was not tested on a narrower frame.

**Tab destinations, verified by read-back on every screen:**

| Screen | Dashboard | Find | Claimed | Our group |
|---|---|---|---|---|
| F5 | *(active)* | F6 | F7 | F11 |
| F6 | F5 | *(active)* | F7 | F11 |
| F7 | F5 | F6 | *(active)* | F11 |
| F11 | F5 | F6 | F7 | *(active)* |
| F12 | F5 | F6 | F7 | F11 *(active, returns to team list)* |
| F13 | F5 | F6 | F7 | F11 *(active, returns to team list)* |

**Citizen nav (Home / Map / Report / My reports / Profile):** not modified. The script confirmed each tab still goes to B1 / B2 / C1 / E1 / E4 on every screen that has it.

---

## 5. Organisation member profile state

**Investigation:**
- E4 (Karim, a resident who is not a group member) offers **only** "Run a community group or NGO? Register…" → F1. No mode switch is shown to this ineligible user. ✅ Correct, unchanged.
- E4b (Imran, verified admin of Aliabad Youth Committee) is the member state. It uses the same layout and components as E4, with a "Group mode" card in place of the register call to action.

**Changes:**
- The E4b card now says "Aliabad Youth Committee / Admin · switch to group mode" → F5.
- F5 → "Switch to my personal account" → E4b, which completes the round trip.
- Flow 7 now plays E4b → F5 → back to E4b, so the transition can be demonstrated.

**No new screens** were created in this pass; E4b already supports the state cleanly. E4 is intact.

---

## 6. Prototype interactions actually tested

**Totals after this pass (scripted):**

| Measure | Count |
|---|---|
| English screens | **141** |
| Interactions | **385**: 249 navigate, 136 back, 4 timed |
| Destinations missing or invalid | **0** |
| Screens with no way out | **0** (was 3) |
| Reachable by tapping from the 8 flow starts | **106 / 141** |

The 35 screens not reachable by tapping are condition-triggered states (see §9). They were still checked for exits and correct destinations.

**Reviewed by label → destination, for every interaction:**

| Area | Result |
|---|---|
| Back and close | Every back icon on every screen has a Back action. Close icons in B3, S3 and F1 → Back. Close glyphs used as "rejected" status markers in B5 and G5 are not buttons and correctly have no action. |
| Citizen bottom nav | All tabs correct on every screen. |
| Org bottom nav | All tabs correct (§4). |
| Onboarding A1–A10 | A1 auto → A2 → A3 → A4 → A5 → A6 → A7 → A8 → A9 → (P1 → P2 → P3 → P4) → A10 → B1. Skip → A6. "Browse without an account" → B1. All backs work. ✅ |
| Report submission C1–C8 | C1 → C2 → C3 (Retake → C2) → C4 → C5 → D4 (duplicate check) → C6 → P23 → C7a. C1 back → P18 Discard. "Danger to life" → P20 → C8 → C7a. ✅ |
| Duplicate checking | C5 → D4: "Me too" → B1, "No, mine is different" → C6. P16 offers the same choice. ✅ |
| Offline | C6 "Works offline" → C7b → B1 / E2. E1 "Saved, not sent" → P11 → E2. E2 failed → P12 → P13 (auto back). ✅ |
| Report detail | D1 → D2 Before/after, B8 See all, P29 Report wrong, P24 Share, P25 Still there. ✅ |
| Neighbour confirmation | B1 / D1 "Still there" → P25 (Yes / No → Back). B1 card 2 → P28 "Already confirmed" (auto back). ✅ |
| Claim and resolve | F5 → F6 → Claim → P40 → F7 → F8 → "Mark as fixed" / After photo → D3 → F8 → "Send fix for confirmation" → F7. P41 Unclaim → F6. P42 → P27 / F8. ✅ |
| Evidence | P27 Open camera → D3. P43 Take photo → D3. D3 Shutter → F8. ✅ |
| Organisation registration | E4 → F1 → F2 → F3 → P37 → F4 → P38 (→ F5 / F6) or P39 (→ F3 / E11). Edit application → F3. ✅ |
| Group tabs | Dashboard, Find, Claimed and Our group (F11 → F10 / F12 / F13 → P44 → F11). ✅ |
| Account | E4 / E4b → E5, E6, E7, G1, G7, E2, E11, E12. E7 → E8 → P35, E9, E10 → P33 / P34, P32 → A6. ✅ |
| Leaderboard and recognition | G1 ↔ G2 ↔ G3 tabs, G4 filter, G5 rules, G8 race → G20, G6 → G9 / G10 / G15 / G16 / G17 / F9, G9 → G10 / G12, G13 → G9 / S13, G7 → G18 → P29, G17 → G11 / G19. ✅ |
| Notifications and popups | E3 → B6 / D1 / B7. All 49 popups have a working exit. Share sheets → Back. ✅ |

---

## 7. Broken links and dead ends fixed

**This pass:**
- D2: F12/F13 Our group
- D5–D7: three conflicting duplicate actions
- D8: three dead-end screens
- D9: B2 search

**Previous pass (still in place):**
- About 30 wrong links removed, such as rows opening the wrong report and status icons wired as buttons.
- About 45 links added or corrected: the permission chain, per-tab leaderboard links, popup outcomes, state screen buttons and timed toasts.

---

## 8. Visual and content inconsistencies corrected

**This pass:** org nav labels, widths and states (D1); mode-switch wording (D3); PKT (D10); pronoun (D11); G14 order (D12).

**Previous pass (verified then; still in place):**
- **Images:**
  - The water-report flow (C3, C4, C6, E1) uses the authentic GB hand-pump photo.
  - Unrelated photos were replaced with neutral category-icon tiles in B3, D4, F6 and G15.
  - The F9 duplicate before/after photos became "No photo yet" tiles.
  - Electricity, streetlight and bench items keep neutral icon placeholders, as instructed.
  - All 44 images use cover-fill (no stretching).
- **Numbers:**
  - Karim: 180 pts this week, #14, 930 lifetime, Level 3, 70 to Level 4.
  - Week 49 leaderboard identical across B1, G1, G8 and S15.
  - Badges total 11 everywhere.
  - Aliabad Youth Committee: 64 lifetime, 6 this week, 4 members.
  - Sana's three-week streak (Weeks 46–48) consistent across G6, G13 and G16.
- **Layout:** 25 overflowing texts set to fill width with auto height. Stat cards in B7, F5 and G6 equalised.
- **Copy:** they/them in P44 and F12; "Apna GB" casing; "Weekly Champion" (badge) vs "Weekly Impact Champion" (title) used consistently; language screens set for English-first; duplicate labels renamed.

**Product rules: checked, consistent, not changed.**

| Rule | Where it appears | Consistent? |
|---|---|---|
| Report = 0 pts | E6, G5, P22, S9, G18 | ✅ |
| Valid confirmation = +10 | E6, G5, G18 | ✅ |
| Verified fix = +100 plus severity bonus (set by the review team) | E6, G5 | ✅ |
| A fix is verified by 3 neighbours + review team + no open dispute | G5, G9, G10, G15, G18 | ✅ |
| Week Mon 00:00 – Sun 23:59 PKT; frozen at close; announced after checks, usually Tuesday | G1, G5, G8, G20, S10, S12 | ✅ |
| Fixes verified after the cutoff count in the next week | G5 | ✅ |
| Streak ends when another volunteer finishes #1; badges stay | G16 | ✅ |
| Confirmations count within **1 km** | C7a, P26 | ✅ |
| After-photo within **100 m** | P27, P43, F8 caption (D3 shows 9 m, F8 shows 11 m) | ✅ |
| Duplicate search radius 300 m | D4 | ✅ |
| Levels: Level 4 at 1,000 and Level 5 at 3,000 impact points; "Trusted volunteer" label | E4, E4b, E6 | ✅ |

---

## 9. Remaining issues

### Requires owner approval 🔶

| # | Item | Decision needed |
|---|---|---|
| O1 | **Tap-target size.** Header icon buttons are drawn at 40 × 40 px; text-link hotspots are 16–20 px tall. | Approve a dev rule "minimum 48 × 48 px hit area for all icon buttons and text links" (layers already named "48 hit"), **or** approve resizing about 90 header buttons to 44–48 px, which is a visible change across every screen. |
| O2 | **"Trusted volunteer" at every level.** E4 shows "Trusted volunteer · Level 3" and E4b shows "· Level 4". | Confirm whether "Trusted volunteer" is the name for all levels or only from a certain level. |
| O3 | **S12 vs G9/G10 timing.** S12 shows Week 48 pending (9 of 11 checked) while G9/G10 show it awarded. These are two moments in time (before and after Tuesday's announcement). | Confirm, or ask for a date label on S12. |
| O4 | **Button/Danger** is a plain frame, not a library component. | Approve adding it to the button component set. |
| O5 | **User-flow page** still has "Flow · 8 · Admin". | Out of scope (admin); keep or delete? |

### Still pending ⏳

| # | Item | Reason |
|---|---|---|
| R1 | 35 condition-triggered screens are not reachable by tapping: P5–P10, P14–P17, P19, P21, P26, P30, P36, P41, P43, P45–P49, S1–S10, S12, S14, S15. | They appear on system conditions (permissions, GPS, network, OTP, rate limits, updates, empty data), not taps. Each has a caption naming its trigger and a working exit. |
| R2 | B2 Map pins and the peek card have no destination (D15). | No detail screen exists for those reports; linking to another report would be wrong. Pins update the peek card in place, which a prototype can't show without new variants. |
| R3 | F12 "Make admin" / "View public profile" and F13 "Resend invite SMS" are unwired. | No target screens; creating them would add scope. |
| R4 | F11 Imran and Zahid rows, and some report rows (E1, B3, D4), have no detail link. | The F12 pattern is shown once; only the road and pipe reports have detail screens. |
| R5 | E4b → E5 / E6 show Karim's data (D14). | Shared screens; duplicating them for Imran would add screens. |
| R6 | B1 "No water in Danyore" uses a flowing-water photo. "Pipe burst" items use the hand-pump photo. | No authentic GB photo of a dry tap or burst pipe is available. Searches of Wikimedia Commons returned nothing usable (no results, or rate-limited). No unrelated or AI images were used. |
| R7 | Org nav labels not rendered at widths below 390 px. | Labels are set to single-line truncation, so they shouldn't wrap; not visually tested on a narrower frame. |
| R8 | Pressed state not seen in play mode. | Presentation viewer not available here. |
| R9 | Urdu R1–R4 show older numbers. | Urdu is excluded; sync later. |

---

## 10. Final QA status

**English mobile app: ready for development hand-off, pending the owner decisions in §9.**

- The organisation navigation always shows all four labels, uses one reusable component with Active, Inactive and Pressed states, and passes WCAG AA contrast. Every tab goes to the right screen. ✅
- The citizen navigation is unchanged and verified. ✅
- The member profile state exists. The switch between personal and group mode is labelled and works both ways, is shown only to an eligible member, and is demonstrated in flow 7. ✅
- 385 interactions, 0 invalid destinations, 0 dead-end screens. Every journey in §6 was checked against its labels. ✅ (not played in presentation mode)
- Product rules are consistent across screens; no rule was changed. Only the PKT time zone was added. ✅
- Urdu, admin and backend were not modified. ✅

---

## 11. Full-screen interactive map (B2): follow-up pass

### What changed

| Item | Before | After | Status |
|---|---|---|---|
| Map layout | 390 × 736 flat map inside an auto-layout column; a fixed issue card; no interactions except the nav | **Map viewport fills the whole 844 px screen**, including behind the status bar. Search, filter chips, zoom (+/−), locate, a slim "7 reports on this map · See list" bar and the citizen nav float above it. | ✅ Fixed & verified (screenshot) |
| Pan | None | Viewport is a 2-axis scroll frame over a new **`Map / Hunza canvas`** component (1170 × 1400, Style Guide page). It opens on the user in Aliabad, and dragging pans east (Karimabad, Ganish, Hussaini, Attabad) and south (Hassanabad, Nasirabad, Danyore). | 🟡 Built; drag not exercised in play mode |
| Markers | 6 decorative pins | **7 pins at their report locations**, reusing the `Map pin` status variants: Pipe burst, Street light, Garbage pile, Electric pole, Road blocked, No water in Danyore, Emergency KKH (Attabad). Places and distances follow B8. | ✅ Fixed & verified |
| Marker tap | Nothing | Opens that issue's **compact sheet** as an overlay, so the map keeps its position behind it. The Emergency pin opens B6. | ✅ Wired & verified by read-back |
| Sheet compact ↔ expanded | n/a | **Expand:** drag the sheet, or tap the handle, card or "Show details". **Collapse:** drag, or tap the handle. **Close:** tap ×, the map above the sheet, or the Map tab. Animated with smart animate. The expanded sheet covers about 60% of the screen and keeps the map visible above it. | 🟡 Wired; drag and animation not exercised in play mode |
| Sheet content | n/a | Status badge, category, title, photo (authentic GB photo where one exists, otherwise a "No photo yet" category tile for power, light and water), facts (place and distance, age, confirmations, claim), actions. | ✅ Verified (screenshots) |
| Sheet actions | n/a | **Still there** → P25 when ≤ 1 km (Pipe, Light), → **P26 "Not near"** when > 1 km (Road, Pole, Danyore). This follows the existing 1 km confirmation rule. **View full report** (Road) → D1. **Share** → P24. | ✅ Verified by read-back |
| Zoom | None | 3 levels: **B2 · zoomed out** (0.7×, − disabled), **B2** (default), **B2 · zoomed in** (1.5×, centred on the user, + disabled). | ✅ Verified (screenshots) |
| Filters | Chips did nothing | Pending / Claimed / Resolved open **B2 · Map filter** states that show only matching pins, plus emergencies. The bar shows the count ("2 pending · emergencies always show", "3 claimed…", "1 resolved…"). "All", or tapping the selected chip again, returns to B2. | ✅ Verified (screenshot + read-back) |
| Search | Did nothing (fixed earlier to B3) | Search → B3 on every map state | ✅ |
| Locate (◎) | Nothing | Scroll-to back to the user's location (SCROLL_TO, instant) | 🟡 Wired; not exercised in play mode |
| List | n/a | "See list" bar → B8 Nearby reports | ✅ |
| Map tab | → B2 from other screens | Unchanged from the other four tabs. On zoom and filter states it resets to the default B2. Inside a sheet it closes the sheet. | ✅ Verified on 25 nav instances |
| Other citizen tabs, org nav | n/a | **Not changed** | ✅ |

### Responsive check

B2 uses constraints throughout:
- **Map viewport:** stretches in both directions.
- **Status bar, search and chips:** stretch horizontally, pinned to the top.
- **Zoom and locate:** pinned to the right and bottom.
- **Sheet bar and nav:** stretch horizontally, pinned to the bottom.

Temporary copies were resized and screenshotted, then deleted:

| Size | Result |
|---|---|
| **360 × 740** (small Android) | Map fills the frame. Search and chips stretch, and the chip row scrolls sideways. Controls and nav stay anchored. ✅ |
| **430 × 932** (large iPhone) | Map fills the frame, and more of the valley is visible. ✅ |

The sheet overlays are 390 px frames and were not resize-tested.

### Final test (as requested)

| Test | Result |
|---|---|
| Tap Map from Home | B1 nav Map → B2 ✅ (read-back) |
| Full-screen map opens | B2 is full-bleed under the status bar ✅ (screenshot) |
| Marker selection | 6 pins → their own compact sheet; Emergency → B6 ✅ (read-back) |
| Preview expand / collapse | Swap compact ↔ expanded by tap and drag ✅ wired; 🟡 not played |
| Search and filters | Search → B3 ✅; all 3 filters, plus "All" and the toggle-off ✅ |
| Navigate away and return | From the B2 nav to Home / Report / My reports / Profile and back via their Map tab → B2 ✅ |
| Different frame sizes | 360 × 740 and 430 × 932 ✅ |

**File totals after this pass:**
- 158 frames in the English sections, including 12 sheet overlays and 5 map states.
- 627 prototype actions: 383 navigate, 136 back, 42 swap, 36 close, 24 overlay, 6 scroll-to.
- **0 broken destinations.** All 18 map frames are reachable from flow 2 "Explore".

### Prototype limits (owner awareness)

| # | Limit | Why |
|---|---|---|
| M1 | The map opens at its top-left and pans east and south only. Nothing lies west or north of the default view. | A Figma scroll frame always starts at the top-left and can't scroll to content above or left of it. The canvas was laid out so the user is in view at that position. A real build uses a map SDK with free panning. |
| M2 | Pinch-zoom is not possible. Zoom is shown as 3 discrete +/− states. | Figma prototypes don't support pinch. |
| M3 | Zooming from a filter state returns to "All". | Keeps the state count small: 3 zoom levels × 4 filters would be 12 screens. |
| M4 | A tapped pin does not change its own look (no selected-pin highlight). | The sheet is an overlay, so the map underneath is not changed; this keeps the pan position. |
| M5 | Data conflicts carried over from earlier screens. Pipe burst is "1 day" in B8 but "day 6 of 7" claimed in F5/F7. Street light is Pending in E1 but Claimed in F7. | The map sheets follow the claim screens (Claimed) and leave out the conflicting ages. 🔶 The owner should confirm the source of truth. |
| M6 | The river uses the `status/claimed-bg` blue, because there is no water colour token. | 🔶 Consider adding a `map/water` token. |
| M7 | New design-system additions on the Style Guide page: `Icon/minus` (cloned from `Icon/plus`) and `Map / Hunza canvas`. | Needed for the zoom control and the pannable map. |

---

## 12. Sign-up, log in, forgot password and account recovery (follow-up pass)

The owner asked for an easier sign-up and log in, and for forgot-password screens. **This changes an approved product rule:** login was phone + SMS code only, with no password. It is now phone + password, and the SMS code is used to verify the phone at sign-up and to reset a password. 🔶 The owner must confirm this.

### 12.1 Simpler sign-up (fewer fields, fewer screens)

Before, sign-up was: phone → OTP → profile (name, district, valley) → permissions → terms with a checkbox. Returning users used the same screen, and there was no way to log in directly.

Now: **A6 Create account → A7 Verify phone → A8 Your area → A9 Permissions → Home**.

| Screen | Change |
|---|---|
| A5 Onboarding 3 | New "I already have an account" link → A11 |
| A6 Create account | Name, phone, password on one screen. Privacy box and recovery link removed. Terms is now an inline link (→ A10) instead of a separate step with a checkbox. "Already have an account? Log in" → A11. Browse without an account → B1. |
| A7 Verify phone | Title "Verify your phone"; "Didn't get the code?" → P50 |
| A8 Your area | Name field removed (already asked on A6) |
| A10 Terms & privacy | Reached from the link only; checkbox hidden; "Got it" → Back |
| P4 | Allow / Don't allow → B1 (no longer goes through A10) |

### 12.2 Log in and forgot password (new)

| Screen | What it does | Links |
|---|---|---|
| **A11** Log in | Phone + password | Forgot password? → A12 · Log in → B1 · Create account → A6 · Browse → B1 |
| **A12** Forgot password | Phone number; a 6-digit code is sent | Send code → A13 · Lost access to this number? → A16 · Back to log in → A11 |
| **A13** Reset code | Same 6-digit pattern as A7 | Verify → A14 · Didn't get the code? → P50 |
| **A14** New password | New + confirm, live strength and "Passwords match" feedback | Save new password → A15 |
| **A15** Password changed | Logged in on this phone; other phones logged out | Continue → B1 |

P32 Log out and P36 Session expired now go to A11.

### 12.3 Lost-number recovery (renumbered)

The recovery screens from the previous pass are now **A16–A19** (were A11–A14). The flow is unchanged: A16 Recover account → A17 Verify new number → A18 Confirm it's you → A19 Request sent. They are reached from A12 ("Lost access to this number?") and from P50 ("Lost this number? Recover your account"). The "Change my number" row was removed from P50.

All new screens were cloned from existing screens and use the existing components, tokens and type. Section A has captions for every screen and is re-laid out in the 4-column grid (A1–A19 in order). **0 broken links** across the file (662 actions).

🔶 **Owner decisions:**
- Approve the move from SMS-code-only login to password login.
- Confirm the password rule: at least 8 characters and not the phone number.
- Confirm that a reset logs out other phones.
- The earlier recovery rules still apply: a 24-hour review, a notice to the old number, a 48-hour window to stop the move, and identity questions without a CNIC.
- Voice-call codes assume the SMS provider supports voice OTP (backend check).

### 12.4 Visual refresh from the owner's reference

The owner shared a reference showing three screens: Create Account, Welcome back and Enter code. The look was applied to A6–A8, A11–A14 and A16–A18 with existing tokens only:
- ~~Soft mint gradient and centred titles~~: reverted at the owner's request. Background is white (neutral/background) and titles, subtitles and links are left-aligned.
- Logo/Symbol above "Welcome back" (A11) and the code screens (A7, A13), left-aligned.
- OTP digits (A7, A13, A17): circles were tried, then reverted at the owner's request. The digits are now rounded boxes (48×56, 12 px radius, neutral/input-border), and the current box has a 2 px brand/green-700 border.
- OTP helper links tidied (A7, A13, A17): a green "Change" link sits next to "Sent to …" and replaces the "Change number" button. One row below the code holds "Resend code in 0:42" on the left and "Didn't get the code?" (→ P50) on the right.

Parts of the reference that were **not** copied, because they change product rules or the design system:
- Email field and social sign-in (Apple, Google, Facebook): the app is phone-based.
- "Agree" checkbox: replaced earlier by the inline Terms link to keep sign-up short.
- Pill-shaped buttons: the design system uses a 12 px radius everywhere.
- "Sync contacts" toggle.

🔶 The owner can approve any of these separately.

⚠️ **Design-system gap:** the password fields are detached Input field instances with an eye icon added. The Input field component should get a "Password" variant (show/hide icon) so these can be swapped back to instances.

---

### Appendix: previous pass summary

The earlier pass in this session:
- Created E4b, F12 and F13.
- Fixed mismatched and duplicate photos.
- Aligned all points, leaderboard, badge and group figures.
- Removed about 30 wrong links and added about 45 missing ones.
- Fixed 25 overflowing texts.
- Corrected pronouns, brand casing and language-screen copy.

See also `APNA_GB_Design_Audit_and_Fixes.md` for the original audit.
