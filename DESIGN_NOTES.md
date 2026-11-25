# Design notes: Degree Tracker (A7)

This is working notes for the presentation's Justifications & Reflections. Each feature lists: need/task served · A6 evidence · design principle · what changed since A5/A6.
All A6 numbers and quotes come from the A6 table in `CLAUDE.md`. Nothing here is invented.

---

## Foundation (Stage 1)

### One status vocabulary, always text + color
- **Serves:** N1, N3 · T1, T2
- **A6 evidence:** Q1, where the small pending marker in the matrix was spotted by only 4/6 participants vs 6/6 for the checklist. Q2, where with no badge, 5/6 thought the credit was already approved.
- **Principles:** Consistency and standards · Visibility of system status.
- **Change:** The A5 sketches mixed dots, hollow circles and pills. A7 uses five statuses on every screen: Done · In progress · Planned · Pending · Not started. Each badge always carries its word. Pending is solid orange with near-black text, because white on #E8842C, as in the sketches, fails WCAG AA contrast on a projector.

### Pending never appears as a badge alone (`PendingContext`)
- **Serves:** N3 · T2
- **A6 evidence:** Q2, likelihood to sign up for COMP_SCI 214 (1–5 scale): no badge 4.2, badge alone 2.0, badge + context 3.7. With the badge alone, 4/6 would email the department right away. P4: "If it just says 'Pending' I'm gonna panic and email like three different people." P1: "Approved six out of six times? I'd probably risk it. Just tell me what my backup is."
- **Principles:** Visibility of system status · Progressive disclosure · Transparency/provenance.
- **Change:** The only component that can render a Pending badge is `PendingContext`, and TypeScript enforces it: `StatusBadge` does not accept `pending`. A short version appears inline (who has it · past approvals · typical wait · whether action is needed). The full version in the drawer adds the backup plan and the days elapsed.

### Certainty separate from status (Official / Pending / Assumed)
- **Serves:** N1, N2
- **Principles:** Transparency/provenance.
- **Change:** Sketch C marked an already-approved transfer (MAT137) as "Assumed". A7 reserves **Assumed** for links based only on published rules that nobody has confirmed. For example, McCormick-only requirements are mapped while Alex is still officially in Weinberg, and the planner assumes Alex passes COMP_SCI 211 this quarter.

### One data file, derived numbers
- **Serves:** N1 · T1
- **Principle:** Consistency and standards.
- **Change:** The A5 sketches disagreed with each other. COMP_SCI 214 was labeled both "Fundamentals II" and "Data structures", and STAT 350 was shown as both done and planned. In A7 every screen reads `src/data/alex.ts`, and all counts are computed in `src/state/selectors.ts`.

### Demo controls
- **Serves:** presentation reliability (replaces Wizard-of-Oz from A6).
- **Change:** A small Demo button (bottom-left) or the backtick key opens: Simulate CSC148 approved · Reset demo · jump links.

---

## Overview / Progress (Stage 2)

### Course × requirement matrix as the default view
- **Serves:** N1, N2 · T1, T2
- **A6 evidence (Q1):** Participants found that COMP_SCI 214 counts for both majors on 2/6 with the Smart Checklist (A) vs 6/6 with the Double-Count Matrix (C), about 3× faster on C. P3: "Oh wait, 214 counts for Stats too? I never would've caught that flipping between tabs."
- **Principles:** Visibility of system status · Recognition rather than recall.
- **Change since A5/A6:** The matrix now shows both majors *and* the school requirements side by side. Each column header shows "x/y done" and any pending count. A "Not started yet" row keeps remaining requirements visible, and course rows are grouped (CS, Statistics & math, School). Cells show text badges instead of Sketch C's dots, so status is never carried by color or shape alone.

### Checklist toggle (spreadsheet-style, same data)
- **Serves:** N1 · T1
- **A6 evidence (Q1):** 2/6 preferred the checklist (4/6 preferred the matrix). P2: "Honestly the tabs feel like my own Google Sheet, which is kind of comforting."
- **Principles:** Match between system and the real world · Consistency and standards.
- **Change:** The checklist is one click away, with tabs per program (CS · Statistics · School requirements). It reads the same selectors as the matrix, so the numbers always agree. Sketch A's manual checkboxes and "Mark as updated" are gone because status now comes from the record, not manual entry.

### "Counts for both majors" filter
- **Serves:** N2 · T2
- **A6 evidence (Q1):** Participants asked for "show me what counts twice"; 6/6 found the double-count on C vs 2/6 on A.
- **Principles:** Recognition rather than recall · Visibility.
- **Change:** New in A7. The filter moves double-counting courses to the top under a purple "Counts for both majors" band, outlines them, and dims everything else. A one-line explanation reads: "COMP_SCI 214 counts toward CS core and Stats 300-level elective (Stats confirmation pending)." A BOTH tag appears next to the course everywhere.

### Solid-orange pending with full context
- **Serves:** N3 · T2
- **A6 evidence:** Q1, where the small pending marker in C was spotted by only 4/6 (vs 6/6 on A). Q2, sign-up likelihood (1–5): badge alone 2.0, badge + context 3.7.
- **Principles:** Visibility of system status · Progressive disclosure.
- **Change:** Pending rows get an orange tint, a thick orange left border and a solid orange text badge. A sub-row directly beneath spells out who has it, past approvals, typical wait, whether action is needed and the backup plan. A "Waiting on departments" card at the top lists all pending items, so pending is visible before any scrolling.

### Requirement detail drawer with source rule
- **Serves:** N1, N2, N3 · T2
- **A6 evidence:** Q2. P1: "Approved six out of six times? I'd probably risk it. Just tell me what my backup is."
- **Principles:** Transparency/provenance · Progressive disclosure · Help users recover (next step).
- **Change:** Clicking any cell or checklist row opens one drawer showing:
  - status, or the full Pending context
  - certainty with an explanation
  - the course used and where it came from
  - "Also counts toward" links
  - any duplicate-credit warning
  - the quoted source rule

  The footer always offers the next step: "Ask the Statistics department" (a pre-filled draft, copy only, never sent), "Send follow-up", or "Plan this in the Planner".

### School toggle: Current (Weinberg BA) vs Target (McCormick BS)
- **Serves:** N1 · T1
- **Principles:** Visibility · Recognition rather than recall.
- **Change (from Sketch B):** The toggle re-computes every number on the page; for example, the CS degree is 55% under McCormick and 50% under Weinberg. A derived one-liner reads: "Switching to McCormick adds 3 requirements and removes 2." "See differences" opens a drawer listing the +3 and −2 areas with progress, explaining that McCormick-only mappings stay Assumed until the school transfer is approved. McCormick-only columns carry a "New" tag.

---

## Transfer Credits (Stage 3)

### My requests: package-style status timeline
- **Serves:** N2, N3 · T1, T2
- **A6 evidence:** Q2, where without context participants either assumed approval (5/6 with no badge) or wanted to email right away (4/6 with the badge alone).
- **Principles:** Visibility of system status · Match between system and the real world (tracking a parcel).
- **Change since A5 (Sketch D):** Each request shows Submitted → Received by dept → In review → Decided with dates. The current step is orange, and decided requests are purple all the way. Undecided requests never show a badge alone: the card reads "In review · 14 days" with "6/6 approved · ~2 weeks" beneath it. Filter chips (All / In review / Decided) show live counts; "In review" covers anything not yet decided.

### Who's handling it, typical wait, and a pre-filled follow-up
- **Serves:** N3 · T2
- **A6 evidence:** Q2. P4: "If it just says 'Pending' I'm gonna panic and email like three different people."
- **Principles:** Visibility of system status · Help users recognize and recover · Error prevention (no follow-up storms).
- **Change:** The side panel replaces Sketch D's "[Contact name]" with a real office and role (CS Undergraduate Office · Transfer credit coordinator). It compares days elapsed with the typical wait ("Day 14 of about 14. A follow-up is reasonable now." vs "Day 6 of about 21. Still within the typical wait"), so students know *when* following up is worth it. **Send follow-up** opens a pre-filled draft that mentions the submit date, the syllabus topics (recursion and linked lists) and the drop deadline. It offers Copy only, and nothing is sent. The panel also lists **what this request affects** (which requirements and their current status), tying transfer credit back to N2.

### Duplicate-credit warning
- **Serves:** N2 · T2
- **Principles:** Error prevention · Help users recognize, diagnose, recover from errors.
- **Change:** The warning is no longer hand-placed on one card. It is derived: any approved transfer whose course Alex is also enrolled in now shows the orange banner "You're enrolled in PHYSICS 135-1 this quarter. This may duplicate credit. Check with Physics →". Check with Physics opens a pre-filled question that mentions the drop deadline. The same rule makes the COMP_SCI 211 warning appear automatically after the CSC148 approval, keeping the screens consistent.

### Search past approvals with Mixed flagged orange
- **Serves:** N2 · T2
- **Principles:** Recognition rather than recall · Visibility · Transparency.
- **Change since A5 (Sketch E):**
  - The search box and the Institution / NU department / Decision / Year filters really filter the precedent table.
  - Mixed results (approved some times, denied others) get an orange badge, tint and border, with a one-line legend.
  - The course history panel replaces "syllabus covering X" with concrete topics ("balanced search trees and hash tables").
  - **Start a request for this course** opens a pre-filled form. Saving adds the request to *My requests* at "Submitted · today", in memory only. If Alex already has a request for that course, the panel links to it instead of allowing a duplicate.

---

## Sketch contradictions fixed for A7
1. COMP_SCI 211 = Fundamentals II; COMP_SCI 214 = Data Structures (Sketch A had 214 as both).
2. "Discrete math · from U of T transfer · Pending" (A) matched no request. It is now COMP_SCI 212, completed at NU.
3. COMP_SCI 211 was shown as official (C) while CSC148 is in review. It is now Pending, with Alex enrolled as the backup.
4. STAT 303-1, STAT 350, MATH 230-1 and COMP_SCI 214 were shown as done (C) but planned (F). They are now Planned everywhere.
5. MAT137 was "Assumed" (C) but approved Sep 12 (D). It is now Official.
6. COMP_SCI 336 showed "missing prereq" (F) while 214 sat in an earlier quarter. The warning now appears only when the order is actually wrong.
7. Placeholders were replaced: "[Contact name]" → CS Undergraduate Office; "syllabus covering X" → concrete topics.
8. The planner adds Spring 2028 so the plan reaches the June 2028 graduation.
