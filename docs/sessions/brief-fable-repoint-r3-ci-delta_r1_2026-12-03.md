# Brief for Fable: delta review of the repoint brief r3, the CI half only

r1, written by the desk 2026-12-03 12:4x. **Cap 200,000 tokens.** Do not report a token count.

## What you are reviewing, and what you are not

The brief is `docs/sessions/brief-code-omr-models-repoint_r3_2026-12-03.md`, md5
`5ce4de21931f9f86cf46365b00aa6f16`, 159 lines. **Review the CI half only.** It was added after
r2 and no reviewer has seen it. Everything else in the brief carries your own two reviews and is
out of scope.

**IN SCOPE, by name:**

1. The opening paragraph headed "THE FINDING THAT CHANGES THIS LANE'S SIZE", every claim in it.
2. Step 4, caching the models in both jobs.
3. Step 5, the explicit fetch in the end-to-end job, including the DESK DEFAULT that the step is
   not strict.
4. The paragraph "Do not raise `webServer.timeout`".
5. Done-when 4 (the negative control on the build) and done-when 6 (CI, proved rather than
   assumed).
6. The section "What the lane must report at once", insofar as it bears on CI.
7. The third and fourth bullets of "What is NOT ESTABLISHED" (the cache across two parallel jobs,
   and homr restoring its files).

**OUT OF SCOPE:** steps 1, 2, and 3, and done-whens 1, 2, 3, 5, and 7. You reviewed those at r1
and r2 and r3 applies your amendments. Do not re-litigate them. If something in the CI half
breaks one of them, say so and name which.

## What the desk measured this session, for you to check rather than trust

Every one of these is a desk measurement taken 2026-12-03 12:3x. **Check each against the tree
and say so where it is wrong.**

1. `.github/workflows/ci.yml:3-5` is `on: push` with no branch filter, so CI runs on
   `cloud-lane-101`, and done-when 6 is reachable on the lane's own branch.
2. The job key `e2e:` is at `ci.yml:98`, and `:102` is its `name:`. **The brief cites the job as
   `ci.yml:102-134`, which is off by four lines at the start.** Confirm the correct span.
3. All five release assets answer 200 unauthenticated, and the redirect host is
   `release-assets.githubusercontent.com`. The brief marks that host NOT ESTABLISHED; it is now
   established and the brief needs updating.
4. A misspelled asset name on `omr-models-465` answers 404, by `curl` and by
   `fetch(url, {redirect: "follow"})` in node, which is the call `fetch-omr-models.mjs:117`
   checks. The brief marks that NOT ESTABLISHED; it is now established.

## Your reading list, exact paths, all under the repository root

The repository is at `$HOME/mnt/ilya-rewrite` through the desktop bridge. Use
`mcp__remote-devices__device_bash` to read it. Branch `Shane` at `083ca473`, working tree clean.

- `docs/sessions/brief-code-omr-models-repoint_r3_2026-12-03.md`, in full.
- `.github/workflows/ci.yml`, in full (142 lines). Both jobs.
- `apps/web/playwright.config.ts`, in full.
- `apps/web/package.json`, the `scripts` block.
- `apps/web/scripts/fetch-omr-models.mjs`, in full.
- `docs/sessions/review-fable-brief-omr-models-repoint_r1_2026-12-03.md` and
  `review-fable-brief-omr-models-repoint-r2_r1_2026-12-03.md`, so you do not repeat yourself.
- `docs/memory/CONTRACT.md` sections 0, 0.4, and 4, if you need the rules the brief answers to.

## The questions the desk most wants answered

Answer these from the tree, not from general knowledge of GitHub Actions.

1. **Does step 5 actually remove the failure the finding paragraph describes?** The claim is that
   an explicit fetch before the Playwright step puts the 213 MB download outside the web server's
   thirty seconds, and that `pnpm dev` then skips all five at `fetch-omr-models.mjs:129-131`.
   Check the skip's own condition: it compares size AND SHA-256 of a file already on disk.
2. **Is the cache key sound?** The brief keys on
   `hashFiles('apps/web/scripts/fetch-omr-models.mjs')`. Does that file's hash move when and only
   when the model set or the release moves? Name what else edits that file.
3. **Does the build job need step 5 too, or does its own `build` script cover it?** The brief puts
   the explicit fetch in the end-to-end job alone.
4. **Does anything in either job run before the cache restore that would defeat it?**
5. **Is the non-strict end-to-end fetch defensible?** It is a DESK DEFAULT, Dann's to overrule. If
   a silent partial fetch there would make a Playwright failure unreadable, say so.
6. **Is done-when 6 measurable as written?** "Reaches the Playwright step" and "the elapsed time of
   step 5's explicit fetch on a cold cache and on a warm one". Can a lane report both without
   access Dann has not granted?
7. **Does done-when 4 name evidence that distinguishes the intended failure from an unrelated
   one?** It is your own blocker NB1 from the r2 delta; check that r3 closed it.

## Constraints

- **Read only. No git writes of any kind**, and no commit. `status`, `log`, `diff`, `show`, and
  `ls-files` are allowed, always with `git --no-optional-locks`.
- **Do not edit the brief.** Return amendments; the desk applies them.
- **Do not run the gates, do not clone, and do not install.** This is a read of the tree.
- **Do not report a token count.**

## What you could not establish

End the memo with a section headed "What I could not establish", listing every question above you
could not answer from the tree and what would answer it.

**NOT ESTABLISHED beats a complete invented answer.**

## The verdict and the memo

Write to `docs/sessions/review-fable-repoint-r3-ci-delta_r1_2026-12-03.md`. Do not commit it.

Open with one of exactly three verdicts on the CI half: **SEND**, **SEND WITH AMENDMENTS**, or
**DO NOT SEND**. Then:

1. **Blockers**, numbered, each with a `path:line` and what breaks if the lane runs as written.
2. **Amendments**, numbered, each with the brief's own line number, the text to change, and why.
3. **The desk's four measurements**, each marked confirmed or corrected with the line you read.
4. **What I could not establish.**
