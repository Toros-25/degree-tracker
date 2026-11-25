# Degree Tracker — COMP SCI 330 Final Prototype (A7)

## What this project is
A clickable, high-fidelity web prototype for a Northwestern COMP SCI 330 (user-centered design) group project, Group 3.
It is NOT a production app. It exists to:
1. Be demoed live in a **5-minute class presentation** (projector, laptop browser).
2. Be submitted as a link (we deploy it ourselves later) so graders can click through the full prototype on their own.

All data is fictional mock data for one persona. No backend, no login, no real APIs, no real emails sent.

Design source material lives in `docs/`:
- `docs/Design CS 330.pdf` — A5 design-space sketches A–H (image-based PDF; view the pages).
- `docs/A6/` — our A6 testing deck and notes (if present).
Treat the sketches as the starting point, but the **A6 findings section below overrides the sketches** wherever they conflict.

---

## Users, needs, tasks (from A4 need finding)
**Users:** Northwestern undergrads with non-linear academic paths — transfer students, double majors, students switching schools (Weinberg → McCormick), and study-abroad students. Today they piece things together from CAESAR's degree report, personal spreadsheets, and emails to department advisers.

**Needs**
- **N1** — See completed and remaining requirements across both majors and both schools in one place.
- **N2** — Understand how transfer credits apply, including double counting.
- **N3** — Get timely answers and visibility into pending credit requests.

**Task loop**
T1 Assess progress → T2 Identify gaps → T3 Plan quarters → T4 Revise the plan (loops back to T2 when something changes).

Every screen must clearly serve at least one N and one T. If a feature serves none, cut it.

---

## Persona and storyline (single source of truth)
**Alex Chen** — transferred from the University of Toronto. Currently Weinberg BA Computer Science, transferring to McCormick BS Computer Science, second major in Statistics. Current quarter: **Fall 2026**.

All screens read from ONE typed data file (`src/data/alex.ts`). Never hard-code counts like "9 of 20" in components — derive them from the data so every screen agrees.

**Fix these inconsistencies from the A5 sketches:**
- COMP_SCI 214 is **Data Structures** only. Do not also label it "Fundamentals II" (Sketch A had this bug).
- COMP_SCI 211 is **Fundamentals of Computer Programming II**.
- COMP_SCI 214's status/quarter must be the same everywhere (checklist, matrix, planner, alert).
- Replace placeholders: "[Contact name]" → a fictional name/role such as "CS Undergraduate Office"; "syllabus covering X" → a concrete topic, e.g. "syllabus covering recursion and linked lists"; "[Program A — Copenhagen]" → "DIS Copenhagen" style fictional program names without brackets.

**Key storyline (the demo path runs on this):**
- Transfer request **U of T CSC148 → COMP_SCI 211** is *In review (14 days)* with the CS department. As a fallback, Alex is also **enrolled in COMP_SCI 211 this quarter**.
- Transfer **U of T MAT137 → MATH 220-1 & 220-2**: approved.
- Transfer **U of T STA247 → STAT 210**: received by dept, 6 days.
- Transfer **U of T PHY131 → PHYSICS 135-1**: approved, but Alex is also enrolled in PHYSICS 135-1 → show a duplicate-credit warning.
- COMP_SCI 214 **counts toward both** CS and Statistics (a Stats 300-level elective) — status **Pending** confirmation from Stats. Context to show (A6 Q2): handled by the Statistics department, approved 6 of 6 times before, typical wait ~2 weeks, no action needed from Alex, backup if denied = take another Stats 300-level elective.
- Planner: COMP_SCI 214 is planned for **Spring 2027**; COMP_SCI 336 in Fall 2027 has a prerequisite on 214; STAT 350 is usually offered Fall/Spring only.
- **Demo event:** CSC148 gets **APPROVED** → Change Alert fires → COMP_SCI 211 marked complete (Official), CS progress rises (e.g. 55% → 60%), COMP_SCI 214 can move up to Winter 2027, and a conflict appears: "You're enrolled in COMP_SCI 211 this quarter — drop it?"

Requirement lists are simplified and fictional. Add a small footer on every page: "Prototype · fictional data · COMP SCI 330 Group 3".

---

## Screens (scope)

### Must-have (this is the demo path)
1. **Overview / Progress** — N1, T1, T2 (merges Sketches A, B, C)
   - Both majors (CS + Statistics) visible at once, grouped by requirement area, with "X of Y complete · N pending · M remaining" derived from data.
   - **School toggle:** Current (Weinberg BA) vs Target (McCormick BS) — shows which requirements get added/removed and a one-line summary ("Switching adds 3 requirements and removes 2").
   - **Status badges** with a visible legend: Done · In progress · Planned · Pending · Not started. Pending = orange. Status is always text + color, never color alone.
   - **Default view = course × requirement matrix** (Sketch C) for both majors, with a **Checklist toggle** (Sketch A tabs). A **"Counts for both"** filter highlights double-counting courses.
   - Clicking any requirement/cell opens a **detail drawer**: courses used, status, certainty (Official / Pending / Assumed), the **source rule** it comes from, and for Pending items the full context from A6 Q2 (who has it, past approvals, typical wait, action needed, backup plan), plus an action ("Ask the Stats department").
2. **Transfer Credits** — N2, N3 (Sketches D + E)
   - **My requests** list with a package-style status timeline (Submitted → Received by dept → In review → Decided), filter chips (All / In review / Decided).
   - Side panel: who is handling it, typical response time, **Send follow-up** → opens a modal with a pre-filled draft message (copy button only; nothing is sent).
   - Duplicate-credit warning banner on the PHY131 request.
   - **Search past approvals** (Sketch E): search box + filters, precedent table, "Mixed" results flagged orange, course history panel, and "Start a request for this course" which opens a **pre-filled** new-request form.
3. **Quarter Planner** — T3, T4 (Sketch F)
   - Left: remaining requirement chips. Right: quarter columns (Winter 2027 → Spring 2028; Spring 2028 added because graduation is June 2028) with unit counts (max 4/quarter). Fall 2026 (current, enrolled) shows as a read-only strip.
   - Real drag and drop (chips into quarters, and between quarters).
   - Inline warnings: missing prerequisite, term not usually offered, over unit limit. **BOTH** tag on double-counting courses.
   - Bottom **Graduation check** bar: "N conflicts to resolve" — clicking it jumps to each conflict.
   - Undo for the last move.
4. **Change Alert** — T4, N3 (Sketch G)
   - Triggered by the demo event. Shows a notification (toast on desktop; looks like a phone push notification on narrow screens) → "What changed" screen with progress ring before/after, a Before/After toggle, a list of changes, and the conflict with a fix action.
   - Hybrid update per A6 Q3: official decisions apply automatically; plan moves are suggestions with Apply / Dismiss, Accept all, and Undo. Summary + conflict at the top.
   - Buttons: "Review plan" (goes to planner with the change highlighted) and "Ask an adviser".

### Nice-to-have (only after all must-haves are polished)
5. **Study Abroad Finder** (Sketch H) — compare programs by how many courses count, pre-approved vs not evaluated, and "graduation date stays June 2028 ✓" preview.

### Demo controls (required)
A small, unobtrusive "Demo" button (bottom-left) or the backtick key opens a panel with:
- **Simulate: CSC148 approved** (fires the Change Alert)
- **Reset demo** (restores the starting state)
- Jump links to each screen
This replaces Wizard-of-Oz from A6 so the live demo is reliable.

---

## A6 findings → required design changes
> These are the results from our A6 deck (6 participants, sample student Alex Chen). **They override the sketches.** Build exactly what the "Design decision for A7" column says.

| A6 question | What we tested | What participants did/said | Design decision for A7 |
|---|---|---|---|
| **Q1 Progress view** | A Smart Checklist vs C Double-Count Matrix (same student, order switched) | Found that COMP_SCI 214 counts for both majors: **A 2/6 vs C 6/6**, about 3× faster on C. Spotted the pending requirement: **A 6/6 vs C 4/6** (the small pending marker in C was missed). Preferred: **A 2/6 vs C 4/6**. P3: "Oh wait, 214 counts for Stats too? I never would've caught that flipping between tabs." P2: "Honestly the tabs feel like my own Google Sheet, which is kind of comforting." Suggested: a "show me what counts twice" filter; make pending easier to see. | **Matrix is the main view** on Overview (both majors side by side). Add a **Checklist toggle** (tabs per major, spreadsheet-like) for students who prefer it — both views read the same data. Pending items get a **solid orange row/cell plus a text badge**, never a small hollow marker. Add a **"Counts for both" filter** that highlights double-counting courses. |
| **Q2 Certainty display** | 3 versions of the COMP_SCI 214 → Stats credit: (1) no badge, (2) "Pending" badge alone, (3) badge + context | Would sign up for 214 (avg 1–5): **no badge 4.2 · badge alone 2.0 · badge + context 3.7**. With no badge, **5/6** thought the credit was already approved. With the badge alone, **4/6** would email the department right away. P4: "If it just says 'Pending' I'm gonna panic and email like three different people." P1: "Approved six out of six times? I'd probably risk it. Just tell me what my backup is." | **Never show a status badge alone.** Every Pending item shows: **who has the request**, **past approvals** (e.g. "approved 6 of 6 times before"), **typical wait time**, **whether the student needs to act** ("No action needed" / "Action: send syllabus"), and a **backup plan** ("If denied: take STAT 3xx instead"). Show a short version inline and the full version in the detail drawer. |
| **Q3 Plan updates** | F Quarter Planner + G Change Alert (think-aloud with screen swap) | Wanted an alert: **6/6**. Read all 3 changes before going back to the plan: **only 2/6**. Would rather the app ask first: **5/6** vs just do it: **1/6**. P2: "Don't move my classes without asking. I put 214 in spring on purpose." P5: "Honestly, if it's right, just do it." Suggested: an "Accept all" button, an undo, and P6: "Marking a class done is fine, just ask before moving stuff." | **Hybrid update.** The alert **automatically marks official decisions** (COMP_SCI 211 → Done) but **only suggests plan moves** (move 214 to Winter 2027, drop COMP_SCI 211 this quarter): each suggestion has **Apply / Dismiss**, plus **Accept all** and **Undo**. Because most people skipped reading the changes, put the **one-line summary and the conflict at the top**, and keep the conflict visible as a banner on the Planner until it's resolved. |

All numbers and quotes above are the A6 deck data; use them as-is in DESIGN_NOTES.md.

---

## Tech stack
- **Vite + React + TypeScript + Tailwind CSS.**
- **React Router with HashRouter** (so it works on GitHub Pages without server config).
- **@dnd-kit** for drag and drop. **lucide-react** for icons.
- State: React context (or zustand) seeded from `src/data/alex.ts`; in-memory only; "Reset demo" restores the seed.
- `npm install && npm run dev` must work, and `npm run build` must succeed with no errors (static output in `dist/`).
- **Do not deploy, and do not set up deploy scripts, GitHub Actions, or hosting config.** The team will deploy it ourselves.
- No external network calls at runtime except fonts.

## Visual design
- Match the A5 sketches' look: warm off-white background (~#F7F5F0), white cards, Northwestern-style deep purple primary (~#4E2A84), orange (~#E8842C) for pending and warnings, neutral grays for not-started.
- Font: Inter (or system sans). **Projector-friendly:** base 16px, page titles 28px+, enough contrast (WCAG AA).
- Desktop-first at **1440×900**; must still look clean at 1280×720. Change Alert must also work at phone width (~390px).
- Persistent top bar: "Degree Tracker" + "Alex Chen · Weinberg BA CS → McCormick BS CS · 2nd major Statistics" + navigation (Overview, Transfer Credits, Planner, Study Abroad if built).
- Consistent components: one Badge, one Card, one Drawer, one Button style used everywhere.

## Design principles to honor (cite them in DESIGN_NOTES.md)
Use these unless the course lectures name better ones:
- **Visibility of system status** — pending badges, request timelines, response-time estimates.
- **Match between system and the real world** — checklist mirrors the spreadsheets students already keep; course codes as students write them.
- **Recognition rather than recall** — remaining requirements visible beside the planner.
- **Error prevention** — prereq / term-offering / unit-limit warnings *before* the graduation check.
- **Help users recognize, diagnose, recover from errors** — every conflict says what's wrong and offers a fix.
- **User control and freedom** — undo in planner; approve/undo automatic changes.
- **Consistency and standards** — same status vocabulary and colors on every screen.
- **Progressive disclosure** — summary first, details in the drawer.
- **Transparency / provenance** — every requirement claim links to the rule it comes from and shows certainty.

## Working rules for Claude
- Plan first. Build in stages. After each stage: `npm run build`, fix all TypeScript/lint errors, open it in the browser and check it, then `git commit`.
- Keep `DESIGN_NOTES.md` up to date. For each feature, write: need/task served · A6 evidence · design principle · what changed since A5/A6. (We use this file to write our presentation's Justifications & Reflections.)
- Don't add features outside this scope without asking.
- If something in the spec is unclear, ask instead of guessing. Never invent new A6 results.
