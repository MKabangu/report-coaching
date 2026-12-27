// Case 1. The image is real and openly licensed; the history, findings and reports are written for teaching.
(window.CASES = window.CASES || []).push((() => {
  const R = {
    lesion: /\b(lesions?|metastas[ie]s|metastatic|mets|foci|disease)\b/i,
    count: /(\b(?:more than|over|at least|greater than|>)\s*(?:\d+|twenty)\b|\b(?:\d{1,3}|twenty|thirty)\+?\s+(?:or more\s+)?(?:new\s+|enhancing\s+|brain\s+|small\s+|punctate\s+|intracranial\s+)*(?:lesions?|metastas[ie]s|mets|foci)\b)/i,
    vague: /\b(numerous|multiple|several|innumerable|countless|many|myriad)\b/i,
    size: /\b(7\s*mm|0\.7\s*cm)\b/i,
    change: /(up from|from (?:2|two)\b|previously|prior|progress|increas|grown|grew|enlarg|larger|new since|more than before)/i,
    urgent: /(mass effect|midline shift|herniation|hemorrhage|haemorrhage|bleed|edema|oedema|swelling)/i,
    lepto: /leptomening/i,
    newWord: /\bnew\b|progress|increas/i
  };
  return {
    id: 'brain-mets',
    title: 'Brain metastases, restaging',
    modality: 'MRI brain',
    skill: 'Numbers over adjectives: count, size and change since the last scan.',
    exam: 'MRI brain with and without contrast',
    orderedBy: 'Thoracic oncology clinic',
    copiedTo: 'Primary care doctor',
    indication: '58-year-old with lung cancer on targeted therapy. Restaging. New headaches.',
    comparison: 'MRI brain, 3 months prior.',
    prior: 'MRI brain 3 months ago: two small metastases, right frontal 4 mm and left occipital 3 mm, followed on targeted therapy.',
    portal: "The report goes to the patient's portal when it's signed.",
    image: {
      src: 'images/brain-mets.jpg', w: 468, h: 516,
      alt: 'Axial contrast-enhanced T1-weighted MRI of the brain with many small bright enhancing dots scattered through both hemispheres.',
      caption: 'Axial T1-weighted MRI with contrast.',
      credit: 'Hellerhoff, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:BC_-_Hirnmetastasen_MRT_T1KM_ax.jpg',
      license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', changes: 'cropped'
    },
    firstReaders: [['ord', 'Oncologist'], ['sec', 'Primary care'], ['ed', 'ED doctor'], ['surg', 'Neurosurgeon'], ['pt', 'Patient']],
    findings: [
      { id: 'f1', text: 'More than 20 enhancing lesions are scattered through both cerebral hemispheres, at the gray-white junction and in the deep gray matter. Nearly all are new since the prior MRI.' },
      { id: 'f2', text: 'The largest measures 7 mm in the right parietal lobe. Most measure 2 to 4 mm.' },
      { id: 'f3', text: 'The two previously seen lesions have grown: right frontal 6 mm, from 4 mm, and left occipital 5 mm, from 3 mm.' },
      { id: 'f4', text: 'Minimal surrounding edema. No mass effect or midline shift.' },
      { id: 'f5', text: 'No intracranial hemorrhage. Ventricles are normal in size.' },
      { id: 'f6', text: 'No abnormal leptomeningeal enhancement.' }
    ],
    sampleDraft: '1. Numerous enhancing lesions, concerning for metastatic disease.\n2. Clinical correlation recommended.',
    appQuestion: 'Has the brain disease progressed on targeted therapy? If so, about how many lesions, how big, and is targeted radiation still an option?',
    appSecond: "Second reader: the primary care doctor, who'll want to know if the new headaches need anything urgent.",
    attending: [
      [['a1a', 'Progression of brain metastases'], ['a1b', ': more than 20 enhancing lesions in both cerebral hemispheres, up from 2 on the MRI 3 months ago'], ['a1c', ', largest 7 mm in the right parietal lobe.']],
      [['a2a', 'The two known lesions have grown'], ['a2b', ', now 6 mm and 5 mm.']],
      [['a3', 'No mass effect, hemorrhage or leptomeningeal enhancement.']]
    ],
    jargon: ['enhancing', 'metastatic', 'foci', 'punctate', 'leptomeningeal', 'parenchymal', 'gray-white junction', 'vasogenic'],
    checks: { count: R.count, vague: R.vague, size: R.size, comparison: R.change, urgent: R.urgent, lepto: R.lepto, newWord: R.newWord,
      leads: (all, ls) => ls.length > 0 && R.lesion.test(ls[0]) },
    answered: (a) => (a.newWord ? 'Your impression says the disease has progressed. ' : '') + (a.count ? 'It gives a count.' : 'There\u2019s no count in the impression yet.'),
    notes: (a, h) => {
      const out = [];
      if (!a.count || !a.size) {
        const parts = [];
        if (!a.count) parts.push('how many lesions there are');
        if (!a.size) parts.push('the largest size');
        out.push({ key: 'number', pattern: a.vague ? 'Vague number' : 'Buried finding', readers: ['Oncologist'], f: ['f1', 'f2'], re: [a.vague ? R.vague : h.sentence(R.lesion)],
          notice: (a.vague ? '\u201c' + a.all.match(R.vague)[0] + '\u201d could mean 8 or 80. ' : '') + 'Your findings give ' + h.list(parts) + '; your impression doesn\u2019t.',
          ask: 'Could the oncologist choose between targeted radiation and whole-brain treatment from your impression alone?' });
      }
      if (!a.comparison) out.push({ key: 'compare', pattern: 'Missing comparison', readers: ['Oncologist'], f: ['f1', 'f3'], re: [],
        notice: 'There were two lesions on the MRI 3 months ago. Your impression doesn\u2019t say how this compares.',
        ask: 'Is this new disease, growth of what was there, or both, and how would the oncologist know?' });
      if (a.hedge) out.push(h.hedgeNote(a, ['Patient', 'Primary care'], 'many new enhancing lesions in a patient with known lung cancer'));
      if (!a.urgent) out.push({ key: 'urgent', pattern: 'Findings and impression don\u2019t match', readers: ['Primary care', 'Oncologist'], f: ['f4', 'f5'], re: [],
        notice: 'No mass effect and no hemorrhage are in your findings. Neither reaches your impression, though the patient has new headaches.',
        ask: 'Does your impression tell the reader whether this is urgent?' });
      if (!a.recGood) out.push(h.recNote(a, ['Primary care', 'Patient']));
      if (a.jargon.length) out.push(h.jargonNote(a));
      return out;
    },
    working: (a) => {
      const w = [];
      if (a.newWord) w.push('You said the disease is new or progressing.');
      if (a.count && a.size) w.push('Your impression gives a count and the largest size.');
      if (a.comparison) w.push('You compared it with the prior MRI.');
      if (a.urgent) w.push('You told the reader whether anything is urgent.');
      if (a.recGood) w.push('You named a next step.');
      if (!a.hedge && a.ls.length) w.push('Your wording states what you see without hedging.');
      if (a.leads) w.push('Your impression leads with the most important finding.');
      w.push('Your findings include the key negatives: no mass effect, no hemorrhage, no leptomeningeal enhancement.');
      return w;
    },
    lenses: (a, h) => {
      const row = h.row;
      const miss = [];
      if (!a.count) miss.push('how many lesions');
      if (!a.size) miss.push('how big the largest is');
      if (!a.comparison) miss.push('how this compares with 3 months ago');
      return {
        ord: { tab: 'Oncologist', who: 'Ordering oncologist',
          question: 'Has the brain disease progressed, and is targeted radiation still an option?',
          takeaway: (a.newWord ? 'The brain disease has progressed. ' : 'I can\u2019t tell from the impression whether this is worse. ') + (miss.length ? 'From the impression alone I can\u2019t tell ' + h.list(miss) + '.' : 'I have what I need to plan treatment.'),
          rows: [
            row('Is it worse than 3 months ago?', a.comparison ? 'clear' : 'buried', a.comparison ? 'Yes, the impression compares it.' : 'The findings say nearly all are new; the impression doesn\u2019t.', ['f1', 'f3'], [R.change]),
            row('About how many lesions?', a.count ? 'clear' : (a.vague ? 'unclear' : 'buried'), a.count ? 'The impression gives a number.' : (a.vague ? 'An adjective stands where a number would decide the treatment.' : 'More than 20, stated only in the findings.'), ['f1'], [a.vague ? R.vague : R.count]),
            row('How big is the largest?', a.size ? 'clear' : 'buried', a.size ? '7 mm, in the impression.' : '7 mm right parietal, stated only in the findings.', ['f2'], [R.size]),
            row('Any mass effect or bleeding that changes timing?', a.urgent ? 'clear' : 'buried', a.urgent ? 'The impression covers it.' : 'No mass effect and no hemorrhage, both in the findings only.', ['f4', 'f5'], [R.urgent])
          ],
          next: miss.length ? 'Calls the reading room for a count and sizes before tumor board.' : 'Takes the report straight to tumor board.',
          patterns: [!a.count || !a.size ? (a.vague ? 'Vague number' : 'Buried finding') : '', !a.comparison ? 'Missing comparison' : ''].filter(Boolean),
          open: [!a.count ? 'How many lesions' : '', !a.size ? 'Size of the largest' : '', !a.comparison ? 'Change since the prior MRI' : ''].filter(Boolean) },
        sec: { tab: 'Primary care', who: 'Primary care doctor, copied on the report',
          question: 'Is anything urgent today, and what should I do with this?',
          takeaway: (a.newWord ? 'The cancer has spread further in the brain. ' : 'Something is in the brain, but I\u2019m not sure what changed. ') + (a.urgent ? 'Nothing sounds urgent. ' : 'I\u2019m not sure whether the headaches mean an ED visit. ') + (a.recGood ? 'I know what should happen next.' : ''),
          rows: [
            row('Does this need the ED today?', a.urgent ? 'clear' : 'buried', a.urgent ? 'The impression says whether there is mass effect or bleeding.' : 'No mass effect and no bleeding is reassuring, but it sits in the findings.', ['f4', 'f5'], [R.urgent]),
            row('What should happen next, and who acts?', a.recGood ? 'clear' : 'missing', a.recGood ? 'The impression names a next step.' : (a.cc ? '\u201cClinical correlation recommended\u201d doesn\u2019t say who should act or how soon.' : 'The impression doesn\u2019t say.'), [], [h.RE.recSentence, h.RE.cc]),
            row('Is this new compared with before?', a.comparison ? 'clear' : 'buried', a.comparison ? 'Yes, the impression compares it.' : 'Only the findings say so.', ['f1'], [R.change])
          ],
          next: a.urgent && a.recGood ? 'Leaves treatment to oncology and tells the patient what to expect.' : 'Messages oncology, and may send the patient to the ED to be safe.',
          patterns: [!a.recGood ? 'Missing recommendation' : '', !a.urgent ? 'Findings and impression don\u2019t match' : ''].filter(Boolean),
          open: [!a.urgent ? 'Whether this is urgent' : '', !a.recGood ? 'What to do next and who does it' : ''].filter(Boolean) },
        pt: { tab: 'Patient', who: 'Patient, reading it in the portal',
          question: 'Is my cancer worse? Am I in danger right now?',
          takeaway: (a.newWord ? 'There are more spots in my brain. ' : 'I\u2019m not sure what changed. ') + (a.hedge ? '\u201c' + h.cap(a.hedge) + '\u201d sounds frightening but unsure. ' : '') + (a.jargon.length ? 'I\u2019d have to look up ' + a.jargon.length + (a.jargon.length > 1 ? ' words.' : ' word.') : ''),
          rows: [
            row('Is it worse?', a.hedge ? 'unclear' : (a.newWord ? 'clear' : 'missing'), a.hedge ? '\u201c' + a.hedge + '\u201d reads as maybe.' : (a.newWord ? 'Yes, plainly stated.' : 'The impression doesn\u2019t say.'), [], [h.RE.hedge, R.newWord]),
            row('Am I in danger right now?', a.urgent ? 'clear' : 'buried', a.urgent ? 'The impression covers it.' : 'The reassuring part is in the findings, in technical words.', ['f4', 'f5'], [R.urgent]),
            h.jargonRow(a),
            row('What happens next for me?', a.recGood ? 'clear' : 'missing', a.recGood ? 'The impression names a next step.' : 'Nothing in the report says what comes next.', [], [h.RE.recSentence, h.RE.cc])
          ],
          next: a.jargon.length || a.hedge ? 'Searches the words online and calls the clinic, maybe before the oncologist has called.' : 'Waits for the oncologist\u2019s call with a clearer sense of what it means.',
          patterns: [a.jargon.length ? 'Jargon' : '', a.hedge ? 'Hedging' : ''].filter(Boolean),
          open: [!a.urgent ? 'Whether it is dangerous now' : '', a.jargon.length ? 'What the words mean' : '', !a.recGood ? 'What happens next' : ''].filter(Boolean) }
      };
    },
    diffs: (a, h) => {
      const d = [];
      if (a.hedge) d.push({ k: 'sub', title: 'How certain', re: [h.RE.hedge], att: ['a1a'], readers: ['Patient', 'Primary care'],
        note: 'You wrote \u201c' + a.hedge + '\u201d. Your attending calls it progression of metastases. Worth asking when imaging alone is enough to say it.' });
      if (!a.count) d.push({ k: 'sub', title: 'A number, not an adjective', re: [a.vague ? R.vague : h.sentence(R.lesion)], att: ['a1b'], readers: ['Oncologist'],
        note: 'Your attending gives an approximate count. Whether targeted radiation is still possible can turn on it.' });
      if (!a.comparison) d.push({ k: 'sub', title: 'Change since the last scan', re: [], att: ['a1b', 'a2a'], readers: ['Oncologist'],
        note: 'Your attending says how many there were before and that the known lesions grew. That is what makes it progression on treatment.' });
      if (!a.size) d.push({ k: 'sub', title: 'The largest size', re: [], att: ['a1c'], readers: ['Oncologist'],
        note: 'Your attending names the largest lesion and where it is.' });
      if (!a.urgent) d.push({ k: 'sub', title: 'Reassurance that matters', re: [], att: ['a3'], readers: ['Primary care', 'Patient'],
        note: 'Your attending says there is no mass effect or bleeding. With new headaches, that tells the reader whether to act today.' });
      if (a.recGood) d.push({ k: 'var', title: 'Recommending a next step', re: [h.RE.recSentence], att: [], readers: ['Primary care', 'Oncologist'],
        note: 'You named a next step; your attending left it out. Some attendings leave treatment to the oncologist. Ask yours why.' });
      d.push({ k: 'sty', title: 'Wording and order', re: [], att: ['a2b', 'a3'], readers: [],
        note: 'Choices like listing negatives together or separately, or giving every size, are house style, not a gap.' });
      return d;
    }
  };
})());
