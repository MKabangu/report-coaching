// Case 4. The image is real and openly licensed; the history, findings and reports are written for teaching.
(window.CASES = window.CASES || []).push((() => {
  const R = {
    ribs: /\brib/i,
    nodule: /(nodule|mass|lesion|opacity)/i,
    size: /\b(15\s*mm|1\.5\s*cm)\b/i,
    spic: /spiculat\w*|irregular (?:margin|border|edge)s?/i,
    node: /(lymph|\bnodes?\b|paratracheal|adenopath\w*|mediastin\w*)/i,
    concern: /(malignan\w*|cancer|carcinoma|bronchogenic|neoplas\w*|primary lung)/i,
    plan: /(PET|tissue (?:sampling|diagnosis)|biops\w*|pulmonolog\w*|nodule clinic|thoracic surg\w*|multidisciplinary|tumou?r board|bronchoscop\w*)/i,
    vagueRec: /(as clinically indicated|if clinically indicated|clinical correlation|as appropriate|per clinical)/i,
    owner: /(discussed with|communicated to|told|notified|called|conveyed to|spoke with)[^.]*|primary care (?:doctor|physician|provider) (?:to|should|will)|\bPCP\b|copied to/i
  };
  return {
    id: 'lung-nodule',
    title: 'Incidental lung nodule',
    modality: 'CT chest',
    skill: 'An unexpected finding with a clear next step, and someone who owns it.',
    exam: 'CT chest without contrast',
    orderedBy: 'Emergency department',
    copiedTo: 'Primary care doctor',
    indication: '61-year-old, smokes a pack a day for 40 years. Slipped on ice 2 days ago, right-sided chest pain. Rib fractures?',
    comparison: 'None.',
    prior: 'No prior chest imaging.',
    portal: "The report goes to the patient's portal when it's signed. The ED plans to discharge tonight if there's no lung injury.",
    image: {
      src: 'images/lung-nodule.jpg', w: 307, h: 256,
      alt: 'Axial CT of the chest in lung window showing a small nodule with spiky, irregular edges in the right upper lobe, near the chest wall.',
      caption: 'Axial CT, lung window.',
      credit: 'Snoeckx et al., Insights into Imaging 2018, figure 10', source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5825309/',
      license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', changes: ''
    },
    firstReaders: [['ord', 'ED doctor'], ['sec', 'Primary care'], ['pulm', 'Pulmonologist'], ['trauma', 'Trauma surgeon'], ['pt', 'Patient']],
    findings: [
      { id: 'f1', text: 'Nondisplaced fractures of the right 6th and 7th ribs laterally. No pneumothorax, hemothorax or lung contusion.' },
      { id: 'f2', text: 'Incidental 15 mm solid nodule in the right upper lobe with spiculated margins.' },
      { id: 'f3', text: 'Enlarged right lower paratracheal lymph node, 14 mm in short axis.' },
      { id: 'f4', text: 'Mild centrilobular emphysema in both upper lobes.' },
      { id: 'f5', text: 'No pleural effusion. Heart size is normal.' }
    ],
    sampleDraft: '1. Nondisplaced right 6th and 7th rib fractures. No pneumothorax.\n2. Right upper lobe nodule. Follow-up as clinically indicated.',
    appQuestion: 'Are the ribs broken, and is there lung injury that stops me discharging tonight? And is there anything else I have to act on before the patient leaves?',
    appSecond: 'Second reader: the primary care doctor, who may be the only one left to act on the nodule after discharge.',
    attending: [
      [['a1', 'Nondisplaced right 6th and 7th rib fractures, without pneumothorax or lung contusion.']],
      [['a2a', '15 mm spiculated right upper lobe nodule with an enlarged right paratracheal lymph node, suspicious for primary lung cancer.'], ['a2b', ' Recommend PET/CT and referral to the lung nodule clinic.']],
      [['a3', 'Discussed with the ED physician before discharge. Primary care doctor copied.']]
    ],
    jargon: ['spiculated', 'paratracheal', 'centrilobular', 'emphysema', 'lymphadenopathy', 'nondisplaced', 'pneumothorax', 'hemothorax', 'Fleischner'],
    checks: { ribs: R.ribs, nodule: R.nodule, size: R.size, spic: R.spic, node: R.node, concern: R.concern, plan: R.plan, vagueRec: R.vagueRec, owner: R.owner,
      noduleFirst: (all, ls) => ls.length > 0 && R.nodule.test(ls[0]) && !R.ribs.test(ls[0]) },
    answered: (a) => (a.ribs ? 'Your impression answers the rib question. ' : '') + (a.plan ? 'It names a next step for the nodule.' : 'It doesn\u2019t name a next step for the nodule yet.'),
    notes: (a, h) => {
      const out = [];
      if (!a.size || !a.spic) {
        const parts = [];
        if (!a.size) parts.push('the size (15 mm)');
        if (!a.spic) parts.push('the spiculated edges');
        out.push({ key: 'detail', pattern: 'Buried finding', readers: ['Primary care', 'ED doctor'], f: ['f2'], re: [h.sentence(R.nodule)],
          notice: h.cap(h.list(parts)) + (parts.length > 1 ? ' are' : ' is') + ' in your findings but not your impression.',
          ask: 'Would the next reader know this nodule is worrying, from the impression alone?' });
      }
      if (!a.concern) out.push({ key: 'concern', pattern: 'Missing level of concern', readers: ['Primary care', 'Patient'], f: ['f2', 'f3'], re: [h.sentence(R.nodule)],
        notice: 'Your impression names the nodule but not how likely it is to be cancer, in a heavy smoker with a spiculated nodule.',
        ask: 'How worried are you, and does your impression say so in words a primary care doctor will act on?' });
      if (!a.node) out.push({ key: 'node', pattern: 'Findings and impression don\u2019t match', readers: ['Primary care'], f: ['f3'], re: [],
        notice: 'The enlarged paratracheal lymph node is in your findings, not your impression.',
        ask: 'What does that node change about the next step?' });
      if (!a.plan) out.push({ key: 'plan', pattern: 'Missing recommendation', readers: ['Primary care', 'ED doctor'], f: [], re: a.vagueRec ? [R.vagueRec] : [],
        notice: a.vagueRec ? '\u201c' + h.cap(a.all.match(R.vagueRec)[0]) + '\u201d doesn\u2019t name a test, a time frame, or who orders it.' : 'Your impression doesn\u2019t name a next test or a time frame for the nodule.',
        ask: 'What should happen next, by when, and who orders it?' });
      if (!a.owner) out.push({ key: 'owner', pattern: 'No owner named', readers: ['ED doctor', 'Primary care'], f: [], re: [],
        notice: 'The ED ordered this for rib pain and may discharge the patient tonight. Your impression doesn\u2019t say who you told about the nodule, or who will follow it up.',
        ask: 'Who will make sure this nodule gets worked up, and how will they know it\u2019s theirs?' });
      if (a.jargon.length) out.push(h.jargonNote(a));
      return out;
    },
    working: (a) => {
      const w = [];
      if (a.ribs) w.push('You answered the question the ED asked about the ribs.');
      if (a.size && a.spic) w.push('You gave the nodule\u2019s size and the feature that makes it worrying.');
      if (a.concern) w.push('You said how worried you are.');
      if (a.node) w.push('You connected the enlarged node to the nodule.');
      if (a.plan) w.push('You named a next test.');
      if (a.owner) w.push('Your report shows who knows about the nodule.');
      w.push('Your findings include the negatives the ED needs: no pneumothorax, hemothorax or contusion.');
      return w;
    },
    lenses: (a, h) => {
      const row = h.row;
      return {
        ord: { tab: 'ED doctor', who: 'Ordering ED physician',
          question: 'Broken ribs or lung injury? Can I discharge tonight?',
          takeaway: (a.ribs ? 'Two broken ribs, no lung injury: I can discharge. ' : 'I can\u2019t tell about the ribs. ') + (a.plan && a.owner ? 'The nodule has a plan and an owner.' : 'There\u2019s a nodule, but I\u2019m not sure whose job it is.'),
          rows: [
            row('Are the ribs broken?', a.ribs ? 'clear' : 'buried', a.ribs ? 'Yes, in the impression.' : 'Only in the findings.', ['f1'], [R.ribs]),
            row('Anything I must act on before discharge?', a.plan && a.concern ? 'clear' : (a.nodule ? 'unclear' : 'missing'), a.plan && a.concern ? 'The impression says the nodule is worrying and names the next test.' : (a.nodule ? 'A nodule is named, but not how worrying or what to do.' : 'The nodule isn\u2019t in the impression.'), ['f2'], [h.sentence(R.nodule)]),
            row('Who follows up the nodule?', a.owner ? 'clear' : 'missing', a.owner ? 'The report says who was told.' : 'The report doesn\u2019t say.', [], [R.owner])
          ],
          next: a.plan && a.owner ? 'Tells the patient about the nodule and books the clinic before discharge.' : 'Discharges with rib pain advice. The nodule may not come up again.',
          patterns: [!a.plan ? 'Missing recommendation' : '', !a.owner ? 'No owner named' : ''].filter(Boolean),
          open: [!a.plan ? 'What to do about the nodule' : '', !a.owner ? 'Who follows it up' : ''].filter(Boolean) },
        sec: { tab: 'Primary care', who: 'Primary care doctor, copied on the report',
          question: 'How worried should I be about this nodule, and what do I order?',
          takeaway: (a.concern ? 'This could be lung cancer. ' : 'A nodule, but I don\u2019t know how worried to be. ') + (a.plan ? 'I know what to order next.' : 'I\u2019ll have to look up the guidelines myself.'),
          rows: [
            row('How worried should I be?', a.concern ? 'clear' : 'missing', a.concern ? 'The impression says how suspicious it is.' : 'The impression doesn\u2019t say.', ['f2'], [R.concern]),
            row('How big, and what does it look like?', a.size && a.spic ? 'clear' : 'buried', a.size && a.spic ? '15 mm and spiculated, in the impression.' : '15 mm and spiculated, in the findings only.', ['f2'], [R.size, R.spic]),
            row('Is the lymph node part of this?', a.node ? 'clear' : 'buried', a.node ? 'The impression ties them together.' : 'The node is in the findings only.', ['f3'], [R.node]),
            row('What test, and by when?', a.plan ? 'clear' : (a.vagueRec ? 'unclear' : 'missing'), a.plan ? 'The impression names it.' : (a.vagueRec ? '\u201cAs clinically indicated\u201d leaves it to me.' : 'Not in the impression.'), [], a.vagueRec ? [R.vagueRec] : [R.plan])
          ],
          next: a.concern && a.plan ? 'Orders the PET/CT and refers to the nodule clinic the same week.' : 'Orders a repeat CT in some months, unsure if that is soon enough.',
          patterns: [!a.concern ? 'Missing level of concern' : '', !a.plan ? 'Missing recommendation' : '', !a.size || !a.spic ? 'Buried finding' : ''].filter(Boolean),
          open: [!a.concern ? 'How worried to be' : '', !a.plan ? 'What to order' : ''].filter(Boolean) },
        pt: { tab: 'Patient', who: 'Patient, reading it in the portal after discharge',
          question: 'Are my ribs broken? What is this spot on my lung?',
          takeaway: (a.ribs ? 'Two broken ribs. ' : '') + (a.concern ? 'The spot might be cancer, and I need more tests. Hard to read, but clear. ' : 'There\u2019s a spot on my lung, and nobody has said what it means. ') + (a.jargon.length ? 'I\u2019d have to look up ' + a.jargon.length + (a.jargon.length > 1 ? ' words.' : ' word.') : ''),
          rows: [
            row('Are my ribs broken?', a.ribs ? 'clear' : 'missing', a.ribs ? 'Yes, plainly stated.' : 'Not in the impression.', [], [R.ribs]),
            row('What is the spot on my lung?', a.concern ? 'clear' : 'unclear', a.concern ? 'The impression says what it might be.' : 'A nodule, with no word on what it means.', ['f2'], [h.sentence(R.nodule)]),
            h.jargonRow(a),
            row('What happens next for me?', a.plan ? 'clear' : 'missing', a.plan ? 'The impression names the next test.' : 'Nothing says what comes next.', [], [R.plan, R.vagueRec])
          ],
          next: a.plan ? 'Calls primary care to book the scan the report names.' : 'Worries, searches \u201clung nodule\u201d, and isn\u2019t sure who to call.',
          patterns: [a.jargon.length ? 'Jargon' : '', !a.concern ? 'Missing level of concern' : ''].filter(Boolean),
          open: [!a.concern ? 'What the spot means' : '', !a.plan ? 'What happens next' : '', a.jargon.length ? 'What the words mean' : ''].filter(Boolean) }
      };
    },
    diffs: (a, h) => {
      const d = [];
      if (!a.concern) d.push({ k: 'sub', title: 'How worried to be', re: [h.sentence(R.nodule)], att: ['a2a'], readers: ['Primary care', 'Patient'],
        note: 'Your attending says it is suspicious for lung cancer. Saying so is what gets it worked up quickly.' });
      if (!a.node) d.push({ k: 'sub', title: 'The lymph node', re: [], att: ['a2a'], readers: ['Primary care'],
        note: 'Your attending puts the node in the same sentence as the nodule, because together they point to cancer that may have spread.' });
      if (!a.plan) d.push({ k: 'sub', title: 'A named next step', re: a.vagueRec ? [R.vagueRec] : [], att: ['a2b'], readers: ['Primary care', 'ED doctor'],
        note: 'Your attending names the test and where to send the patient, so nobody has to look it up.' });
      if (!a.owner) d.push({ k: 'sub', title: 'Who owns the follow-up', re: [], att: ['a3'], readers: ['ED doctor', 'Primary care'],
        note: 'Your attending told the ED before discharge and copied primary care. Incidental findings get lost without an owner.' });
      d.push({ k: 'var', title: 'Which finding comes first', re: a.noduleFirst ? [h.sentence(R.nodule)] : [], att: ['a1'], readers: ['ED doctor'],
        note: a.noduleFirst ? 'You lead with the nodule; your attending answers the rib question first. Some lead with the most serious finding instead. Ask yours why.' : 'You and your attending both answer the rib question first. Some lead with the most serious finding instead. Ask yours which they prefer.' });
      d.push({ k: 'sty', title: 'Wording and order', re: [], att: ['a1'], readers: [],
        note: 'Listing each negative or grouping them is house style, not a gap.' });
      return d;
    }
  };
})());
