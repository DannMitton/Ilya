# Review of the release-day plan for *Ilya* 2027

r1, 2026-12-10. Reviewer: Fable. Reviewed: `release/plan-release-day-ilya-2027_r1_2026-12-10.md`, against `origin/Shane` at `f1d6b3ac` and `origin/main` at `2b980e7b`.

**Verdict: SEND WITH AMENDMENTS.**

The plan's shape is right: seven stages, rollback and the upgrade test put first, and one voice on the day. Its measured facts mostly hold. It has one wrong statement about how the new build reaches singers, one unstated risk in the rollback, a conflict between the DOI ship and the version ruling, and a Zenodo permanence question that only Dann can answer. Findings 1 to 6 should be fixed before the plan goes to him. None needs a redesign.

## What was checked and holds

- `main` is an ancestor of `Shane`, and `Shane` is 1,432 commits ahead (`git merge-base --is-ancestor`, `git rev-list --count`).
- `main` is at `2b980e7b`, committed 2026-09-20.
- `version.ts:10` reads `'2026b'`. `bug.yml:36` and `claim.yml:40` carry the example. `CITATION.cff` carries `version: "2026b"`.
- There is no `.zenodo.json`. The Zenodo help page says what the plan says about precedence.
- `sw.js` has no `skipWaiting` on either branch.
- The Vercel rollback statements match the Instant Rollback page (last updated 2026-07-07): Hobby reaches the previous deployment only, and auto-assignment of production domains stops after a rollback.
- 100 GB divided by 212.7 MB is about 470.
- The plan has no em dashes and no American spellings.

Not checked: the Vercel deployment id and the branch protection state. Both are attributed to the connector in the plan, and I did not repeat the calls.

## Findings

### 1. HIGH. The plan misstates how the new build reaches a singer on the September build

**The claim** (measured facts, B4, and smoke-test line 10): a singer gets the new *Ilya* only after every tab has closed, so the instruction is "Close every *Ilya* tab, then open *Ilya* again."

**What the code says.** That is true of the new *service worker*, not of the new *app*. The September build is different from `Shane` in three ways that matter:

- It polls for a new build every 60 seconds (`git show origin/main:apps/web/svelte.config.js`, `pollInterval: 60_000`).
- It shows an update notice with a Refresh button that deletes the `ilya-` caches and reloads (`origin/main:apps/web/src/routes/+page.svelte:4996` to `5015`).
- Its worker serves the page itself stale-while-revalidate. `Shane`'s network-first page (row 163) is not in it.

So three things follow:

- **There is no quiet window.** Within a minute of the production build reading Ready, every open September tab shows the notice. One press puts that singer on 2027a, before step 4's smoke test has finished. The rollback's data risk is live from that minute.
- **The instruction is one step short for a singer who has not opened *Ilya* since September.** Their first open is served the stored September page. The new worker installs behind it and waits. Only the second open, or the Refresh button, shows 2027a.
- **There is a mixed state the plan does not name:** the new app running under the September worker (after Refresh, until the tabs close). The September worker has no `/omr/` exclusion and serves every same-address file stale once.

**Fix.**
- Correct the measured fact: "The new worker waits. The new app arrives sooner: the September build shows an update notice within a minute, and its Refresh button loads 2027a."
- Change the singers' instruction in B4 to: "Open *Ilya*. If it says a new version is available, press Refresh. If not, close *Ilya* and open it again. The footer then reads 2027a."
- Add to the upgrade test's brief (B3) both paths as separate cases: Refresh from the notice, and close then reopen. Each checks saved songs, a score reading, and an offline reload after one more online open.
- State in step 3 that singers can receive the build the moment it is Ready.

### 2. HIGH. The rollback's real risk is silent loss on save, not unreadable data, and it can be stated today

**The claim:** whether the September build can read what the new build writes is NOT ESTABLISHED.

**What the code says.** Reading is established by design. Both builds use `ilya-library` at version 1 with identical stores and indices (the `LIBRARY_STORES` blocks are the same on both branches), `RECORD_SCHEMA` is 1 on both, and the voice profile key is `shane.profiles.v2` on both. The September build will open a 2027a song. But `validateRecord` copies only the fields it knows, and `types.ts` says so of each field added since ("an older Ilya drops it"). So after a rollback, a singer who opens a 2027a song in the September build and saves it loses every field added since September, with no message. The same question applies to the voice profile in `localStorage`.

**Fix.**
- Replace the NOT ESTABLISHED line with this finding.
- The downgrade check becomes: write in 2027a, open and save in the September build, reopen in 2027a, and list what is gone.
- Put the consequence in the Rollback section now, not at B7: "Roll back only in the first hours, or when *Ilya* fails to open. Once singers have saved work in 2027a, fix forward."

### 3. HIGH. Zenodo will archive the whole repository, permanently, and nobody has asked Dann

A published Zenodo record's files cannot be removed. The archive is GitHub's zip of the tagged commit. On `Shane` today that is 364 MB and 10,097 files, of which 8,266 are under `docs/`. That includes `docs/memory/` (`DANN.md`, `INBOX.md`, `CONTRACT.md`, and the rest), which carry his words transcribed as written and personal working notes, some health-related. The repository may already be public, but a DOI record is a different kind of permanent.

**Fix.** One question for Dann before Zenodo is switched on: "The archive will hold the desk's working notes forever. Keep them in, or archive the software only?" If software only, add `export-ignore` lines to `.gitattributes` for `docs/sessions` and `docs/memory` before E1. GitHub's release zip honours `export-ignore`; confirm it once on a test tag's zip before relying on it. This is irreversible and under his name, so it is his.

### 4. HIGH. The DOI ship conflicts with the version ruling, and the plan does not say so

"One ship, within the week" puts the DOI into the README, `CITATION.cff`, and the GUIDE. The GUIDE is in the app, and GitHub shows the README from `main`. So the DOI reaches the public only when `main` moves, and ruling 4 makes that 2027b, with ruling 5's planned announcement. Any commit on `main` also builds production, changes the build id, and raises the update notice for every singer.

**Fix.** Say it plainly: the DOI ships in 2027b, with the first batch of fixes. Until then the DOI lives on the GitHub release page and the Zenodo record. Cite the **concept DOI** (Zenodo's "all versions" DOI), not the 2027a version DOI, so the GUIDE's citation does not go stale at 2027b.

### 5. MEDIUM. `date-released` on release day breaks the freeze, and "B9" does not exist

B2 and B3 point to "B9". The plan has B1 to B7. And a `CITATION.cff` edit on the day is a new commit: the build id changes, the build no longer matches E1's frozen commit, and step 2's "nothing else goes to `main` today" is broken. An unvalidated edit to `CITATION.cff` on the day is also the commonest way a Zenodo archive fails.

**Fix.** Leave `date-released` out. Zenodo takes its publication date from the release. Remove both "B9" references and the "if B2 left it to the day" line. Add one line to B2: validate `CITATION.cff` (`cffconvert --validate`) before E1. Ask the Zenodo thread whether to add `abstract` and an ORCID in the same lane.

### 6. MEDIUM. B1 requires group C closed, and C2 says production already serves the current build

Road plan C2's done-when is "C2 serves the current build". If C2 closes before release day, `main` has already moved: production is no longer the September deployment, the rollback target is different, and by ruling 4 the letter has already advanced. The release-day plan assumes the opposite.

**Fix.** One line in B1: "C2 closes on release day, at step 3. It is not a precondition." Amend the road plan to match. In the same edit, list the two records that still say 2026b for this release: road plan F1, and ruling 4's last sentence in `PRODUCT.md`.

### 7. MEDIUM. Nothing tells Dann what to do when a step goes wrong, or where he may stop

For someone who takes one step at a time, the missing branches are the risk on the day.

**Fix.** Add three short things:
- **Stopping points.** "After step 5 you may stop for the day. Steps 6 to 10 can wait until tomorrow. Step 6 and step 10 cannot be undone."
- **Step 2, one path only.** Drop "or GitHub Desktop". Give one line that pins the frozen commit and cannot rewrite history: `git push origin <frozen-sha>:refs/heads/main`. Git refuses it unless it is a fast-forward. Never add `--force`. If it is refused, stop and send the desk the message.
- **Step 7, a failure branch.** "If no record appears in 30 minutes, the desk reads the repository's page on Zenodo for the error. Steps 8 to 10 do not wait for the DOI." The announcement must not depend on the DOI.

### 8. MEDIUM. The September rollback target cannot be confirmed until the day, and one extra push loses it

With one production deployment, the Instant Rollback dialog has nothing to show, so B5's rehearsal proves little. And Hobby reaches only the immediately previous deployment: a second production deployment before step 5 (a re-push, or a Redeploy pressed in the dashboard) makes the first 2027a build the target and puts September out of reach.

**Fix.** Replace B5 with a step 3a on the day: "Dann opens Instant Rollback, sends a screenshot showing the 2026-09-20 deployment, and presses Cancel." Add a rule to step 3: "No second push to `main` and no Redeploy before step 5." Correct Rollback step 2: the dialog's buttons are **Continue**, then **Confirm Rollback**.

### 9. MEDIUM. The smoke test needs a prepared September device, and it must be the right origin

Smoke-test line 10 assumes a device that holds September data on `ilya.dannmitton.com`. Preview addresses are different origins and hold different storage, so a device used only for `Shane` previews does not count.

**Fix.** Add to B7: "On one browser profile, open `ilya.dannmitton.com`, save one song and one voice, and export both. Do not open it again until step 4." The exported files are the safety copy and the comparison.

### 10. MEDIUM. The GUIDE will cite the year 2027 for a release that Zenodo may date 2026

`GuideContent.svelte:76` and `:391` print the citation as "*Ilya* 2027a. 2027." from `ILYA_VERSION_YEAR`. If the release is published in December, Zenodo's publication date is 2026 and the two citations disagree.

**Fix.** Add to B6: "On or after 2027-01-01 is cleanest." If Dann releases earlier, he accepts the mismatch knowingly. Do not backfill a date.

### 11. LOW. The tag `2027a` is a valid hexadecimal string

Git can read `2027a` as the start of a commit id. A tag wins today, but it is a known source of confusing messages. The repository's other tags are prefixed (`omr-models-465`, `pre-n174-2026-09-27`).

**Fix.** Tag `v2027a`. The version string stays `2027a` in `CITATION.cff`, which is what Zenodo reads. After step 7, check the record's version field reads `2027a`; that field can be edited. Never move or delete the tag after publishing.

### 12. LOW. Zenodo archives every release in the repository, not only *Ilya*'s

Once switched on, a future models release (the next `omr-models-…`) becomes a new "version" of *Ilya* under the same concept DOI.

**Fix.** One line in After release: "Before publishing a models release, switch the repository off on Zenodo, then on again afterward." Also: never delete the `omr-models-465` release, because the models host builds from it.

### 13. LOW. Hobby's transfer limit: say what happens at the limit

The arithmetic is right. The consequence is missing: on Hobby the limit pauses service, it does not bill, and the pool is shared across the account's projects.

**Fix.** One sentence, and replace the daily check (see finding 15).

## 3. Is the 2027a decision sound?

**Yes.** Ruling 3 says a year and a letter; ruling 4 says the letter advances when `main` moves. `main` has not moved since September, so 2026b was never released, and the first move under the name Dann chose is 2027a. Using "*Ilya* 2027" as the public name and 2027a as the version string honours both his ruling and his new wish.

Two cautions:

- The readiness file (section 4) records his words as replacing "2026b" in the tag, the release, and `CITATION.cff` with "Ilya 2027". The plan departs from that, rightly, but the version string becomes permanent on Zenodo and it is a naming question. It should go to Dann as a one-line yes, not as "decided by the desk". Offer it as: "Public name *Ilya* 2027, version 2027a in the footer and citation. Yes?"
- Record his 2026-12-10 words in `PRODUCT.md` beside the ruling, since ruling 4 still ends "The release of 2026-11-20 is 2026b" (finding 6).

## 4. What to cut

14. **A screenshot after every step.** The desk can read steps 1, 3, 7, and 8 itself through git and the connectors. Ask Dann for three: the push result, the rollback dialog, and the published release.
15. **The daily Vercel usage check.** Replace with Vercel's usage notification email, and one look at day 3 and day 7.
16. **The full ten-line smoke test on two devices.** D1, C7, and B7 have already walked this commit. On production, test only what production alone can show: the footer and build id, a score reading (the models host and headers), the prepared September device (both upgrade paths), offline reopen, and the Report email. Dann's iPhone: the footer, and one microphone recording.
17. **B5 as a separate rehearsal.** Folded into step 3a (finding 8).
18. **The filed 15-minute review.** Three lines in `STATE.md`'s handover do the same work.
19. **Prepare the GitHub release as a draft the evening before** (notes pasted, tag typed, target `main`). This is a simplification, not a cut: step 6 becomes one press on Publish.

## 5. Style

Clean. No em dashes, Oxford commas present, Canadian spelling throughout, sentences plain. Three small points:

- "B9" is a dead reference (finding 5).
- Step 2 offers two ways to do one thing. Give one.
- "NOT ESTABLISHED" should be replaced by what is now known (finding 2).

## Method and limits

I read the plan, the road plan's groups C to F, the ruling in `PRODUCT.md`, the readiness file, and both branches' `sw.js`, `svelte.config.js`, `app.html`, the update notice, `library/driver.ts`, `library/idb.ts`, `library/library.ts`, `library/types.ts`, and the profile store. I fetched Vercel's Instant Rollback page and Zenodo's two help pages. I ran no build and opened no browser, so the service worker findings are read from code, not observed. Two statements rest on my knowledge and not on a page read today: that GitHub's release zip honours `export-ignore`, and that an invalid `CITATION.cff` fails Zenodo's archive. The fixes for both include a check.
