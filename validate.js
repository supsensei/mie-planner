/* Curriculum data checks, shared by the web app and scripts/check-curricula.js.
   validateCurriculum(data) returns {errors: [...], warnings: [...]}. */
(function (root) {
  function validateCurriculum(d) {
    const errors = [], warnings = [];
    const err = m => errors.push(m), warn = m => warnings.push(m);
    if (!d || typeof d !== 'object') { err('File is not a JSON object'); return { errors, warnings }; }

    if (typeof d.major !== 'string' || !/^[A-Z][A-Z0-9]*$/.test(d.major)) err('"major" must be a short upper-case code such as "IE"');
    if (typeof d.name !== 'string' || !d.name.trim()) err('"name" is missing');
    if (!Number.isInteger(d.year) || d.year < 2000 || d.year > 2200) err('"year" must be the curriculum year, for example 2026');
    if (typeof d.label !== 'string' || !d.label.trim()) err('"label" is missing (for example "2026-27")');
    if (typeof d.flowchartRevised !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.flowchartRevised)) err('"flowchartRevised" must be a date written YYYY-MM-DD');
    if (typeof d.totalCredits !== 'number' || d.totalCredits <= 0) err('"totalCredits" must be a positive number');
    if (!Array.isArray(d.courses) || !d.courses.length) { err('"courses" must be a non-empty list'); return { errors, warnings }; }
    if (!Array.isArray(d.sequence) || !d.sequence.length) { err('"sequence" must be a non-empty list of semesters'); return { errors, warnings }; }

    const byId = {};
    d.courses.forEach((c, i) => {
      const where = 'Course ' + (i + 1) + (c && c.id ? ' (' + c.id + ')' : '');
      if (!c || typeof c !== 'object') { err(where + ' is not an object'); return; }
      if (typeof c.id !== 'string' || !/^[a-z0-9]+$/.test(c.id)) err(where + ': "id" must be lower-case letters and digits');
      else if (byId[c.id]) err(where + ': id "' + c.id + '" is used twice');
      else byId[c.id] = c;
      if (typeof c.code !== 'string' || !c.code.trim()) err(where + ': "code" is missing');
      if (typeof c.title !== 'string' || !c.title.trim()) err(where + ': "title" is missing');
      if (typeof c.credits !== 'number' || c.credits < 0 || c.credits > 12) err(where + ': "credits" must be a number from 0 to 12');
      if (!['', 'F', 'S', undefined].includes(c.offered)) err(where + ': "offered" must be "", "F" or "S"');
      for (const k of ['prereqs', 'coreqs']) if (c[k] !== undefined && !Array.isArray(c[k])) err(where + ': "' + k + '" must be a list');
      if (c.choice !== undefined && typeof c.choice !== 'boolean') err(where + ': "choice" must be true or false');
      if (c.techElective !== undefined && typeof c.techElective !== 'boolean') err(where + ': "techElective" must be true or false');
      if (c.techElective && !c.choice) err(where + ': "techElective" only applies to choice slots');
      if (c.diversity !== undefined && typeof c.diversity !== 'boolean') err(where + ': "diversity" must be true or false');
      if (c.diversity && !c.choice) err(where + ': "diversity" only applies to choice slots');
      if (c.info !== undefined && (typeof c.info !== 'string' || !c.info.trim())) err(where + ': "info" must be text');
      if (c.link !== undefined && (typeof c.link !== 'string' || !/^https:\/\/\S+$/.test(c.link))) err(where + ': "link" must be a web address starting with https://');
      if (c.options !== undefined && (!Array.isArray(c.options) || c.options.some(o => typeof o !== 'string'))) err(where + ': "options" must be a list of text');
    });

    for (const c of Object.values(byId)) {
      const pre = c.prereqs || [], co = c.coreqs || [];
      for (const p of pre.concat(co)) {
        if (p === c.id) err(c.code + ' lists itself as a prerequisite');
        else if (!byId[p]) err(c.code + ' lists "' + p + '", which is not a course in this file');
      }
      for (const p of pre) if (co.includes(p)) err(c.code + ' lists ' + (byId[p] ? byId[p].code : p) + ' as both a prerequisite and a concurrent prerequisite');
    }

    /* prerequisite cycles (strict prerequisites only) */
    const state = {};
    const visit = (id, path) => {
      if (state[id] === 2) return;
      if (state[id] === 1) { const cyc = path.slice(path.indexOf(id)).concat(id); err('Prerequisite loop: ' + cyc.map(x => byId[x] ? byId[x].code : x).join(' needs ')); return; }
      state[id] = 1;
      for (const p of (byId[id].prereqs || [])) if (byId[p]) visit(p, path.concat(id));
      state[id] = 2;
    };
    Object.keys(byId).forEach(id => visit(id, []));

    /* sample sequence */
    const pos = {};
    d.sequence.forEach((t, i) => {
      if (!Array.isArray(t)) { err('Semester ' + (i + 1) + ' in "sequence" is not a list'); return; }
      t.forEach(id => {
        if (!byId[id]) err('Semester ' + (i + 1) + ' lists "' + id + '", which is not a course in this file');
        else if (pos[id] !== undefined) err(byId[id].code + ' (' + id + ') appears in the sequence more than once');
        else pos[id] = i;
      });
    });
    for (const id of Object.keys(byId)) if (pos[id] === undefined) err(byId[id].code + ' (' + id + ') is not placed in the sequence');

    /* the sample sequence must satisfy its own rules (semester 1 is a fall term) */
    for (const [id, c] of Object.entries(byId)) {
      const ti = pos[id]; if (ti === undefined) continue;
      for (const p of (c.prereqs || [])) if (pos[p] !== undefined && pos[p] >= ti) err('Sequence: ' + c.code + ' (semester ' + (ti + 1) + ') comes before or with its prerequisite ' + byId[p].code + ' (semester ' + (pos[p] + 1) + ')');
      for (const p of (c.coreqs || [])) if (pos[p] !== undefined && pos[p] > ti) err('Sequence: ' + c.code + ' (semester ' + (ti + 1) + ') comes before its concurrent prerequisite ' + byId[p].code + ' (semester ' + (pos[p] + 1) + ')');
      const fall = ti % 2 === 0;
      if (c.offered === 'F' && !fall) warn('Sequence: ' + c.code + ' is fall only but sits in semester ' + (ti + 1) + ' (spring)');
      if (c.offered === 'S' && fall) warn('Sequence: ' + c.code + ' is spring only but sits in semester ' + (ti + 1) + ' (fall)');
    }

    /* credits */
    const total = Object.values(byId).reduce((a, c) => a + (+c.credits || 0), 0);
    if (typeof d.totalCredits === 'number' && total !== d.totalCredits) err('Course credits add up to ' + total + ', but "totalCredits" is ' + d.totalCredits);
    d.sequence.forEach((t, i) => {
      if (!Array.isArray(t)) return;
      const cr = t.reduce((a, id) => a + (byId[id] ? +byId[id].credits || 0 : 0), 0);
      if (cr > 19) warn('Semester ' + (i + 1) + ' has ' + cr + ' credits (above 19)');
    });

    if (d.exclusive !== undefined) {
      if (!Array.isArray(d.exclusive)) err('"exclusive" must be a list');
      else d.exclusive.forEach((x, i) => {
        if (!Array.isArray(x) || x.length !== 3 || !byId[x[0]] || !byId[x[1]] || typeof x[2] !== 'string') err('"exclusive" entry ' + (i + 1) + ' must be [course id, course id, message]');
      });
    }
    return { errors, warnings };
  }
  if (typeof module === 'object' && module.exports) module.exports = { validateCurriculum };
  else root.validateCurriculum = validateCurriculum;
})(typeof self !== 'undefined' ? self : this);
