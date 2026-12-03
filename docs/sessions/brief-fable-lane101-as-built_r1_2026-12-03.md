# Brief for Fable: the as-built read of `cloud-lane-101`, the OMR models repoint

r1, written by the desk 2026-12-03 14:4x. **Cap 300,000 tokens.** Do not report a token count.

**Verdict required, one of three: MERGE, MERGE WITH FIXES, or DO NOT MERGE.** Nothing merges to
`Shane` without this read (`CONTRACT.md` §1 item 19).

## What was built, and where

**Branch `cloud-lane-101`, tip `4f69c74e`**, cut from `Shane` at `74ccc081`. **Clone it; it is not in
Dann's working tree.** `git clone --depth 1 --branch cloud-lane-101 --single-branch
https://github.com/DannMitton/Ilya` works in a cloud container (`ENVIRONMENT.md`); `gh repo clone`
does not.

- **Brief built against:** `docs/sessions/brief-code-omr-models-repoint_r4_2026-12-03.md`, md5
  `3dd2da5d5ed14851318c5ddf659946e5`, 236 lines. **Read it in full first.**
- **The lane's own report:** `docs/sessions/report-code-omr-models-repoint_r1_2026-12-03.md`, on the
  branch.
- **Your own delta review that cleared r3's CI half:**
  `docs/sessions/review-fable-repoint-r3-ci-delta_r1_2026-12-03.md`, md5 `b00b5a14`. r4 applies its
  two blockers and twelve amendments; **check that it did.**

## What the lane reports, for you to verify rather than trust

1. **Done-whens 1 to 5 and 7 met.** Including: `grep -n liebharc` returns nothing; five
   "downloading" lines and five sizes matching the `MODELS` table from a scratch copy at
   `<scratch>/scripts/`; a fresh scratch with one misspelled asset exits non-zero with `HTTP 404` and
   `1 of 5`; the build negative control exits 1 with the fetch summary as the last script line, no
   `vite` banner and no `apps/web/build/`; the direct script run with no variable exits 0; the strict
   build exits 0 with all five SHA-256 folders present beside `metre/` and `underlay/`.
2. **Done-when 6 NOT met, and the lane says not because of this change.** Both CI jobs fail at the
   same steps on its branch and on `74ccc081` and `26e1d367`.
3. **Step 5 worked on the runner:** five "downloading" lines, no WARNING line, six seconds, cold run
   `47172289303` at commit `e90b36f0`. The warm run `47173618796` at `25a909ce` was a cache miss,
   because a red job saves no cache.
4. **It ran four gates, not eight**, and marked the other four NOT ESTABLISHED because their
   definitions live in `~/Downloads/ilya-ship.sh`, outside the tree. Gate 5 `913 passed | 5 skipped
   (918)`; ratchets exit 0.
5. **A departure from the brief it names itself:** r4 asks that both CI runs be read before the
   report is written; it pushed the report as the warm run completed and added the warm result in a
   second commit.

## The questions this read must answer

1. **Are steps 1, 2, and 3 exactly as r4 specifies?** In particular `apps/web/package.json:10`: is
   `OMR_MODELS_STRICT=1` immediately before `node scripts/fetch-omr-models.mjs`, mid-chain and not at
   the head, with `dev` at `:9` untouched? And is `fetch-omr-models.mjs:22`'s comment one line with no
   `*/` inside it?
2. **Are steps 4 and 5 as specified?** Cache step in BOTH jobs, after "Install dependencies" and
   before "Build web app" and before step 5; key
   `omr-models-${{ runner.os }}-${{ hashFiles('apps/web/scripts/fetch-omr-models.mjs') }}`; step 5
   strict, with `working-directory: apps/web`, before the Playwright step; `webServer.timeout`
   unchanged at 30 seconds.
3. **Did the lane touch anything outside the four files r4 allows** (`fetch-omr-models.mjs`,
   `apps/web/package.json`, `.github/workflows/ci.yml`, and its own report)? **Read `git show --stat`
   on every commit, not the report's file list.** `ENVIRONMENT.md` records that a literal control byte
   in `apps/web/src/lib/library/binder.ts` makes git print `Bin` instead of a diff, and that a lane's
   own report undercounted its files for exactly that reason.
4. **Is the lane's claim that done-when 6's failures predate it true?** The desk measured the same two
   failures independently and reports them below; confirm or correct from the runs themselves.
5. **Does anything in the lane depend on the cache being restorable across the two parallel jobs?**
   r4 says step 5 makes the lane correct either way. Check that.
6. **Is the departure in item 5 above material?** The desk's position is that it is not, since both
   runs are reported; say if you disagree.

## What the desk measured independently, 2026-12-03 13:4x to 14:3x

- **A clean clone of `Shane` at `74ccc081` in a two-core Linux container, Node 22.23.5, pnpm 10.28.0,
  `pnpm install --frozen-lockfile`, then `pnpm test`: exit 0.** apps/web 382 files, 7158 passed, 1
  skipped; dictionary 248; blurb 178; score-parser 913 passed and 5 skipped; phonology 462. **Rerun
  under `TZ=UTC`: identical, exit 0.** So the 16 CI failures do not reproduce off the runner.
- **The e2e job's cause, quoted from the log:** "Cannot install dependencies for ubuntu26.04-x64 with
  Playwright 1.58.2!" and "ERROR: Playwright does not support chromium on ubuntu26.04-x64".
  `runs-on: ubuntu-latest` has moved to Ubuntu 26.04.
- **The build job's cause, as the lane read it:** 16 tests in `live.test.ts` with
  `TypeError: Object.defineProperty called on non-object`. **The desk did not read this itself** and
  marks it the lane's word.
- **Every CI run on `Shane`'s first Actions page has failed**, 25 of them, N.239 to N.263, with N.259
  cancelled. Depth beyond the first page NOT ESTABLISHED.

**Both faults are their own lanes and are NOT this lane's to fix.** Do not make either a blocker
against this lane. Say so if you think that is wrong.

## Constraints

- **Read only. No git writes and no commit.** `status`, `log`, `diff`, `show`, and `ls-files` only,
  always with `git --no-optional-locks`. Cloning is a read.
- **You may run the gates in your own clone** if you want them measured; say which you ran.
- **Do not edit the lane's files or the brief.** Return findings; the desk acts.
- **Do not report a token count.**

## What you could not establish

End with a section headed "What I could not establish", naming every question above you could not
answer and what would answer it.

**NOT ESTABLISHED beats a complete invented answer.**

## The memo

Write to `docs/sessions/review-fable-lane101-as-built_r1_2026-12-03.md`. Do not commit it. Open with
the verdict word, then blockers numbered with `path:line`, then non-blocking findings, then the gates
you measured, then what you could not establish.
