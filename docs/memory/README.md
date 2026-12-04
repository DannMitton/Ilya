# Ilya project memory — START HERE

r1 draft, 2026-10-12. This folder is the project's memory. It lives in the repository, beside the code, under git. Read this page, then only what it sends you to. Do not read the whole folder.

## The one thing

Whatever `STATE.md` says it is. Open that file and read its first section. Nothing after this line names an item, a commit, a state, or a section of `STATE.md`: twice (2026-08-14, 2026-09-13) this block named one and was stale.

## Read order for a new session

1. **`CONTRACT.md`**: how we work. The posture, the opening ritual, the tethers, the ceiling and git, style, French, and what not to do. Read it every time.
1a. **LOOK, before the block and before any opinion.** Open the one thing in the running app and look at it. A record of someone else's look is not a look, and reading the source is not looking. What you saw goes on the block's `looked:` line (`CONTRACT.md` §2); if you could not open it, that line says so, says why, and says what opening it would cost. Added by the desk 2026-11-27 on Dann's ruling of 10:12 to 10:14, said three times.
2. **`STATE.md`**: the one thing, the latest handover, and the tracker of open items. Then **`QUEUE.md`**: every Code brief that is open, or shipped and not walked.
2a. **The ratified design of the one thing, before any opinion about it.** Grep `OPEN.md`, `PRODUCT.md`, and `INBOX.md` for the one thing's item numbers and subject words, and read every section that turns up, in full. This is not optional and not "when its moment comes": the 2026-11-02 desk skipped it and spent Dann's afternoon reasoning against designs he had already ratified (`ENVIRONMENT.md`, 2026-11-02 15:0x). Added by the desk 2026-11-02 15:1x, DESK DEFAULT.
2b. **`../sessions/plan-desk-road-to-the-walk_r2_2026-12-02.md`: the order of the remaining work, and read it every session until the release.** Ratified by Dann 2026-12-02 00:43 as the guiding document for the final stages. It groups every open before-release item into 0 (his decisions), A (what a singer touches), B (the words), C (gates with no taste), D (the walk and the last looks), E (one capture pass and the packet), and F (release day), with a state mark and an owner on each. **`SCHEDULE.md` stays the record of what each item IS; the plan is the order they go in.** Two rules in it bind everything after group A: the Guide and Learn are written after the interface is final, and every picture a colleague sees is captured in one pass from one frozen build, after the last looks land. Added by the desk 2026-12-02 00:5x, DESK DEFAULT on the placement, after Dann asked whether the next session would find the plan. **When a later revision supersedes it, change this line to name that revision.**
3. **`ENVIRONMENT.md`**: only when you are about to touch a tool, a path, or a gate. It opens with an index keyed by symptom; use the index.
4. **`PRODUCT.md`**: only before forming an opinion about what Ilya should do or look like.

Not part of the opening read; open each when its moment comes:

- **`OPEN.md`**: the specs behind the tracker's marks. Open it when the one thing closes, or when Dann names an item by number.
- **`SEQUENCE.md`**: the build order and the dependencies that fix it. Open it when the next item is being chosen.
- **`SCHEDULE.md`**: the week-by-week road to the release. Open it when choosing what to do next; tick it at every close.
- **`OWED.md`**: standing debts and unsettled questions. Open it when one of its items comes up or when Dann asks what is outstanding.
- **`DANN.md`**: the master list of what only Dann can do, created 2026-11-22 at his instruction. Open it whenever you are about to ask him for anything, and whenever he asks what is his. Offer ONE item at a time with what it unblocks; never hand him the list to triage. An item that could be the desk's is the desk's and comes off.
- **`INBOX.md`**: append-only; you do not open it unless Dann asks.

The archives are records, never authority. **The code beats this folder, and this folder beats the archive.**

- `CONTRACT-archive.md`: the accounts of what each rule cost, and every earlier wording, verbatim.
- `STATE-archive.md` and `../sessions/LOG.md`: closed rows, superseded floors, old handovers and colophons.
- `QUEUE-archive.md`: every row's full history.
- `SCHEDULE-archive.md`: the r1 schedule of 2026-09-16 to 2026-10-12, verbatim.
- `../sessions/`: thread openers, handovers, briefs, reports, and returned memos.

## Who writes what

| file | changes | who writes it |
|---|---|---|
| `CONTRACT.md`, `PRODUCT.md` | rarely, when Dann rules | Dann rules, you transcribe |
| `ENVIRONMENT.md` | when a tool, path, or baseline moves | you, with an index row |
| `OPEN.md`, `SEQUENCE.md`, `OWED.md` | when an item is numbered, ruled, started, closed, or a debt moves | you |
| `STATE.md`, `QUEUE.md`, `SCHEDULE.md` | every session, at the close | you |
| `DANN.md` | when something becomes his, and when he closes one | you; he never edits it |
| `INBOX.md` | any time Dann digresses | you, one line, at once |
| the archives | at a close, when something leaves a working file | you, verbatim |

## Opening a session

Dann pastes this and nothing else:
```
Claude, I'm Dann.

Read ~/Desktop/ilya-rewrite/docs/memory/README.md first and follow its read
order. Do not read the whole folder.

You run in Code, in the project "ILya release prep", on my iMac, in
/Users/dannmitton/Desktop/ilya-rewrite. ~/Downloads holds ilya-ship.sh and
the scans; read it from the shell.

Once the reads are done, emit the sequence-position block from CONTRACT.md §2.
Nothing else happens before it. The block is invalid without a `looked:` line
carrying a look you took this session, or COULD NOT OPEN with its reason and its
cost, and invalid without a `measured:` line carrying what you ran and what it
returned, or NOT MEASURED with its reason. If you advise without either, I reply
`0` and you stop, look, measure, and re-emit.

Then read the repository state yourself with read-only git (CONTRACT.md §4)
and report it in one line. You do not write with git, ever.

Then start on THE ONE THING in STATE.md. Do not bring me an engineering
choice. Before any helper runs, tell me how long you will be silent.

THE ALPHA LAW (CONTRACT.md, the top section). Do these four in order and say
which you did.
0. LOOK. Open the thing in the running app and look at it. Reading the source
is not looking.
1. READ THE CODE. The lines themselves, this session. Also search
docs/sessions/ and the project for our prior work on the same question, and
tell me what you searched and what came back, including when nothing did.
2. MEASURE the items in question. Run the count, the request, the hash. A
summary, a snippet, a memory file, and a helper's word are not measurements.
3. REPORT on that evidence and nothing else. A sentence with no evidence
beside it does not reach me.
```

If that prompt ever needs to grow, something has gone wrong in this folder instead. **Its third paragraph was changed by the desk 2026-12-04 at Dann's ruling (14:55 Eastern, transcribed as written: *"YEs, Code. Please produce the adjusted opener"*): the desk sits in Code, in the project "ILya release prep", and no longer asks for folder grants.** **Dann grew it himself on 2026-11-26 21:19**, with the three steps above, and that departure is his: *“I'd like you to update the standard opener with the follow-up instructions I gave you today about looking and reading.”* The rule they carry is homed in `CONTRACT.md` section 0.3; the opener repeats it because the folder did not make the desk do it. Its line on the repository state was changed by the desk at the close of 2026-10-20 at Dann's request of 12:32 (*"Can we change "Then ask me for the repository state in one line."? You can do this yourself without my invovlement, cant you?"*, transcribed as written). Its last line was changed by the desk at the close of 2026-10-05 under Dann's rule of 2026-10-04 22:27 (he says what he wants, the desk decides how), a DESK DEFAULT, his to overrule.

## Closing a session

0a. **Sweep for branches that were built and never merged.** `git --no-optional-locks --no-pager branch -r --no-merged origin/Shane`, then for each one `git --no-optional-locks --no-pager diff --stat origin/Shane...<branch>` and check whether its content reached `Shane` by another route before calling it stale. (Added 2026-11-29 at Dann's instruction, after `cloud-lane-23` was found holding four-week-old ratified work with a test absent from `Shane`. `QUEUE.md` tracks briefs and rows and tracks no branch, so nothing else finds this.)
0b. **Check that every file the records name exists where they say.** Collect the report, memo, and review file names cited across `docs/memory/*.md` and test each against `docs/sessions/` and `~/Downloads/`. **Anchor the pattern** (`(^|/)(review|memo|report)-`): an unanchored one clips a `draft-` prefix and reports three files missing that are on disk, which is what happened on 2026-11-29 before the instrument was checked. (Added 2026-11-29 at Dann's instruction: three named files exist nowhere, including lane 88's round-4 Fable review, and sixteen are filed in `~/Downloads` while the records cite them as if in `docs/sessions`.)
0. **Check every open line against `git log` first.** Run `git --no-optional-locks --no-pager log --since=<the last close> --format="%h %s"` and, for every row or item a commit names, set its line in `QUEUE.md`, `SCHEDULE.md`, and `STATE.md` §THE TRACKER in the same pass. A walk Dann reports goes into all three the moment he reports it, not at the close. (Added 2026-10-11 after an audit found 28 stale lines: `../sessions/audit-memory-vs-git_r1_2026-10-11.md`.)
1. **Update `STATE.md`:** the one thing, the handover, the tracker marks. If an item closes, its spec leaves `OPEN.md` and its row goes to `STATE-archive.md` in the same pass; if Dann numbers a new one, its spec enters `OPEN.md` and its mark enters the tracker. A new debt or unsettled question goes to `OWED.md`. Ruled by Dann 2026-09-01: `STATE.md` holds only what is open; anything that closes moves out at the close of the session that closed it. Tripwire, not an allowance: over 200 lines means something failed to move.
2. **Before any row moves, check where its rulings landed.** Grep each ruling the row carries and confirm it also lives in `OPEN.md`, `CONTRACT.md`, or `PRODUCT.md`; a ruling made inside a brief is copied there in the same pass, because a brief is not a ruling's home. (Six rulings nearly went to the archive on 2026-09-20.)
3. **Update `QUEUE.md`:** a shipped row becomes one line until Dann walks it, then its history moves to `QUEUE-archive.md` verbatim. Tick `SCHEDULE.md` from the day's `memo-*` and `report-*` files, with the file name.
4. Add anything hard-won to `ENVIRONMENT.md`, with its row in the index at the top.
5. Ask Dann to commit. No agent commits, ever, and no agent stages (`CONTRACT.md` §4; the two branch exceptions are there too).
6. **Give Dann the opener for the next thread by copying the fenced block under "Opening a session" from this file, read this session.** Never retype it or compose it from memory. (Added 2026-10-13 23:37, DESK DEFAULT: the close of 2026-10-13 handed him an opener citing `CONTRACT.md` §0 and §5, the pre-tidy section numbers.)

That is the whole ritual. There is no handover document and no opener to write.

---
*Created 2026-08-13 from `claude/e48-thread-opener_v1_2026-08-13.md`; r1 draft 2026-10-12 after the split of the archives. The accounts of why the folder is split this way are in `CONTRACT-archive.md` and `STATE-archive.md`.*
