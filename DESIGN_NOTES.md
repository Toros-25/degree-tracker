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

## Quarter Planner (Stage 4)

### Remaining requirements beside the plan, with real drag and drop
- **Serves:** T3 · N1
- **Principles:** Recognition rather than recall · Direct manipulation.
- **Change since A5 (Sketch F):**
  - The left column is derived from the data. It lists requirements with no course yet (Systems breadth, Tech elective ×2, Stats 300-level elective, Engineering distribution), plus any required course that has been un-planned.
  - Chips drag into quarters and become "course not chosen yet" placeholders. Cards drag between quarters, or back to the left column to un-plan.
  - Keyboard dragging works through each card's grip handle.
  - Spring 2028 was added so the plan reaches the June 2028 graduation.
  - Fall 2026 appears as a read-only "This quarter" strip, because that's where the duplicate-credit conflicts live.

### Inline warnings before the graduation check
- **Serves:** T3, T4
- **Principles:** Error prevention · Help users recognize, diagnose, and recover from errors.
- **Change:** Warnings appear on the card the moment it lands, each saying what's wrong and offering a one-click fix:
  - **Missing prerequisite:** dragging COMP_SCI 214 to Fall 2027 flags COMP_SCI 336 and offers "Move COMP_SCI 336 to Winter 2028".
  - **Not usually offered:** STAT 350 in Winter 2028 offers "Move STAT 350 to Fall 2027".
  - **Over the unit limit:** a 5th course turns the quarter header orange.

  Sketch F showed a "missing prereq" while 214 sat in an earlier quarter, so A7 shows it only when the order is actually wrong. Uncertain prerequisites are not treated as conflicts. Instead an italic note reads "Assumes you pass COMP_SCI 211 this quarter (Assumed)", which keeps certainty visible in planning too.

### Graduation check bar that jumps to each conflict
- **Serves:** T3, T4
- **Principles:** Visibility of system status · Help users recover from errors.
- **Change:** The sticky bottom bar shows "N conflicts to resolve" in orange, or "No conflicts" in purple. Each click scrolls to and pulses the next conflict ("2 of 2: STAT 350 is usually offered Fall/Spring only."). It also counts requirements not yet planned.

### Undo for every move
- **Serves:** T4
- **A6 evidence (Q3):** Participants suggested an undo. P2: "Don't move my classes without asking. I put 214 in spring on purpose."
- **Principles:** User control and freedom.
- **Change:** Every drag and one-click fix shows a toast ("Moved STAT 350 → Fall 2027 · Undo"). The header button names the move it will undo, and ⌘Z / Ctrl+Z also works.

### Change-alert suggestions and the conflict banner live on the plan too
- **Serves:** T4 · N3
- **A6 evidence (Q3):** 5/6 would rather the app ask first. Only 2/6 read all three changes before going back to the plan.
- **Principles:** User control and freedom · Visibility.
- **Change:** After the CSC148 approval, the planner never moves anything by itself. COMP_SCI 214 shows "Suggestion: can move up to Winter 2027 [Apply] [Dismiss]". An orange banner, "You're enrolled in COMP_SCI 211 this quarter. Drop it? [Mark to drop] [Keep it]", stays at the top until it's resolved, so students who skip the alert still see the conflict.

---

## Change Alert + demo event (Stage 5)

### Notification when an official decision arrives
- **Serves:** T4 · N3
- **A6 evidence (Q3):** 6/6 participants wanted an alert.
- **Principles:** Visibility of system status.
- **Change since A5 (Sketch G):** On desktop the alert is a toast that appears on whatever screen you're on. Under 640px it is styled as a phone push notification. The text is derived from the event: "Your transfer credit for U of T CSC148 was APPROVED as COMP_SCI 211. Your plan was updated: 1 official change applied, 1 suggested move, 1 conflict found." A "What changed" bell in the top bar shows how many items are left to review.

### Hybrid update: official decisions apply automatically, plan moves are only suggested
- **Serves:** T4 · N3
- **A6 evidence (Q3):** 5/6 would rather the app ask first, vs 1/6 who prefer it just does it. P2: "Don't move my classes without asking. I put 214 in spring on purpose." P5: "Honestly, if it's right, just do it." P6: "Marking a class done is fine, just ask before moving stuff."
- **Principles:** User control and freedom · Visibility · Consistency.
- **Change:**
  - COMP_SCI 211 → Done (Official) is applied the moment the decision arrives: the CS degree goes 55% → 60%, the CSC148 request becomes "Approved Nov 3", and "Waiting on departments" drops from 3 to 2. It is labelled "Applied automatically", with a note that official decisions can't be undone here.
  - The plan changes are suggestions with **Apply / Dismiss**: move COMP_SCI 214 to Winter 2027, and drop COMP_SCI 211 this quarter.
  - **Accept all** is there for P5-style students, and **Undo** reverts the last choice.
  - The same suggestions appear on the Planner, on the 214 card and as the 211 banner, so the decision can be made from either place.

### Summary and conflict at the top
- **Serves:** T4
- **A6 evidence (Q3):** Only 2/6 read all three changes before going back to the plan.
- **Principles:** Progressive disclosure · Help users recognize errors.
- **Change:** The first thing on the page is a one-line summary ("U of T CSC148 approved → COMP_SCI 211 is done. 1 conflict needs your decision.") with the conflict and its buttons inside it. Students who read nothing else still see the conflict. The summary updates as decisions are made ("… Nothing left to decide.").

### Before/After toggle with derived numbers
- **Serves:** T4 · N1
- **Principles:** Visibility of system status · Transparency.
- **Change:** The ring and a small comparison (requirements complete 11 → 12 of 20; Fundamentals II Pending → Done (Official); waiting on a department 3 → 2; planner conflicts) are recomputed from the same state with the decision rolled back. Nothing is hard-coded.

### Review plan and Ask an adviser
- **Serves:** T4 → T2 loop · N3
- **Principles:** Recognition rather than recall · Help users recover.
- **Change:** **Review plan** opens the Planner with COMP_SCI 214 highlighted. **Ask an adviser** opens a draft that reflects what the student decided ("I'm planning to drop COMP_SCI 211 … and move COMP_SCI 214 up to Winter 2027"). It is copy-only and nothing is sent. On Transfer Credits, the COMP_SCI 211 duplicate-credit banner links to this decision instead of opening a second email.

---

## Study Abroad (nice-to-have, Stage 7)

### Compare programs by how many courses count
- **Serves:** N2 · T3
- **Principles:** Recognition rather than recall · Visibility.
- **Change since A5 (Sketch H):**
  - The bracketed "[Program A — Copenhagen]" placeholders are replaced by fictional programs: Copenhagen Computing Semester, Madrid Engineering Exchange, Melbourne Direct Enrollment and Seoul Engineering Exchange.
  - Each card shows "N courses count toward CS/Stats" (derived from pre-approved mappings) plus how many are not yet evaluated. Cards are sorted by that count, with Region and Term filters.
  - The course table separates **Pre-approved** (purple, like other official decisions), **Not yet evaluated** (gray, with *Request evaluation →*, a pre-filled copy-only draft to the Study Abroad Office) and general-credit-only courses.

### Graduation preview that is computed, not asserted
- **Serves:** T3, T4 · N1
- **Principles:** Error prevention · Visibility of system status · Transparency.
- **Change:** Sketch H's "graduation date stays June 2028 ✓" now appears only when it's true. The preview runs against the *live* plan:
  1. It takes up to 4 pre-approved courses Alex still needs abroad, preferring ones that cover courses already planned for that quarter.
  2. It moves every displaced Northwestern course to the earliest quarter with room, the right term, and its prerequisites satisfied.
  3. It re-runs the Planner's own conflict checks on the result.

  For example, Copenhagen (Winter 2027) covers COMP_SCI 213, STAT 303-1, MATH 230-1 and a tech elective, so graduation stays June 2028 ✓. Madrid (Spring 2027) needs one move (COMP_SCI 214 → Winter 2027). Melbourne (Winter 2027) is flagged **at risk**: displacing MATH 230-1 would put STAT 320-1 before its prerequisite. A quarter strip shows the abroad quarter in place, and a "Preview only" note makes clear the plan itself doesn't change. Because it reads the live plan, edits made in the Planner change the preview.

---

## Consistency audit (Stage 6)

The audit was a scripted sweep in headless Chrome of every screen and both schools, before and after the demo event, at 1280×720 and 1440×900. It opened all 24 requirement drawers, every transfer request and every past-approval row, plus a manual read for wording. Problems found and fixed:

| # | Check | Problem | Fix |
|---|---|---|---|
| 1 | Overflow | Planner: the 214 suggestion's Apply/Dismiss overflowed its card and widened Spring 2027 at 1280. | Buttons wrap inside the card. |
| 2 | Overflow | Drawers were briefly wider than the viewport while sliding in. | The drawer layer clips its own animation. |
| 3 | Same name | One requirement had three names: "Stats elective 3" (Overview), "Stats 300-level elective" (Planner), and "Stats elective 2" under a "Stats 300-level elective" title (drawer). The Planner's Engineering distribution placeholder never said it was the "Humanities" slot. | Item labels now read "Stats 300-level elective 1–3", and Planner placeholders name their slot ("Humanities · course not chosen yet"). |
| 4 | Same name | MAT137's equivalent was "MATH 220-1 & 220-2" in Search but "MATH 220-1 & MATH 220-2" in My requests. | Written the same way everywhere. |
| 5 | Wording | "Official" was used for courses not yet taken, and for requirements with no course at all. | The certainty text now depends on the record: "Official: on your record…", "Official rule: counts once you take it", "No course assigned yet". The checklist shows "Not taken yet". |
| 6 | Wording | Duplicate credit was phrased four different ways across screens. | It is now "Possible duplicate credit: you're enrolled in X this quarter, and U of T Y already counts as X" everywhere. |
| 7 | Counts | Overview "8 remaining" vs Planner "5 not yet planned" looked contradictory. They measure different scopes: the CS degree including planned courses, vs everything not placed across both majors. | The planner label now states its scope: "not placed yet (CS, Stats and McCormick)". |
| 8 | Flow | In the Weinberg view, Weinberg-only requirements offered "Plan this in the Planner", but the planner plans McCormick. | The drawer now explains that the requirement goes away after the switch. |
| 9 | Consistency | After the event, the 211 drawer said "Check with Computer Science" while every other screen pointed to the Drop/Keep decision. | The drawer links to "Drop it or keep it? →" too. |
| 10 | Truncation | Overview cut course titles off with an ellipsis. | Titles wrap to two lines. |
| 11 | Layering | The approval notification sat above drawers and modals and never went away by itself. | It now sits below overlays and hides after 12 s; the top-bar bell keeps the way back. |

**Passed with no changes needed:** the demo event and Reset from all five screens · planner Undo · planned quarters identical on Overview and Planner after a move · no placeholder text or brackets · COMP_SCI 211/214 never mislabeled · every orange Pending badge sits inside its `PendingContext` (checked automatically via a data attribute) · no page-level horizontal scroll at 1280×720 · no console errors · `npm run build` passes with zero TypeScript errors.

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
