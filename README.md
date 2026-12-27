# Report coaching

## Why I built this

I'm a radiology intern, and how we write reports is something I've talked about a lot with my co-residents. So much of residency runs on osmosis. We're expected to absorb "good" practice from whoever we read out with, and the feedback we get on this one skill varies a lot from attending to attending.

Now that I've seen both sides of the problem as an intern, I keep coming back to it. I think AI gives us a chance to make that feedback concrete: clear objectives a trainee can work toward on every case, instead of habits medicine as a culture sometimes assumes we'll pick up on our own.

This app, or something like it, is my attempt to protect the relationship between clinicians and radiologists. It's also a way of saying to clinicians that we feel it too when we can't tell what question we're answering, or can't give you a clear, objective level of confidence. We're working on it.

## What it does

A browser app that coaches radiology trainees to write reports for the people who read them, not only for the attending. It has five single-image teaching cases, each one a
situation where reports often leave other doctors frustrated:

| Case | Image | What it practices |
| --- | --- | --- |
| Brain metastases, restaging | MRI brain | Numbers over adjectives: count, size and change since the last scan |
| Pulmonary embolism | CT angiogram chest | Saying it plainly, how serious it is, and who you told |
| Small bowel obstruction | CT abdomen and pelvis | Committing to what you see: where, why, and whether the bowel is at risk |
| Incidental lung nodule | CT chest | An unexpected finding with a clear next step and an owner |
| Distal radius fracture | X-ray wrist | Describing the fracture so the eponym isn't doing all the work |

The point is not to blame anyone. Reading the images well is half the job; the other half is
a report the next doctor and the patient can act on. Each case goes through five steps:

1. **Decode the question:** pick who acts on the report first and write their question in
   plain words. The app's own reading of the order stays hidden until you've written yours.
2. **Impression first:** write your impression before any help. No templates or example
   wording.
3. **The mirror:** notes on what your impression leaves out or makes hard to read (buried
   finding, missing comparison, hedging, findings and impression that don't match, missing
   recommendation, jargon), each with a question to ask yourself. No rewrites, no scores.
   For each note you choose: revise it, keep it with a typed reason, or ask your attending.
4. **Reader lenses:** the same report read by the ordering doctor, the doctor copied on it
   and the patient, showing where each finds their answer. Each reader keeps one colour:
   blue for the ordering doctor, gold for the doctor copied, purple for the patient.
5. **Compare:** your impression beside the attending's, with each difference sorted as
   substance, practice varies or style, and one habit to carry to the next case.

An attending view ("What to talk through") lists the notes the resident asked about and the
reasons they gave for keeping others.

## How the notes work

There is no AI call. Each case file in `cases/` has its own simple text rules (`checks`,
`notes`, `lenses`, `diffs`) that look for things like a lesion count, the extent of a clot,
where a bowel narrows, a named next step or a description behind an eponym. Rules every case
shares (hedging phrases, "clinical correlation", technical terms) are in `app.js`. Edit your
impression and the notes, lenses and comparison update. A real version would swap the rules
for a model and attending review.

Everything stays in the browser. Progress is kept in that browser's local storage, one record
per case, so a refresh keeps your place; nothing is sent anywhere. The habit you write at the
end of one case shows on the next.

## Files

- `index.html`: the page shell
- `styles.css`: colours, type and components
- `cases/*.js`: one file per case (order, image and credit, findings, sample first draft,
  attending impression, and that case's rules). To add a case, copy one, change it, and add
  a `<script>` line for it in `index.html`.
- `images/`: the case images (see Image credits)
- `app.js`: the case picker, the five views, the shared rules and the state
- `tests/e2e.js`: an end-to-end check of every case in a simulated browser

## Try it on your computer

From this folder:
```
python -m http.server 8000
```
then open http://localhost:8000.

## Run the tests

The app itself needs nothing installed. The tests need Node.js; from this folder:
```
npm install
npm test
```
They walk through all five cases, check that typed text is never run as code, and check that
a damaged saved record doesn't break the app.

## Put it on GitHub Pages

1. On github.com, click **New repository**, name it (for example `report-coaching`), leave
   it empty and create it.
2. Upload every file in this folder (**Add file > Upload files**), or from a terminal here:
   ```
   git init
   git add .
   git commit -m "Report coaching prototype"
   git branch -M main
   git remote add origin https://github.com/MKabangu/report-coaching.git
   git push -u origin main
   ```
3. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, branch
   `main`, folder `/ (root)`, and save. The site appears at
   `https://mkabangu.github.io/report-coaching/` after a minute.

GitHub Pages sites are public. Keep every case made up or fully de-identified, and use only
images whose licence allows reuse.

## Credits and inspiration

- **Kayan B, Ozdemir O, Alp E, Akdal Dolek B, Baykan AH.** "From Esperanto to LLMs: Building a Shared Language for Actionable Radiology Reporting." RSNA 2026 education exhibit, Ankara Bilkent City Hospital. Their idea of AI as "a mirror, not a grader," and of residents writing their own impression first, is at the heart of this app. Its visual style is a homage to their exhibit.
- **Charles T. Lau, MD, MBA.** "Create More Effective Radiology Reports" (https://www.youtube.com/watch?v=jIn1ZDOUY00). His point that one report serves many readers, and his list of common obstacles to deciphering a report, shaped the mirror's notes and the reader lenses.
- **My co-residents,** for the conversations that started this.

## Image credits

Each image is a published, openly licensed image, cropped for this app. The histories,
findings and reports around the images are written for teaching and are not the original
patients' records. The CC BY-SA images, and the crops made from them, stay under their
CC BY-SA licence; the app's code is under the MIT licence.

- Brain metastases: "BC - Hirnmetastasen MRT T1KM ax.jpg" by Hellerhoff, Wikimedia Commons,
  CC BY-SA 3.0. https://commons.wikimedia.org/wiki/File:BC_-_Hirnmetastasen_MRT_T1KM_ax.jpg
- Pulmonary embolism: "Reitender Thrombus bei Lungenembolie - CT - axial - 006.jpg" by
  Hellerhoff, Wikimedia Commons, CC BY-SA 3.0.
  https://commons.wikimedia.org/wiki/File:Reitender_Thrombus_bei_Lungenembolie_-_CT_-_axial_-_006.jpg
- Small bowel obstruction: "Bridenileus mit Hungerdarm 75M - CT axial und coronar KM pv - 001.jpg"
  by Hellerhoff, Wikimedia Commons, CC BY-SA 4.0.
  https://commons.wikimedia.org/wiki/File:Bridenileus_mit_Hungerdarm_75M_-_CT_axial_und_coronar_KM_pv_-_001.jpg
- Incidental lung nodule: figure 10 of Snoeckx A, et al. "Evaluation of the solitary pulmonary
  nodule: size matters, but do not ignore the power of morphology." Insights into Imaging,
  2018. CC BY 4.0. https://pmc.ncbi.nlm.nih.gov/articles/PMC5825309/
- Distal radius fracture: "Collesfracture.jpg" by Lucien Monfils, Wikimedia Commons,
  CC BY-SA 3.0. The arrows are part of the original image.
  https://commons.wikimedia.org/wiki/File:Collesfracture.jpg
