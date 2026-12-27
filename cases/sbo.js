// Case 3. The image is real and openly licensed; the history, findings and reports are written for teaching.
(window.CASES = window.CASES || []).push((() => {
  const R = {
    called: /(small[- ]bowel obstruction|\bSBO\b|bowel obstruction)/i,
    versus: /\b(versus|vs\.?|or)\s+(?:an?\s+)?(?:adynamic\s+|paralytic\s+)?ileus\b/i,
    transition: /(transition|change in (?:bowel )?caliber|caliber change|right lower quadrant|\bRLQ\b|point of obstruction|narrow\w*)/i,
    cause: /(adhesi\w*|\bband\b)/i,
    cantExclude: /(ischemi\w*|strangulat\w*|closed[- ]loop)[^.]*(cannot|can\u2019t|can't|not) (?:be )?(?:excluded|exclude|ruled out)|(cannot|can\u2019t|can't) (?:exclude|rule out)[^.]*(ischemi|strangulat|closed[- ]loop)/i,
    ischemiaNo: /(\bno\b|without|absent)[^.]*(ischemi|closed[- ]loop|strangulat|pneumatosis)|normal(?:ly)? enhanc/i,
    ischemiaSentence: /[^.]*(ischemi|closed[- ]loop|strangulat|pneumatosis|enhanc)[^.]*\.?/i,
    grade: /(high[- ]grade|complete|partial|low[- ]grade|collapsed|decompressed)/i
  };
  return {
    id: 'sbo',
    title: 'Small bowel obstruction',
    modality: 'CT abdomen and pelvis',
    skill: 'Commit to what you see: where, why, and whether the bowel is at risk.',
    exam: 'CT abdomen and pelvis with IV contrast',
    orderedBy: 'Emergency department, with general surgery consulted',
    copiedTo: 'General surgery',
    indication: '75-year-old man with prior open abdominal surgery. Vomiting and abdominal distension for 2 days. No flatus since yesterday.',
    comparison: 'None.',
    prior: 'No prior abdominal imaging.',
    portal: "The report goes to the patient's portal when it's signed.",
    image: {
      src: 'images/sbo.jpg', w: 1170, h: 813,
      alt: 'Three CT images of the abdomen, two axial and one coronal, showing markedly dilated fluid-filled small bowel loops in the upper abdomen and collapsed bowel lower down.',
      caption: 'Axial and coronal CT with IV contrast, portal venous phase.',
      credit: 'Hellerhoff, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Bridenileus_mit_Hungerdarm_75M_-_CT_axial_und_coronar_KM_pv_-_001.jpg',
      license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: 'cropped'
    },
    firstReaders: [['ord', 'ED doctor'], ['sec', 'Surgeon'], ['hosp', 'Hospitalist'], ['gi', 'Gastroenterologist'], ['pt', 'Patient']],
    findings: [
      { id: 'f1', text: 'Fluid-filled small bowel loops in the upper and mid abdomen are dilated to 4.2 cm.' },
      { id: 'f2', text: 'There is an abrupt change in caliber in the right lower quadrant, beyond which the distal small bowel and colon are collapsed. No mass or hernia at this point; the appearance suggests an adhesive band.' },
      { id: 'f3', text: 'No closed loop configuration. The bowel wall enhances normally, with no wall thickening, pneumatosis or portal venous gas.' },
      { id: 'f4', text: 'Small amount of free fluid in the pelvis. No free air.' },
      { id: 'f5', text: 'Postsurgical changes of the anterior abdominal wall.' }
    ],
    sampleDraft: '1. Dilated small bowel loops, which may represent small bowel obstruction versus ileus.\n2. Ischemia cannot be excluded.',
    appQuestion: 'Is it a bowel obstruction? If so, where and why, and are there signs the bowel is at risk, so the surgeon operates tonight rather than trying a tube first?',
    appSecond: 'Second reader: the surgeon, who decides between the operating room and a trial of a nasogastric tube.',
    attending: [
      [['a1a', 'High-grade adhesive small bowel obstruction'], ['a1b', ' with a transition point in the right lower quadrant. Distal small bowel and colon are collapsed.']],
      [['a2a', 'No closed loop or CT signs of ischemia'], ['a2b', ': normal wall enhancement, no pneumatosis or portal venous gas.']],
      [['a3', 'No free air.']]
    ],
    jargon: ['ileus', 'transition point', 'decompressed', 'pneumatosis', 'air-fluid levels', 'portal venous gas', 'caliber'],
    checks: { called: R.called, versus: R.versus, transition: R.transition, cause: R.cause, cantExclude: R.cantExclude, grade: R.grade,
      ischemiaNo: (all) => R.ischemiaNo.test(all) && !R.cantExclude.test(all),
      // A hedge on the diagnosis itself, not on the ischemia sentence (that has its own note).
      dxHedge: (all, ls) => ls.some((l) => (/(may represent|could represent|possibly|questionable|suspicious|concerning)/i.test(l) || R.versus.test(l)) && !/ischemi|strangulat|closed[- ]loop/i.test(l)),
      leads: (all, ls) => ls.length > 0 && R.called.test(ls[0]) },
    answered: (a) => (a.called && !a.dxHedge ? 'Your impression calls it an obstruction. ' : 'Your impression doesn\u2019t commit to an obstruction yet. ') + (a.ischemiaNo ? 'It says whether the bowel is at risk.' : 'It doesn\u2019t settle whether the bowel is at risk.'),
    notes: (a, h) => {
      const out = [];
      if (a.dxHedge || !a.called) out.push({ key: 'commit', pattern: 'Hedging', readers: ['Surgeon', 'ED doctor'], f: ['f2'], re: [/(may represent|could represent|possibly|questionable)/i, R.versus],
        notice: a.called ? 'Your impression offers obstruction or ileus. Your findings describe an abrupt caliber change with collapsed bowel beyond it.' : 'Your impression doesn\u2019t say whether this is an obstruction, though your findings describe an abrupt caliber change with collapsed bowel beyond it.',
        ask: 'What did you see that points one way, and does your impression commit to it?' });
      if (!a.transition || !a.cause) {
        const parts = [];
        if (!a.transition) parts.push('where the bowel narrows');
        if (!a.cause) parts.push('the likely cause');
        out.push({ key: 'where', pattern: 'Buried finding', readers: ['Surgeon'], f: ['f2'], re: [h.sentence(R.called)],
          notice: h.cap(h.list(parts)) + (parts.length > 1 ? ' are' : ' is') + ' in your findings but not your impression.',
          ask: 'If the surgeon read only your impression, would they know where to look and what they\u2019d find?' });
      }
      if (!a.ischemiaNo) out.push({ key: 'risk', pattern: a.cantExclude ? 'Findings and impression don\u2019t match' : 'Missing answer', readers: ['Surgeon', 'ED doctor'], f: ['f3'], re: a.cantExclude ? [R.ischemiaSentence] : [],
        notice: a.cantExclude ? 'Your findings describe normal wall enhancement and no closed loop, pneumatosis or portal venous gas. Your impression says ischemia can\u2019t be excluded.' : 'Your impression doesn\u2019t say whether there are signs of a closed loop or of bowel losing its blood supply.',
        ask: 'From what you saw, does the surgeon need to operate tonight? What would they do with \u201ccannot be excluded\u201d?' });
      if (a.jargon.length) out.push(h.jargonNote(a));
      return out;
    },
    working: (a) => {
      const w = [];
      if (a.called && !a.dxHedge) w.push('You called it a small bowel obstruction.');
      if (a.transition) w.push('You said where the bowel narrows.');
      if (a.cause) w.push('You named the likely cause.');
      if (a.ischemiaNo) w.push('You told the surgeon the bowel shows no signs of being at risk.');
      if (a.grade) w.push('You described how complete the obstruction looks.');
      if (a.leads) w.push('Your impression leads with the most important finding.');
      w.push('Your findings include the negatives a surgeon looks for: no closed loop, no pneumatosis, no free air.');
      return w;
    },
    lenses: (a, h) => {
      const row = h.row;
      const risk = a.ischemiaNo ? 'clear' : (a.cantExclude ? 'unclear' : 'missing');
      return {
        ord: { tab: 'ED doctor', who: 'Ordering ED physician',
          question: 'Is it an obstruction, and how urgently do I need surgery here?',
          takeaway: (a.called && !a.dxHedge ? 'It\u2019s an obstruction. ' : 'Obstruction or ileus, I\u2019m not sure which. ') + (a.ischemiaNo ? 'No sign the bowel is at risk.' : 'I can\u2019t tell if the bowel is at risk, so I\u2019ll call surgery urgently to be safe.'),
          rows: [
            row('Is it an obstruction?', a.called && !a.dxHedge ? 'clear' : (a.called ? 'unclear' : 'missing'), a.called && !a.dxHedge ? 'Yes, plainly stated.' : (a.called ? 'Offered alongside ileus, so I can\u2019t tell which.' : 'The impression doesn\u2019t say.'), ['f2'], [R.called, R.versus]),
            row('Is the bowel at risk?', risk, a.ischemiaNo ? 'No closed loop or ischemia, in the impression.' : (a.cantExclude ? '\u201cCannot be excluded\u201d reads as maybe.' : 'The impression doesn\u2019t say.'), ['f3'], a.cantExclude ? [R.ischemiaSentence] : [R.ischemiaNo]),
            row('Do I place a nasogastric tube now?', a.called && !a.dxHedge ? 'clear' : 'unclear', a.called && !a.dxHedge ? 'An obstruction means yes.' : 'It depends on obstruction or ileus.', [], [R.called])
          ],
          next: a.called && !a.dxHedge && a.ischemiaNo ? 'Places a nasogastric tube and calls surgery for a planned review.' : 'Pages surgery urgently and orders more tests while waiting.',
          patterns: [a.dxHedge || !a.called ? 'Hedging' : '', !a.ischemiaNo ? (a.cantExclude ? 'Findings and impression don\u2019t match' : 'Missing answer') : ''].filter(Boolean),
          open: [a.dxHedge || !a.called ? 'Obstruction or not' : '', !a.ischemiaNo ? 'Whether the bowel is at risk' : ''].filter(Boolean) },
        sec: { tab: 'Surgeon', who: 'General surgeon, consulted',
          question: 'Where is it, what\u2019s causing it, and do I operate tonight?',
          takeaway: (a.transition && a.cause ? 'Adhesive band in the right lower quadrant. ' : 'I don\u2019t know where or why from the impression. ') + (a.ischemiaNo ? 'No signs of ischemia, so a tube first is reasonable.' : 'With ischemia not excluded, I\u2019ll look at the images myself before deciding.'),
          rows: [
            row('Where does the bowel narrow?', a.transition ? 'clear' : 'buried', a.transition ? 'Right lower quadrant, in the impression.' : 'Right lower quadrant, in the findings only.', ['f2'], [R.transition]),
            row('What\u2019s causing it?', a.cause ? 'clear' : 'buried', a.cause ? 'An adhesive band, in the impression.' : 'Adhesive band, in the findings only.', ['f2'], [R.cause]),
            row('Closed loop or ischemia?', risk, a.ischemiaNo ? 'No, in the impression.' : (a.cantExclude ? 'The findings say no signs; the impression says it can\u2019t be excluded.' : 'Not answered in the impression.'), ['f3'], a.cantExclude ? [R.ischemiaSentence] : [R.ischemiaNo]),
            row('How complete is it?', a.grade ? 'clear' : 'buried', a.grade ? 'The impression describes it.' : 'Collapsed colon beyond the narrowing, in the findings only.', ['f2'], [R.grade])
          ],
          next: a.transition && a.cause && a.ischemiaNo ? 'Starts a trial of a nasogastric tube with close review.' : 'Comes down to the reading room to see the images before deciding.',
          patterns: [!a.transition || !a.cause ? 'Buried finding' : '', !a.ischemiaNo ? (a.cantExclude ? 'Findings and impression don\u2019t match' : 'Missing answer') : ''].filter(Boolean),
          open: [!a.transition ? 'Where' : '', !a.cause ? 'Why' : '', !a.ischemiaNo ? 'Whether to operate tonight' : ''].filter(Boolean) },
        pt: { tab: 'Patient', who: 'Patient, reading it in the portal',
          question: 'What\u2019s wrong with my bowel? Do I need an operation?',
          takeaway: (a.called ? 'My bowel is blocked. ' : 'Something is wrong with my bowel. ') + (a.cantExclude ? '\u201cIschemia cannot be excluded\u201d sounds like it could be dying. ' : '') + (a.jargon.length ? 'I\u2019d have to look up ' + a.jargon.length + (a.jargon.length > 1 ? ' words.' : ' word.') : ''),
          rows: [
            row('What\u2019s wrong?', a.called && !a.dxHedge ? 'clear' : 'unclear', a.called && !a.dxHedge ? 'A blocked bowel, plainly stated.' : 'Two possible answers, and I don\u2019t know either word.', [], [R.called, R.versus]),
            row('Is it dangerous right now?', a.ischemiaNo ? 'clear' : 'unclear', a.ischemiaNo ? 'The impression says there are no signs of damage.' : 'The impression sounds like it might be.', ['f3'], a.cantExclude ? [R.ischemiaSentence] : [R.ischemiaNo]),
            h.jargonRow(a)
          ],
          next: a.cantExclude ? 'Asks the nurse, frightened, whether the bowel is dying.' : 'Waits for the surgeon with a rough idea of what\u2019s happening.',
          patterns: [a.jargon.length ? 'Jargon' : '', a.dxHedge ? 'Hedging' : ''].filter(Boolean),
          open: [!a.ischemiaNo ? 'Whether it is dangerous' : '', a.jargon.length ? 'What the words mean' : ''].filter(Boolean) }
      };
    },
    diffs: (a, h) => {
      const d = [];
      if (a.dxHedge || !a.called) d.push({ k: 'sub', title: 'Obstruction or ileus', re: [R.versus, /(may represent|could represent|possibly)/i], att: ['a1a'], readers: ['Surgeon', 'ED doctor'],
        note: 'Your attending calls it an obstruction. A caliber change with collapsed bowel beyond it is what lets them commit.' });
      if (!a.transition || !a.cause) d.push({ k: 'sub', title: 'Where and why', re: [h.sentence(R.called)], att: ['a1a', 'a1b'], readers: ['Surgeon'],
        note: 'Your attending names the cause and the transition point. The surgeon plans the operation, or the wait, around both.' });
      if (!a.ischemiaNo) d.push({ k: 'sub', title: 'Is the bowel at risk', re: a.cantExclude ? [R.ischemiaSentence] : [], att: ['a2a', 'a2b'], readers: ['Surgeon', 'Patient'],
        note: 'Your attending says there are no signs of ischemia and lists what they looked for. A clear no lets the surgeon try a tube first.' });
      if (a.recGood) d.push({ k: 'var', title: 'Recommending a next step', re: [h.RE.recSentence], att: [], readers: ['Surgeon'],
        note: 'You suggested a next step. Surgery is already consulted, so your attending left it out. Practice varies; ask yours.' });
      d.push({ k: 'sty', title: 'Wording and order', re: [], att: ['a3'], readers: [],
        note: '\u201cHigh-grade\u201d against \u201ccomplete\u201d, or where \u201cno free air\u201d sits, is house style, not a gap.' });
      return d;
    }
  };
})());
