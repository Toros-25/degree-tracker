# A7 Claude Code prompts — paste these in order

Before Prompt 1: put `CLAUDE.md` at the root of an empty project folder, put the A5 PDF at `docs/Design_CS_330.pdf`, run `git init`, then open Claude Code in that folder. The A6 findings are already filled in inside CLAUDE.md.

---

## Prompt 1 — Plan (run in Plan Mode: press Shift+Tab until it says "plan mode")

```
Read CLAUDE.md fully. Then look at every page of docs/Design_CS_330.pdf (sketches A–H).

Don't write code yet. Give me:
1. A screen-by-screen plan for the must-have screens: layout, components, and which sketch, need (N1–N3), task (T1–T4), and A6 finding each piece comes from.
2. The full mock dataset for Alex Chen as a TypeScript outline: courses, requirements for both majors and both schools, transfer requests, planner quarters, and the demo "CSC148 approved" event. Check that it matches the storyline in CLAUDE.md and has no contradictions.
3. A step-by-step demo script for a 5-minute presentation (about 2.5 minutes of live demo) that runs through the T1 → T4 loop and shows each A6-driven change.
4. A build order in stages, with what I should check in the browser after each stage.
5. Any questions where you'd otherwise have to guess.
```

Read the plan carefully, answer its questions, and correct anything that's wrong. Then approve it. That switches Claude Code out of plan mode so it can start writing code.

---

## Prompt 2 — Foundation

```
Go ahead with stage 1: scaffold Vite + React + TS + Tailwind, routing, the top bar and navigation, the shared components (Badge, Card, Drawer, Button, status legend, and a PendingContext component that never shows a badge alone), the full data file, the app state with Reset, and the Demo controls panel. Use placeholder pages for each screen. Run the build, fix errors, start the dev server, and commit.
```

## Prompts 3–6 — One screen per prompt

```
Build the next stage: the Overview / Progress screen exactly as specified in CLAUDE.md, applying the A6 findings (matrix default, checklist toggle, "Counts for both" filter, solid-orange pending with full context). Derive every count from the data. When you're done, run the build, check it at 1440×900 and 1280×720, update DESIGN_NOTES.md, and commit.
```
Repeat the same prompt with the screen name swapped, in this order:
- **Prompt 4:** Transfer Credits
- **Prompt 5:** Quarter Planner
- **Prompt 6:** Change Alert + demo event (hybrid update: auto-mark official decisions, suggest moves with Apply / Dismiss / Accept all / Undo)

Only build Study Abroad (nice-to-have) after all four are working.

---

## Prompt for fixes (attach a screenshot)

```
[screenshot attached] On the Planner screen: <exactly what's wrong>. Expected: <what it should do>. Fix only this, don't redesign other parts, and commit.
```
Paste or drag a screenshot straight into Claude Code. Describing one problem at a time works much better than a list of ten.

---

## Prompt — Consistency audit (when everything is built)

```
Audit the whole app as a picky TA would. Click through every screen and check: (1) the same course always has the same name, status, and quarter, (2) every count matches the data, (3) status colors and wording are consistent, (4) no Pending badge ever appears without its context, (5) no placeholder text or brackets, (6) the demo event, Undo, and Reset all work from any screen, (7) nothing overflows at 1280×720, (8) npm run build passes with zero errors. List the problems first, then fix them.
```

## Prompt — Design notes for the presentation

```
Finalize DESIGN_NOTES.md. For the 4 most important features, write a justification table: feature · user need/task · A6 testing evidence (numbers and quotes from CLAUDE.md) · design principle · how it changed from A5 → A6 → A7. Then write a "Reflections" section on how the design changed because of our evaluations. Use only the A6 findings in CLAUDE.md and don't invent results.
```

When this is done you'll have the full code in the folder. Deploying it is up to you.
