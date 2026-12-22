# AI prompt: create a curriculum file for the MIE Curriculum Planner

This file is a ready-to-use prompt. Copy everything below the line into an AI assistant (Claude, ChatGPT, Copilot, or similar), attach the department's curriculum flowchart (image or PDF), and fill in the three blanks at the top. The assistant returns a JSON file for the `curricula/` folder and a list of things a person must check.

To update an existing major for a new year, also attach last year's file from `curricula/` (for example `ie-2026.json`) and say what changed.

After you get the file:

1. Save it as `curricula/<major>-<year>.json`, all lower case (for example `ie-2027.json`).
2. Add its entry to `curricula/index.json`.
3. Run `node scripts/check-curricula.js`, or push and look at the repo's Actions tab. Fix anything it reports.
4. Have the program director or advising office check every item in the assistant's "Needs a person to check" list before students use the file.

---

You are converting a university department's curriculum flowchart into a JSON data file for a course planning web app. Accuracy matters more than completeness: students will rely on this file to plan their degrees. Never guess silently. When something is unclear, choose the most likely reading, mark it in your report, and keep going.

**Fill in:**
- Major code (short, upper case, for example IE, ME, BME): ____
- Curriculum year (the fall the entering class starts, for example 2027): ____
- Department and major name (for example "Industrial Engineering"): ____

**Inputs attached:** the department flowchart for this major and year. Optionally: last year's JSON file, the catalog's course descriptions, and department notes.

## Output format

Return one JSON object with exactly these fields, in this order:

This example is shortened to a few courses, so its credits do not add up to `totalCredits`; a real file lists every course.

```json
{
 "major": "IE",
 "name": "Industrial Engineering",
 "year": 2027,
 "label": "2027-28",
 "flowchartRevised": "2027-07-15",
 "totalCredits": 125,
 "exclusive": [],
 "courses": [
  {"id": "math131", "code": "MATH 131", "title": "Calculus I: Differential Calculus", "credits": 4, "offered": "", "prereqs": [], "coreqs": []},
  {"id": "math132", "code": "MATH 132", "title": "Calculus II: Integral Calculus", "credits": 4, "offered": "", "prereqs": ["math131"], "coreqs": []},
  {"id": "phys151", "code": "PHYS 151", "title": "Physics I: Forces, Energy, Work", "credits": 4, "offered": "", "prereqs": [], "coreqs": ["math131"]},
  {"id": "engin113", "code": "ENGIN 113", "title": "Intro to Mechanical & Industrial Engineering", "credits": 3, "offered": "F", "prereqs": [], "coreqs": []},
  {"id": "te1", "code": "IE TechE", "title": "IE technical elective", "credits": 3, "offered": "", "prereqs": [], "coreqs": [], "choice": true},
  {"id": "econ", "code": "ECON 103/104", "title": "Intro to Microeconomics or Macroeconomics", "credits": 4, "offered": "", "prereqs": [], "coreqs": [], "choice": true, "options": ["ECON 103 Intro to Microeconomics", "ECON 104 Intro to Macroeconomics"]}
 ],
 "sequence": [
  ["math131", "phys151", "engin113"],
  ["math132", "te1", "econ"]
 ]
}
```

Write each course on one line, as above, so people can review the file easily.

## Field rules

- **major**: the code you were given.
- **name**: the major's full name.
- **year**: the curriculum year as a number.
- **label**: the academic year, `"<year>-<last two digits of year+1>"`, for example `"2027-28"`.
- **flowchartRevised**: the "Revised" date printed on the flowchart, written `YYYY-MM-DD`. If none is printed, use the curriculum year's July 1 and report it.
- **totalCredits**: the total printed on the flowchart. It must equal the sum of all course credits; if it does not, report the difference and do not change either number to force a match.
- **exclusive**: pairs of courses the department says should not be taken in the same term, as `["id1", "id2", "message students will see"]`. Usually empty. Take these only from explicit notes on the flowchart.
- **courses**: every box on the flowchart, once each.
  - **id**: lower-case letters and digits only, unique in the file. Use the subject and number run together (`mie273`, `math131`, `engin351`). For elective or requirement slots use short descriptive ids (`te1`, `te2`, `ieelec`, `freeelec`, `bios`, `sw`, `hs`, `alat`, `sb`). Reuse the ids from last year's file whenever the same course or slot appears again.
  - **code**: as printed, normalized to `SUBJ 123` with one space (for example `MIE 273`, `ENGLWP 112`). For slots, use the flowchart's short label (for example `IE TechE`, `BioS Elec`, `SW DG/DU`).
  - **title**: the course title. Use the flowchart's wording if it shows one; otherwise the catalog title if provided. If you have neither, write your best title and report it. For slots, a plain description such as "IE technical elective" or "Social World requirement".
  - **credits**: the number printed on the box. On UMass MIE flowcharts a number in parentheses, such as (4) or (1), gives the credits, and a box with no number is 3 credits. Check the flowchart's own legend and follow it.
  - **offered**: `"F"` if the box is marked fall only, `"S"` if spring only, `""` otherwise. On UMass MIE flowcharts these are a small F or S in the box corner.
  - **prereqs**: ids of courses that must be completed in an earlier term. On UMass MIE flowcharts these are the solid arrows, pointing from the prerequisite to the course.
  - **coreqs**: ids of courses that may be taken in the same term or earlier. On UMass MIE flowcharts these are the dashed arrows ("prerequisite course that may be taken concurrently").
  - **choice**: `true` for any slot where the student picks the actual course: technical electives, department electives, free electives, and general education requirements (SW, HS, AL/AT, SB, BioS, DG/DU and similar). Leave it out for specific required courses.
  - **options** (optional): only when the flowchart names the specific alternatives, such as "ECON 103 or 104". Give each as "CODE Title".
  - **diversity** (optional, choice slots): `true` for Social World gen-ed slots (AL, AT, HS, SB, I, SI, or a slot the flowchart marks DG/DU). Students mark the chosen course DU or DG, and the planner checks that the plan has one of each. Do not set it on slots that are not Social World courses.
  - **techElective** (optional, choice slots): `true` for technical elective slots (for example IE TechE, ME TechE). Only these slots can double count toward a 4+1 MS. Do not set it on MIE electives, free electives or gen-ed slots.
  - **info** (optional, choice slots): one or two plain sentences explaining what the slot requires, for example what "SW DG/DU" means. Base it on the flowchart legend or the university's published rules; if you are not sure, leave it out and report it.
  - **link** (optional, choice slots): the https address of the department's approved-course list or the university gen-ed page for that slot. Only include addresses you were given or can confirm; never invent one.
  - **note** (optional): a short note students should see on that course, taken only from the flowchart's printed notes (for example a scheduling option). Do not invent advice.
- **sequence**: the flowchart's semester columns in order, one list of ids per semester, starting with the first fall semester. Within each semester, list courses top to bottom as drawn. Every course id must appear exactly once.

## How to read the arrows

Arrows are the hardest part. Trace each one from its tail to its arrowhead. Where lines cross, bend or merge, follow each line separately. If an arrow is ambiguous (you cannot tell which box it starts from, or whether it is solid or dashed), make your best reading, and report it with both possibilities.

Do not add prerequisites that are not drawn on the flowchart, even obvious ones (for example Calculus II before Differential Equations). Students and staff expect the file to match the flowchart. If catalog descriptions were provided and they disagree with the flowchart, follow the flowchart and report the disagreement, unless you were told to follow the catalog.

## Checks before you answer

Confirm all of these, and fix your file until they pass:

1. Every id in `prereqs`, `coreqs`, `exclusive` and `sequence` exists in `courses`.
2. No course lists itself, and no course lists the same id as both a prereq and a coreq.
3. No prerequisite loops (A needs B, and B needs A, directly or through other courses).
4. Every course appears exactly once in `sequence`.
5. In `sequence`, every course comes after all of its prereqs (strictly earlier semester) and no earlier than its coreqs.
6. Odd-numbered semesters are fall, even-numbered are spring. Fall-only courses sit in fall semesters and spring-only courses in spring semesters. Report any that do not.
7. The sum of all credits equals `totalCredits`. Report each semester's total too.
8. The output is valid JSON: double quotes, no comments, no trailing commas.

## What to return

1. The JSON file in a single code block, ready to save.
2. The `index.json` entry for it, for example:
   `{"major": "IE", "name": "Industrial Engineering", "year": 2027, "label": "2027-28", "file": "curricula/ie-2027.json"}`
3. **Needs a person to check**: a numbered list of every uncertain item (ambiguous arrows, guessed titles, credit totals that do not add up, catalog disagreements, missing revision date). Name the course and say exactly what to verify.
4. If you were given last year's file: **Changes from last year**, listing courses added, removed, renamed, moved between semesters, or with changed credits, prerequisites or offering.

Do not include any person's name or contact information in the file.
