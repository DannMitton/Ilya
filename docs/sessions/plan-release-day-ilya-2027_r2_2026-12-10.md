# Release-day plan for *Ilya* 2027

r2, 2026-12-10. r1 is superseded. Fable reviewed r1 (SEND WITH AMENDMENTS, `review-fable-plan-release-day_r1_2026-12-10.md` beside this file); all thirteen findings and its cuts are applied here.

This plan expands group F of the road plan (`docs/sessions/plan-desk-road-to-the-walk_r2_2026-12-02.md`, F1 to F3) into a runsheet. It does not reorder groups A to E, and it carries no dates.

**The template.** Most software teams release in seven stages: freeze, go or no-go, deploy, verify, announce, watch, and review. This plan keeps those stages and fits them to *Ilya*: one maintainer, a static web app with a service worker, Vercel's Hobby plan, and saved work that lives only on each singer's device. That last fact shapes everything. A bad release can cost a singer their songs, so the upgrade test and the rollback matter more than speed.

**Who does what.** "Dann" marks a step only he can do. "Desk" marks a step the desk does or guides. On the day, only the desk gives Dann hands-on steps.

---

## What is measured today (2026-12-10)

- **Production** (`ilya.dannmitton.com`) serves one deployment, `dpl_J14bV1A9e4wvt9KFsdQbkpXhbCe7`, built from `main` at `2b980e7b` on 2026-09-20. It is the project's only production deployment (Vercel connector).
- **Moving `main` is a fast-forward today.** `main` is an ancestor of `Shane`, which is 1,432 commits ahead. `main` has no branch protection. 2026b (B2a) keeps this true because `cloud-lane-130c` merges it into `Shane`.
- **The version lives in one constant**, `apps/web/src/lib/version.ts:10` (`'2026b'`), plus `CITATION.cff` and the issue forms' examples (`bug.yml:36`, `claim.yml:40`). The GUIDE's citation takes its year from the same constant (`ILYA_VERSION_YEAR`, `GuideContent.svelte:76`).
- **Singers on the September build reach the new one quickly.** The upgrade test saw the old page served once, then the new *Ilya* on the next open after every tab closed (`static/sw.js` has no `skipWaiting`, Dann's N.72 ruling). A September page left open shows "A new version of Ilya is ready." / « Une nouvelle version d'Ilya est prête. » about 55 seconds after the deploy, and its Refresh button loads the new *Ilya* at once (measured, `cloud-lane-130` `7fc32e95`; screenshot `upgrade-test/update-toast-on-production.png`). Either way there is no quiet window: singers can reach 2027a before the smoke test ends.
- **Upgrading loses nothing tested; rolling back does** (upgrade test, `upgrade-test/findings-upgrade-test_r1_2026-12-10.md` beside this file). A rollback reaches singers on their very next open. The September build then rewrites any song it opens, even with no edit, without the fields it does not know (transposition, octave reading, tempo, published poem and glosses, word marks, and the rest), and French glosses lose their language tag. Re-upgrading does not restore them. Voice profiles survive.
- **Scanned songs are read again** by the new reader on first opening, so a singer's hand corrections on a scan made in the September build must be redone. *Ilya* keeps them and says so. (Upgrade test, inferred from the code; a real-device check is still owed.)
- **Zenodo will read `.zenodo.json`**, which the Zenodo thread added on `cloud-lane-129` (`19217de4`). When it exists, Zenodo ignores `CITATION.cff` ([Zenodo help](https://help.zenodo.org/docs/github/describe-software/zenodo-json)). Its explicit version is held equal to `ILYA_VERSION` by `zenodo.test.ts`. Zenodo archives the repository's release zip: about 364 MB today, mostly `docs/`.
- **Rollback on Hobby reaches one step back only**, and after a rollback Vercel stops promoting new pushes until a deployment is promoted again ([Vercel, Instant Rollback](https://vercel.com/docs/instant-rollback)). A second production deployment on the day would replace the September build as the rollback target.

---

## Two labels

- **Version string: 2027a.** Dann's ruling of 2026-11-15 makes the version a year and a letter, advancing each time `main` moves. 2026b is now the patched September build (B2a), so this release is 2027a. "*Ilya* 2027" is the public name in the announcement and the release notes; the footer, About, exports, issue forms, and citation say 2027a. The next move of `main` is 2027b.
- **Git tag: `v2027a`.** A bare `2027a` is a valid commit abbreviation in hexadecimal, which git can confuse with a commit. The tag carries a "v"; the version string does not. Zenodo's version label comes from `.zenodo.json`, not the tag.

**RULED by Dann, 2026-12-10 02:10 UTC (Zenodo thread's card): the version reads 2027a.** The tag `v2027a` follows from it. His words go into `PRODUCT.md` beside the 2026-11-15 ruling, and road plan F1 changes "2026b" to "2027a".

---

## Before release day

Anything that changes a screen or a file lands before E1, the frozen build, because E2 captures every picture from that build.

### B1. Close the road plan's groups A to E

Add three checks from the upgrade test to E3a, the freeze walk:

- The iPhone upgrade check, on a rehearsal alias, never on production (steps in `tools/upgrade-test/README.md`, `cloud-lane-130`).
- A scanned-song check on a real device: a production song read from a PDF or photo reports its corrections as kept but no longer finding their note.
- A schema 2 binder round trip, once lane 131 reaches `Shane`.

Groups A to D closed, with C5 to C8 included (`/mnt/project-files/audit/release-readiness-items_2026-12-10.md`). **One exception: C2** ("production serves the current build") cannot close before release day. It closes at day step 3. E1 to E6 done and ratified.

### B2. The version lane, before E1

- `version.ts` to `'2027a'`, and its tests.
- `CITATION.cff` and `.zenodo.json`: version 2027a. The three files move together. Leave out `date-released`, so the frozen files never need a change on the day. Validate both before E1.
- The issue forms' examples to "2027a, build abc1234".
- Any GUIDE or About text that names 2026b.
- The archive is software only (RULED by Dann, 2026-12-10 02:11 UTC). The `.gitattributes` export-ignore rules for `docs/memory` and `docs/sessions` are built on `cloud-lane-129` (`42b2835e`) and must be on `Shane` before E1.

### B2a. Put 2026b live on `main`, shortly before release day (Dann chose the patch 02:36 UTC and named it 2026b, 2026-12-10)

**2026b** is the September build plus one patch: it keeps song fields it does not know, and the gloss language, so a rollback to it loses nothing (harness 45 of 45). Its header, page logo, and colophon read 2026b in EN and FR.

- **Branches:** `cloud-lane-130b` (`88401ab0`) is 2026b itself, `main` `2b980e7b` plus the patch. `cloud-lane-130c` (`eb2f7e28`) is `Shane` with 2026b merged in, so `main` stays an ancestor of `Shane` and day step 2 stays a fast-forward. Only `library.ts` and `library.test.ts` differ from `Shane`; gates on 130c: 7494 passed, 5 skipped, svelte-check 0 errors, ratchets OK.
- **Order for the desk:** ship `cloud-lane-130c` into `Shane` before E1. Then, shortly before release day, put 2026b live on `main` and check it on `ilya.dannmitton.com`.
- **It must be the last production deployment before day step 2**, because Hobby's Instant Rollback reaches one deployment back. Nothing else reaches production in between, and nobody presses Redeploy.
- **Marked by a git tag only, and named in the 2027 notes** (RULED by Dann, 2026-12-10 03:05 UTC). No published GitHub release, so Zenodo does not archive it. The 2027 notes say that 2026b, a quiet safety update, came first.

### B3. The readiness items Dann approved on 2026-12-10

Each has its own thread; this plan only checks that each is done.

- **The upgrade test** (thread "Design the upgrade test"), with three paths: a singer who presses Refresh; a singer who ignores the notice and reopens later; and the downgrade: save in 2027a, save again in the September build, reopen in 2027a, and list what is gone.
- **The privacy statement** in the GUIDE, EN and FR.
- **Export and import** taught in the GUIDE, with an exported file reopened in the frozen build.
- **Zenodo** (thread "Archive Ilya 2027 on Zenodo"). Its steps, wording, and the questions it brings Dann (what the archive holds, and when the DOI ships) live in `/mnt/project-files/zenodo/steps-for-dann_r1_2026-12-10.md` and `wording-for-ruling_r2_2026-12-10.md`. This plan only checks that it is switched on before day step 6.

### B4. The release notes, EN and FR as equals

One short "What's new in *Ilya* 2027" / « Nouveautés d'*Ilya* 2027 », used three times: the GitHub release, the announcement (F2), and the colleagues' packet (F3). It says once that *Ilya* is now under the AGPL. It tells singers with scanned songs that their hand corrections may need redoing once. Returning singers see the welcome sheet once (kept, RULED by Dann 2026-12-10 03:06 UTC), and the notes say so. It tells current singers how to receive it:

> Open *Ilya*. When it says a new version is ready, press Refresh. If no notice appears, close *Ilya* and open it again. The footer then reads 2027a.

Dann rules the English and French together in one sitting before the ship that carries them. The desk also prepares the GitHub release as a **draft** the evening before, so day step 6 is one button.

### B5. Choose the day

The desk proposes, Dann picks. Prefer **2027-01-01 or later**: the GUIDE's citation says 2027, and a December archive date would disagree with it. If he releases a few days earlier, he accepts that mismatch knowingly. Choose a weekday with three free hours and a free next morning, not a Friday, and not before travel or a heavy teaching day.

### B6. Go or no-go, the evening before

The desk checks and reports in one message. Every line reads yes:

- `Shane` sits at the frozen commit, and its gates passed on Dann's Mac.
- The `Shane` preview passed the desk's walk (D1).
- The upgrade test passed on all three paths, and 2026b (B2a) is production.
- Zenodo is switched on.
- **The export-ignore check:** `git archive` of the frozen commit holds no `docs/memory` or `docs/sessions` (except the 23 test fixtures kept there), and comes to about 36 MB and 2,015 files, as measured on `cloud-lane-129`.
- The release notes and announcement are ratified in both languages, and the draft release is ready.
- **A prepared September device:** on `ilya.dannmitton.com` itself (previews are a different site, with separate storage), Dann saves one song and one voice profile, exports both, and leaves that browser alone until day step 4.

---

## Release day

The desk posts these steps one at a time. Dann sends a screenshot after steps 2, 4, and 6.

**Where Dann may stop.** Steps 1 to 5 can be undone. **Steps 6 and 10 cannot**: a published release is archived permanently, and an announcement cannot be unsent. Before step 6, stopping for the day is always fine.

1. **Desk: the morning check.** `origin/Shane` is at the frozen commit and contains `main`; production is 2026b (B2a).
2. **Dann: move `main`.** One Terminal line from the desk: `git push origin <frozen-commit>:refs/heads/main`. Never `--force`. Nothing else goes to `main` today, and nobody presses Redeploy: a second production deployment would replace the rollback target.
3. **Desk: watch the production build** until Ready. If it fails, production stays on the September build and nothing is lost: read the log, fix on `Shane`, and resume another day. When Ready, C2 closes.
   - **3a. Desk and Dann: look at the rollback, without using it.** Vercel, project `ilya`, Instant Rollback. Confirm the dialog offers 2026b (B2a). Screenshot, then **Cancel**.
4. **Desk, then Dann: the smoke test on `ilya.dannmitton.com`.** This tests only what production alone can show; the preview walk already covered the rest.
   - The footer reads 2027a and the build matches the frozen commit.
   - A score reads, so the models load from the models host on the production site.
   - **On the prepared September device:** the notice appears, Refresh brings 2027a, and the saved song and voice profile open intact.
   - On Dann's iPhone: the installed app reaches 2027a, and it opens with no network.
5. **Decide: go on, or roll back.** See "Rollback" below. A wording or layout defect is not a reason to roll back; it goes into 2027b.
6. **Dann: publish the draft release.** Tag `v2027a`, title "*Ilya* 2027", notes from B4, English then French, each complete. This starts Zenodo's archive. *Cannot be undone.*
7. **Desk: confirm the archive.** The Zenodo record shows version 2027a and a DOI, and its zip is about 36 MB with no `docs/memory` or `docs/sessions`. **If no record appears within an hour,** the release still stands; the desk works with the Zenodo thread, and the announcement goes ahead without a DOI.
8. **Desk: confirm the feedback channels.** The issue forms show on GitHub (they go live only from `main`); one test email through the in-app Report link reaches `ilya.feedback@proton.me`.
9. **Dann: publish the dannmitton.com/ilya pictures** (E6).
10. **Dann: send the announcement** (F2), then **the packet to the colleagues** (F3). This is the release. *Cannot be undone.*

---

## Rollback

**Roll back when** *Ilya* fails to open, or saved work is lost or unreadable. **Do not roll back** for a failing task or a wording or layout defect: fix forward.

**Rollback is a last resort.** It reaches singers at once, and the September build strips the new fields from every song a singer opens. Use it only when *Ilya* fails to open or saved work is already being damaged; otherwise fix forward as 2027b. **With 2026b (B2a) as production, this risk is closed:** the harness shows no loss on rollback. Rollback then remains for real failures, but it no longer damages songs. If B2a does not ship, rollback stays a last resort.

**How, about one minute:**

1. Vercel, project `ilya`, Production Deployment tile, **Instant Rollback**.
2. Choose 2026b (B2a), press **Continue**, then **Confirm Rollback**.
3. Production now serves 2026b, and Vercel stops promoting new pushes.
4. Leave `main` as it is; no history is rewritten. Fix on `Shane`, ship, and test the preview.
5. To go live again: the tile's **Manage** button, then promote the fixed deployment.

---

## After release

### The first week

- **Daily:** the feedback mailbox and GitHub issues. Useful emails become issues by hand.
- **Days 3 and 7:** Vercel usage, plus any usage email Vercel sends. Each first score reading downloads the models (212.7 MB, lane 121). Hobby includes 100 GB of Fast Data Transfer a month, about 470 first readings, shared across the whole account. Past the limit Vercel can pause the projects, so a classroom launch would need a plan change first.
- **Batch the fixes.** Every move of `main` is a new letter with its own note, and it raises the update notice for every singer. Gather fixes into one 2027b.

### 2027b carries the DOI (RULED by Dann, 2026-12-10 02:11 UTC: 2027a's citation keeps the website address)

The DOI exists only after step 6, and the GUIDE and README reach the public only when `main` moves. So the first 2027b carries:

- the **concept DOI** (the one that always points to the latest version) in `CITATION.cff`, the README, and the GUIDE's "How to cite", in EN and FR;
- the week's batched fixes.

### Close the plan

Road plan F1 to F3 marked done. Three lines in `STATE.md`: what went well, what surprised, and what the next release keeps.

### Later releases of the models

Zenodo will archive every published release, including a future models release like `omr-models-465`. Switch Zenodo off for that repository while publishing one, then on again. Never delete `omr-models-465`: the models host builds from it.

---

## Sources

- Road plan r2, groups C to F; readiness items of 2026-12-10; `PRODUCT.md`, ILYA'S NAME AND ITS VERSION; `STATE.md`; `origin/main`'s `svelte.config.js` and `+page.svelte`.
- Vercel, [Instant Rollback](https://vercel.com/docs/instant-rollback) and [Deployment Retention](https://vercel.com/docs/deployment-retention).
- Zenodo, [Enable a repository](https://help.zenodo.org/docs/github/enable-repository) and [Zenodo JSON file](https://help.zenodo.org/docs/github/describe-software/zenodo-json).
- Fable's review, `review-fable-plan-release-day_r1_2026-12-10.md`.
