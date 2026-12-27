// Case 5. The image is real and openly licensed; the history, findings and reports are written for teaching.
(window.CASES = window.CASES || []).push((() => {
  const R = {
    eponym: /\b(colles'?|smith'?s?|barton'?s?|chauffeur'?s?|hutchinson'?s?)\b/i,
    fracture: /fractur\w*|broken|break/i,
    site: /distal radi\w*|radius/i,
    angle: /(angulat\w*|tilt\w*|\d+\s*(?:°|degrees?))/i,
    displace: /(displac\w*|translat\w*|\d+\s*mm|shorten\w*|impact\w*)/i,
    joint: /(intra[- ]?articular|extra[- ]?articular|joint|articular surface)/i,
    styloid: /(styloid|ulna\w*)/i,
    bone: /(bone density|DXA|DEXA|osteoporo\w*|bone health)/i
  };
  return {
    id: 'wrist',
    title: 'Distal radius fracture',
    modality: 'X-ray wrist',
    skill: 'Describe the fracture so the eponym isn\u2019t doing all the work.',
    exam: 'X-ray left wrist, 2 views',
    orderedBy: 'Urgent care',
    copiedTo: 'Orthopedic hand clinic, by referral',
    indication: '67-year-old woman, fell on her outstretched left hand. Pain and swelling over the wrist.',
    comparison: 'None.',
    prior: 'No prior wrist imaging.',
    portal: "The report goes to the patient's portal when it's signed.",
    image: {
      src: 'images/wrist.jpg', w: 736, h: 813,
      alt: 'Frontal and lateral X-rays of the left wrist. Blue arrows point to a fracture across the distal radius and to the ulnar styloid.',
      caption: 'Frontal and lateral views. The arrows are part of the published image.',
      credit: 'Lucien Monfils, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Collesfracture.jpg',
      license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', changes: 'cropped'
    },
    firstReaders: [['ord', 'Urgent care doctor'], ['sec', 'Hand surgeon'], ['pt', 'Patient'], ['pcp', 'Primary care']],
    findings: [
      { id: 'f1', text: 'Transverse fracture of the distal radial metaphysis, about 2 cm from the articular surface.' },
      { id: 'f2', text: 'The distal fragment is dorsally angulated about 10 degrees, with 2 mm of dorsal displacement and no shortening.' },
      { id: 'f3', text: 'The fracture does not extend into the radiocarpal joint or the distal radioulnar joint.' },
      { id: 'f4', text: 'Fracture of the ulnar styloid tip.' },
      { id: 'f5', text: 'Carpal alignment is normal. The bones are diffusely osteopenic.' }
    ],
    sampleDraft: '1. Colles fracture of the left wrist.\n2. Osteopenia.',
    appQuestion: 'Is it broken, and how badly? Does it need to be put back in place today, and is this a cast or an operation?',
    appSecond: 'Second reader: the hand surgeon, who decides between a cast and surgery from the description.',
    attending: [
      [['a1a', 'Extra-articular transverse fracture of the distal radius'], ['a1b', ' with 10 degrees of dorsal angulation and 2 mm of dorsal displacement, without shortening.']],
      [['a2', 'Ulnar styloid tip fracture.']],
      [['a3', 'Osteopenia.']]
    ],
    jargon: ['Colles', 'metaphysis', 'metaphyseal', 'styloid', 'osteopenia', 'osteopenic', 'radiocarpal', 'dorsal', 'dorsally', 'angulated', 'angulation', 'volar', 'extra-articular'],
    checks: { eponym: R.eponym, fracture: R.fracture, site: R.site, angle: R.angle, displace: R.displace, joint: R.joint, styloid: R.styloid, bone: R.bone },
    answered: (a) => (a.fracture ? 'Your impression says it\u2019s broken. ' : '') + (a.angle && a.displace ? 'It says how far it has moved.' : 'It doesn\u2019t say how far it has moved yet.'),
    notes: (a, h) => {
      const out = [];
      if (!a.angle || !a.displace || !a.joint) {
        const parts = [];
        if (!a.angle) parts.push('the angulation');
        if (!a.displace) parts.push('the displacement');
        if (!a.joint) parts.push('whether the joint is involved');
        out.push({ key: 'describe', pattern: a.eponym ? 'Eponym without description' : 'Buried finding', readers: ['Hand surgeon', 'Urgent care doctor'], f: ['f2', 'f3'], re: a.eponym ? [R.eponym] : [h.sentence(R.fracture)],
          notice: (a.eponym ? '\u201c' + a.all.match(R.eponym)[0] + '\u201d means different things to different readers. ' : '') + 'Your findings give ' + h.list(parts) + '; your impression doesn\u2019t.',
          ask: 'Could the hand surgeon choose between a cast and surgery from your impression alone?' });
      }
      if (!a.styloid) out.push({ key: 'ulna', pattern: 'Findings and impression don\u2019t match', readers: ['Hand surgeon'], f: ['f4'], re: [],
        notice: 'The ulnar styloid fracture is in your findings, not your impression.',
        ask: 'Does the hand surgeon need to know about the ulna?' });
      if (!a.site && a.eponym) out.push({ key: 'where', pattern: 'Missing location', readers: ['Patient', 'Urgent care doctor'], f: ['f1'], re: [R.eponym],
        notice: 'Your impression names the fracture by eponym but never says which bone is broken.',
        ask: 'Would a reader who doesn\u2019t know the eponym know which bone is broken?' });
      if (a.jargon.length) out.push(h.jargonNote(a));
      return out;
    },
    working: (a) => {
      const w = [];
      if (a.fracture) w.push('You said the bone is broken.');
      if (a.site) w.push('You named the bone and the part of it that broke.');
      if (a.angle && a.displace) w.push('You said how far the fracture has moved.');
      if (a.joint) w.push('You said whether the joint is involved.');
      if (a.styloid) w.push('You included the ulnar styloid fracture.');
      w.push('Your findings include carpal alignment and bone quality.');
      return w;
    },
    lenses: (a, h) => {
      const row = h.row;
      const moved = a.angle && a.displace;
      return {
        ord: { tab: 'Urgent care doctor', who: 'Ordering urgent care doctor',
          question: 'Is it broken, does it need reducing today, and how soon should the hand clinic see her?',
          takeaway: (a.fracture ? 'Broken wrist. ' : '') + (moved ? 'Only slightly moved: a splint today and the hand clinic within the week.' : 'I can\u2019t tell how far it has moved, so I don\u2019t know if it needs reducing.'),
          rows: [
            row('Is it broken, and where?', a.site ? 'clear' : (a.eponym ? 'unclear' : 'missing'), a.site ? 'The distal radius, in the impression.' : (a.eponym ? 'An eponym, without the bone named.' : 'The impression doesn\u2019t say.'), ['f1'], [R.site, R.eponym]),
            row('Does it need reducing today?', moved ? 'clear' : 'buried', moved ? 'Angulation and displacement are in the impression.' : 'Ten degrees and 2 mm, in the findings only.', ['f2'], [R.angle, R.displace]),
            row('Is the joint involved?', a.joint ? 'clear' : 'buried', a.joint ? 'The impression says.' : 'In the findings only.', ['f3'], [R.joint])
          ],
          next: moved && a.joint ? 'Splints the wrist and books the hand clinic within a week.' : 'Calls the on-call orthopedic resident to ask what \u201cColles\u201d means here.',
          patterns: [!moved || !a.joint ? (a.eponym ? 'Eponym without description' : 'Buried finding') : ''].filter(Boolean),
          open: [!moved ? 'How far it has moved' : '', !a.joint ? 'Whether the joint is involved' : ''].filter(Boolean) },
        sec: { tab: 'Hand surgeon', who: 'Orthopedic hand surgeon, by referral',
          question: 'Cast or surgery?',
          takeaway: moved && a.joint ? 'Extra-articular, mildly angulated: likely a cast, with an X-ray in a week to check it hasn\u2019t slipped.' : 'I\u2019ll have to pull up the images myself before I can decide.',
          rows: [
            row('How angulated?', a.angle ? 'clear' : 'buried', a.angle ? 'In the impression.' : 'About 10 degrees dorsal, in the findings only.', ['f2'], [R.angle]),
            row('Displaced or shortened?', a.displace ? 'clear' : 'buried', a.displace ? 'In the impression.' : 'Two millimetres, no shortening, in the findings only.', ['f2'], [R.displace]),
            row('Into the joint?', a.joint ? 'clear' : 'buried', a.joint ? 'The impression says.' : 'No, but only the findings say so.', ['f3'], [R.joint]),
            row('Is the ulna involved?', a.styloid ? 'clear' : 'buried', a.styloid ? 'The ulnar styloid is in the impression.' : 'The styloid tip fracture is in the findings only.', ['f4'], [R.styloid])
          ],
          next: moved && a.joint ? 'Plans a cast and a repeat X-ray at one week.' : 'Asks for the images to be pushed to clinic before deciding.',
          patterns: [!moved || !a.joint ? (a.eponym ? 'Eponym without description' : 'Buried finding') : '', !a.styloid ? 'Findings and impression don\u2019t match' : ''].filter(Boolean),
          open: [!a.angle ? 'Angulation' : '', !a.displace ? 'Displacement' : '', !a.joint ? 'Joint involvement' : '', !a.styloid ? 'The ulna' : ''].filter(Boolean) },
        pt: { tab: 'Patient', who: 'Patient, reading it in the portal',
          question: 'Is my wrist broken? Will I need surgery?',
          takeaway: (a.fracture ? 'My wrist is broken. ' : 'I\u2019m not sure what this says. ') + (a.eponym ? 'I\u2019ll have to look up who Colles was. ' : '') + (a.bone ? 'I should ask about my bone strength.' : ''),
          rows: [
            row('Is it broken?', a.fracture ? 'clear' : 'missing', a.fracture ? 'Yes, plainly stated.' : 'The impression doesn\u2019t say.', [], [R.fracture]),
            row('Is it a bad break?', moved ? 'clear' : 'unclear', moved ? 'The impression says it has moved only a little.' : 'Nothing tells me how bad it is.', ['f2'], [R.angle, R.displace]),
            h.jargonRow(a)
          ],
          next: a.eponym && !moved ? 'Searches \u201cColles fracture\u201d and reads about surgery that may not apply to her.' : 'Waits for the hand clinic with a fair idea of what\u2019s ahead.',
          patterns: [a.jargon.length ? 'Jargon' : ''].filter(Boolean),
          open: [!moved ? 'How bad the break is' : '', a.jargon.length ? 'What the words mean' : ''].filter(Boolean) }
      };
    },
    diffs: (a, h) => {
      const d = [];
      if (a.eponym) d.push({ k: 'sub', title: 'Eponym or description', re: [R.eponym], att: ['a1a'], readers: ['Hand surgeon', 'Patient'],
        note: 'Your attending describes the fracture instead of naming it after someone. The description works for every reader.' });
      if (!a.angle || !a.displace) d.push({ k: 'sub', title: 'How far it has moved', re: [], att: ['a1b'], readers: ['Hand surgeon', 'Urgent care doctor'],
        note: 'Your attending gives the angulation and displacement in numbers. Those decide cast or surgery.' });
      if (!a.joint) d.push({ k: 'sub', title: 'The joint', re: [], att: ['a1a'], readers: ['Hand surgeon'],
        note: 'Your attending says it is extra-articular, outside the joint. Fractures into the joint are more often fixed surgically.' });
      if (!a.styloid) d.push({ k: 'sub', title: 'The ulna', re: [], att: ['a2'], readers: ['Hand surgeon'],
        note: 'Your attending lists the ulnar styloid fracture on its own line.' });
      d.push(a.bone ? { k: 'var', title: 'Bone health', re: [R.bone], att: ['a3'], readers: ['Primary care', 'Patient'],
        note: 'You suggested looking at bone density; your attending listed osteopenia only. A fragility fracture at 67 is a common prompt, but practice varies. Ask yours.' }
        : { k: 'var', title: 'Eponym alongside the description', re: a.eponym ? [R.eponym] : [], att: ['a1a'], readers: ['Urgent care doctor'],
        note: 'Some attendings add the eponym after the description, since many clinicians search for it. Yours left it out. Ask why.' });
      d.push({ k: 'sty', title: 'Wording and order', re: [], att: ['a3'], readers: [],
        note: 'Whether osteopenia gets its own line, or how you abbreviate degrees, is house style, not a gap.' });
      return d;
    }
  };
})());
