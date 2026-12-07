# Review: brief "hygiene batch one, five small rows already on the record" (r1)

**Verdict: BLOCK.** One blocking finding, repaired by one sentence in the brief. No ruling of Dann's is touched, and no row is a taste call. An r2 that carries the repair can go to a lane without a second review; the eight amendments can ride in the same revision.

Reviewer: Fable 5.2, 2026-12-06 Eastern (2026-12-07 UTC). Read on `Shane` at `a6ae4644`; the working tree was dirty in three untracked briefs under `docs/sessions/` only (this one, `brief-code-accidentals-as-printed_r1`, `brief-code-loupe-mark-on-a-first-entry_r1`). No source file differed from the commit. Brief read in full (48 lines, md5 `606ac897...`). Also read: `docs/memory/QUEUE.md:37`, `:41`, `:43`; `docs/sessions/review-fable-lane99-as-built_r1_2026-12-03.md:67`, `:114`; the two sibling briefs' line 3 and line 38.

## Findings

### 1. BLOCKING. Done-when 1 cannot pass on a correct repair

Read: `apps/web/src/lib/library/binder.ts:77`; measured with `git diff --no-index --numstat` on a scratch copy of the file and a copy carrying the brief's exact repair.

The brief says: "`git diff --numstat` of `binder.ts` against the base prints numbers, not `-	-`." Git calls a diff binary when **either** side is binary. The base blob holds the NUL, so base against repaired is still binary:

```
-	-	a.ts => b.ts          (base copy against repaired copy)
306	0	/dev/null => b.ts     (nothing against repaired copy)
-	-	/dev/null => a.ts     (nothing against base copy)
```

The lane would make the right repair, fail its own done-when, and under "stop and report, do not improvise" stop there.

Repair, replacing the first sentence of done-when 1 with three checks on the file itself, each of which fails on the base:

- `git grep -Ic '' -- apps/web/src/lib/library/binder.ts` prints `...binder.ts:306` (on the base it prints nothing and exits 1; measured).
- `LC_ALL=C tr -d '\11\12\40-\176\200-\377' < apps/web/src/lib/library/binder.ts | wc -c` prints `0` (on the base, `3`; measured: the three bytes are `\0 037 177`, and they are the file's only control bytes).
- `git diff --numstat 4b825dc642cb6eb9a060e54bf8d69288fbee4904 HEAD -- apps/web/src/lib/library/binder.ts` (the empty tree against the lane's tip) prints `306	0`.

The first diff of `binder.ts` that prints content is the next one after this lane merges, not this lane's own. The report says so, and the desk reads this lane's change outside git, as it did lane 100's (`QUEUE.md:43`).

### 2. AMENDMENT. The binder test is owed, not conditional, and the brief should say what it holds

Read: `library/binder.test.ts` (403 lines), `library/binder-build.test.ts`, `page-name.test.ts`. `command grep -a -rn sanitizeFileName apps/web/src` finds three lines, all in `binder.ts` (`:73`, `:93`, `:97`): no test calls it by name. A grep of the three test files for `\t`, `\n`, `\x`, and `\u00` finds nothing. **No test exercises the control-character branch.** Strike the brief's first "could not be established" bullet and the words "if none exercises a control character".

Repair in done-when 1: "Add one test to `library/binder.test.ts` on `sanitizeFileName` (exported, `binder.ts:73`): `'a\u0000b\u001fc\u007fd'` becomes `'a b c d'`, and `'a\u0000\u001f\u007fb'` becomes `'a b'` (`:78` collapses the run). The characters sit between letters, because `:79` trims the ends. **Write them as `\u` escapes in the test too**, and run the `tr` count of finding 1 on `binder.test.ts`: it prints `0`."

This test passes on the base, by design: it is the guard that the escaped class is the same class. A doubled backslash in the repair fails it. Say so in the brief, so the lane does not report "passes on base" as a fault.

The tree has a recorded trap here: a tool wrote an escape as the character it names. The byte count is the check that it did not happen.

### 3. AMENDMENT. Row 5b calls a true clause false, and the true comment can be written now

Read: `score/loupe-print.svelte.ts:199-206` (the comment is `:199-205`, not `:198-205`; both quoted clauses are on `:202`); `score/LoupePrintStrip.svelte:16`, `:62-71`; `score/Loupe.svelte:860`, `:2493-2494`; `score/loupe-fit.svelte.ts:33-53`; every use of `loupeZoom` under `apps/web/src`.

What the code does:

- `apertureScale` returns `Math.min(1, Math.max(fit, floor) * o.zoom * o.pinch)` (`:210`).
- On the phone its two callers pass `zoom: loupeZoom.factor` (`LoupePrintStrip.svelte:66`, `:71`). On the desktop the one call passes `zoom: 1` (`:69`).
- `loupeZoom` is stepped only by the foot pair (`Loupe.svelte:2493-2494`), and nothing in the engraving reads it: its uses in `Loupe.svelte` are the import (`:39`), a comment (`:860`, "THE ZOOM NO LONGER REACHES THE ENGRAVING ... `loupeZoom` drives the print alone, on the phone"), and those two buttons.

So, of the two clauses the brief quotes:

- "ON THE PHONE the Loupe's plus and minus do too": **true.**
- "(JOINING item 14: one zoom for the picture and the notes)": **false.** This is the only clause my 2026-12-03 read named (`review-fable-lane99-as-built_r1_2026-12-03.md:114`).
- "the foot pair never reaches the engraving any more": **true.** The brief reads as though I named it false. I did not.

Repair: replace row 5b's repair with the text. "On `:202`, replace `(JOINING item 14: one zoom for the picture and the notes)` with `(the foot pair drives the print alone since the engraving's zoom retired, Dann 2026-12-01 18:54)`. Change nothing else in the comment." Strike the third "could not be established" bullet. Done-when 5 gains a check that fails on the base: `command grep -c "one zoom for the picture and the notes" apps/web/src/lib/score/loupe-print.svelte.ts` prints `0` (base: `1`).

### 4. AMENDMENT. Row 5a: give the sentence, so the lane composes nothing

Read: `components/Drawer/RootPanel.svelte:51-55` (as quoted); `apps/web/src/routes/+page.svelte:4450-4453`; `git log -S handlePrint` (last touched by `37a1a05d`, row 137, which is lane 100's commit on `binder.ts` too). `command grep -rn handlePrint apps/web/src apps/web/e2e apps/web/e2e-phone` returns `RootPanel.svelte:54` alone: **the brief's claim is TRUE.**

Print today is one inline handler: `+page.svelte:4452`, `<button class="sheet-print-btn" type="button" onclick={() => window.print()}>`. `page-name` has no print handler to describe; the brief's "read from `+page.svelte` and `page-name` code" sends the lane looking for one.

Repair: "`:53-54` become: `sits under the sheet, rendered by `+page.svelte`, whose button calls` / ``window.print()` itself. The guard left with it because the`. Five lines stay five." Done-when 5 gains: `command grep -rc handlePrint apps/web/src` totals `0` (base: `1`).

JUDGEMENT: the wording is mine and plain; it is a comment, not copy, and the desk may reword it.

### 5. AMENDMENT. Done-when 3 can be measured in the sandbox, and should fail on the base there

Read: `apps/web/e2e/loupe-aperture.test.ts:10-32` (its rig, `e2e/loupe-aperture-rig.ts`, is imported at `:8` and was not read), `apps/web/playwright.config.ts:58-63`.

The brief leaves row 3 to "a dev server ... a scanned song", and falls back to Dann's Mac. It need not. The `raise` helper of the very spec row 4 repairs attaches a synthetic scan, opens the Loupe, and waits for `.print .strip img`, which is `LoupePrintStrip` mounted with a strip. The config's web server is `pnpm dev`, so Svelte's dev warnings are on.

Repair, replacing done-when 3: "A scratch spec outside the tree's `e2e/` (or a temporary `page.on('console')` listener, removed before the commit) runs `raise(page)` from `e2e/loupe-aperture.test.ts` and counts console messages containing `assignment_value_stale`. Base: the count, recorded (the queue row says two per open, and `raise` opens twice). After: `0`. The scratch spec is not committed."

The mechanism, read and not run: Svelte 5.50.1 wraps an `=` assignment to a member in `$.assign` when its parent is not an `ExpressionStatement` and the right side is not a primitive (`svelte/src/compiler/phases/3-transform/client/visitors/AssignmentExpression.js`, the `should_transform` test), and `$.assign` warns when the stored value is a proxy that differs from the right side (`svelte/src/internal/client/dev/assign.js:13-17`). `loupePrint.reach` is `$state` (`loupe-print.svelte.ts:71`). The brief's statement form makes the parent an `ExpressionStatement`, so the wrap goes. **The repair is right.** `LoupePrintStrip.svelte:76` is the only `void (x.y = {...})` in `apps/web/src` (grep).

### 6. AMENDMENT. The boundary sentence leaves out `score/loupe.ts` and `scripts/ratchets.json`

Read: the Loupe brief's line 3 ("this lane owns `score/loupe-ink.ts`, `score/loupe.ts`, and `score/Loupe.svelte`") and line 38; the A7 brief's line 3 and line 38, and its three mentions of `scripts/ratchets.json`.

This lane's files, all told: `library/binder.ts`, `library/binder.test.ts`, `packages/score-parser/package.json`, `score/LoupePrintStrip.svelte`, `apps/web/e2e/loupe-aperture.test.ts`, `components/Drawer/RootPanel.svelte`, `score/loupe-print.svelte.ts`, and its report. **None is owned by either sibling, and the boundaries hold.** Three gaps in the wording, none a collision today:

- The brief's never-edit list omits `score/loupe.ts`. Add it.
- `node scripts/ratchets.mjs` prints "lower me" lines on the base (`Loupe.svelte: 2992 -> 2987`, `pipeline.ts: 901 -> 896`, `pairings.ts: 1422 -> 1372`, `ScoreUploader.svelte: 867 -> 865`). A tidy lane told to run the ratchets may lower them, and A7 edits `scripts/ratchets.json`. Add: "**This lane does not edit `scripts/ratchets.json`.** The lower-me lines are the desk's." None of this lane's files has a ceiling; the largest it touches is `LoupePrintStrip.svelte` at 443 lines, so "no ceiling raised" is true by construction.
- The Loupe brief's do-not-touch list names five of this lane's files and omits `library/binder.test.ts` and `packages/score-parser/package.json`. The A7 brief's names three and omits `RootPanel.svelte`, `e2e/loupe-aperture.test.ts`, and `packages/score-parser/package.json`. A7 works under `packages/score-parser/src/` and has no stated reason to open the package's `package.json`, but it is the one file of this lane inside A7's package. One clause in the A7 brief closes it.

`loupe-row-e.test.ts:126-127` reads `Loupe.svelte`'s source for `loupePrint.reach.out` and `.in`. Row 3 keeps `reach`'s name and shape, so that test and the Loupe lane's file are unaffected. No test reads `LoupePrintStrip.svelte`, `RootPanel.svelte`, or the `apertureScale` comment as text (grep of `*.test.ts`, `e2e/`, `e2e-phone/`).

### 7. AMENDMENT. The Playwright command has no working directory

Read: `apps/web/playwright.config.ts` (the config lives in `apps/web`); `e2e/loupe-aperture.test.ts:5`.

Step 1 writes `pnpm exec playwright test e2e/loupe-aperture.test.ts --project=chromium`, beside three commands that carry `--filter`. From the repository root it finds no config. Repair: use the spec's own line, `pnpm --filter @ilya/web exec playwright test --project=chromium loupe-aperture`.

### 8. AMENDMENT. Row 2: say the line

Read: `packages/score-parser/package.json:1-8` (no `license`; `description` on `:5`, `type` on `:6`); `package.json:5`; `apps/web/package.json:6`; `packages/blurb/package.json:6`; `packages/dictionary/package.json:6`; `packages/phonology/package.json:6`; `CITATION.cff:11`; `LICENSE:1-2`. **Every claim in row 2 is TRUE.**

Repair: "after `description` (`:5`) and before `type`, as `packages/blurb/package.json:5-7` has it." Done-when 2 fails on the base (it prints `undefined`) and is measurable as written.

Not a taste call: `QUEUE.md:41` files it as a DESK DEFAULT that "states a fact already settled".

### 9. AMENDMENT. Done-when 4's escape clause should name the one acceptable failure

Read: `e2e/loupe-aperture.test.ts:42-47`; `i18n.ts:757` (`'Ilya could not place this bar on the print.'`); `review-fable-lane99-as-built_r1_2026-12-03.md:67`. **Row 4's claims are TRUE**, and `:46` is the last assertion of the `:42` test, so the two before it passed on 2026-12-03. No other spec in `e2e/` or `e2e-phone/` expects the old sentence (grep).

"Or the report says why it still fails" lets a lane close the row red. Repair: "passes. If it fails after the repair, the lane changes nothing further in the spec, quotes the failing line and the received value, and the row stays open."

### 10. NOTE. Is anything a taste call dressed as hygiene? No

- Row 1: the same character class, written in escapes. No behaviour.
- Row 2: a field every sibling carries, matching `LICENSE` and `CITATION.cff`.
- Row 3: a dev-only warning; production builds never wrap the assignment.
- Row 4: a spec brought to a ratified string. The string is not touched.
- Row 5: two comments. Finding 3 and finding 4 give the words, which removes the one place a lane could have composed.

The three things left out are left out for sound reasons, each checked: the four `Loupe.svelte` comments are the Loupe lane's file; `engines.node` is a deployment setting; `loupe-row-e.test.ts:72-76` is a judgement of intent.

### 11. NOTE. Citations

Drifted, none changing a repair:

- `score/loupe-print.svelte.ts:198-205`: the comment is `:199-205`; `:198` is blank.
- Row 1's repair writes the regex with `/g`; the claim line above it quotes it without. The tree has `/g` (`binder.ts:77`), so the repair is right and the quotation is short by a flag.
- "removed by lane 100": the tree shows `37a1a05d`, "Row 137". `QUEUE.md:43` ties lane 100 to the same commit's `binder.ts` change, so this is one event under two names.

Checked and correct as cited: `binder.ts:76`, `:77`, `:78`, and `od -c` offset `0006640` (`[ \0 - 037 177`); `QUEUE.md` sixth, seventh, and eighth rows (`:43`, `:41`, `:37`); `LoupePrintStrip.svelte:76`, quoted exactly, with its comment on `:75`; `e2e/loupe-aperture.test.ts:42`, `:46`; `i18n.ts:757`; `RootPanel.svelte:51-55`; `review-fable-lane99-as-built_r1_2026-12-03.md:67`, `:114`; the gate 3 line "0 errors and 12 warnings in 5 files" (five times in `docs/memory/STATE.md`, and `QUEUE.md:37`).

## Each done-when against the base

| Done-when | Measurable | Fails on the base |
|---|---|---|
| 1, `--numstat` against the base | yes | yes, and also after a correct repair (finding 1) |
| 1, the binder test | yes, once finding 2 fixes its inputs | no, by design: a guard |
| 2, `license` | yes | yes (`undefined`) |
| 3, no warning | only with finding 5 | yes by the queue row; not run by me |
| 4, the spec | yes | yes by the 2026-12-03 read; not run by me |
| 5, the comments | by eye as written; by grep with findings 3 and 4 | yes with the greps (`1` and `1`) |
| 6, gates | yes | no, by design: a guard |

## What I could not establish

- **Whether the warning prints under Playwright on the base.** The compiler and runtime paths were read (finding 5); no browser was opened and no server started.
- **Whether `e2e/loupe-aperture.test.ts:42` passes after the string change.** Read, not run. It rests on my 2026-12-03 run reaching `:46`.
- **Gate 3's count on `a6ae4644`.** Not run. The figure is the tree's own record, not my measurement.
- **Gates 4 and 5.** Not run. `node scripts/ratchets.mjs` was run once, read-only: "ratchets: OK."
- **That `git diff --numstat` against the empty tree prints `306	0` for the lane's real commit.** Measured with `--no-index` on scratch copies, which exercises the same binary test; the lane's test adds no line to `binder.ts`, so 306 holds if the repair is one line for one line.
- **Whether a cloud sandbox has the Chromium that `--project=chromium` needs.** `AGENTS.md` records one full Playwright run in a Linux sandbox on 2026-09-26; nothing later was read.
- **Whether A7 will open `packages/score-parser/package.json`.** Its brief was read at two lines and by a grep of file names only, not in full.
