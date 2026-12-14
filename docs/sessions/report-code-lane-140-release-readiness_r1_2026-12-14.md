# Lane 140: release-readiness items C5 to C8, report r1

Cloud lane, Opus 5.5, 2026-12-14. Branch `cloud-lane-140` (also `claude/project-thread-h0cx01`), cut from `Shane` `f0301215` (N.304). Items ratified by Dann 2026-12-10 01:53 UTC (`/mnt/project-files/audit/release-readiness-items_2026-12-10.md`). Node 24.22.1, fresh `pnpm install --frozen-lockfile`.

## Where each item stood at the start

| Item | At `f0301215` |
|---|---|
| C5 dependency scan | Not started. Never pasted into the road plan or `QUEUE.md`. |
| C6 licence sweep | Not started. `NOTICES.md` still said "listed here as they are added". |
| C7 browser and device matrix | Not started. Needs real devices: a walk sheet is below. |
| C8 Lighthouse mobile | Not started. |
| B2a, `cloud-lane-130c` into `Shane` | Done: `130c` (`eb2f7e28`), `130b` (`88401ab0`), and `main` (`2b980e7b`) are all ancestors of `Shane`. Left for release day: 2026b live on `main` as the last production deploy. |
| B2, version lane (2027a) | Release day only. Not touched. |

Base gates at `f0301215` (measured in a separate worktree): web 7524 passed, 5 skipped; score-parser 1004 + 5; phonology 462; dictionary 240; blurb 178; integration 159; svelte-check 0 errors, 3 warnings; ratchets OK.

## C5. The dependency scan

`pnpm audit` at base: 75 advisories (3 critical, 18 high, 43 moderate, 11 low) in 243 packages.

**What reaches a singer.** Ilya is a static site: `ssr = false`, `prerender = true`, `adapter-static`, no server code, no remote functions, no form actions, and no `<form {...spread}>` anywhere in `src/` (grep, 2026-12-14). Every Svelte advisory is SSR-only or needs a spread form with user-controlled `name`; every SvelteKit and devalue advisory is server-side, remote-function, `adapter-node`, or `router.resolution: 'server'`. **None is reachable in Ilya's build.**

**Fixed (commit `35560927`), all build and test tools:** vite 6.4.1 to 6.4.6; vitest 3.2.4 (root and the four packages) and 4.1.6 (web) to 4.1.12; `@sveltejs/adapter-static` 3.0.11; patched rollup, postcss, nanoid, picomatch, and source-map-js in place. Every critical advisory and 13 of 18 high ones are gone. Unit counts unchanged.

**Left, on purpose:** 5 advisories in SvelteKit 2 (4 need Kit 3, a major version) and cookie, plus the Svelte family, all unreachable as above. I tried Svelte 5.55.10 with Kit 2.70.4: the newer compiler rejects `(v, extra?) =>` in `VowelCapture.svelte:170`, which fails two test files. A framework bump the week before the freeze buys no protection for a singer, so I reverted it. **Recommended for 2027b:** Svelte 5 latest and SvelteKit 3, in their own lane.

## C6. The licence sweep

Method: the production build's source maps name every package whose code ships (`tools/licence-sweep/shipped-packages.mjs`); `apps/web/static/` lists every file served as is; each licence was read in the package or the upstream repository.

**Findings, worst first:**

1. **The IPA font broke Lato's licence.** `lato-ipa.woff2` is a subset of Lato 2.015 (608 characters, no Cyrillic or Greek) that still named itself "Lato". Under the OFL a subset is a Modified Version, and "Lato" is a Reserved Font Name; SIL's own page on web fonts says a pre-made subset that keeps a reserved name "violates the terms of the OFL". **Fixed** (`209d006c`): renamed **IPA Vowel Sans**, same outlines, metrics, and character map (checked glyph by glyph), with `OFL.txt` and `FONTLOG.txt`. Only the family name changed in any drawing: 20 of 20 strophic MELODY pages hash to the old base value with the name mapped back.
2. **The build drops most licence notices.** Svelte's, SvelteKit's, Vite's, clsx's, esm-env's, and most of pdf.js's and tesseract.js's notices are not in the built JavaScript; MIT, ISC, BSD, and Apache 2.0 each ask that the notice go with every copy. **Fixed** (`76f03e3c`): `/licences/third-party.txt`, 25 components with their own texts, kept current by a test.
3. **Two shipped components were never acknowledged:** webmscore, MuseScore for the browser, under **GPL-3.0** (compatible with the AGPL through section 13 of each), which opens `.mscz` files; and **pdf.js** (Apache 2.0), which opens PDFs. Now in `NOTICES.md`; the GUIDE sentence is drafted (below). Until it ships, the GUIDE's "Every component *Ilya* ships with is acknowledged here" is not true.
4. **The dictionary files must be CC BY-SA 4.0.** They adapt Wiktionary data, and ShareAlike requires the adaptation to carry the same licence. `NOTICES.md` now says so. Nothing a singer reads changes.
5. **Ilya's underlay model is fine-tuned from Tesseract's Cyrillic model** (Apache 2.0), which asks for a notice of the change. Now in `NOTICES.md` and drafted for the GUIDE.
6. **Resolved:** the Russian photo data's licence (`NOTICES.md` said not stated) is Apache 2.0, from naptha/tessdata.
7. **Not established:** the licence terms of the W3C MNX schema compiled into denigma. Low risk: it is denigma's to carry, and denigma is MIT.
8. **For the release-day plan, not this lane:** the GUIDE's "source code" link points at `tree/Shane`. A singer runs `main`. Pointing it at the release tag (`tree/v2027a`) would name the exact source of the running build, which is what the AGPL's offer is for.

Fonts otherwise match: Bravura, Leland, Finale Maestro, Source Sans 3, Source Serif 4, Noto Sans, and Noto Serif each serve their OFL text, and the GUIDE's copyright lines match them.

## C8. Lighthouse, mobile

**Not on the deployed preview:** the cloud proxy refuses `*.vercel.app`, so both builds were served from this container (`serve -s`, gzip) and measured by Lighthouse 12.8.2, mobile preset, simulated throttling, three runs each, medians. Vercel's Brotli and CDN would shrink transfer sizes; the CPU numbers would not move. The run on the preview from Dann's Mac stays owed with the Mac performance baseline.

| Build | Score | FCP | LCP | TBT | CLS | Speed Index | TTI | Bytes |
|---|---|---|---|---|---|---|---|---|
| Before the audit lanes, `cfec1edb` | 22 | 4.8 s | 6.8 s | 4.8 s | 0.253 | 4.8 s | 11.2 s | 12.4 MB |
| After, lane 140 on `f0301215` | 22 | 4.8 s | 6.8 s | 5.0 s | 0.253 | 4.8 s | 11.5 s | 12.4 MB |

The audit's lanes moved nothing measurable (TBT +0.2 s is inside run-to-run spread: scores ranged 16 to 35). **The phone cost is the dictionary:** a first open fetches four dictionary files, 11 MB compressed and 171 MB of JSON text, and parses it; one chunk spends 12.4 s of throttled CPU, and the JS heap sits at 330 MB after garbage collection (553 MB before it) on desktop Chromium, about the same before and after. `loader.ts` already streams and yields to keep iOS from killing the tab. **Whether an older iPhone survives a first open is the most important question for C7.** CLS 0.25 (just past "needs improvement") comes from the welcome sheet arriving after first paint.

## C7. Walk sheet for the browser and device matrix

For the desk and Dann, on the frozen build, one row at a time. Note what each does; findings go to D3.

Browsers: Safari on macOS; Safari on iPhone (the oldest one to hand); Firefox on macOS; Chrome on one Android phone.

For each:

1. **First open, cold.** Clear the site's data first. Does the app open, and how long until the text box responds? On the phones, does the tab reload or crash while the dictionary loads?
2. **Transcribe a text.** Paste a stanza; read TEXT in English, then French.
3. **Read a score.** Open a MusicXML file, a PDF, and a photograph (HEIC on iPhone). Correct one bar in the Loupe.
4. **Read MELODY.** Scroll the whole song; tap a note.
5. **Read INSIGHTS.** Every screen.
6. **Record a voice profile.** Allow the microphone; record one vowel. On iPhone, this also answers D2's open iOS questions where it can.
7. **Print.** MELODY, INSIGHTS, and the vowel sheet, in English and French.
8. **The licence file.** GUIDE, Licences, "third-party licences" opens.

## Wording, RATIFIED by Dann (EN and FR)

Item 1 ruled yes 2026-12-14 02:11 UTC. Items 2 to 4 ruled yes 02:21 UTC, with one change to the last French sentence: masculine « composants », so « Le texte de la licence de chacun de ces composants est réuni dans un seul fichier : licences des composants tiers. » Pinned in `guide-licences.test.ts`. Note for a later sitting: the ratified opening of the same section says « Chaque composante distribuée avec *Ilya* » (feminine), so the section now uses both forms.

1. Fonts: "Lato, © 2010–2014 tyPoland Łukasz Dziedzic" becomes "IPA Vowel Sans, a renamed subset of Lato, © 2011–2015 tyPoland Łukasz Dziedzic" / « IPA Vowel Sans, un sous-ensemble renommé de Lato, © 2011–2015 tyPoland Łukasz Dziedzic ». The years are the font's own (its name table); the old text file said 2010–2014.
2. Software, after denigma: "A PDF score is opened by Mozilla’s pdf.js (Apache License 2.0), and a MuseScore file by webmscore, the LibreScore project’s build of MuseScore (GNU General Public License, version 3)." / « Une partition PDF est ouverte par pdf.js de Mozilla (licence Apache 2.0), et un fichier MuseScore par webmscore, la compilation de MuseScore du projet LibreScore (licence publique générale GNU, version 3). »
3. Software, after tesseract.js: "; *Ilya*’s own model for the words under the notes was trained from Tesseract’s Cyrillic model (Apache License 2.0)." / « ; le modèle propre d’*Ilya* pour les paroles sous les notes a été entraîné à partir du modèle cyrillique de Tesseract (licence Apache 2.0). »
4. Software, last sentence: "The licence text of every component above is gathered in one file: third-party licences." / « Le texte de la licence de chacune de ces composantes est réuni dans un seul fichier : licences des composantes tierces. » (link to `/licences/third-party.txt`)

## Commits

`35560927` C5 tools; `209d006c` IPA Vowel Sans; `76f03e3c` licence file; `8d7a1a02` NOTICES.md; `6274df05` GUIDE draft; `ac9c164c` the ruled wording.

## Gates on the lane (Node 24, Linux)

- Unit: web 7529 passed, 5 skipped (base 7524 + 5 new: 2 licence-file tests, 3 Software-paragraph pins); score-parser 1004 + 5, phonology 462, dictionary 240, blurb 178, integration 159, all as base.
- svelte-check: 0 errors, 3 warnings, as base. Ratchets OK. `vite build` OK.
- Playwright `--project=chromium`: 379 passed, 4 failed, 2 skipped (1.2 h). The four failures are the four that fail on base (lane 136's record): insights-key-lines:780, insights-page:224, repertoire-recedes:13, welcome-sheet:400.

## For the desk

Merge `cloud-lane-140` into `Shane`; it is cut from `f0301215` and touches no file the Find lane (138) is known to change except `GuideContent.svelte`, where the edits are in the Licences section only. Gate 4 on the Mac should read base + 5. The lockfile changed (development tools only): run `pnpm install` before the gates. Then paste section 1 of the readiness items (C5 to C8) into the road plan as DONE with this report's path, and the QUEUE rows as closed.
