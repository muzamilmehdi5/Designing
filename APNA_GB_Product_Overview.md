# APNA GB · Product Overview

*Based on an inspection of the Figma file "APNA GB" (pages: Logo, Style Guide, App · Screens & prototype, App · User flow) on 2 December 2026.*

---

## How to read this document

APNA GB currently exists as a **design**, not as a working application. This overview describes what the designs show and how the product is intended to work. Section 7 lists clearly what is missing, unconnected or inconsistent.

What was inspected:

| Area | What exists |
|---|---|
| Style guide | 11 sections: brand, colour, typography, spacing, icons, components, status system, layout & navigation, accessibility, Do/Don't, plus a photo library with credits |
| Logo | "Community knot" symbol and wordmark |
| Mobile app screens | 129 screens across 9 boards (A–G, popups, empty/error states) |
| Admin screens (web) | 6 desktop screens for the weekly champion workflow (H1–H6) |
| User flow page | 8 flow diagrams connecting screens by their codes |
| Clickable prototype links | **None** (0 interactions found in the file) |
| Application code | **None.** The repository contains an unrelated project (GEARLYS footer); there is no APNA GB code |

---

## 1. What APNA GB is

APNA GB ("Apna ilaqa, apni zimmedari" / "Our area, our responsibility") is a **community-powered civic reporting app for Gilgit-Baltistan, Pakistan**.

It helps people:

1. **Report** local problems (blocked roads, landslides, broken water pipes, power faults, waste, bridges, schools) with a live, GPS-stamped photo in about 30 seconds.
2. **Confirm** problems together, so neighbours can show that a report is real and still unresolved.
3. **Fix** problems through verified community groups and NGOs, which claim issues and close them with an "after" photo taken at the same spot.
4. **See the impact** through before/after proof, public profiles, a leaderboard based on verified fixes, and a weekly recognition programme.

The product is designed for local conditions: Urdu first with English as an option, voice notes in regional languages (Shina, Burushaski, Balti, Wakhi, Khowar), offline saving on 2G, data-saver mode, and emergency alerts for landslides, floods and avalanches.

---

## 2. Features and functionality (as designed)

### 2.1 Getting started (Board A)
- **A1 Splash:** checks login and the offline queue.
- **A2 Language choice:** Urdu (right-to-left) or English, with a voice-note hint for regional languages.
- **A3–A5 Onboarding:** three slides with custom Gilgit-Baltistan illustrations: report, community action, visible impact.
- **A6–A7 Sign-in:** phone number and 6-digit SMS code (no password). Guests can browse but cannot report.
- **A8 Profile setup:** name, district and valley, plus a switch to show your name or appear as "A resident of …".
- **A9 Permissions explained:** location, camera, microphone and notifications, each with a reason, shown before the system popups.
- **A10 Terms & Privacy:** plain-language summary.

### 2.2 Exploring (Board B)
- **B1 Home:**
  - location header and a daily tip
  - this week's numbers (reported, claimed, fixed)
  - "Near you" reports with category chips
  - "Top fixers this week" teaser
  - a raised gold Report button
- **B2 Map:** status-coloured pins and a peek sheet.
- **B3 Search:** places, problems or groups, with filter chips.
- **B4 Valley page:** follow a valley; tabs for Reports, Roads and Groups.
- **B5 Road status:** open, one lane or closed, built from citizen reports.
- **B6 Emergency alerts:** active and earlier alerts. Only the APNA GB team can verify an alert.
- **B7 Monthly public report:** district summary; all numbers marked as placeholders.
- **B8 Nearby reports (See all):** search, status filters, sort and load more.

### 2.3 Reporting a problem (Board C)
1. **C1 Category:** 8 large tiles, plus an always-visible emergency route.
2. **C2 Camera:** live photo only; gallery upload is deliberately disabled.
3. **C3 Preview:** location and time burned into the photo; up to 3 angles.
4. **C4 Details:**
   - title (the only required field)
   - optional text and voice note
   - severity: Minor, Serious or Very serious
   - "Report anonymously" switch
5. **C5 Location:** drag the pin; it can move up to 500 m from the photo's GPS.
6. **C6 Review & submit:** works offline.
7. **Result:** either **C7a Sent** (report ID, share on WhatsApp) or **C7b Saved offline**.
8. **C8 Emergency quick report:** three taps, optional photo, location sent automatically, Rescue 1122 reminder.
9. **D4 Similar reports ("Mujhe bhi ye masla hai"):** shown before sending when a similar report exists within 300 m, to prevent duplicates.

### 2.4 Report detail (Board D)
- **D1 Report detail:**
  - photo gallery, category, district and valley
  - date, days open, status timeline
  - reporter shown as a name or "anonymous"
  - assigned group, confirmation count
  - "Still there" confirm action, share, report abuse
- **D2 Before/after:** comparison slider showing the distance between the two photos and the number of confirmations.
- **D3 Proof photo:** only the claiming group; live photo within 100 m, with the before photo as a guide.

### 2.5 My account (Board E)
- **E1 My reports:** tabs with counts. Offline items appear at the top as "Saved, not sent".
- **E2 Upload queue:** uploading, waiting and failed states, with retry.
- **E3 Notifications.**
- **E4 Profile:** stats, reputation level, Leaderboard row, Achievements, upload queue, and an entry to register a group.
- **E5–E12:**
  - profile edit
  - badges and reputation
  - settings: Wi-Fi-only uploads and data saver
  - language
  - notification settings: emergency alerts within 25 km can't be turned off; quiet hours
  - privacy & data: download data, delete data, delete account with OTP
  - help, with WhatsApp and phone support
  - about

### 2.6 Organisations: community groups and NGOs (Board F)
- **F1–F3 Registration:** group type, details, documents.
  - Community groups need a CNIC and a local letter.
  - NGOs also need a registration certificate.
- **F4 Verification status:** step tracker with approve and reject outcomes.
- **F5 Dashboard:** in progress, due this week, and unclaimed problems that match the group's skills.
- **F6 Find problems to claim.**
- **F7 Claimed issues:** deadline bars.
- **F8 Progress update and resolution:** after photo required; residents are asked to confirm.
- **F9 Public profile:** verified shield, track record, recent fixes.
- **F10 Profile edit:** a name change triggers re-verification.
- **F11 Team members:** admin and member roles.

### 2.7 Leaderboard and recognition (Board G)
- **Leaderboards:**
  - G1 Volunteers, G2 Communities, G3 NGOs
  - Weekly, Monthly and All time periods
  - G4 filters: district, valley, category
- **Points and profiles:**
  - G5 How points work
  - G6 Contributor public profile
  - G7 Achievements
  - G15 Contribution history
  - G18 Why points count
- **Weekly champion:**
  - G8 Live week race
  - G9 Champion announcement
  - G10 Certificate
  - G11 Certificate details with verification link
  - G12 Share card
  - G13 Past champions
- **Organisations:** G14 listing.
- **Streaks and record:** G16 Streak badges, G17 Permanent recognition record.
- **Social and rules:** G19 Social feature published, G20 How the winner is chosen.

### 2.8 Popups, sheets and dialogs (P1–P49)
System permissions, GPS off and low accuracy, login and OTP errors, offline and upload results, validation, duplicate suggestion, discard and save draft, emergency confirmation and false-alarm warning, confirmation location checks, report abuse, delete and logout confirmations, organisation application, approval and rejection, claim confirm, undo and expiry, proof required, app update, rating, invite, and maintenance.

### 2.9 Empty, loading and error states (S1–S15)
- **General states:** no reports, no notifications, no search results, loading, offline, server error.
- **Leaderboard states:**
  - no data and no contributors for a filter
  - new volunteer with 0 points
  - no champion yet and achievement locked
  - certificate pending and social feature awaiting approval
  - failed to load and offline (cached)

### 2.10 Admin panel (Board H, desktop)
Only the **weekly champion workflow** is designed:

- **H1 Weekly results review:** frozen ranking. "Reports sent" is shown for context but not scored.
- **H2 Integrity checks:** automatically flagged fake, duplicate or unverified work. Actions: merge, keep or reject, with a required note.
- **H3 Finalise champion:** compare the top two, streak update, two-admin approval, issue certificate.
- **H4 Social feature approval:** Draft → In review → Approved → Published, with real post links.
- **H5 Scoring & integrity rules:** points, caps, ranking order, detection signals, permissions.
- **H6 Champions history & audit log.**

---

## 3. What users can do

| Goal | How (screens) |
|---|---|
| Report a problem | Report button → C1 → C2 → C3 → C4 → C5 → C6 → C7a / C7b |
| Report an emergency | C1 or Home → C8 → P20 confirm |
| Avoid a duplicate | D4 "Me too" on an existing report |
| Check if a problem is real | D1 "Still there" → P25 (must be near the spot) |
| Follow an area | B4 Follow valley; E9 notification settings |
| Track my reports | E1, E2 upload queue, E3 notifications |
| Check road conditions | B5 Road status, B6 Emergency alerts |
| Report abuse | D1 → P29 choose reason |
| Register a group | E4 → F1 → F2 → F3 → F4 |
| Fix problems as a group | F5 → F6 → P40 claim → F7 → F8 → D3 proof |
| See rankings | B1 "Top fixers" / E4 Leaderboard row → G1–G3 |
| Understand my points | G5, G18, G20 |
| Share a win | G9 → G10 certificate → G12 share card |
| Manage privacy | E5, E10 (anonymous by default, download or delete data) |

---

## 4. How each role uses APNA GB

### Citizen (resident)
- Reports problems, confirms neighbours' reports, follows valleys, and receives alerts and updates.
- Can stay anonymous. The phone number is never shown publicly.
- Guests can browse without an account but cannot report.

### Volunteer
- Any signed-in citizen who confirms reports, helps fix problems with a group, and earns **impact points**.
- Volunteers appear on the **Volunteers leaderboard**, can win **Weekly Impact Champion**, collect streak badges, and have a public contributor profile (G6).

### Community group / NGO
- Registers and is verified by the APNA GB team (phone call and documents).
- Once verified, it claims problems in its area with a due date, posts progress, and closes the issue with a live after photo near the original spot.
- Groups appear on the Communities or NGOs leaderboard and in the organisation listing (G14).
- Team members can be admins (claim, resolve, manage the team) or members (claim and add updates).

### APNA GB admin (review team)
- In the designs, admins review weekly results, resolve integrity flags, confirm the champion (two admins required), issue certificates, approve and publish social features, change scoring rules (proposer plus a different approver), and keep an audit log.
- The app screens also say the team verifies emergency alerts, approves groups and handles fake-report complaints. **No admin screens exist for those tasks** (see Section 7).

---

## 5. Leaderboard, points, badges and weekly recognition

### Impact points (G5, G18, H5)

| Action | Points | Condition |
|---|---|---|
| Problem resolved and verified | +100 | After photo + 3 neighbour confirmations + reviewer |
| Severity bonus | +25 / +50 / +100 | Minor / Serious / Very serious, set by reviewer |
| Clear before/after evidence | +20 | Same spot, dated after the fix |
| Helped another volunteer fix | +30 | Named by the fixing group (cap 5 per week) |
| Community project completed | +150 | Admin approval |
| Valid confirmation | +10 | Within 1 km, not own or group's report (cap 5 per day) |
| Sending a report | 0 | Never earns points on its own |

### Fairness and anti-gaming
- **Nothing scores:**
  - duplicates
  - spam
  - fake evidence
  - self or group confirmations
  - burst confirmations
- **Automatic flags** (admin H2): reused photo, after photo dated before the fix, GPS far from the report, burst confirmations, same spot reported recently.
- **Flagged points** are held until an admin decides. Repeat fake evidence removes the person from rankings.
- **Users see the status of every contribution** in G18: Counted, Waiting to be verified, Duplicate merged, Not counted, Under review.

### Ranking order (G20, H5)
1. Verified impact points
2. Number of resolved and verified problems
3. Neighbour confirmations on those fixes
4. Who reached the score first

The number of reports sent is never used.

### Weekly Impact Champion
- **Timing:**
  - The week runs **Monday 00:00 to Sunday 23:59 (PKT)**.
  - Rankings freeze on Sunday night.
  - After integrity checks and two-admin approval, the winner is announced, usually on **Tuesday** (G9).
- **What the winner receives:**
  - a **digital certificate** (G10) with a unique ID such as `WIC-2026-W48-0007`, issue date and a public verification link (G11)
  - a **share card** (G12) for WhatsApp and social media
  - an optional **feature on APNA GB's official social pages**, only with the winner's consent and after admin approval (S13 → H4 → G19)
  - a **permanent entry on their profile** (G17, G6) that later rank changes never remove
- **Streak badges for consecutive wins** (G16): 1 (Weekly Champion), 2 (Back to back), 3 (Hat-trick), 4 (Full month of impact), 8 (Season of service), 12 (Karakoram streak). Locked tiers show progress.

### Organisation rankings
Communities and NGOs rank by verified impact. Individual members' points do not add to the group's score. The NGO board also has a "Most active" view.

### Reputation levels and badges (E6, separate system)
E6 shows a "Trusted reporter" level (Level 3, 340 points) and 12 badges with a different points rule. This conflicts with impact points (see Section 7).

---

## 6. How the screens connect

The intended navigation is documented on the **App · User flow** page (8 diagrams):

1. **First launch & sign in:** A1 → A2 → A3–A5 → A6 → A7 → A8 → A9 → B1, with error popups P7–P10 and permission popups P1/P4.
2. **Report a problem:** B1 → C1 → C6 → duplicate check (P16/D4) → P23 → internet check → C7a or C7b → E2.
3. **Explore & report detail:**
   - B1 hub → B2/B3/B4/B5/B7/B8 → D1.
   - From D1: D2, P25 confirm (with location check P26/P28), P24 share, P29 report abuse, D4.
4. **Organisation:** E4 → F1 → F3 → P37 → F4 → approved (P38) → F5 → F6 → P40 → F7 → F8 → D3 → fixed.
5. **Leaderboard & weekly recognition:**
   - B1 / E4 → G1 ⇄ G2 ⇄ G3.
   - From G1: G4, G5, G6 → G15, G7, G8.
   - Then the week-closed decision → G9 → G10 → G11 / G12 → G13.
6. **Account:** bottom nav → E1 / E3 / E4 → E5–E12 → logout P32 → A6.
7. **Weekly rewards:**
   - G9 → G10 → G12 → S13 → G19.
   - G6 → G17 → G11 / G16.
   - G1 → G18; G8 → G20.
8. **Admin weekly workflow:** week freezes → H1 → flags? (H2) → H3 → certificate / profile / streak → H4 → published. H5 and H6 support it.

**Bottom navigation** (every main screen): Home (B1) · Map (B2) · Report (C1) · My reports (E1) · Profile (E4). Organisations switch to a separate 4-tab dashboard mode (F5).

**Important:** these connections exist **only as diagrams**. The Figma screens are not linked to each other (see Section 7).

---

## 7. Incomplete, non-functional or missing

### 7.1 Nothing is functional yet
- **No application code exists.** The repository does not contain an APNA GB app, backend, database or API.
- **The Figma prototype has no interactions.** There are 0 prototype links and no flow starting points, so no button, tab, card, "See all" or back arrow navigates anywhere when the prototype is played. Navigation is only described in the User flow diagrams.
- **All behaviour is design intent only.** Every behaviour below still needs to be built and tested:
  - SMS OTP
  - GPS stamping
  - offline queue
  - push notifications
  - map
  - voice notes
  - duplicate and fraud detection
  - points calculation
  - certificate generation and verification page
  - data export and deletion
- **All data is sample data:** people, groups, numbers, certificate IDs, links such as `apnagb.pk/verify/...`, and social post links.

### 7.2 Admin panel is partial
Only the weekly champion workflow (H1–H6) is designed. App screens refer to admin tasks that have **no admin screens**:
- verifying and clearing **emergency alerts** (B6)
- reviewing and approving or rejecting **organisation applications** (F4, P38, P39)
- moderating **reported / fake reports** (P29) and blocking accounts
- updating **road status** (B5)
- handling **data download, data deletion and account deletion** requests (E10)
- user and organisation management, the help desk, the public monthly report (B7) and maintenance mode (P49)

Admin sidebar items "Overview" and "Weekly results → Inspect" (a per-volunteer contribution audit) have no screens.

### 7.3 Inconsistencies found in the designs
1. **Two conflicting points systems.**
   - E6 Badges/reputation: "+10 report · +2 confirm · +20 when fixed · −50 fake report".
   - Impact points (G5/H5): report = 0, confirm = +10, fix = +100.
   - E4 shows both "340 / 500 points to Level 4" and "#14 this week". One model needs to be chosen.
2. **Badge counts differ:** E6 says "5 of 12" badges, G7 says "5 of 14".
3. **When points become final is unclear.**
   - G5 says points become final **72 hours** after a fix.
   - With a weekly freeze on Sunday and an announcement on Tuesday, the rule for which week a late fix counts in is not defined.
4. **G8 race card says "18 days left"** (left over from the monthly version). G1 says "4 days left" for the same week.
5. **Week 46 champion conflict:**
   - G13 lists **Imran Ali** as Week 46 champion.
   - G16, G17 and H6 say **Sana Karim** won Weeks 46, 47 and 48.
6. **Distance rules differ:**
   - C5 lets the pin move 500 m.
   - D3 requires the proof photo within 100 m.
   - The admin rule flags GPS further than 200 m.
7. **Sana's points:** G6/G1 show 1,240 points for the week. G15 shows 6,980 all-time; the relationship should be checked.
8. **Layer names still say "Monthly"** for some screens:
   - G1 "Volunteers (Monthly)", G8 "Monthly champion race", G9 "Monthly Champion announcement", S10 "No monthly champion yet".
   - The visible text is already updated.

### 7.4 Other gaps
- **RTL (Urdu) versions are not drawn.** A2's note says every screen has an RTL version, but the app page has no RTL screens. RTL exists only as a style guide example.
- **New screens have no entry points.** There is no visible button or row in G1/G6 leading to G16 Streak badges, G17 Recognition record or G18 Why points count; they are linked only in the flow diagram.
- **Photos missing:** 9 photo placeholders (power pole, street light, bench, "confirmed reports") still have no real photo.
- **Sample data:** B7 Monthly public report uses placeholder numbers by design.
- **Certificate download:** "Download PDF" (G10) has no PDF layout or print version defined.
- **Social sharing:** WhatsApp/Facebook/Save image/Copy link buttons (G12) are visual only.
- **Not designed:**
  - password-less account recovery when the phone number changes (only "needs a new OTP")
  - group deactivation, or leaving a group
  - appeals after a rejected dispute beyond "Ask for a review" (G18)
  - tablet or desktop layouts for citizens

---

## 8. Suggested next steps

1. Resolve the points model conflict (E6 vs G5/H5) and the open data inconsistencies in 7.3.
2. Wire the Figma prototype: bottom nav, "See all", cards, tabs, back buttons, and the main report, claim and recognition flows.
3. Add entry points to G16, G17 and G18 from G6 and G1.
4. Design the missing admin areas: emergency alerts, organisation verification, moderation, road status, privacy requests, overview.
5. Produce RTL versions of the key screens.
6. Start engineering: authentication, report pipeline with offline queue, confirmations, claims and proof, then scoring and the weekly champion job.
