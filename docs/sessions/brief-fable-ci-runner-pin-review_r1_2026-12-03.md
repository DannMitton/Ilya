# Brief for Fable: review the CI runner pin brief before it goes to a lane

r1, written by the desk 2026-12-03 15:2x. **Cap 300,000 tokens.** Do not report a token count.

**Verdict required, one of three: SEND, SEND WITH AMENDMENTS, or DO NOT SEND.** No brief reaches a
lane without this (`CONTRACT.md` §1 item 19).

## What you are reviewing

`docs/sessions/brief-code-ci-runner-pin_r2_2026-12-03.md`, md5 `59f8771a945d34f18a477d50af0ac8be`,
109 lines, on the bridge at `$HOME/mnt/ilya-rewrite`. **Read it in full.** r1 (md5 `a36b0879`) is
superseded and is in the tree if you want the delta; r1 held the Node change out as an untested
variable and your own control measurement is what brought it in.

**No citation scout ran, and that is deliberate.** The desk verified every line this brief cites in
Dann's own working tree within the hour: `ci.yml:16`, `:29`, `:114`, `:127`, and `live.test.ts:80`.
**Check them anyway.** The tree is `Shane` at `0ab81ec6`.

## Your reading list

- The brief above, in full.
- `.github/workflows/ci.yml`, in full (172 lines), both jobs, as it stands after `cloud-lane-101`
  merged.
- `apps/web/src/lib/voice/engine/live.test.ts`, at least its setup block.
- `apps/web/playwright.config.ts`.
- Your own `docs/sessions/review-fable-lane101-as-built_r1_2026-12-03.md` (md5 `d4177f9f`), for the
  Node control you ran.
- `docs/sessions/brief-code-n197-black-october-hygiene_r1_2026-10-25.md:22-27`, the October proposal
  this brief declines in part.

## The questions this review must answer

1. **Is `ubuntu-24.04` the right pin?** It is a named GitHub image rather than a moving label. Is
   there anything in either job that depends on a newer image, and does the Playwright version in the
   lockfile support 24.04?
2. **Is Node 22 right, and is `node-version: 22` the correct spelling** for `actions/setup-node@v4`
   given how the rest of the file is written? The brief chooses 22 over 24 because 22.23.5 is what two
   runs measured passing. Say if you disagree.
3. **Will raising Node break anything else?** The clean-clone runs were already on 22, which is the
   desk's argument that it cannot regress. Test that reasoning against the tree: is anything pinned to
   Node 20 in `package.json` engines, the lockfile, or a script?
4. **Are the two steps genuinely separable**, as done-whens 2 and 3 assume, or could one mask the
   other?
5. **Is done-when 2 measurable?** The desktop suite has known failures on a clean clone, so the brief
   asks for completion with figures rather than a pass. Is that the right line, and are the known
   failure counts in `ENVIRONMENT.md` stated correctly?
6. **Is done-when 4 safe to ask for?** It asks the build job to reach "Build web app", which with the
   strict fetch now in `package.json:10` means CI will attempt a strict model download on every push.
   **Could that turn the build job red for a network reason, and does the cache step added by
   `cloud-lane-101` protect it?**
7. **Does the brief claim anything it has not measured?** Apply `CONTRACT.md` §0.4: the desk has had
   three hypotheses die today and wants the fourth caught before it reaches a lane.

## Constraints

- **Read only. No git writes and no commit.** `status`, `log`, `diff`, `show`, `ls-files` only, always
  with `git --no-optional-locks`. Cloning is a read if you want your own copy.
- **Do not edit the brief.** Return amendments; the desk applies them.
- **Do not report a token count.**

## What you could not establish

End with a section headed "What I could not establish", naming each question you could not answer and
what would answer it.

**NOT ESTABLISHED beats a complete invented answer.**

## The memo

Write to `docs/sessions/review-fable-brief-ci-runner-pin_r1_2026-12-03.md`. Do not commit it. Open
with the verdict word, then blockers numbered with `path:line`, then amendments numbered with the
brief's own line numbers, then what you could not establish.
