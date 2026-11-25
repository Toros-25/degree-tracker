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

## Sketch contradictions fixed for A7
1. COMP_SCI 211 = Fundamentals II; COMP_SCI 214 = Data Structures (Sketch A had 214 as both).
2. "Discrete math · from U of T transfer · Pending" (A) matched no request. It is now COMP_SCI 212, completed at NU.
3. COMP_SCI 211 was shown as official (C) while CSC148 is in review. It is now Pending, with Alex enrolled as the backup.
4. STAT 303-1, STAT 350, MATH 230-1 and COMP_SCI 214 were shown as done (C) but planned (F). They are now Planned everywhere.
5. MAT137 was "Assumed" (C) but approved Sep 12 (D). It is now Official.
6. COMP_SCI 336 showed "missing prereq" (F) while 214 sat in an earlier quarter. The warning now appears only when the order is actually wrong.
7. Placeholders were replaced: "[Contact name]" → CS Undergraduate Office; "syllabus covering X" → concrete topics.
8. The planner adds Spring 2028 so the plan reaches the June 2028 graduation.
