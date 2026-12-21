# MIE curriculum planner

A drag-and-drop four-year course planner for UMass Amherst Mechanical Engineering and Industrial Engineering undergraduates, with a 4+1 BS/MS planning option.

Live page: https://supsensei.github.io/mie-planner/

## For students

- Pick your major. The planner loads the department's sample sequence.
- Drag courses between terms. Prerequisite conflicts, fall-only or spring-only courses, and heavy or light terms are flagged.
- Check off completed courses. Optional grades give a GPA estimate.
- Turn on "Plan a 4+1 BS/MS" to see whether you qualify for the accelerated master's program and whether your plan fits its rules.
- Your plan stays on your own computer. Use **Save plan file** to keep it and **Open plan file** to continue later. Nothing is sent to a server.

This is a planning aid, not an official degree audit. Confirm your plan with your advisor and SPIRE.

## For maintainers

Everything is in `index.html`. The curricula are in the `PROGS` object near the top of the script. Each course is one line:

```
[id, code, title, credits, offered, prerequisites, concurrent prerequisites, default note]
```

- `offered`: `'F'` fall only, `'S'` spring only, `''` both.
- `prerequisites`: course ids that must be in an earlier term.
- `concurrent prerequisites`: course ids that may be in the same term.
- `terms`: the department's sample sequence, one array per semester.

When a flowchart is revised, edit those lines and the `rev` date, then commit. Students' saved plan files still open after an update.

With every change to the app, update `APP_REV` (the line just above `PROGS`). It sets the "App last revised" date shown in the header and footer.

### Branding

Colors and fonts follow the [UMass Amherst brand guide](https://www.umass.edu/brand/visual-identity): maroon #840028 and black #212721 with the neutral grays, Open Sans for text and Lora for headings. To show the official Riccio College of Engineering lockup in the header, add the white (reversed) version from the UMass brand toolkit to this repo as `logo.svg`. The page shows it when the file is present and falls back to text when it is not.

### Data sources

- Course sequences: MIE department flowcharts (IE revised 7/20/2026, ME revised 7/14/2026).
- Prerequisites: flowchart arrows, checked against Five College course schedule listings where available. MIE 402 uses an older listing and should be confirmed.
- 4+1 rules: [MIE accelerated master's FAQ](https://www.umass.edu/engineering/academics/41-accelerated-ms-mechanical-engineering/mie-accelerated-masters-overview-and-faqs) and the [Graduate Bulletin](https://catalog.umass.edu/gradbulletin/2024-2025/Page23885.html). The 30-credit MS total is an assumption to confirm.
