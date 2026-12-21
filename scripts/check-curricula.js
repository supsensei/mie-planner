#!/usr/bin/env node
/* Checks every curriculum file listed in curricula/index.json.
   Run locally with: node scripts/check-curricula.js
   GitHub runs it on every push (.github/workflows/check-data.yml). */
const fs = require('fs');
const path = require('path');
const { validateCurriculum } = require('../validate.js');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'curricula');
let failed = false;
const fail = m => { failed = true; console.log('  ERROR   ' + m); };
const note = m => console.log('  warning ' + m);

let index;
try { index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')); }
catch (e) { console.log('curricula/index.json: ' + e.message); process.exit(1); }

console.log('curricula/index.json');
if (!index || !Array.isArray(index.curricula) || !index.curricula.length) { fail('"curricula" must be a non-empty list'); process.exit(1); }

const listed = new Set(), seen = new Set();
index.curricula.forEach((e, i) => {
  const where = 'entry ' + (i + 1);
  for (const k of ['major', 'name', 'label', 'file']) if (typeof e[k] !== 'string' || !e[k]) fail(where + ': "' + k + '" is missing');
  if (!Number.isInteger(e.year)) fail(where + ': "year" must be a whole number');
  const key = e.major + ' ' + e.year;
  if (seen.has(key)) fail(where + ': ' + key + ' is listed twice');
  seen.add(key);
  if (typeof e.file === 'string') listed.add(path.normalize(e.file));
});
for (const f of fs.readdirSync(dir)) if (f.endsWith('.json') && f !== 'index.json' && !listed.has(path.normalize('curricula/' + f))) fail('curricula/' + f + ' is not listed in index.json, so the app will never load it');

for (const e of index.curricula) {
  if (typeof e.file !== 'string') continue;
  console.log('\n' + e.file);
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(root, e.file), 'utf8')); }
  catch (err) { fail(err.code === 'ENOENT' ? 'file not found' : 'not valid JSON: ' + err.message); continue; }
  const r = validateCurriculum(d);
  r.errors.forEach(fail);
  r.warnings.forEach(note);
  for (const k of ['major', 'name', 'year', 'label']) if (d[k] !== e[k]) fail('index.json says ' + k + ' is ' + JSON.stringify(e[k]) + ' but the file says ' + JSON.stringify(d[k]));
  if (!r.errors.length) console.log('  ok: ' + d.courses.length + ' courses, ' + d.sequence.length + ' semesters, ' + d.totalCredits + ' credits');
}

console.log(failed ? '\nCurriculum check FAILED' : '\nAll curriculum files passed');
process.exit(failed ? 1 : 0);
