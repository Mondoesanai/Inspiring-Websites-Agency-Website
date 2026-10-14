// Turn a brief into a preview.
//
// R24.4. The four-hour preview was four hours because every one was built from
// nothing. The owner's own past demos are five pages and 70–120KB of hand-built
// markup — that is a small website, and it is far more than a cold prospect
// needs in order to want a call.
//
// This narrows the deliverable instead of trying to do the same work faster:
// ONE page, driven by a brief of twelve fields and two photos. The design
// system is fixed and already built; a new prospect is a new brief.
//
// WHAT THIS DOES NOT CLAIM. Running this is not "the preview is done". The
// owner still has to gather the brief from the call, pick two photos that are
// actually theirs, read the page and decide it is good enough to show. Those
// are the hours, and they have not been measured yet — `TIMING.md` is how.
// Nothing here changes the public promise.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not `.pathname`: a directory with a space in it arrives
// percent-encoded, and "Inspiring%20Websites" is not a folder on disk.
const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Only these fields are substituted, so a typo in a brief fails loudly. */
const REQUIRED = [
  'business', 'tagline', 'city', 'phone', 'currentSite',
  'brand.primary',
  'finding.headline', 'finding.measured', 'finding.benchmark',
  'finding.source', 'finding.measuredOn', 'finding.consequence',
  'proof.claim', 'proof.measured',
  'owner.name', 'owner.business', 'owner.phone',
];

const get = (obj, dotted) => dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** Seconds out of a string like "6.4s". Returns null when it is not a time. */
const seconds = (v) => {
  const m = String(v).match(/([\d.]+)\s*s/i);
  return m ? Number(m[1]) : null;
};

export function render(template, brief) {
  const missing = REQUIRED.filter((k) => {
    const v = get(brief, k);
    return v === undefined || v === null || String(v).trim() === '';
  });
  if (missing.length) {
    throw new Error(`the brief is incomplete, so no preview was built. Missing: ${missing.join(', ')}`);
  }

  const photos = Array.isArray(brief.photos) ? brief.photos : [];
  if (!photos.length) throw new Error('the brief has no photos. A preview with no photograph of their work is not worth showing.');

  // The comparison bar is a RATIO of two measured numbers, not a chosen length.
  // When the finding is not a time, both bars stay full and the numbers speak.
  const theirs = seconds(brief.finding.measured);
  const ours = seconds(brief.proof.measured);
  const ratio = theirs && ours && theirs > 0 ? Math.max(0.04, Math.min(1, ours / theirs)) : 1;

  const services = (brief.services || []).map((s) => `<li>${esc(s)}</li>`).join('');

  const map = {
    BUSINESS: esc(brief.business),
    TAGLINE: esc(brief.tagline),
    CITY: esc(brief.city),
    PHONE: esc(brief.phone),
    PHONE_RAW: String(brief.phone).replace(/[^\d+]/g, ''),
    CURRENT_SITE: esc(String(brief.currentSite).replace(/^https?:\/\//, '')),
    BRAND: esc(brief.brand.primary),
    FINDING_HEADLINE: esc(brief.finding.headline),
    FINDING_MEASURED: esc(brief.finding.measured),
    FINDING_BENCHMARK: esc(brief.finding.benchmark),
    FINDING_SOURCE: esc(brief.finding.source),
    FINDING_CONSEQUENCE: esc(brief.finding.consequence),
    MEASURED_ON: esc(brief.finding.measuredOn),
    PROOF_CLAIM: esc(brief.proof.claim),
    PROOF_MEASURED: esc(brief.proof.measured),
    PROOF_RATIO: String(Math.round(ratio * 1000) / 1000),
    PHOTO1: esc(photos[0].src),
    PHOTO1_ALT: esc(photos[0].alt || `Work by ${brief.business}`),
    // A second photo is optional. If the brief has one it is used, because
    // asking the owner for a photo and then not showing it is wasted effort —
    // and the point of this kit is the owner's time.
    PHOTO2_BLOCK: photos[1]
      ? `<figure class="shot reveal"><img src="${esc(photos[1].src)}" alt="${esc(photos[1].alt || `Work by ${brief.business}`)}" width="800" height="900" loading="lazy">`
        + `<figcaption>${esc(photos[1].alt || '')}</figcaption></figure>`
      : '',
    SERVICES: services,
    OWNER_NAME: esc(brief.owner.name),
    OWNER_BUSINESS: esc(brief.owner.business),
    OWNER_PHONE: esc(brief.owner.phone),
    CALL_URL: esc(brief.owner.callUrl || '#'),
  };

  let out = template;
  for (const [k, v] of Object.entries(map)) out = out.split(`{{${k}}}`).join(v);

  // A placeholder left in the page would ship "{{...}}" to a real prospect.
  const left = out.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (left) throw new Error(`the template still has unfilled placeholders: ${[...new Set(left)].join(', ')}`);
  return out;
}

async function main() {
  const briefPath = process.argv[2] || path.join(HERE, 'brief.example.json');
  const outDir = process.argv[3] || path.join(HERE, 'out');
  const t0 = Date.now();

  const template = await readFile(path.join(HERE, 'template.html'), 'utf8');
  const brief = JSON.parse(await readFile(briefPath, 'utf8'));
  const html = render(template, brief);

  await mkdir(outDir, { recursive: true });
  const file = path.join(outDir, 'index.html');
  await writeFile(file, html, 'utf8');

  console.log(`built ${file}`);
  console.log(`${(html.length / 1024).toFixed(1)}KB, ${Date.now() - t0}ms of machine time`);
  console.log('NOT a finished preview: the brief, the photos and the owner\'s read are the actual hours.');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build.mjs')) {
  main().catch((e) => { console.error('refused:', e.message); process.exit(1); });
}
