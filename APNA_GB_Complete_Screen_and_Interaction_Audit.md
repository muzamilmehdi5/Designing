# APNA GB — Complete Screen Coverage, Interaction & User Journey Audit

Figma file `4arLQ8Y2x4lRsg6pENSYit`, page **Screens** (`79:106`). Scope: the citizen and organisation mobile app in English (LTR). Urdu RTL, the admin panel and the backend are out of scope.

**Status labels used in this report**

| Label | Meaning |
|---|---|
| ✅ Completed and tested | Built in Figma, wired, and checked with the link and dead-element scan |
| 🟡 Implemented but not fully tested | Wired, but some behaviour depends on sample data or a template screen |
| 🟠 Pending owner decision | A product or policy question we did not answer ourselves |
| 🔵 Backend-dependent | The design is ready; real behaviour needs the server, SMS or storage |

**Final numbers**

| Measure | Before audit | After audit |
|---|---|---|
| Screens on the Screens page | ~150 | **250** |
| Prototype actions | ~1,580 | **1,799** |
| Broken links (destination missing) | — | **0** |
| Screens without a caption | ~80 | **0** |
| Overlapping sections | — | **0** |

---

## 1. Screens inspected

Every frame on the Screens page was inspected, section by section. Each section is now in a 4-column grid, the base screen comes before its states, and every screen has a caption below it.

| Section | Screens | What it covers |
|---|---|---|
| A Shuruaat (Onboarding) | 21 | Splash, language, onboarding, sign up, OTP, area, permissions, terms (3 tabs), log in, forgot password, account recovery |
| B Explore | 36 | Home, map, search, valley page, road status (+ 6 road details, 8 states), emergency alerts (+ 4 alert details), monthly report, nearby reports |
| B2 Map: states & sheets | 17 | Zoom, status filters, compact and expanded sheets for each pin type |
| C Report karna | 12 | Category, camera, preview, details, location, review, sent, saved offline, emergency quick report |
| D Report detail | 4 | Report detail, before/after, resolution photo, similar reports |
| E Mera account | 22 | My reports, upload queue, notifications, profile, settings, privacy, help, about, licences |
| F Organization | 28 | 6-step application, verification status, dashboard, claim and resolve, public profile, team |
| Popups, sheets & dialogs | 64 | P1–P64 |
| Empty & error states | 15 | S1–S15 |
| G Leaderboard & recognition | 31 | Leaderboards, filters, champions, certificates, organisations list, contribution history |

## 2. Options discovered

Every tappable element on every screen was listed: buttons, tabs, chips, filters, cards, rows, links, toggles, icon buttons (back, close, share, more, bell, settings, map, filter, sort, info, upload) and text links.

- **Already working before the audit:** main navigation, the 5-tab bottom bar, the report flow, sign up and log in, most popups.
- **Found with no action or a wrong action:** about 260 elements. Main groups:
  - Cards and list rows that looked tappable but went nowhere (report cards, org rows, leaderboard rows, badges, road cards, alert cards).
  - Icon buttons with no target (share, bell, settings, more ⋯, filter, sort, info, upload, map).
  - Filter chips and tabs with no state to switch to (Road Status, Home categories, Nearby reports, My reports, Find problems, Organisations, leaderboard periods).
  - Select fields with no picker (district, valley/area, join month).
  - Links with no destination (Edit links on review, Terms tabs, Help, About links, "View post", "Public link").
  - "Load more", "Follow", refresh and FAQ rows with no state change.
- **Display-only elements** that looked like chips (organisation tags on F9) were changed to plain tags so they no longer look clickable.

## 3. Missing screens and states

| Area | What was missing |
|---|---|
| Road Status | Road detail screens; filter results for each road and each status; refresh and "updated" states |
| Emergency alerts | Alert detail screens; banner dismissed state |
| Home / Nearby / My reports | Filter result states; empty result for a category; load-more states |
| Report flow | Front camera state; emergency type selected states |
| Report detail | "More ⋯" menu (share, copy link, report fake) |
| Profile and settings | Change photo sheet; district, valley and join-month pickers; download my data; FAQ open and search states; open-source licences |
| Terms & privacy | Full terms and Privacy tab screens |
| Organisation application | Empty start state, contact step, contact phone OTP, area and services step, document validation states, review step, submitting state |
| Organisation tools | Member ⋯ menu, make admin confirm, invite sent toasts, filter states, progress-note tab, following state |
| Leaderboard | Monthly and all-time periods; organisation type filters; load more |
| Confirmations | Toasts for link copied, invite sent, invite resent, certificate saved, image saved, data request received |

## 4. Screens created

All new screens use the existing components, colour variables, text styles and icons. No new visual style was added.

**A — Onboarding (2)**
- A10 Terms & privacy · Full terms
- A10 Terms & privacy · Privacy

**B — Explore (28)**
- B9a–B9f Road detail: Gilgit to Aliabad, Attabad tunnels, Shengus, Babusar Pass, Gakuch, Doyan. Each has status hero, since / last report / advice, "What people report", source note, and **See on map**, **Report a problem here**, **Back**. B9b also links to the related emergency alert.
- B5 states: Road KKH, Road Skardu Rd, Road Ghizer, Status Open, Status One lane, Status Closed, Refreshing, Updated just now.
- B1 Home states: Road, Water, Power (Power shows a short empty message).
- B8 Nearby reports states: Pending, Claimed, Resolved, loading more, more loaded.
- B4 Valley page · following.
- B10a–B10d Alert detail: KKH Attabad, Passu flood risk, Hopar avalanche, Shishkat reopened.
- B6 Emergency alerts · banner dismissed.

**C — Report (3)**
- C2 Camera · front camera
- C8 Emergency quick report · Flood
- C8 Emergency quick report · Avalanche

**E — Account (9)**
- E1 My reports · Pending / Claimed / Resolved
- E11 Help & support · all collapsed, three "open" states, search "internet"
- E14 Open-source licences

**F — Organisation (15)**
- F1 · NGO selected
- F2 About your group · empty
- F2b Organisation contact
- F2c Verify contact phone
- F2d Area and services
- F3 Documents · all uploaded
- F3 Documents · CNIC missing
- F3b Review application
- F3b Review application · submitting
- F6 Find issues to claim · Water / Road
- F7 My claimed issues · Checking / Resolved
- F8 Progress update · progress note
- F9 Organisation public profile · following

**Popups (14)**

| Code | Screen | Opened from |
|---|---|---|
| P51 | Report options | ⋯ on D1 |
| P52 | Change photo | E5 photo, F10 logo |
| P53 | Choose district | A8, A18, E5, F2d |
| P54 | Choose valley or area | A8, E5, F2d |
| P55 | Choose join month | A18 |
| P56 | Member options | ⋯ on F11 |
| P57 | Make admin | F12 |
| P58 | Download my data | E10 |
| P59 | Link copied (toast) | P24, P51, G12 |
| P60 | Invite sent (toast) | F11 |
| P61 | Invite sent again (toast) | F13 |
| P62 | Certificate saved (toast) | G10 |
| P63 | Image saved (toast) | G12 |
| P64 | Data request received (toast) | P58 |

**G — Leaderboard (11)**
- G14 Organisations · NGOs / Community groups / Verified / loading more / more loaded
- G1 Volunteers · Monthly / All time
- G2 Communities · Monthly / All time
- G3 NGOs · Weekly / Monthly

**Total: 82 new screens and states**, plus captions for all of them.

## 5. Screens modified

Changes are small and keep the existing layout.

| Screen | Change |
|---|---|
| B5 Road status | Status pills now work as filters (2px status-colour border when selected); road cards open B9 details; refresh icon added to the flow |
| B6 Emergency alerts | Cards open B10 details; × on the banner closes it; banner tap opens B10a |
| D1 Report detail | ⋯ opens P51; nearby cards open B8 (not a link to the same screen) |
| E5 Edit profile | District, area and photo fields open pickers |
| E10 Privacy & data | "Download my data" opens P58 |
| E12 About | Links open Terms tabs, Rate the app, Invite a friend, Licences |
| E11 Help & support | WhatsApp, Call and Report a bug open the phone apps; FAQ rows open and close; search works |
| F1 Apply as organisation | Caption updated to "Group type (1 of 6)"; NGO card switches state |
| F2 Organisation details | Renamed in caption to "About your group (2 of 6)"; Continue goes to the contact step |
| F3 Documents upload | Caption "Documents (5 of 6)"; Continue relabelled; NGO certificate row hidden for community groups; upload and remove switch states |
| F9 Organisation public profile | Follow icon changed from camera to plus; organisation tags made non-clickable |
| F11 / F12 / F13 Team | ⋯ menu, make admin, invite and resend confirmations |
| G10 / G12 Certificate and share card | Download PDF and Save image show toasts; WhatsApp and Facebook open the apps |
| G11 Certificate details | Public link opens the verify page |
| G19 Social feature published | "View post" opens the post link |
| B1 Home · Road / Water / Power | Screen height fitted to the filtered list (no empty white block). Power shows a proper empty card with a "Report a power problem" button → C1 |
| All sections | Re-laid out in a 4-column grid; captions added under every screen; sections restacked with even gaps |

## 6. Connections made

About **220 new connections**. Main ones:

- **Cards and rows to detail**
  - Home and search report cards → D1.
  - Valley page report rows → D1/D2; Groups tab → G14.
  - Road cards → B9a–f; alert cards → B10a–d.
  - Organisation rows on G2, G3 and G14 → F9.
  - Leaderboard podium and rows → G6; the "You" row → G18.
  - Badges → G16 / G7.
  - Past champion weeks → G13 → G9.
  - Wins → G10.
  - F9 recent fixes → D2.
  - D4 View → D1; Me too → P25.
- **Icon buttons**
  - Bell → notifications / notification settings.
  - Share → P24.
  - Upload → E2.
  - Settings → E9.
  - Map → B2.
  - Sort → P31.
  - Filter → G4 / G18.
  - Info → G5, G11 or G20.
- **Report flow edits**
  - C6 Edit links → C1, C4 and C5.
  - C3 "add angle" → C2.
  - C4 "Change" → C1; photo → C2.
  - C8 "Add photo" → C2.
- **Filter and tab states**
  - Every chip and tab opens its state.
  - Tapping the active chip again returns to "All".
  - On the base screen, the active chip does nothing on purpose, so it is not a dead link.
- **Timed transitions**
  - B5 Refreshing → Updated just now (1.2 s).
  - B8 and G14 loading → more loaded.
  - F3b submitting → P37 Application sent → F4.
- **Back and close**
  - Every new detail screen has Back.
  - Every popup has Close or Cancel (Back).
  - Every toast closes on its own.
- **External links**
  - WhatsApp, phone call and Facebook links.
  - apnagb.pk/verify for certificates.

## 7. Multi-step forms

### 7.1 Report a problem (C)

| Step | Screen | Checks |
|---|---|---|
| 1 | C1 Choose category | Required (P14 if skipped); emergency → C8 |
| 2 | C2 Camera → C3 Photo preview | Live camera only; flip camera; retake (P17); add another angle |
| 3 | C4 Report details | Description, **voice note** (Idle ↔ Recording), anonymous info (P22) |
| 4 | C5 Confirm location | GPS off (P5), low accuracy (P15), not near (P26) |
| 5 | C6 Review & submit | Edit links back to each step; duplicate nearby (P16 → D4 **similar reports**); confirm (P23) |
| 6 | C7a Sent / C7b Saved offline | **Offline** saves to E2 upload queue; upload failed (P12) with **retry**; upload success (P13) |

Leaving mid-way: P18 Discard / P19 Save draft. Status: ✅

### 7.2 Create organisation (F) — 6 steps

| Step | Screen | Fields | Required |
|---|---|---|---|
| 1 | F1 Group type | Community group or NGO | Yes |
| 2 | F2 About your group | Group name; About (optional) | Name only |
| 3 | F2b Contact → F2c Verify phone | Contact name, phone; 6-digit code | Yes |
| 4 | F2d Area and services | District (P53), areas (P54), services (chips) | District + at least one area |
| 5 | F3 Documents | CNIC, elder’s or community letter; past project photo optional; NGO registration certificate for NGOs | As listed |
| 6 | F3b Review | Every section with Edit | — |
| Submit | F3b submitting → P37 → F4 Verification status | | |

No mandatory fields were invented beyond the existing F1–F3 content. Contact and area fields come from the existing product overview. Validation states:
- empty name (Continue disabled)
- CNIC missing (Continue disabled, red hint)

Status: ✅ for the flow; 🟠 for the contact OTP (see §10).

### 7.3 Sign up, log in and recovery (A)

These flows were completed earlier and re-checked in this audit:
- **Sign up:** A6 → A7 OTP → A8 area → A9 permissions → A10 terms → Home.
- **Log in:** A11 → Home.
- **Forgot password:** A12 → A13 → A14 → A15.
- **Recovery:** A16 → A17 → A18 → A19.

OTP errors (P7–P10, P50) are wired. Status: ✅

## 8. Terms tab verification

| Tab | Screen | Result |
|---|---|---|
| Summary | A10 Terms & privacy | ✅ Opens by default; other tabs switch; content scrolls |
| Full terms | A10 · Full terms | ✅ Tab switches; content scrolls; accept button stays at the bottom |
| Privacy | A10 · Privacy | ✅ Tab switches; content scrolls |

- All three tabs link to each other.
- Tapping the active tab does nothing, which is expected.
- E12 About links open the right tab.
- The legal text is a plain-language draft. 🟠 It needs owner and legal approval.

## 9. Journeys tested

Each journey was followed link by link in the prototype graph. All destinations exist.

| # | Journey | Path | Result |
|---|---|---|---|
| 1 | New user sign up | A1 → A2 → A3–A5 → A6 → A7 → A8 (P53/P54) → A9 → A10 (3 tabs) → B1 | ✅ |
| 2 | Returning user log in | A11 → B1; forgot password A12 → A15 → A11 | ✅ |
| 3 | Lost phone recovery | A16 → A17 → A18 (P53, P55) → A19 | ✅ |
| 4 | Report a pothole | B1 → C1 → C2 → C3 → C4 (voice note) → C5 → C6 → C7a → E1 | ✅ |
| 5 | Report with no internet | C6 → C7b → E2 upload queue → P12 retry → P13 | ✅ |
| 6 | Duplicate report | C6 → P16 → D4 → D1 / Me too P25 | ✅ |
| 7 | Emergency | B1 → C8 → type (Flood/Avalanche) → P20 / P21 | ✅ |
| 8 | Check road before travel | B1 → B5 → filter (road/status) → B9 detail → See on map B2 / Report here C1 → Back | ✅ |
| 9 | Refresh road status | B5 → Refreshing → Updated just now | ✅ |
| 10 | Emergency alerts | B6 → B10 detail → Back; banner × → dismissed | ✅ |
| 11 | Browse and filter nearby | B1 → B8 → status filters → load more → D1 → ⋯ P51 | ✅ |
| 12 | Follow a valley | B4 → Follow → following | ✅ |
| 13 | Confirm a fix | D1 → D3 → P27 → D2 | ✅ |
| 14 | Edit profile | E4 → E5 → P52 / P53 / P54 → Save | ✅ |
| 15 | Privacy and data | E7 → E10 → P58 → P64; delete account P33 → P34 | ✅ |
| 16 | Help | E11 → FAQ open / search → WhatsApp / Call | ✅ |
| 17 | Apply as organisation | F1 → F2 → F2b → F2c → F2d → F3 → F3b → P37 → F4 | ✅ |
| 18 | Organisation claims and fixes | F5 → F6 (filters) → P40 → F7 → F8 → D2 | ✅ |
| 19 | Manage team | F11 → P56 → F12 → P57 / P44; invite P60; resend P61 | ✅ |
| 20 | Leaderboard | G1 → period / filter → G6 → G7 → G16 | 🟡 sample numbers |
| 21 | Certificate | G9 → G10 (P62) → G11 → verify link; G12 share (P63) | ✅ |
| 22 | Organisations list | G14 → type filter → load more → F9 → Follow | ✅ |
| 23 | Errors and empty states | S1–S15 reachable; S5/S6 retry return to their screens | ✅ |
| 24 | Bottom navigation | Each of the 5 tabs from every main screen | ✅ (unchanged) |

**Final scan**
- 250 screens, 1,799 actions, 0 broken links.
- About 40 elements still have no action. All of them are intentional:
  - the active tab or chip
  - disabled buttons in validation or loading states
  - search icons inside a field
  - display-only hero cards and tags
  - the already-selected language row

## 10. Remaining issues

### 🟡 Implemented but not fully tested (template or sample data)
- **Shared detail templates:**
  - G6 (Sana Karim) is used for every contributor.
  - F9 is used for every organisation.
  - D1 is used for every report.
  - F8 is used for every claimed item.
- Leaderboard monthly and all-time numbers are sample data.
- The "All" chip on base screens (B1, B5 and others) is intentionally a no-op.
- Voice note shows Idle ↔ Recording only. There is no playback or delete state.
- The NGO path shares the community-group document step. There is no separate NGO-only document screen, only the certificate row.
- The E14 licence list is a placeholder, filled at build time.

### 🟠 Pending owner decision
1. **Terms and Privacy text:** needs legal review and approval.
2. **Password login:** the A11 password plus OTP recovery model is kept as approved. Confirm it stays.
3. **Organisation contact phone OTP (F2c):** added as a check step. Confirm it is required.
4. **Home previews:** Home has no road-status, alert or organisation preview sections. We did not add them, to avoid a redesign; they are reached through the existing entry points.
5. **NGO document requirements:** confirm whether NGOs need extra documents beyond the registration certificate.

### 🔵 Backend-dependent
- **Phone and media:**
  - SMS OTP (sign up, recovery, organisation contact).
  - Photo and voice upload, and the offline queue sync.
  - P52 change photo hands off to the system camera and gallery.
- **Data and status:**
  - Data download link (P58) and data deletion.
  - Organisation verification and approval (F4, P38, P39).
  - Emergency alert verification and road status updates (B5, B6, B9, B10).
  - Leaderboard points, weekly winner and certificate verification page.
- **Notifications:** notification delivery.

### Not changed (by instruction)
- Urdu RTL, the admin panel and the backend.
- The 5-tab citizen navigation.
- Branding and the design system.
- Approved product rules.
- The 10 proposed future features.
