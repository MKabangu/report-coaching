// Case 2. The image is real and openly licensed; the history, findings and reports are written for teaching.
(window.CASES = window.CASES || []).push((() => {
  const R = {
    called: /(pulmonary embol\w*|\bPE\b|emboli\b|blood clots? in the lungs?)/i,
    defect: /filling defects?/i,
    extent: /(saddle|main pulmonary arter\w*|bifurcation|straddl)/i,
    strain: /(right (?:heart|ventric\w*) (?:strain|dysfunction|enlarge\w*|dilat\w*)|\bRV\b|RV\s*\/\s*LV|right ventricle to left ventricle|septal (?:bow\w*|flatten\w*)|flatten\w* (?:interventricular )?septum)/i,
    cardio: /cardiomegaly|enlarged heart|heart is enlarged/i,
    comm: /(discussed|communicated|called|telephoned|paged|notified|conveyed|told|reported)\b[^.]*\b(dr\.?|doctor|physician|team|ED|emergency|provider|clinician|at \d)/i
  };
  return {
    id: 'pe',
    title: 'Pulmonary embolism, ED chest CT',
    modality: 'CT angiogram chest',
    skill: 'Say it plainly, say how serious it is, and say who you told.',
    exam: 'CT angiogram of the chest, pulmonary embolism protocol',
    orderedBy: 'Emergency department',
    copiedTo: 'Admitting hospitalist',
    indication: '46-year-old, 2 days after a long flight, with sudden shortness of breath. Heart rate 118, oxygen saturation 89% on room air.',
    comparison: 'None.',
    prior: 'No prior chest imaging.',
    portal: "The report goes to the patient's portal when it's signed, often while they are still in the ED.",
    image: {
      src: 'images/pe.jpg', w: 512, h: 384,
      alt: 'Axial contrast-enhanced CT of the chest at the level of the pulmonary artery bifurcation, with a dark clot straddling the bifurcation and filling both main pulmonary arteries.',
      caption: 'Axial CT pulmonary angiogram.',
      credit: 'Hellerhoff, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Reitender_Thrombus_bei_Lungenembolie_-_CT_-_axial_-_006.jpg',
      license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', changes: 'cropped'
    },
    firstReaders: [['ord', 'ED doctor'], ['sec', 'Hospitalist'], ['card', 'Cardiologist'], ['icu', 'ICU team'], ['pt', 'Patient']],
    findings: [
      { id: 'f1', text: 'A large filling defect straddles the bifurcation of the main pulmonary artery and extends into the right and left main pulmonary arteries, nearly occluding the left.' },
      { id: 'f2', text: 'Additional filling defects are present in lobar and segmental arteries of every lobe.' },
      { id: 'f3', text: 'The right ventricle is enlarged, with a right ventricle to left ventricle diameter ratio of 1.4. The interventricular septum is flattened, and contrast refluxes into the IVC and hepatic veins.' },
      { id: 'f4', text: 'No lung infarct or consolidation. No pleural effusion.' },
      { id: 'f5', text: 'The aorta is normal in caliber.' }
    ],
    sampleDraft: '1. Filling defects in the pulmonary arteries, consistent with pulmonary embolism.\n2. Cardiomegaly.',
    appQuestion: 'Is it a pulmonary embolism? If so, how much clot, and is the right heart strained enough that I call the PE response team?',
    appSecond: 'Second reader: the hospitalist deciding between a floor bed and the ICU.',
    attending: [
      [['a1a', 'Large saddle pulmonary embolism'], ['a1b', ' extending into both main pulmonary arteries, with clot in lobar and segmental arteries of every lobe.']],
      [['a2a', 'Right heart strain'], ['a2b', ': right ventricle to left ventricle ratio 1.4, flattened septum and contrast reflux into the IVC.']],
      [['a3', 'Discussed by phone with the ED physician at the time of interpretation.']]
    ],
    jargon: ['filling defect', 'filling defects', 'cardiomegaly', 'segmental', 'lobar', 'interventricular', 'reflux', 'occlusive'],
    checks: { called: R.called, defect: R.defect, extent: R.extent, strain: R.strain, cardio: R.cardio, comm: R.comm,
      leads: (all, ls) => ls.length > 0 && R.called.test(ls[0]) },
    answered: (a) => (a.called ? 'Your impression names the pulmonary embolism. ' : '') + (a.extent ? 'It says how much clot there is.' : 'It doesn\u2019t say how much clot there is yet.'),
    notes: (a, h) => {
      const out = [];
      if (!a.extent) out.push({ key: 'extent', pattern: 'Buried finding', readers: ['ED doctor', 'Hospitalist'], f: ['f1', 'f2'], re: [h.sentence(R.called)],
        notice: 'Your findings describe clot straddling the main pulmonary artery and reaching every lobe. Your impression doesn\u2019t say how much clot there is or where.',
        ask: 'Could the ED doctor tell a small segmental clot from this one, reading only your impression?' });
      if (!a.strain) out.push({ key: 'strain', pattern: 'Findings and impression don\u2019t match', readers: ['ED doctor', 'Hospitalist'], f: ['f3'], re: a.cardio ? [R.cardio] : [],
        notice: a.cardio ? '\u201c' + a.all.match(R.cardio)[0] + '\u201d stands where your findings describe an enlarged right ventricle and a flattened septum.' : 'An enlarged right ventricle and a flattened septum are in your findings, not your impression.',
        ask: 'What does the right ventricle tell the team about how sick this patient is?' });
      if (!a.comm) out.push({ key: 'comm', pattern: 'Not communicated', readers: ['ED doctor', 'Patient'], f: [], re: [],
        notice: 'This is a critical result, and the patient may read the report in the portal before anyone talks to them. Your impression doesn\u2019t say who you told, or when.',
        ask: 'Who needs to hear this from you before they read it, and how will the report show that they did?' });
      if (a.hedge) out.push(h.hedgeNote(a, ['ED doctor', 'Patient'], 'a large clot that your findings describe clearly'));
      if (a.jargon.length) out.push(h.jargonNote(a));
      return out;
    },
    working: (a) => {
      const w = [];
      if (a.called) w.push('You named the pulmonary embolism plainly.');
      if (a.extent) w.push('You said how much clot there is and where.');
      if (a.strain) w.push('You told the team about the right heart.');
      if (a.comm) w.push('Your report shows who you told, and when.');
      if (!a.hedge && a.ls.length) w.push('Your wording states what you see without hedging.');
      if (a.leads) w.push('Your impression leads with the most important finding.');
      w.push('Your findings include the negatives that matter: no infarct, no effusion, a normal aorta.');
      return w;
    },
    lenses: (a, h) => {
      const row = h.row;
      return {
        ord: { tab: 'ED doctor', who: 'Ordering ED physician',
          question: 'Is it a PE, how big, and do I call the PE response team?',
          takeaway: (a.called ? 'It\u2019s a pulmonary embolism. ' : 'I can\u2019t tell what this is. ') + (a.extent && a.strain ? 'Large, with right heart strain: I\u2019m calling the PE team.' : 'I don\u2019t know yet whether this is the dangerous kind.'),
          rows: [
            row('Is there a pulmonary embolism?', a.called ? 'clear' : 'missing', a.called ? 'Yes, named in the impression.' : 'The impression doesn\u2019t name it.', ['f1'], [R.called]),
            row('How much clot, and where?', a.extent ? 'clear' : 'buried', a.extent ? 'The impression gives the extent.' : 'Saddle clot into both main arteries, in the findings only.', ['f1', 'f2'], [R.extent]),
            row('Is the right heart strained?', a.strain ? 'clear' : (a.cardio ? 'unclear' : 'buried'), a.strain ? 'The impression says so.' : (a.cardio ? '\u201cCardiomegaly\u201d doesn\u2019t say which side, or that it means strain.' : 'Right ventricle ratio 1.4, in the findings only.'), ['f3'], a.cardio ? [R.cardio] : [R.strain]),
            row('Did radiology call me?', a.comm ? 'clear' : 'missing', a.comm ? 'The report shows the call.' : 'Nothing says anyone was told.', [], [R.comm])
          ],
          next: a.extent && a.strain && a.comm ? 'Starts anticoagulation and calls the PE response team within minutes.' : 'Finds the report on their own, then calls the reading room to ask how big it is.',
          patterns: [!a.extent ? 'Buried finding' : '', !a.strain ? 'Findings and impression don\u2019t match' : '', !a.comm ? 'Not communicated' : ''].filter(Boolean),
          open: [!a.extent ? 'How much clot' : '', !a.strain ? 'Right heart strain' : '', !a.comm ? 'Whether anyone was told' : ''].filter(Boolean) },
        sec: { tab: 'Hospitalist', who: 'Admitting hospitalist',
          question: 'Floor or ICU? How sick is this patient likely to get?',
          takeaway: a.extent && a.strain ? 'Big clot with right heart strain: this patient belongs in the ICU or a step-down bed.' : 'A PE, but I can\u2019t judge how sick from the impression.',
          rows: [
            row('How large is it?', a.extent ? 'clear' : 'buried', a.extent ? 'Saddle, in the impression.' : 'Only the findings say saddle.', ['f1'], [R.extent]),
            row('Is the right heart under strain?', a.strain ? 'clear' : (a.cardio ? 'unclear' : 'buried'), a.strain ? 'The impression says so.' : (a.cardio ? 'An enlarged heart could mean many things.' : 'In the findings only.'), ['f3'], a.cardio ? [R.cardio] : [R.strain]),
            row('Who already knows?', a.comm ? 'clear' : 'missing', a.comm ? 'The report says who was called.' : 'The report doesn\u2019t say.', [], [R.comm])
          ],
          next: a.extent && a.strain ? 'Asks for an ICU or step-down bed and an echocardiogram.' : 'Admits to the floor, then has to escalate when the patient worsens.',
          patterns: [!a.extent ? 'Buried finding' : '', !a.strain ? 'Findings and impression don\u2019t match' : ''].filter(Boolean),
          open: [!a.extent ? 'How large' : '', !a.strain ? 'Right heart strain' : ''].filter(Boolean) },
        pt: { tab: 'Patient', who: 'Patient, reading it in the portal in the ED',
          question: 'Is it a blood clot? Is my heart okay?',
          takeaway: (a.called ? 'I have a clot in my lungs. ' : 'Something is wrong in my lungs. ') + (a.cardio ? '\u201cCardiomegaly\u201d sounds like heart failure. ' : '') + (a.jargon.length ? 'I\u2019d have to look up ' + a.jargon.length + (a.jargon.length > 1 ? ' words.' : ' word.') : ''),
          rows: [
            row('Is it a blood clot?', a.called && !a.defect ? 'clear' : (a.called ? 'unclear' : 'missing'), a.called && !a.defect ? 'Yes, named plainly.' : (a.called ? '\u201cFilling defects\u201d comes first and means nothing to me.' : 'The impression doesn\u2019t say.'), [], [R.called, R.defect]),
            row('Is my heart okay?', a.cardio ? 'unclear' : (a.strain ? 'clear' : 'missing'), a.cardio ? 'An \u201cenlarged heart\u201d sounds like a different illness.' : (a.strain ? 'The impression says the right side of the heart is strained.' : 'The impression doesn\u2019t say.'), ['f3'], a.cardio ? [R.cardio] : [R.strain]),
            h.jargonRow(a),
            row('Does my doctor already know?', a.comm ? 'clear' : 'missing', a.comm ? 'Yes, the report says the doctor was told.' : 'Nothing says my doctor has seen it.', [], [R.comm])
          ],
          next: a.comm ? 'Waits for the ED doctor to explain, knowing they already know.' : 'Presses the call button, frightened, to ask whether anyone has seen the result.',
          patterns: [a.jargon.length ? 'Jargon' : '', !a.comm ? 'Not communicated' : ''].filter(Boolean),
          open: [a.jargon.length ? 'What the words mean' : '', !a.comm ? 'Whether the doctor knows' : ''].filter(Boolean) }
      };
    },
    diffs: (a, h) => {
      const d = [];
      if (a.defect) d.push({ k: 'sub', title: 'Naming it plainly', re: [R.defect], att: ['a1a'], readers: ['Patient', 'ED doctor'],
        note: 'You lead with \u201cfilling defects\u201d. Your attending names the embolism and its size first.' });
      if (!a.extent) d.push({ k: 'sub', title: 'How much clot', re: [h.sentence(R.called)], att: ['a1a', 'a1b'], readers: ['ED doctor', 'Hospitalist'],
        note: 'Your attending calls it saddle and says how far it reaches. That is what triggers the PE response team.' });
      if (!a.strain) d.push({ k: 'sub', title: 'Right heart strain', re: a.cardio ? [R.cardio] : [], att: ['a2a', 'a2b'], readers: ['ED doctor', 'Hospitalist'],
        note: 'Your attending names right heart strain and gives the signs. It moves the patient up a risk group.' });
      if (!a.comm) d.push({ k: 'sub', title: 'Who knows', re: [], att: ['a3'], readers: ['ED doctor', 'Patient'],
        note: 'Your attending phoned the ED physician and wrote it down. For a critical result, the call is part of the report.' });
      if (a.recGood) d.push({ k: 'var', title: 'Recommending a next step', re: [h.RE.recSentence], att: [], readers: ['ED doctor'],
        note: 'You suggested a next step, such as an echo or the PE team. Your attending left it to the ED. Practice varies, so ask yours.' });
      d.push({ k: 'sty', title: 'Wording and order', re: [], att: ['a2b'], readers: [],
        note: 'Whether you give the exact ratio or list every sign of strain is house style, not a gap.' });
      return d;
    }
  };
})());
