# APNA GB · Design Audit and Fixes

Scope: the mobile app in Figma file `4arLQ8Y2x4lRsg6pENSYit`. That covers the pages "App · Screens & prototype" and "App · User flow", plus the style guide and logo pages where they affect the app.
Date: 3 December 2026.

**Admin panel note.** The owner asked that the admin panel is not designed in this task, so no admin screens were built or changed. Admin workflows are listed under section 5 as backend and design work that will need the owner's go-ahead.

---

## 1. Issues identified

### Points, leaderboard and recognition logic
| # | Issue | Where |
|---|---|---|
| 1.1 | Some copy said sending a report earns points, which contradicts the rule that reports earn 0 and only verified impact counts. Phrases: "Report submissions alone earn almost nothing", "Submitting a report starts the process, but the big points come…", "Submitting a report on its own, until it is verified and fixed" (implying the reporter is paid once it is fixed), and "You still get updates and points for it" on the anonymous report sheet. | G1 note, G5, P22 |
| 1.2 | Profile used reputation language from the old model: "Trusted reporter · Level 3" and "340 / 500 points". Badges & reputation (E6) says "Trusted volunteer" and impact points. | E4 |
| 1.3 | E6 badge counts and level wording did not match Achievements (G7: 5 of 14). | E6 |
| 1.4 | The weekly-cycle rule said nothing about when a fix counts, which leaves ties and late verifications ambiguous. | G5 |
| 1.5 | Week 49 race countdown showed "18 days left", a leftover from the monthly cycle. | G8 |
| 1.6 | Past-champion history did not agree with the streak shown on profile and recognition screens (Week 46 winner, Week 45 consent). | G13 |
| 1.7 | Several layer and frame names still said "Monthly" or used month names for weekly certificates, e.g. "Certificate · November 2026", "this month", "Progress · Monthly Impact Champion", and the certificate component name. | G6, G7, G13, Style Guide |
| 1.8 | The distance rule was 500 m in one note and 100 m everywhere else (evidence, claim, resolution). | C5 note |

### Navigation and dead ends
| # | Issue |
|---|---|
| 2.1 | The prototype had **0 interactions**. No flow could be clicked through. |
| 2.2 | Screens were nested inside auto-layout boards, so Figma could not use them as prototype destinations. |
| 2.3 | G16 (streak badges), G17 (recognition record), G18 (point status) and G20 (how the winner is chosen) had no entry point. |
| 2.4 | B4 Valley page, B5 Road status, B6 Emergency alerts and B7 Monthly public report could not be reached from Home or Notifications. |
| 2.5 | C7b (saved offline), D3 (take resolution photo), D4 (similar reports / duplicate check), G9 (champion announcement), G14 (organisations list), G19 (social feature published), F5 (organisation dashboard) and F10 (organisation profile edit) had no way in. |
| 2.6 | G14's caption says "See more organisations lands here", but no such link existed. |
| 2.7 | The organisation 4-tab bottom bar had no per-tab targets. |

### Language and RTL
| # | Issue |
|---|---|
| 3.1 | A2 claims "Every screen has an RTL version", but no Urdu RTL screen existed. |
| 3.2 | Urdu text style names contained em dashes ("UR/Display — Nastaliq"). |

### Imagery
| # | Issue |
|---|---|
| 4.1 | Nine report thumbnails were grey "add real photo" placeholders. All of them are electricity pole, street light or park bench reports (E1, B2, B4, B8, F5, F7, G15). |
| 4.2 | No authentic, licence-clear photo of a GB power pole or street light could be found on Wikimedia Commons. A Tharparkar (Sindh) photo was available but would misrepresent the region. |

### Layout, overflow and consistency
| # | Issue |
|---|---|
| 5.1 | The automated clipping scan flagged 38 items. On visual check most were false positives: text frames inside rows (E9, E10), avatar initials in circles, and inactive org-nav labels that are hidden on purpose. |
| 5.2 | G6 stat cards had unequal heights ("resolved, all time" wraps to two lines). |
| 5.3 | G14 filter chips run past the screen edge. This is a horizontal-scroll chip row, so it is acceptable. |
| 5.4 | Em dashes in layer names: 19 layers and page/board names across the Logo and Style Guide pages. Visible copy had none left. |
| 5.5 | The user-flow page title still said "Leaderboard & monthly recognition". |

---

## 2. Issues fixed

**Points model**
- G1, G5 and P22 now say plainly that sending a report earns **0**. Points come only from valid confirmations (+10) and verified fixes (+100, plus severity and evidence bonuses).
- E4 now reads "Trusted volunteer · Level 3" and "340 / 500 impact points to Level 4", matching E6 (160 more to Level 4).
- E6 reputation block: "Level 3 · 340 impact points", "Badges · 5 of 14 · see all in Achievements", plus a one-line points rule.
- G5 weekly rule: a fix counts in the week it is verified (3 neighbours, review team checks evidence, no dispute open). Fixes verified after Sunday 23:59 count next week.
- G8 shows "4 days left", consistent with Wednesday 2 December and the Sunday 6 December close.
- G13 history matches the streak: Sana won Weeks 46, 47 and 48. The Week 45 winner "Chose not to be featured", which shows the consent rule.
- C5 distance note changed from 500 m to 100 m.
- Stale names renamed to weekly: 9 frames, the certificate component, the G6/G7/G13 layers, and Flow 5 on the user-flow page.

**Navigation**
- Each board became a Figma Section with positions unchanged, so all screens are valid prototype destinations.
- **328 prototype interactions** wired:
  - every back and close button (Back)
  - the citizen bottom nav (Home, Map, Report, My reports, Profile)
  - the organisation tab bar (Dashboard, Find, Claimed, Our group)
  - onboarding A1 to A10 (splash auto-advance)
  - the report flow C1 to C7: camera shutter, duplicate check through D4, confirm-send sheet, offline result
  - report detail actions: Still there, Report fake, Share, Before/after, claimed group
  - resolution: claim, then P27 or P43, then D3 camera, then F8 proof
  - account: E1 to E12
  - organisation onboarding: F1, F2, F3, P37, F4, P38 and P39
  - leaderboard and recognition: G1 to G20
  - contextual popups: P11 to P48 where a trigger exists. Popup buttons with no next step go Back.
- Seven flow starting points: First launch, Explore, Report a problem, Report detail, Organisation, Leaderboard & recognition, My account.
- New entry points:
  - G6 "Streaks" leads to G16 and "All wins" to G17
  - G6 champion pill leads to G9
  - G7 "See which points are counted, on hold or removed" leads to G18
  - G8 "Full rules" leads to G20
  - G3 "See more organisations" leads to G14
  - G13 row leads to G9
  - G17 Week 48 leads to G19
  - B1 location leads to B4, and B4 Roads to B5
  - Notifications lead to B6, B7, D1 and D2
  - F11 "Edit group profile" leads to F10
  - P38 "Later" leads to F5
- Check after wiring: every non-popup app screen is reachable, and no link points to a missing node.

**RTL**
- New section "App · R Urdu RTL (key screens)" with R1 Home, R2 Report details, R3 Report detail and R4 Leaderboard. These are real Urdu translations, not placeholder text:
  - layout mirrored, horizontal rows reversed and right-aligned
  - UR text styles: Nastaliq for titles, Noto Sans Arabic for UI
  - back and chevron icons flipped
  - same colours, components and spacing as the English screens
- A2's note now says what is true: every screen is designed to mirror, and R1 to R4 show the rules.
- UR style names no longer contain em dashes ("UR/Display · Nastaliq").

**Imagery**
- The nine power, street-light and bench thumbnails now show the matching category icon (Power or Other) on the neutral tile. This is a deliberate "no photo yet" state instead of a fake or out-of-region photo.
- The G15 confirmations tile uses the users icon, since it is an icon, not a photo.
- All other photos stay authentic GB images from the photo library: KKH landslide, Attabad, valley, bridge, cleared road, hand pump, garbage.

**Layout and consistency**
- G6 stat cards stretch to equal height.
- G3 screen grew to 1024 px to fit the new link.
- RTL GPS line wraps instead of clipping.
- 19 em-dash layer and page names renamed with "·".
- An em-dash scan of visible text on all pages returns 0.

---

## 3. Screens modified

| Area | Screens |
|---|---|
| Onboarding | A1 (auto-advance), A2 (RTL note), A3 to A10 (links) |
| Explore | B1, B3, B4, B8 (links), B2, B4, B8 (photo fallback) |
| Report | C1, C2, C3, C4, C5 (100 m note, link to D4), C6, C7a, C7b, C8 |
| Report detail | D1, D3 (shutter), D4 |
| Account | E1 (fallback, links), E2, E3, E4 (wording, links), E6 (points wording), E7, E8, E10 |
| Organisation | F1 to F11 (tabs, links), F5 and F7 (photo fallback), F8, F11 (Edit group profile link) |
| Popups | P16, P18, P20, P22 (points copy), P23, P25, P27, P37, P38, P39, P40, P42, P43, plus Back on unwired popup buttons |
| States | S1, S5, S7, S9, S10, S11 (links) |
| Leaderboard | G1 (note), G3 (link), G5 (rules copy), G6 (links, cards, names), G7 (link, names), G8 (countdown, link), G9, G10, G11, G13 (history, names), G14, G15 (icon), G17, G19, G20 |
| New | R1 to R4 Urdu RTL |
| Other pages | User flow (Flow 5 title), Style Guide (component and style names), Logo (layer names) |

---

## 4. Missing screens and workflows added

- **Urdu RTL screens R1 to R4.** These are the reference for mirroring every other screen.
- **Wired prototype flows** (none existed before):
  - sign-in
  - report with duplicate check and offline result
  - neighbour confirmation
  - claim and resolve with proof photo
  - organisation registration and verification result
  - leaderboard to profile, achievements, point status and weekly winner rules
  - champion announcement to certificate, share card and social feature
  - account settings, privacy and deletion
- **Small entry-point links** on existing screens. These fix dead ends; no new features were added:
  - G6 "Streaks" and "All wins"
  - G7 point-status row
  - G8 "Full rules"
  - G3 "See more organisations"
  - F11 "Edit group profile"

No admin screens were added, as instructed.

---

## 5. Remaining backend requirements

None of the following exists yet. The screens only show how each item should look and behave.

| Capability | Needed for |
|---|---|
| SMS OTP sign-in and session handling | A6, A7, P7 to P10, P36 |
| GPS capture, ±accuracy, 100 m distance checks | C2, C5, D3, P15, P26, P43 |
| Live-camera-only capture and photo stamping (time, place) | C2, C3, D3 |
| Offline queue and background sync | C7b, E2, P11 to P13, S5, S15 |
| Push notifications and emergency alerts with radius | P4, E3, E9, B6 |
| Map tiles and road-status aggregation | B2, B5 |
| Voice-note recording, storage and playback | C4, D1 |
| Duplicate detection (distance and category matching) | D4, P16 |
| Confirmation rules (1 km radius, 5 a day, no own or group confirmations, burst detection) | P25, P28, G5, G18 |
| Points ledger and weekly scoring job (Mon 00:00 to Sun 23:59 PKT, freeze, tie-break order) | G1 to G8, G15, G18 |
| Integrity checks: reused photo, after-photo dated before the fix, GPS far from the report, fake-evidence point removal | G5, G18, P29 |
| Resolution review by the APNA GB team (accept, ask for new photo, reject) | D2, F8, G18 |
| Organisation verification (documents, phone check, approve or reject with reason) | F3, F4, P37 to P39 |
| Certificate PDF generation, certificate ID and public verification page | G10, G11 |
| Share-card image generation | G12 |
| Social features. Posts are made **by hand** on official pages after approval; the app only stores the links. | G19, S13 |
| Data export ZIP and account or data deletion within 30 days | E10, P33, P34 |
| Monthly public report generation | B7 |
| **Admin panel** (not designed, by owner instruction) | Report moderation, evidence review, organisation verification, disputes and fraud, points adjustment, alerts and road status, champion finalisation, social approval |

---

## 6. Unfixable issues and why

| Issue | Why it remains |
|---|---|
| No real photo of GB power poles, street lights or benches | No authentic, licence-clear photo from Gilgit-Baltistan was found (Wikimedia Commons, with rate limits). An out-of-region or AI image would break the "authentic GB" rule. These thumbnails use a category-icon "no photo yet" state until real field photos are supplied. |
| RTL for every screen | Four key screens are built as the reference. Mirroring the other ~130 screens and popups needs full Urdu copy reviewed by a native speaker; machine-translating all of it here would risk wrong civic wording. |
| Admin panel workflows | Not designed, at the owner's request. The earlier admin board (H1 to H6) is no longer in the file. "Flow · 8 · Admin" on the User flow page still describes it; remove or keep it at the owner's decision. |
| Verified-member "switch to group mode" on Profile | F5's note says groups switch from Profile, but E4 shows a non-member (Karim). A member variant of E4 would be a new screen state, so the prototype reaches F5 through P38 instead. |
| Organisation tab bar shows labels only on the active tab | This is the existing design decision, kept unchanged. Inactive tabs rely on icons, which is a small accessibility trade-off worth testing with users. |
| Prototype loops through sample data | The same report (GB-24790) is used across flows. That is expected in a static prototype. |

---

## 7. Final verification results

| Check | Result |
|---|---|
| Em dashes in visible text (all pages) | 0 |
| Em dashes in layer, page and style names | 0 after renaming 19 items |
| "Monthly" left in leaderboard and recognition | Only the legitimate "Monthly" period filter and the separate B7 Monthly public report |
| Points copy contradicting "report = 0 points" | 0 (G1, G5 and P22 fixed; E4 and E6 aligned) |
| Prototype interactions | 328, plus 7 flow starting points |
| Links to missing nodes | 0 |
| Non-popup screens with no entry point | 0. Some system or error popups (P1 to P10, P45 to P49 and similar) are state references, triggered by the OS or server. |
| Visual re-check (screenshots) | E9, F5, G3, G6, G7, F11, R1 to R4 and the C section look right, with no clipping or overlap. The RTL GPS line was fixed after the first check. |
| Clipping scan | Remaining flags confirmed as false positives (avatar circles, hidden inactive-tab labels, scrolling chip row) |
