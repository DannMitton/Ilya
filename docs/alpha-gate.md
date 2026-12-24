# The Alpha gate

The Alpha Law says: look, read the code, measure, then report (`docs/memory/CONTRACT.md`, top section). The Alpha gate enforces the parts that a machine can check. It lives in `scripts/alpha-gate/alpha-gate.mjs`.

## What it refuses

| Push | Refused unless |
|---|---|
| `Shane` or `main`, when anything outside `docs/` changed | This Mac holds a record for that exact code: eight unit gates, the browser suite, the phone suite, and a look with a screenshot |
| A tag | The release check has passed for that code |
| Deleting `Shane` or `main` | Always refused |

Other branches, and pushes that change only `docs/`, go through. A refused push loses nothing: the commit stays on the Mac.

The record belongs to the files, not to the commit's name. A check made in a scratch copy counts for the same files merged in the main folder. One changed file outside `docs/` needs a new record.

## Turn it on

Run this once in each folder that pushes, and again after the script changes. The hook uses its own copy, so changing branches cannot switch it off.

```bash
node scripts/alpha-gate/alpha-gate.mjs install
```

## Make a record

Commit first, in the folder being checked. Then run:

```bash
node scripts/alpha-gate/alpha-gate.mjs run units
node scripts/alpha-gate/alpha-gate.mjs run browser
node scripts/alpha-gate/alpha-gate.mjs run phone
node scripts/alpha-gate/alpha-gate.mjs look --opened "INSIGHTS on a saved song" --saw "the new line under bar 4" --picture ~/Desktop/insights.png
node scripts/alpha-gate/alpha-gate.mjs status
```

- The script runs the tests itself. A typed claim cannot replace a run.
- To repeat failing browser tests, name their files: `run browser score-upload.test.ts`. The record keeps a count of tests that passed only when repeated.
- If Dann agrees to ship with a failing test, record his words: `except --test "<name as printed>" --words "<what he said, and when>"`. The words print on his screen at every push.

`ilya-ship.sh` still compares test counts with their baselines. The gate does not do that.

## The release check

```bash
node scripts/alpha-gate/alpha-gate.mjs release --rulings open-rulings.md --ledger ledger-findings.tsv --agreed agreed-to-leave.tsv
```

It prints every unfinished item and fails while there is one. It does not hold up a single fix.

- **Rulings:** everything counts as unfinished except the Done, Changed by Dann, and Parked by Dann sections.
- **Audit findings:** a row is finished when its verdict is FIXED or NO LONGER RELEVANT. "Left on purpose" is a report's verdict, so it needs Dann's agreement.
- **Dann's agreement:** `agreed-to-leave.tsv` has one line for each finding: its id, the date, and his words, with a tab between them.

## What it cannot stop

- `git push --no-verify` skips every hook. So does deleting the hook.
- A push from a computer or a folder where nobody ran `install`.
- A change made on GitHub's website, or a deployment made from Vercel.
- A false sentence in `look`, a wrong picture, a hand-edited record in `~/.ilya-alpha-gate`, or invented words in `except`. The gate checks that these exist, not that they are true.
- A "ready" written in a message. This gate sees pushes, not messages.

## Test it

The tests break each rule on purpose, with a real `git push` to a throwaway repository.

```bash
node --test scripts/alpha-gate/alpha-gate.test.mjs
```
