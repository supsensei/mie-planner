# MIE Curriculum Planner

A drag-and-drop four-year course planner for UMass Amherst Mechanical Engineering and Industrial Engineering undergraduates, with a 4+1 BS/MS planning option.

Live page: https://supsensei.github.io/mie-planner/

## For students

- Pick your major. The planner loads the department's sample sequence for the latest curriculum year. Older curriculum years are in the menu at the top.
- Drag courses between terms (on a phone, tap a course and use "Move to"). Prerequisite conflicts, fall-only or spring-only courses, and heavy or light terms are flagged.
- Type the course you chose into each elective slot. Tap a slot to see what it requires and a link to the approved list.
- Set your first semester, fall or spring and the year (on the start screen or in "First semester" at the top). A spring start swaps fall and spring terms, so check the offered-term warnings afterward and choose your curriculum year from the menu. They are separate: the first semester sets the term dates, and the curriculum year sets the courses.
- Required courses cannot be changed or deleted. Use "+ Add a course" for anything extra. Courses left in Unscheduled do not count toward credits or prerequisites. Drag AP, IB, or transfer credit into "AP and transfer credit": those courses count as completed and satisfy prerequisites.
- Turn on "Plan a 4+1 BS/MS" to check your plan against the accelerated master's planning rules. The header shows credits completed out of the total, and how many are planned.
- Your plan is kept in this browser automatically. On a shared computer, use More > Clear this plan from this computer when you finish. Save plan file makes a copy you can open anywhere, or drag the file onto the page to open it.
- More > Print prints a summary of your terms, chosen electives and open conflicts.

This is a planning aid, not an official degree audit.

## For maintainers

### Curriculum files

Each major and curriculum year is one file in `curricula/`, named `<major>-<year>.json` (for example `ie-2026.json`). `curricula/index.json` lists the files the app offers. The app uses the latest year for each major by default, and the first term of a plan is fall of the curriculum year.

To add a new curriculum year: copy the previous year's file, rename it (for example `ie-2027.json`), update `year`, `label` and `flowchartRevised`, edit the courses and sequence, and add an entry to `index.json`. To add a major, do the same with a new major code (for example `"major": "BME"`).

File fields:

- `major`, `name`, `year`, `label` (for example "2026-27"), `flowchartRevised` (YYYY-MM-DD), `totalCredits`.
- `courses`: one line per course with `id` (lower-case, unique in the file), `code`, `title`, `credits`, `offered` (`"F"` fall only, `"S"` spring only, `""` both), `prereqs` (ids that must be in an earlier term), `coreqs` (ids that may be in the same term), and optionally `note`.
  - Elective and gen-ed slots get `"choice": true`. Students type the course they chose into these slots. Optional `options` gives suggestions.
  - Optional `"diversity": true` on Social World gen-ed slots: students can mark the course they chose as DU (U.S. diversity) or DG (global diversity), and the planner warns if the plan lacks one of each.
  - Optional `"techElective": true` on technical elective slots: in a 4+1 plan, up to two graduate courses entered in these slots count toward both the BS and the MS.
  - Optional `info`: one or two sentences students see when they tap the course (use it to explain codes such as "SW DG/DU"). Optional `link`: an https address for the department's approved list or the gen-ed page, shown as a link in the same place.
- `sequence`: the department's sample sequence, one list of ids per semester, starting with a fall semester.
- `exclusive` (optional): pairs that should not share a term, as `[id, id, message]`.

Students' saved plan files keep the curriculum they were built from, so changing a file does not change existing plans.

To draft a new file with an AI assistant, use the prompt in [AI_README.md](AI_README.md): attach the department flowchart and it returns the JSON file, the index entry, and a list of items a person must verify.

### Automatic checks

Every push runs `scripts/check-curricula.js` (see `.github/workflows/check-data.yml`); the result shows under the repo's Actions tab, and a red X on the commit means a file has a problem. It checks that every file is listed in the index and matches it, every prerequisite points to a real course, there are no prerequisite loops, every course appears exactly once in the sequence, the sample sequence obeys its own prerequisites, and the credits add up to `totalCredits`. Run it locally with `node scripts/check-curricula.js`. The app runs the same checks (`validate.js`) when it loads a file and shows a warning if one fails.

### App revision date

With every change to the app, update `APP_REV` near the top of the script in `index.html`. It sets the "App last revised" date shown in the header and footer.

### Data sources

- Course sequences: MIE department flowcharts (IE revised 7/20/2026, ME revised 7/14/2026).
- Prerequisites: flowchart arrows, checked against Five College course schedule listings where available. MIE 402 uses an older listing and should be confirmed.
- 4+1 rules: [MIE accelerated master's FAQ](https://www.umass.edu/engineering/academics/41-accelerated-ms-mechanical-engineering/mie-accelerated-masters-overview-and-faqs) and the [Graduate Bulletin](https://catalog.umass.edu/gradbulletin/2024-2025/Page23885.html). The 30-credit MS total is an assumption to confirm.

### Accessibility

Checked against WCAG 2.1 AA on December 21, 2026 with axe-core (light and dark mode, desktop and phone), plus keyboard, reflow at 320 px, and text-spacing tests. Every action has a keyboard path: each course code is a button that opens its details, and "Move to" replaces dragging. Moves are announced to screen readers. Not yet tested with a person using a screen reader.
