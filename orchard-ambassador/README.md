# Orchard Ambassador

Open **play.html** directly in a browser. This is an original, silent, single-player puzzle about befriending woodland creatures. No assets or services are fetched. The three occasions each keep separate progress in memory until the page closes.

The traveler has exactly eight trait points to allocate across Hoot, Hop, and Bow (1–5 each). A nest weights each gesture differently. A consecutive repeat earns half of its base value, rounded down; the first use of a gesture earns three additional welcome points. Make exactly four gestures per nest. A successful performance reaches the target; all three nests must welcome the same traveler. Draft trait edits do not affect visits until committed. A different committed build clears its occasion's performances. Undo and retry are local to the visited nest.

There are 18 legal builds and 81 complete four-gesture sequences per visit. Each occasion has exactly one build that can meet all three targets, but there can be multiple winning performances. The optional best-score hint reports whether the current prefix or a fresh visit can still reach the target, without choosing a gesture for you. The in-game illustration shows the committed traits, not an invalid or unapplied draft.

## Rebuild and verification

- `python build.py` embeds the dependency-free engine and UI into the HTML.
- `python verify.py` generates an independent count/run oracle (18 builds × 3 nests × 121 prefixes, including complete phrases).
- `node test.js` checks model scores, optimal completions, all three unique-build findings, and immutable action transitions.
- `node test-ui.js` runs the UI functions against mock DOM controls, including all legal builds and every complete performance.
- `traveler.svg` is an editable vector illustration of the initial traveler (not a screenshot).

Verification performed: 89,109 model assertions; 83,340 mock-control assertions; artwork rendered separately using Inkscape and visually reviewed. These are not live Chrome, touch, screen reader or audio tests. No music or sound is included.
