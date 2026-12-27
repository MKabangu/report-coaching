// Report coaching: decode the question, write the impression first, see it in a
// mirror, read it through each reader's eyes, then compare with the attending.
// Plain JavaScript, no build step. Simple text rules stand in for the AI, so the
// app works offline and every note can be traced to a rule below.
{
  const CASES = window.CASES || [];
  const HABIT_KEY = 'report-coaching:habit';
  const LAST_KEY = 'report-coaching:last-case';
  let C = CASES[0];
  let KEY = 'report-coaching:' + C.id;
  const app = document.getElementById('app');

  // ---------------------------------------------------------------- state
  const fresh = () => ({
    reader: null, question: '', impression: '', revealed: false, draft: null,
    focus: null, choice: {}, reasons: {},
    lens: 'ord', lensFocus: null,
    teach: {}, done: {},
    diffFilter: 'all', diffFocus: null, showDraft: false,
    habit: '', seenFixed: [], finished: false
  });
  let S = fresh();
  // Saved progress is read back field by field, so an old or edited record can't break the app.
  const clean = (v) => {
    const out = fresh();
    if (!v || typeof v !== 'object') return out;
    const str = (x) => typeof x === 'string' ? x.slice(0, 5000) : '';
    const map = (x, ok) => { const m = {}; if (x && typeof x === 'object' && !Array.isArray(x)) for (const k of Object.keys(x)) if (/^[a-z][a-z0-9-]{0,30}$/.test(k) && ok(x[k])) m[k] = x[k]; return m; };
    const isStr = (x) => typeof x === 'string';
    out.question = str(v.question); out.impression = str(v.impression); out.habit = str(v.habit);
    out.draft = typeof v.draft === 'string' ? v.draft.slice(0, 5000) : null;
    out.reader = C.firstReaders.some(([k]) => k === v.reader) ? v.reader : null;
    out.revealed = v.revealed === true; out.showDraft = v.showDraft === true; out.finished = v.finished === true;
    out.focus = isStr(v.focus) && /^[a-z][a-z0-9-]{0,30}$/.test(v.focus) ? v.focus : null;
    out.choice = map(v.choice, (x) => ['revise', 'keep', 'ask'].includes(x));
    out.reasons = map(v.reasons, isStr); out.teach = map(v.teach, isStr);
    out.done = map(v.done, (x) => typeof x === 'boolean');
    out.lens = ['ord', 'sec', 'pt', 'all'].includes(v.lens) ? v.lens : 'ord';
    out.diffFilter = ['all', 'sub', 'var', 'sty'].includes(v.diffFilter) ? v.diffFilter : 'all';
    out.lensFocus = Number.isInteger(v.lensFocus) && v.lensFocus >= 0 && v.lensFocus < 20 ? v.lensFocus : null;
    out.diffFocus = Number.isInteger(v.diffFocus) && v.diffFocus >= 0 && v.diffFocus < 20 ? v.diffFocus : null;
    out.seenFixed = Array.isArray(v.seenFixed) ? v.seenFixed.filter(isStr) : [];
    return out;
  };
  const load = () => { try { S = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { S = fresh(); } };
  const save = () => { try { const { __loaded, ...keep } = S; localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) {} };
  const peek = (c) => { try { return JSON.parse(localStorage.getItem('report-coaching:' + c.id) || 'null') || {}; } catch (e) { return {}; } };
  const useCase = (c) => {
    if (c === C && S.__loaded) return;
    C = c; KEY = 'report-coaching:' + c.id; S = fresh(); load(); S.__loaded = true;
    try { localStorage.setItem(LAST_KEY, c.id); } catch (e) {}
  };
  const to = (view, c) => '#' + (c || C).id + '/' + view;
  const lastHabit = () => { try { return localStorage.getItem(HABIT_KEY) || ''; } catch (e) { return ''; } };

  // ---------------------------------------------------------------- helpers
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Reader colours by role: ord is the ordering doctor, sec the doctor copied, pt the patient.
  const slotOf = (name) => { const r = C.firstReaders.find(([k, l]) => l === name); return r && ['ord', 'sec', 'pt'].includes(r[0]) ? r[0] : 'other'; };
  const rpill = (name) => '<span class="rpill r-' + slotOf(name) + '"><span class="dot"></span>' + esc(name) + '</span>';
  const list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const icon = {
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    clear: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    buried: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v13M6 12l6 6 6-6"/></svg>',
    missing: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>',
    unclear: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V15"/><path d="M12 19h.01"/></svg>'
  };
  const lines = (text) => text.split(/\n+/).map((s) => s.replace(/^\s*(\d+[.)]|[-*•])\s*/, '').trim()).filter(Boolean);

  // Wrap every match of any regex in `res` with a <mark>, escaping the rest.
  const mark = (text, res, cls, tone) => {
    const ranges = [];
    for (const re of res) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      let m;
      while ((m = g.exec(text))) { if (!m[0]) { g.lastIndex++; continue; } ranges.push([m.index, m.index + m[0].length]); }
    }
    if (!ranges.length) return esc(text);
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const r of ranges) { const l = merged[merged.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else merged.push(r.slice()); }
    let out = '', at = 0;
    for (const [a, b] of merged) {
      out += esc(text.slice(at, a)) + (cls === 'used' ? '<span class="used">' : '<mark class="hl' + (tone ? ' ' + tone : '') + '">') + esc(text.slice(a, b)) + (cls === 'used' ? '</span>' : '</mark>');
      at = b;
    }
    return out + esc(text.slice(at));
  };
  const matches = (text, res) => res.some((re) => new RegExp(re.source, re.flags.replace('g', '')).test(text));

  // ---------------------------------------------------------------- the rules
  // Rules every case shares live here. Each case file in cases/ adds its own
  // checks, notes, reader lenses and differences, using the helpers in `h`.
  const RE = {
    hedge: /(concerning for|suspicious (?:for|of)|cannot be excluded|cannot exclude|can(?:no|')t be ruled out|may represent|could represent|likely represents?|possibly|questionable|worrisome for)/i,
    rec: /(recommend|suggest|consider|follow-up|follow up|referral|refer to|discussed with|communicated)/i,
    cc: /clinical correlation[^.]*\.?/i,
    recSentence: /[^.]*(recommend|suggest|consider|follow-up|follow up|referral|refer to|discussed with|communicated)[^.]*\.?/i
  };
  const cap = (t) => t ? t[0].toUpperCase() + t.slice(1) : t;
  const wordRe = (w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[- ]/g, '[- ]?') + '\\b', 'i');
  const h = {
    RE, list, cap, wordRe,
    // A lens row: the reader's question, its status, a note, finding ids and impression patterns.
    row: (q, s, note, f, re) => ({ q, s, note, f: f || [], re: re || [] }),
    // Turns a word pattern into one that matches the whole sentence around it.
    sentence: (re) => new RegExp('[^.]*' + re.source + '[^.]*\\.?', re.flags.replace('g', '')),
    hedgeNote: (a, readers, context) => ({ key: 'hedge', pattern: 'Hedging', readers, f: [], re: [RE.hedge],
      notice: '\u201c' + a.hedge + '\u201d is used for ' + context + '.', ask: 'How sure are you, and does your wording match that?' }),
    recNote: (a, readers, ask) => ({ key: 'rec', pattern: 'Missing recommendation', readers, f: [], re: [RE.cc],
      notice: a.cc ? '\u201cClinical correlation recommended\u201d doesn\u2019t name a next step or who takes it.' : 'Your impression doesn\u2019t say whether any next step is needed.',
      ask: ask || 'Is there a step you want the team to take, or is none needed from radiology?' }),
    jargonNote: (a) => {
      const words = a.jargon.map(cap);
      return { key: 'jargon', pattern: 'Jargon', readers: ['Patient'], f: [], re: a.jargon.map(wordRe),
        notice: list(words) + (words.length > 1 ? ' are terms' : ' is a term') + ' a patient will look up.',
        ask: 'Which of these words does the impression actually need?' };
    },
    jargonRow: (a) => h.row('What do these words mean?', a.jargon.length ? 'unclear' : 'clear',
      a.jargon.length ? list(a.jargon) + ': ' + a.jargon.length + (a.jargon.length > 1 ? ' terms' : ' term') + ' to look up.' : 'No technical terms to look up in the impression.',
      [], a.jargon.map(wordRe))
  };

  const analyse = (text) => {
    const ls = lines(text);
    const all = ls.join(' ');
    const hedgeM = all.match(RE.hedge);
    const ccOnly = RE.cc.test(all) && !ls.some((l) => RE.rec.test(l) && !/clinical correlation/i.test(l));
    const a = {
      ls, all, hedge: hedgeM ? hedgeM[0] : '', cc: RE.cc.test(all), recGood: RE.rec.test(all) && !ccOnly,
      jargon: (C.jargon || []).filter((w) => wordRe(w).test(all))
    };
    // Case checks: a pattern tested on the whole impression, or a function of (all, lines, a).
    for (const [k, t] of Object.entries(C.checks || {})) a[k] = typeof t === 'function' ? !!t(all, ls, a) : t.test(all);
    return a;
  };
  const number = (arr, key) => arr.map((x, i) => ({ f: [], re: [], att: [], readers: [], ...x, [key]: key === 'n' ? i + 1 : i }));
  const notesFor = (a) => number(C.notes(a, h), 'n');
  const lensesFor = (a) => C.lenses(a, h);
  const diffsFor = (a) => number(C.diffs(a, h), 'i');

  const figureHTML = () => {
    const im = C.image;
    const ext = ' target="_blank" rel="noopener"';
    return '<figure class="case-img"><a href="' + esc(im.src) + '"' + ext + ' title="Open the image full size"><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" width="' + im.w + '" height="' + im.h + '"></a>' +
      '<figcaption>' + esc(im.caption) + ' Image: <a href="' + esc(im.source) + '"' + ext + '>' + esc(im.credit) + '</a>, <a href="' + esc(im.licenseUrl) + '"' + ext + '>' + esc(im.license) + '</a>' + (im.changes ? ', ' + esc(im.changes) : '') + '.</figcaption></figure>';
  };

  // ---------------------------------------------------------------- shell
  const STEPS = [['decode', '1\u20132', 'Decode and impression'], ['mirror', '3', 'Mirror'], ['lenses', '4', 'Reader lenses'], ['compare', '5', 'Compare']];
  const shell = (view, kicker, title, lede, body, right) => {
    const nav = right || '<nav aria-label="Steps"><ol class="steps">' + STEPS.map(([id, n, label]) =>
      '<li><a class="step" href="' + to(id) + '"' + (id === view ? ' aria-current="step"' : '') + '><span class="n">' + n + '</span>' + label + '</a></li>').join('') + '</ol></nav>';
    return '<header class="band"><div class="band-in"><div class="band-top"><a class="home" href="#cases">Report coaching \u00b7 All cases</a><span>' + (view === 'cases' ? CASES.length + ' teaching cases' : 'Case ' + (CASES.indexOf(C) + 1) + ' of ' + CASES.length + ' \u00b7 ' + esc(C.title)) + '</span></div>' +
      '<div class="band-main"><div class="head"><span class="kicker">' + kicker + '</span><h1>' + title + '</h1></div>' + nav + '</div></div></header>' +
      '<main><p class="lede">' + lede + '</p>' + body +
      '<p class="foot">Teaching cases: each image is a published, openly licensed image, credited where it appears. The history, findings and reports around it are written for teaching. Simple text rules stand in for the AI in this demo. Visual style inspired by Kayan et al., RSNA 2026.</p></main>';
  };

  const ready = () => S.question.trim() && S.impression.trim();

  const findingsHTML = (opts) => C.findings.map((f) => {
    const cls = opts.hl.has(f.id) ? ' hl-seg' : (opts.dim && !opts.used.has(f.id) ? ' dim' : (opts.used.has(f.id) ? ' used' : ''));
    const text = opts.hl.has(f.id) ? '<mark class="hl' + (opts.tone ? ' ' + opts.tone : '') + '">' + esc(f.text) + '</mark>' : esc(f.text);
    const mks = (opts.marks[f.id] || []).map(markerBtn).join('');
    return '<span class="seg' + cls + '">' + text + '</span>' + mks + ' ';
  }).join('');

  const impressionHTML = (ls, opts) => ls.length ? ls.map((l) => {
    let html;
    if (opts.hlRe.length && matches(l, opts.hlRe)) html = mark(l, opts.hlRe, 'hl', opts.tone);
    else if (opts.usedRe && opts.usedRe.length && matches(l, opts.usedRe)) html = mark(l, opts.usedRe, 'used');
    else html = esc(l);
    const dim = opts.dimLines && !(opts.usedRe && matches(l, opts.usedRe)) && !(opts.hlRe.length && matches(l, opts.hlRe));
    const mks = (opts.lineMarks ? opts.lineMarks(l) : []).map(markerBtn).join('');
    return '<li><span class="seg' + (dim ? ' dim' : '') + '">' + html + '</span>' + mks + '</li>';
  }).join('') : '<li class="empty">No impression written yet.</li>';

  const markerBtn = (n) => '<button type="button" class="mk" data-act="open-note" data-arg="' + esc(n.key) + '" data-key="mk-' + esc(n.key) + '"' +
    ' aria-pressed="' + (S.focus === n.key) + '" aria-label="Note ' + n.n + ': ' + esc(n.pattern) + '" title="Note ' + n.n + ': ' + esc(n.pattern) + '">' + n.n + '</button>';

  const reportCard = (inner, foot) => '<section class="card" aria-label="Your report"><div class="head"><span class="eyebrow">Your report</span><h2 class="h2">' + esc(C.exam) + '</h2></div>' +
    '<dl class="facts" style="font-size:14px"><dt>Indication</dt><dd>' + esc(C.indication) + '</dd><dt>Comparison</dt><dd>' + esc(C.comparison) + '</dd></dl>' + inner +
    '<p class="muted rule">' + foot + '</p></section>';

  const lockedView = (view, kicker, title) => shell(view, kicker, title, 'This step opens once you\u2019ve decoded the question and written your own impression.',
    '<section class="card locked"><p class="row muted">' + icon.lock + 'Write the question and your impression first. Help stays hidden until then, so the first try is yours.</p>' +
    '<div><a class="btn primary" href="' + to('decode') + '">Go to decode and impression ' + icon.arrow + '</a></div></section>');

  // ---------------------------------------------------------------- views
  const views = {};

  views.decode = () => {
    const habit = lastHabit();
    const readers = C.firstReaders;
    const body = (habit ? '<div class="strip"><span class="eyebrow">Your habit from last time</span><span style="font-weight:700">\u201c' + esc(habit) + '\u201d</span></div>' : '') +
      '<div class="cols"><div class="col5"><section class="card" aria-label="The order"><div class="head"><span class="eyebrow">The order</span><h2 class="h2">' + esc(C.exam) + '</h2></div>' +
      '<dl class="facts"><dt>Ordered by</dt><dd>' + esc(C.orderedBy) + '</dd><dt>Copied to</dt><dd>' + esc(C.copiedTo) + '</dd><dt>Indication</dt><dd>' + esc(C.indication) + '</dd><dt>Prior</dt><dd>' + esc(C.prior) + '</dd><dt>Portal</dt><dd>' + esc(C.portal) + '</dd></dl>' +
      figureHTML() +
      '<details><summary class="muted" style="cursor:pointer">Dictated findings for this case</summary><p class="report-p" style="margin-top:8px;font-size:15px">' + C.findings.map((f) => esc(f.text)).join(' ') + '</p></details></section></div>' +
      '<div class="col7" style="gap:24px"><section class="card" aria-label="Step 1, decode the question" style="gap:20px">' +
      '<div class="row"><span class="num big">1</span><div class="head" style="gap:2px"><h2 class="h2">Decode the question</h2><span class="muted">Who reads this first, and what do they need to decide?</span></div></div>' +
      '<div class="head" style="gap:10px"><div id="reader-label" class="lab" style="font-weight:700">Who will act on this report first?</div><div role="group" aria-labelledby="reader-label" class="row" style="gap:8px">' +
      readers.map(([k, l]) => '<button type="button" class="btn sm" data-act="reader" data-arg="' + k + '" data-key="reader-' + k + '" aria-pressed="' + (S.reader === k) + '"><span class="dot r-' + (['ord', 'sec', 'pt'].includes(k) ? k : 'other') + '"></span>' + l + '</button>').join('') + '</div></div>' +
      '<div class="head" style="gap:8px"><label class="lab" for="q">In plain words, what do they need to know to decide their next step?</label>' +
      '<textarea id="q" class="field" rows="3" data-model="question" placeholder="Write it as their question, the way they\u2019d ask it in the hallway">' + esc(S.question) + '</textarea></div>' +
      '<div id="reveal">' + revealHTML() + '</div></section>' +
      '<section id="step2" aria-label="Step 2, impression first" class="card' + (S.question.trim() ? '' : ' locked') + '" style="gap:20px">' + step2HTML() + '</section>' +
      '<div id="gate" class="actions">' + gateHTML() + '</div></div></div>';
    return shell('decode', 'Steps 1 and 2 of 5', 'Decode, then write', 'Before any help, name the question the referrer is really asking, then write the impression that answers it. The mirror opens only after you\u2019ve written both.', body);
  };
  const revealHTML = () => {
    if (!(S.question.trim() && S.reader)) return S.question.trim() ? '<p class="muted">Pick who acts first to compare with the app\u2019s reading.</p>' : '';
    return '<div class="head" style="gap:12px"><div><button type="button" class="btn sm" data-act="reveal" data-key="reveal" aria-expanded="' + !!S.revealed + '">' + (S.revealed ? 'Hide the app\u2019s reading' : 'Compare with the app\u2019s reading') + '</button></div>' +
      (S.revealed ? '<div class="strip" style="flex-direction:column;align-items:flex-start;gap:8px"><span class="eyebrow">How the app reads the order</span><span style="font-size:18px;line-height:1.35;font-weight:700">\u201c' + esc(C.appQuestion) + '\u201d</span><span style="font-size:15px;color:var(--ink2)">' + esc(C.appSecond) + ' Keep whichever wording is sharper.</span></div>' : '') + '</div>';
  };
  const step2HTML = () => {
    const open = !!S.question.trim();
    return '<div class="row"><span class="num big' + (open ? '' : ' off') + '">2</span><div class="head" style="gap:2px"><h2 class="h2">Write your impression first</h2><span class="muted">Findings can come after.</span></div></div>' +
      (open ? '<div class="inset" style="font-size:15px"><span style="color:var(--muted)">Answering:</span> <span id="answering">' + esc(S.question) + '</span></div>' +
        '<div class="head" style="gap:8px"><label class="lab" for="imp">Your impression</label><textarea id="imp" class="field" rows="5" data-model="impression" placeholder="1.\n2.">' + esc(S.impression) + '</textarea>' +
        '<div class="spread"><span class="muted">No suggestions, templates or example wording here. This one is yours.</span><button type="button" class="btn quiet sm" data-act="sample" data-key="sample">Load a sample first draft</button></div></div>'
        : '<p class="row muted">' + icon.lock + 'Write the question in step 1 first. Your impression should answer it.</p>');
  };
  const gateHTML = () => ready() ? '<a class="btn primary" href="' + to('mirror') + '" data-key="open-mirror">Open the mirror ' + icon.arrow + '</a>'
    : '<span class="muted">The mirror opens once you\u2019ve written the question and your impression.</span><button type="button" class="btn" disabled>Open the mirror ' + icon.arrow + '</button>';

  views.mirror = () => {
    if (!ready()) return lockedView('mirror', 'Step 3 of 5', 'The mirror');
    if (S.draft === null) { S.draft = S.impression; save(); }
    const a = analyse(S.impression);
    const notes = notesFor(a);
    const firstNotes = notesFor(analyse(S.draft === null ? S.impression : S.draft));
    const fixed = firstNotes.filter((b) => !notes.find((n) => n.key === b.key));
    const justFixed = fixed.filter((f) => !(S.seenFixed || []).includes(f.key)).map((f) => f.key);
    S.seenFixed = fixed.map((f) => f.key); save();
    if (S.focus && !notes.find((n) => n.key === S.focus)) S.focus = null;
    const fNote = notes.find((n) => n.key === S.focus);
    const fMarks = {};
    notes.forEach((n) => n.f.forEach((id) => (fMarks[id] = fMarks[id] || []).push(n)));
    const answered = C.answered(a, h);
    const report = reportCard(
      '<div class="head" style="gap:6px"><h3 class="eyebrow">Findings</h3><p class="report-p">' + findingsHTML({ hl: new Set(fNote ? fNote.f : []), used: new Set(), dim: false, marks: fMarks }) + '</p></div>' +
      '<div class="head" style="gap:6px"><h3 class="eyebrow">Impression</h3><ol class="report-ol">' + impressionHTML(a.ls, { hlRe: fNote ? fNote.re : [], lineMarks: (l) => notes.filter((n) => n.re.length && matches(l, n.re)) }) + '</ol></div>',
      notes.length ? 'Select an orange number, or a note, to highlight the words it is about and open that note.' : 'No notes on this version of your impression.');
    const count = notes.filter((n) => S.choice[n.key]).length;
    const noteHTML = (n) => {
      const c = S.choice[n.key];
      return '<article id="note-' + n.key + '" class="note' + (S.focus === n.key ? ' on' : '') + '">' +
        '<button type="button" class="hit" data-act="focus-note" data-arg="' + n.key + '" data-key="note-' + n.key + '" aria-pressed="' + (S.focus === n.key) + '">' +
        '<span class="row"><span class="num gap">' + n.n + '</span><span class="hit-t" style="font-size:18px;font-weight:700">' + esc(n.pattern) + '</span>' +
        '<span class="row" style="gap:6px"><span class="muted">Matters most to</span>' + n.readers.map(rpill).join('') + '</span></span>' +
        '<span style="font-size:16px">' + esc(n.notice) + '</span><span class="inset ask"><b>Ask yourself:</b> ' + esc(n.ask) + '</span></button>' +
        '<div role="group" aria-label="Your choice for note ' + n.n + '" class="row" style="gap:8px">' +
        [['revise', 'I\u2019ll revise this'], ['keep', 'Keep it, I have a reason'], ['ask', 'Ask my attending']].map(([v, l]) =>
          '<button type="button" class="btn sm" data-act="choose" data-arg="' + n.key + '|' + v + '" data-key="ch-' + n.key + '-' + v + '" aria-pressed="' + (c === v) + '">' + l + '</button>').join('') + '</div>' +
        (c === 'keep' ? '<div class="head" style="gap:6px"><label class="lab" style="font-size:14px" for="reason-' + n.key + '">Your reason for keeping it</label><textarea id="reason-' + n.key + '" class="field" rows="2" data-model="reasons.' + n.key + '" placeholder="What the referrer already knows, or why this wording fits">' + esc(S.reasons[n.key] || '') + '</textarea></div>' : '') +
        '</article>';
    };
    const body = '<div class="strip"><div class="head" style="flex:1 1 460px"><span class="eyebrow">The question you decoded</span><span class="quote">\u201c' + esc(S.question.trim()) + '\u201d</span></div><span style="flex:1 1 260px;font-size:15px;color:var(--ink2)">' + answered + '</span></div>' +
      '<div class="cols"><div class="col5">' + report +
      '<section class="card" aria-label="What\u2019s already working" style="gap:12px"><h2 class="h2" style="font-size:18px">What\u2019s already working</h2><ul class="checks">' + C.working(a, h).map((w) => '<li>' + icon.check + '<span>' + esc(w) + '</span></li>').join('') + '</ul></section></div>' +
      '<section class="col7" aria-label="What I notice"><div class="spread"><h2 class="h2 lg">What I notice</h2><span class="muted">' + (notes.length ? (count ? count + ' of ' + notes.length + ' answered' : notes.length + (notes.length > 1 ? ' notes' : ' note')) : '') + '</span></div>' +
      (notes.length ? notes.map(noteHTML).join('') : '<section class="card"><p class="empty">' + (fixed.length ? 'Every gap the mirror found in your first draft is closed.' : 'Nothing for the mirror to point at in this version.') + ' Read it through the readers\u2019 eyes next.</p></section>') +
      (fixed.length ? '<div class="head" style="gap:10px;margin-top:8px"><h3 class="h2" style="font-size:18px">Fixed in your revision</h3><div class="fixed-list">' + fixed.map((f) =>
        '<div class="fixed' + (justFixed.includes(f.key) ? ' just-fixed' : '') + '"><span class="ok">' + icon.check + '</span><span class="head" style="gap:0"><span style="font-weight:700">' + esc(f.pattern) + '</span><span class="muted">Closed since your first draft.</span></span></div>').join('') + '</div></div>' : '') +
      '<p class="muted">No example wording is shown, on purpose: the better phrasing is yours to find. Nothing here is a mark.</p>' +
      '<div class="actions"><a class="btn" href="' + to('decode') + '">' + icon.back + ' Edit my impression</a><a class="btn" href="' + to('readout') + '">What my attending will see</a><a class="btn primary" href="' + to('lenses') + '">See it through the readers\u2019 eyes ' + icon.arrow + '</a></div></section></div>';
    return shell('mirror', 'Step 3 of 5', 'The mirror', 'What I notice in your report, set against what its readers need. I point and ask. I don\u2019t rewrite it and I don\u2019t score it. You decide what to change, and your attending still teaches.', body);
  };

  const STATUS = { clear: 'In the impression', buried: 'Only in findings', missing: 'Not answered', unclear: 'Hard to read' };
  views.lenses = () => {
    if (!ready()) return lockedView('lenses', 'Step 4 of 5', 'Reader lenses');
    const a = analyse(S.impression);
    const L = lensesFor(a);
    const isAll = S.lens === 'all';
    if (!isAll && !['ord', 'sec', 'pt'].includes(S.lens)) S.lens = 'ord';
    const lens = isAll ? null : L[S.lens];
    const fr = lens && S.lensFocus !== null ? lens.rows[S.lensFocus] : null;
    const usedF = new Set(), usedRe = [];
    if (lens) lens.rows.forEach((r) => { r.f.forEach((id) => usedF.add(id)); usedRe.push(...r.re); });
    const report = reportCard(
      '<div class="head" style="gap:6px"><h3 class="eyebrow">Findings</h3><p class="report-p">' + findingsHTML({ hl: new Set(fr ? fr.f : []), used: usedF, dim: !isAll, marks: {}, tone: fr && fr.s === 'clear' ? 'ok' : '' }) + '</p></div>' +
      '<div class="head" style="gap:6px"><h3 class="eyebrow">Impression</h3><ol class="report-ol">' + impressionHTML(a.ls, { hlRe: fr ? fr.re : [], usedRe: isAll ? [] : usedRe, dimLines: !isAll, tone: fr && fr.s === 'clear' ? 'ok' : '' }) + '</ol></div>',
      'Underlined: what this reader leans on. Highlighted: where the question you picked is answered.');
    const tabs = '<div role="group" aria-label="Choose a reader" class="tabs">' + [['ord', L.ord.tab], ['sec', L.sec.tab], ['pt', L.pt.tab], ['all', 'All three']].map(([k, l]) =>
      '<button type="button" class="tab" data-act="lens" data-arg="' + k + '" data-key="lens-' + k + '" aria-pressed="' + (S.lens === k) + '">' + (k === 'all' ? '' : '<span class="dot r-' + k + '"></span>') + l + '</button>').join('') + '</div>';
    let panel;
    if (lens) {
      panel = '<div class="card" style="gap:20px"><div class="head" style="gap:6px"><span class="row" style="gap:8px"><span class="dot r-' + S.lens + '"></span><span class="eyebrow">' + esc(lens.who) + '</span></span><span style="font-size:22px;line-height:1.3;font-weight:700">\u201c' + esc(lens.question) + '\u201d</span></div>' +
        '<div class="inset head"><span class="eyebrow quiet">What they\u2019d take away</span><span>' + esc(lens.takeaway.trim()) + '</span></div>' +
        '<div class="head" style="gap:10px"><span class="muted">Their questions, and where your report answers them. Select one to see it in the report.</span>' +
        lens.rows.map((r, i) => '<button type="button" class="pick lens-row" data-act="lens-row" data-arg="' + i + '" data-key="row-' + i + '" aria-pressed="' + (S.lensFocus === i) + '">' +
          '<span class="pill st-' + r.s + '">' + icon[r.s] + STATUS[r.s] + '</span><span class="head" style="gap:2px"><span style="font-weight:700">' + esc(r.q) + '</span><span style="font-size:15px;color:var(--ink2)">' + esc(r.note) + '</span></span></button>').join('') + '</div>' +
        '<div class="row rule" style="gap:16px 32px;align-items:flex-start"><div class="head" style="flex:1 1 260px"><span class="eyebrow quiet">What they\u2019d likely do next</span><span>' + esc(lens.next) + '</span></div>' +
        '<div class="head" style="flex:1 1 220px;gap:8px"><span class="eyebrow quiet">Patterns behind the gaps</span><span class="row" style="gap:6px">' + (lens.patterns.length ? lens.patterns.map((p) => '<span class="pill plain">' + esc(p) + '</span>').join('') : '<span class="muted">None for this reader.</span>') + '</span></div></div></div>';
    } else {
      panel = '<div class="grid-cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))">' + ['ord', 'sec', 'pt'].map((k) => {
        const x = L[k];
        return '<div class="card" style="padding:20px;gap:12px"><span class="row" style="gap:8px"><span class="dot r-' + k + '"></span><span class="eyebrow">' + esc(x.who) + '</span></span><span style="font-size:17px;line-height:1.3;font-weight:700">\u201c' + esc(x.question) + '\u201d</span><span style="font-size:15px">' + esc(x.takeaway.trim()) + '</span>' +
          '<div class="head" style="gap:6px"><span class="eyebrow quiet">Still open for them</span>' + (x.open.length ? '<ul style="padding-left:18px;font-size:14px;color:var(--ink2)">' + x.open.map((o) => '<li>' + esc(o) + '</li>').join('') + '</ul>' : '<span class="muted">Nothing. Their question is answered.</span>') + '</div>' +
          '<button type="button" class="btn sm" style="margin-top:auto;align-self:flex-start" data-act="lens" data-arg="' + k + '" data-key="open-' + k + '">Open this lens</button></div>';
      }).join('') + '</div><p class="muted">One report, three readers. The same sentence can answer one reader and still leave another guessing.</p>';
    }
    const body = '<div class="cols"><div class="col5">' + report + '</div><section class="col7" aria-label="Reader lenses">' + tabs + panel +
      '<p class="muted">These readings are examples to talk through with your attending, not a judgment of the report.</p>' +
      '<div class="actions"><a class="btn" href="' + to('mirror') + '">' + icon.back + ' Back to the mirror</a><a class="btn primary" href="' + to('compare') + '">Compare with your attending ' + icon.arrow + '</a></div></section></div>';
    return shell('lenses', 'Step 4 of 5', 'Reader lenses', 'Your report, read the way each person who gets it would read it. A mirror, not a grade: it shows where each reader finds their answer, and where they don\u2019t.', body);
  };

  views.readout = () => {
    const right = '<a class="step" href="' + to('mirror') + '">' + icon.back + ' Back to the mirror</a>';
    if (!ready()) return shell('readout', 'Attending view \u00b7 Before readout', 'What to talk through', 'Nothing to show yet. The resident hasn\u2019t written an impression for this case.', '<section class="card locked"><a class="btn primary" style="align-self:flex-start" href="' + to('decode') + '">Go to decode and impression ' + icon.arrow + '</a></section>', right);
    const a = analyse(S.impression);
    const notes = notesFor(a);
    const quote = (n) => {
      const l = n.re.length ? a.ls.find((x) => matches(x, n.re)) : null;
      if (l) return l;
      const f = C.findings.find((x) => x.id === n.f[0]);
      return f ? f.text : '';
    };
    const asks = notes.filter((n) => S.choice[n.key] === 'ask');
    const kept = notes.filter((n) => S.choice[n.key] === 'keep');
    const rev = notes.filter((n) => S.choice[n.key] === 'revise');
    const open = notes.filter((n) => !S.choice[n.key]);
    const fixedR = notesFor(analyse(S.draft === null ? S.impression : S.draft)).filter((b) => !notes.find((n) => n.key === b.key));
    const doneN = asks.filter((n) => S.done[n.key]).length;
    const body = '<div class="card" style="padding:18px 24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px 24px">' +
      '<div class="head" style="gap:2px"><span class="eyebrow quiet">Resident</span><span>[Resident name]</span></div><div class="head" style="gap:2px"><span class="eyebrow quiet">Case</span><span>' + esc(C.title) + '</span></div>' +
      '<div class="head" style="gap:2px"><span class="eyebrow quiet">Their question</span><span>\u201c' + esc(S.question.trim()) + '\u201d</span></div></div>' +
      '<section class="head" style="gap:16px" aria-label="Asked to talk through"><div class="spread"><h2 class="h2 lg">Asked you to talk through</h2><span class="muted">' + (asks.length ? doneN + ' of ' + asks.length + ' talked through' : '') + '</span></div>' +
      (asks.length ? '<div class="grid-cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">' + asks.map((n) => {
        const on = !!S.done[n.key];
        return '<article class="card"><div class="row"><span class="num gap">' + n.n + '</span><span style="font-size:18px;font-weight:700">' + esc(n.pattern) + '</span></div>' +
          '<blockquote class="inset">\u201c' + esc(quote(n)) + '\u201d</blockquote><div style="font-size:15px"><span style="color:var(--muted)">The mirror asked them:</span> ' + esc(n.ask) + '</div>' +
          '<div class="head" style="gap:6px"><label class="lab" style="font-size:14px" for="tn-' + n.key + '">Your teaching point <span style="font-weight:400;color:var(--muted)">(optional)</span></label><textarea id="tn-' + n.key + '" class="field" rows="2" data-model="teach.' + n.key + '">' + esc(S.teach[n.key] || '') + '</textarea></div>' +
          '<div style="margin-top:auto"><button type="button" class="btn sm" data-act="done" data-arg="' + n.key + '" data-key="done-' + n.key + '" aria-pressed="' + on + '">' + (on ? icon.check + 'Talked through' : 'Mark as talked through') + '</button></div></article>';
      }).join('') + '</div>' : '<section class="card"><p class="empty">Nothing asked yet. When the resident picks \u201cAsk my attending\u201d on a note, it shows here.</p></section>') + '</section>' +
      (kept.length ? '<section class="head" style="gap:16px" aria-label="Kept with a reason"><h2 class="h2 lg">Kept, with their reason</h2>' + kept.map((n) =>
        '<article class="card"><div class="row"><span class="num gap">' + n.n + '</span><span style="font-size:18px;font-weight:700">' + esc(n.pattern) + '</span></div><blockquote class="inset">\u201c' + esc(quote(n)) + '\u201d</blockquote>' +
        '<div style="font-size:15px"><span style="color:var(--muted)">Their reason:</span> ' + (S.reasons[n.key] && S.reasons[n.key].trim() ? '\u201c' + esc(S.reasons[n.key].trim()) + '\u201d' : '<span class="muted">Not written yet.</span>') + '</div></article>').join('') + '</section>' : '') +
      (fixedR.length ? '<div class="strip" style="flex-direction:column;align-items:flex-start;gap:4px"><span class="eyebrow">Fixed in their revision</span><span style="font-size:15px">' + fixedR.map((n) => esc(n.pattern)).join(' \u00b7 ') + '</span></div>' : '') +
      (rev.length || open.length ? '<div class="strip" style="flex-direction:column;align-items:flex-start;gap:4px">' +
        (rev.length ? '<span class="eyebrow">Revising on their own</span><span style="font-size:15px">' + rev.map((n) => n.n + ' ' + esc(n.pattern)).join(' \u00b7 ') + '. You\u2019ll see their revised impression beside yours in step 5.</span>' : '') +
        (open.length ? '<span class="eyebrow"' + (rev.length ? ' style="margin-top:8px"' : '') + '>Not answered yet</span><span style="font-size:15px">' + open.map((n) => n.n + ' ' + esc(n.pattern)).join(' \u00b7 ') + '</span>' : '') + '</div>' : '');
    return shell('readout', 'Attending view \u00b7 Before readout', 'What to talk through', 'The notes your resident chose to bring to you, and the ones they kept with a reason. You see their choices, not a score.', body, right);
  };

  views.compare = () => {
    if (!ready()) return lockedView('compare', 'Step 5 of 5', 'Compare');
    const a = analyse(S.impression);
    const draft = S.draft === null ? S.impression : S.draft;
    const diffs = diffsFor(a);
    if (S.diffFocus !== null && !diffs[S.diffFocus]) S.diffFocus = null;
    const fd = S.diffFocus !== null && !S.showDraft ? diffs[S.diffFocus] : null;
    const shown = diffs.filter((d) => S.diffFilter === 'all' || d.k === S.diffFilter);
    const counts = { sub: 0, var: 0, sty: 0 };
    diffs.forEach((d) => counts[d.k]++);
    const KIND = { sub: 'Substance', var: 'Practice varies', sty: 'Style' };
    const tone = fd ? { sub: '', var: 'var', sty: 'sty' }[fd.k] : '';
    const att = C.attending.map((segs) => '<li>' + segs.map(([id, t]) => fd && fd.att.includes(id) ? '<mark class="hl' + (tone ? ' ' + tone : '') + '">' + esc(t) + '</mark>' : esc(t)).join('') + '</li>').join('');
    const yoursLs = lines(S.showDraft ? draft : S.impression);
    const changed = draft.trim() !== S.impression.trim();
    const body = '<div class="grid2"><section class="card" aria-label="Your impression"><div class="spread" style="align-items:center;min-height:36px"><div class="head" style="gap:2px"><span class="eyebrow">Yours</span><h2 class="h2">' + (S.showDraft ? 'First draft' : (changed ? 'Revised impression' : 'Your impression')) + '</h2></div>' +
      (changed ? '<button type="button" class="btn sm" data-act="draft" data-key="draft" aria-pressed="' + !!S.showDraft + '">Show first draft</button>' : '<span class="muted">Not revised since the mirror</span>') + '</div>' +
      '<ol class="report-ol">' + impressionHTML(yoursLs, { hlRe: fd ? fd.re : [], tone }) + '</ol></section>' +
      '<section class="card" aria-label="Attending\u2019s impression"><div class="spread" style="align-items:center;min-height:36px"><div class="head" style="gap:2px"><span class="eyebrow">Attending</span><h2 class="h2">Final impression</h2></div></div><ol class="report-ol">' + att + '</ol></section></div>' +
      '<section class="head" style="gap:16px" aria-label="Differences"><div class="spread" style="align-items:center"><div class="head" style="gap:2px"><h2 class="h2 lg">Where they differ</h2><span class="muted">Select a difference to see it in both impressions.</span></div>' +
      '<div role="group" aria-label="Show differences" class="tabs">' + [['all', 'All ' + diffs.length], ['sub', 'Substance ' + counts.sub], ['var', 'Practice varies ' + counts.var], ['sty', 'Style ' + counts.sty]].map(([k, l]) =>
        '<button type="button" class="tab" data-act="filter" data-arg="' + k + '" data-key="filter-' + k + '" aria-pressed="' + (S.diffFilter === k) + '">' + l + '</button>').join('') + '</div></div>' +
      '<div class="grid-cards">' + (shown.length ? shown.map((d) => '<button type="button" class="pick" style="flex-direction:column;gap:10px;padding:20px" data-act="diff" data-arg="' + d.i + '" data-key="diff-' + d.i + '" aria-pressed="' + (S.diffFocus === d.i) + '">' +
        '<span class="row" style="gap:8px 10px"><span class="pill kind k-' + d.k + '">' + KIND[d.k] + '</span><span style="font-size:17px;font-weight:700">' + esc(d.title) + '</span></span><span style="font-size:15px">' + esc(d.note) + '</span>' + (d.readers.length ? '<span class="row" style="gap:6px"><span class="muted">Matters most to</span>' + d.readers.map(rpill).join('') + '</span>' : '<span class="muted">Either works for every reader</span>') + '</button>').join('')
        : '<div class="card"><p class="empty">None of this kind.</p></div>') + '</div></section>' +
      '<section class="card" aria-label="Carry forward" style="gap:12px"><div class="head" style="gap:2px"><label for="habit" class="h2">One habit to carry to your next case</label><span class="muted">In your own words. It shows on your next decode screen, so you see it before you write.</span></div>' +
      '<textarea id="habit" class="field" rows="2" data-model="habit">' + esc(S.habit) + '</textarea>' +
      '<div class="actions"><button type="button" class="btn quiet" data-act="restart" data-key="restart">Start this case again</button><a class="btn" href="' + to('readout') + '">Readout list</a><button type="button" class="btn primary" data-act="next" data-key="next">Save habit and choose the next case ' + icon.arrow + '</button></div></section>';
    return shell('compare', 'Step 5 of 5', 'Compare', 'Your impression beside your attending\u2019s final one. Substance changes what a reader learns, style doesn\u2019t, and some differences are choices where practice varies.', body);
  };

  views.cases = () => {
    const habit = lastHabit();
    const status = (c) => { const v = peek(c); return v.finished === true ? ['done', 'Compared'] : (typeof v.impression === 'string' && v.impression.trim() ? ['going', 'In progress'] : ['new', 'Not started']); };
    const body = (habit ? '<div class="strip"><span class="eyebrow">Your habit from last time</span><span style="font-weight:700">\u201c' + esc(habit) + '\u201d</span></div>' : '') +
      '<div class="grid-cards">' + CASES.map((c, i) => {
        const [k, label] = status(c);
        return '<a class="pick case-card" href="' + to('decode', c) + '" data-key="case-' + esc(c.id) + '">' +
          '<span class="thumb"><img src="' + esc(c.image.src) + '" alt="" loading="lazy"></span>' +
          '<span class="body"><span class="spread" style="align-items:center"><span class="eyebrow">Case ' + (i + 1) + ' \u00b7 ' + esc(c.modality) + '</span><span class="pill cs-' + k + '">' + label + '</span></span>' +
          '<span class="h2">' + esc(c.title) + '</span><span style="font-size:15px;color:var(--ink2)">' + esc(c.skill) + '</span>' +
          '<span class="muted" style="font-size:12px">Image: ' + esc(c.image.credit) + ', ' + esc(c.image.license) + '</span></span></a>';
      }).join('') + '</div>';
    return shell('cases', 'Choose a case', 'Teaching cases', 'Five everyday cases where a report can read the images well and still leave the people who act on it stuck. Each one practices a way to make the report work for them.', body, '<span></span>');
  };

  // ---------------------------------------------------------------- render
  const VIEWS = ['decode', 'mirror', 'lenses', 'readout', 'compare'];
  // Routes: #cases, or #<case id>/<view>. A bare #<view> opens that view on the last case.
  const route = () => {
    const parts = location.hash.replace('#', '').split('/');
    if (parts.length === 2) { const c = CASES.find((x) => x.id === parts[0]); if (c && VIEWS.includes(parts[1])) return { c, v: parts[1] }; }
    if (parts.length === 1 && VIEWS.includes(parts[0])) return { c: C, v: parts[0] };
    return { c: C, v: 'cases' };
  };
  const current = () => route().v;
  let lastView = null;
  const render = () => {
    const r = route();
    useCase(r.c);
    const v = r.v;
    const act = document.activeElement;
    const key = act && act.dataset ? act.dataset.key : null;
    app.innerHTML = views[v]();
    document.title = { cases: 'Choose a case', decode: 'Decode and impression', mirror: 'The mirror', lenses: 'Reader lenses', readout: 'Before readout', compare: 'Compare' }[v] + ' \u00b7 Report coaching';
    const viewKey = v + '|' + C.id;
    if (viewKey !== lastView) { const first = lastView === null; window.scrollTo(0, 0); lastView = viewKey; const h = app.querySelector('h1'); if (h) { h.tabIndex = -1; if (!first) h.focus({ preventScroll: true }); } }
    else if (key) { const el = app.querySelector('[data-key="' + key + '"]'); if (el) el.focus({ preventScroll: true }); }
  };
  const still = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollToNote = (k) => { const el = document.getElementById('note-' + k); if (el) el.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'center' }); };

  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act, arg = b.dataset.arg;
    if (act === 'reader') S.reader = S.reader === arg ? null : arg;
    else if (act === 'reveal') S.revealed = !S.revealed;
    else if (act === 'sample') { S.impression = C.sampleDraft; }
    else if (act === 'focus-note') S.focus = S.focus === arg ? null : arg;
    else if (act === 'open-note') { const was = S.focus === arg; S.focus = was ? null : arg; save(); render(); if (!was) scrollToNote(arg); return; }
    else if (act === 'choose') { const [k, v] = arg.split('|'); if (S.choice[k] === v) delete S.choice[k]; else S.choice[k] = v; }
    else if (act === 'lens') { S.lens = arg; S.lensFocus = null; }
    else if (act === 'lens-row') { const i = Number(arg); S.lensFocus = S.lensFocus === i ? null : i; }
    else if (act === 'done') S.done[arg] = !S.done[arg];
    else if (act === 'draft') { S.showDraft = !S.showDraft; S.diffFocus = null; }
    else if (act === 'filter') { S.diffFilter = arg; S.diffFocus = null; }
    else if (act === 'diff') { const i = Number(arg); S.diffFocus = S.diffFocus === i ? null : i; S.showDraft = false; }
    else if (act === 'restart') {
      S = { ...fresh(), __loaded: true }; save();
      if (location.hash !== to('decode')) { location.hash = to('decode'); return; }
    }
    else if (act === 'next') {
      try { if (S.habit.trim()) localStorage.setItem(HABIT_KEY, S.habit.trim()); } catch (err) {}
      S.finished = true; save();
      location.hash = 'cases'; return;
    }
    save(); render();
  });

  // Typing updates state without redrawing the field being typed in.
  app.addEventListener('input', (e) => {
    const m = e.target.dataset && e.target.dataset.model;
    if (!m) return;
    const [k, sub] = m.split('.');
    const before = { q: !!S.question.trim(), ready: !!ready() };
    if (sub) S[k] = { ...S[k], [sub]: e.target.value }; else S[k] = e.target.value;
    save();
    if (current() === 'decode') {
      if (k === 'question') {
        const ans = document.getElementById('answering'); if (ans) ans.textContent = S.question;
        if (before.q !== !!S.question.trim()) { const s2 = document.getElementById('step2'); s2.className = 'card' + (S.question.trim() ? '' : ' locked'); s2.innerHTML = step2HTML(); }
        document.getElementById('reveal').innerHTML = revealHTML();
      }
      if (before.ready !== !!ready()) document.getElementById('gate').innerHTML = gateHTML();
    }
  });

  window.addEventListener('hashchange', render);

  const start = (data) => {
    let last = null; try { last = localStorage.getItem(LAST_KEY); } catch (e) {}
    C = CASES.find((x) => x.id === last) || CASES[0];
    useCase(C);
    if (data && data.state && data.caseId === C.id) S = { ...clean(data.state), __loaded: true };
    render();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ state: S, caseId: C.id }));
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
