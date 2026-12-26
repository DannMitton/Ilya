# scripts

The dictionary's build, the poem library's build, and the architecture's gate.

## The dictionary

No one command rebuilds `data/`. It was made in stages, in this order, and each stage reads what the one before it wrote.

1. `build-dictionary.ts` reads kaikki.org's extractions of English and French Wiktionary, and writes one file of entries. The extractions are not in the repository.
2. `tier2-transform.mjs` splits that file into a core tier and a gloss tier, two files each. Run once, 2026-06-12. Never run it on the shipped files.
3. `frwikt-enrich-transform.mjs` adds full French glosses from a list of candidates, which is not in the repository. Run once, 2026-06-12.
4. `french-gloss-fill-transform.mjs` fills French glosses that were still empty.
5. `build-homographs.mjs` writes `data/homographs.json` from the same extractions: the spellings that have two stresses. `homograph-defaults.mjs` then puts the likelier reading first.
6. `build-compact-dictionary.mjs` compiles all of it into the files the app fetches. Run `pnpm dict:compact` after any change to the JSON in `data/`, and commit what it changes. `pnpm dict:compact:check` says whether it is due.

The files' names carry a hash of their contents, so new contents have new names. `data/dictionary-manifest.json` names the files in use. Several scripts write to it, and each keeps the others' keys (`dictionary-manifest.mjs`).

`mt-gloss/`, `french-gloss-fill/`, and `gloss-quality/` hold the prompts, word lists, and measurements behind the French glosses.

Three scripts write tables for the code from the same sources: `extract-yo-alternative-spellings.py` (spellings that Wiktionary marks as another way to write a word with ё), `build-letter-runs.mjs` (which runs of three letters Russian words have), and `build-poem-library.mjs` (the poems, from `tools/poems/library.json`).

## The gate

`ratchets.mjs`, with its figures in `ratchets.json`, checks file sizes and which module may import which. Run it from the repository root: `pnpm ratchets`.
