# Measuring the preview, instead of assuming it

## Why this file exists

The whole acquisition plan rests on one number nobody has measured: **how long
a custom preview actually takes.** Four hours is the figure in
`lib/funnel-math.js`, and at four hours the arithmetic does not work — twenty
available hours is five previews a week, which at a 70% show rate is about
three attended calls. The owner's stated target is four to six.

So the target and the capacity disagree, and there are only three ways out:
shorten the preview, add build capacity, or lower the target. Choosing between
them on a guess is how you end up with nine people booked and nobody to build
for them.

**This file does not report a measurement. It is how to take one.**

## What has actually been measured

| Thing | Value | How |
|---|---|---|
| Machine time to render a preview from a complete brief | **7–8 ms** | `node preview-kit/build.mjs`, observed |
| Output size | **15.8 KB**, one page | observed |
| The owner's past demo builds, for comparison | **5 pages, 70–120 KB** | `elara-monroe`, `demo-landscaping`, `led-skin-care-spa`, measured on disk |
| Owner time to produce a finished preview with this kit | **NOT MEASURED** | — |

That last row is the only one that matters, and generating a draft in 8 ms says
nothing about it. **An AI-generated draft is not a finished preview.** The hours
are in gathering the brief, choosing photographs that are genuinely theirs,
reading the page as the client will read it, and deciding it is good enough to
put on a screen in front of a stranger.

## What changed, and why it should be faster

Not "the same work, done quicker". A narrower deliverable:

- **One page, not five.** A cold prospect does not need a site map. They need a
  reason to stay on the call.
- **A fixed design system.** Colours, shadows, type scale and motion are built
  and reviewed once. A new prospect sets `brand.primary` and nothing else.
- **One measured finding, not a critique.** The page opens on a single number
  from a real PageSpeed audit, with its source and date. No opinions to write,
  defend, or get wrong.
- **A brief of twelve fields and one photograph.** The second photo is optional.

The build refuses an incomplete brief rather than shipping a page with a gap in
it, so "it built" means every required field was really there.

## The protocol

Run this on the **next three real previews**. Not reconstructed from memory —
memory is where the four-hour figure came from.

For each one, record wall-clock minutes for each stage separately:

| Stage | Start when | Stop when |
|---|---|---|
| 1. Brief | you open the notes from the call | `brief.json` is saved and complete |
| 2. Photos | you start looking for images | the images are chosen and sized |
| 3. Build | you run `build.mjs` | the file exists |
| 4. Read & fix | you first look at the page | you would show it to the client |
| 5. Publish | you start putting it somewhere | the link works |

Also record, for each:

- **Did you show it on the call?** If not, why not.
- **What did you change by hand after building?** If the same edit appears all
  three times, it belongs in the template, not in your afternoon.
- **Did the client react to the finding?** The measured number is the whole
  premise. If it lands with a shrug three times running, the format is wrong
  regardless of how fast it is.

## Reading the result

Let **T** be the median total across the three.

- **T ≤ 2.2h** — the six-call target fits in twenty hours. Update
  `DEFAULT_ECONOMICS.previewHoursPerBuild`, which automatically raises
  `maxPerWeek` and the slots the booking form offers.
- **2.2h < T ≤ 3.3h** — four calls a week fits, six does not. Set the target to
  four and say so.
- **T > 3.3h** — the kit did not solve it. The choice is capacity or a lower
  target, and the honest move is the lower target until somebody is hired.

## What must not happen

Do not change `previewHoursPerBuild` on the strength of this document. It is a
plan for measuring, and the number in the code must only ever come from three
real builds that a real client saw. **The public promise does not change until
quality and turnaround are both verified** — the booking form will keep offering
five slots a week until then, which is the safe direction to be wrong in.
