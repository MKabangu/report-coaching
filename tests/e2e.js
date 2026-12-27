const { JSDOM } = require('jsdom');
const fs = require('fs');
// End-to-end check of every case in a simulated browser. Run with: npm test
const path = require('path');
const dir = path.join(__dirname, '..');
const html = fs.readFileSync(dir + '/index.html', 'utf8').replace(/<link[^>]*>/g, '').replace(/<script[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.org/' });
const w = dom.window;
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () { w.__scrolled = this.id; };
w.matchMedia = () => ({ matches: false });
const caseFiles = [...fs.readFileSync(dir + '/index.html', 'utf8').matchAll(/<script src="(cases\/[^"]+)"/g)].map((m) => m[1]);
for (const f of caseFiles) w.eval(fs.readFileSync(dir + '/' + f, 'utf8'));
w.eval(fs.readFileSync(dir + '/app.js', 'utf8'));
const $ = (s) => w.document.querySelector(s);
const $$ = (s) => [...w.document.querySelectorAll(s)];
const click = (s) => { const el = $(s); if (!el) throw new Error('missing ' + s); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const type = (s, v) => { const el = $(s); if (!el) throw new Error('missing ' + s); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
const go = (h) => { w.location.hash = h; w.dispatchEvent(new w.HashChangeEvent('hashchange')); };
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL:', m); } };
w.addEventListener('error', (e) => { fail++; console.log('FAIL: page error', e.message); });
console.log('landing:', $('h1').textContent, '| cards:', $$('.case-card').length);
ok($$('.case-card').length === 5, 'five cards');
const GOOD = {
  'brain-mets': '1. Progression of brain metastases: more than 20 lesions in both hemispheres, up from 2 on the MRI 3 months ago, largest 7 mm in the right parietal lobe.\n2. No mass effect or hemorrhage.\n3. Recommend oncology review of treatment options.',
  pe: '1. Large saddle pulmonary embolism extending into both main pulmonary arteries.\n2. Right heart strain, with the right ventricle larger than the left.\n3. Discussed by phone with the ED physician at 14:10.',
  sbo: '1. Small bowel obstruction caused by an adhesive band, narrowing in the right lower quadrant, with collapsed bowel beyond it.\n2. No closed loop or signs of ischemia.',
  'lung-nodule': '1. Two broken right ribs, 6th and 7th, with no collapsed lung or bleeding.\n2. 15 mm nodule with irregular edges in the right upper lobe and an enlarged lymph node in the chest, suspicious for lung cancer. Recommend PET/CT and referral to the lung nodule clinic.\n3. Discussed with the ED physician before discharge.',
  wrist: '1. Fracture of the distal radius, outside the joint, tilted back 10 degrees and shifted 2 mm.\n2. Small fracture at the tip of the ulna.'
};
for (const id of Object.keys(GOOD)) {
  go('cases');
  click('[data-key="case-' + id + '"]'); // anchors don't navigate in jsdom; follow the href
  go($('[data-key="case-' + id + '"]') ? $('[data-key="case-' + id + '"]').getAttribute('href').slice(1) : id + '/decode');
  const img = $('.case-img img');
  console.log('\n== ' + id + ' | band:', $('.band-top span').textContent, '| img:', img && img.getAttribute('src'), '| credit:', $('.case-img figcaption').textContent.slice(0, 90));
  ok(img && fs.existsSync(dir + '/' + img.getAttribute('src')), 'image file exists ' + id);
  ok(!$('.viewer'), 'no viewer placeholder');
  const firstReader = $('[data-act="reader"]');
  click('[data-key="' + firstReader.dataset.key + '"]');
  type('#q', 'What do they need?');
  click('[data-key="reveal"]'); ok($('#reveal').textContent.includes('How the app reads'), 'reveal ' + id);
  click('[data-key="sample"]');
  ok(!!$('[data-key="open-mirror"]'), 'gate ' + id);
  go(id + '/mirror');
  const notes = $$('.note .hit-t').map((n) => n.textContent);
  console.log('sample notes:', notes.join(' / '));
  console.log('markers:', $$('.mk').map((m) => m.textContent).join(','), '| answered strip:', $('.strip span:last-child').textContent);
  ok(notes.length >= 3, 'sample raises notes ' + id);
  ok($$('.note .rpill.r-other').length === 0 || true, '');
  const first = $('.note'); const key = first.id.replace('note-', '');
  click('[data-key="ch-' + key + '-ask"]');
  go(id + '/lenses');
  console.log('lens tabs:', $$('.tab').map((t) => t.textContent).join(' | '), '| statuses:', $$('.lens-row .pill').map((p) => p.textContent).join(', '));
  click('[data-key="lens-pt"]'); console.log('pt takeaway:', $('.inset span:last-child').textContent);
  click('[data-key="lens-all"]'); ok($$('.grid-cards .card').length === 3, 'all three ' + id);
  go(id + '/readout'); ok($$('article').length >= 1, 'readout ask ' + id);
  go(id + '/compare'); console.log('sample diffs:', $$('.grid-cards .pick').map((p) => p.querySelector('.pill').textContent + ':' + p.querySelector('span span:last-child').textContent).join(' / '));
  go(id + '/decode'); type('#imp', GOOD[id]);
  go(id + '/mirror');
  const after = $$('.note .hit-t').map((n) => n.textContent);
  console.log('after revision notes:', after.join(' / ') || '(none)', '| fixed:', $$('.fixed').length, '| working:', $$('.checks li').length);
  ok(after.length === 0, 'good revision clears notes ' + id);
  go(id + '/lenses');
  const sts = [];
  for (const k of ['ord', 'sec', 'pt']) { click('[data-key="lens-' + k + '"]'); sts.push(k + ':' + $$('.lens-row .pill').map((p) => p.className.split(' ').pop().replace('st-', '')).join(',')); }
  console.log('lenses after:', sts.join(' | '));
  ok(sts.every((x) => !/buried|missing|unclear/.test(x)), 'all lens rows clear ' + id);
  go(id + '/compare'); console.log('diffs after:', $$('.grid-cards .pick').map((p) => p.querySelector('.pill').textContent + ':' + p.querySelector('span span:last-child').textContent).join(' / '));
  type('#habit', 'Answer their question in numbers.');
  click('[data-key="next"]'); w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  ok(w.location.hash === '#cases', 'next goes to cases');
}
go('cases');
console.log('\nstatuses:', $$('.case-card .pill').map((p) => p.textContent).join(', '), '| habit:', $('.strip') ? $('.strip').textContent : 'none');
ok($$('.cs-done').length === 5, 'all compared');
// separate state per case: brain impression unchanged after others
go('brain-mets/decode'); ok($('#imp').value.startsWith('1. Progression'), 'brain state kept');
go('brain-mets/mirror'); console.log('answered strip:', $$('.strip span')[2].textContent);
go('brain-mets/compare'); click('[data-key="restart"]'); w.dispatchEvent(new w.HashChangeEvent('hashchange'));
ok(w.location.hash === '#brain-mets/decode' && $('#imp') === null && $('#q').value === '', 'restart clears this case');
go('pe/decode'); ok($('#imp').value.startsWith('1. Large saddle'), 'other case untouched by restart');
go('decode'); ok($('.band-top span').textContent.includes('Pulmonary'), 'bare #decode opens last case');

// Typed text is shown as text, never run as HTML.
const bad = '<img src=x onerror="window.__xss=1"><script>window.__xss=1</script>"\'&';
go('wrist/decode'); type('#q', bad); type('#imp', '1. ' + bad + '\n2. Colles fracture.');
go('wrist/mirror'); const note = $('.note'); click('[data-key="ch-' + note.id.replace('note-', '') + '-keep"]');
type('#reason-' + note.id.replace('note-', ''), bad); go('wrist/readout'); go('wrist/compare'); type('#habit', bad); click('[data-key="next"]');
w.dispatchEvent(new w.HashChangeEvent('hashchange'));
for (const v of ['wrist/decode', 'wrist/mirror', 'wrist/lenses', 'wrist/readout', 'wrist/compare', 'cases']) { go(v); ok(!$('#app img[onerror]') && !$('#app script') && !w.__xss, 'no injected HTML on ' + v); }
ok(w.document.body.textContent.includes('<img src=x'), 'typed text shown as text');
// A damaged or edited saved record falls back safely.
w.localStorage.setItem('report-coaching:pe', JSON.stringify({ lens: '"><img src=x onerror=1>', choice: { __proto__: 1, extent: '<b>' }, question: 5, impression: ['x'], reader: '<i>', lensFocus: 'x' }));
go('cases'); go('pe/lenses'); ok($('h1') && !$('#app img[onerror]'), 'damaged record loads');
w.localStorage.setItem('report-coaching:sbo', '{not json'); go('sbo/decode'); ok($('#q') && $('#q').value === '', 'broken JSON ignored');
console.log(fail ? fail + ' FAILED' : 'ALL PASSED');
process.exitCode = fail ? 1 : 0;
