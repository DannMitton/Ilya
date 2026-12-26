# Open questions that the code is waiting on

Each line is a choice the code makes today without a source that settles it. The code comment says what is done; this list says what is still to be found out. When one is settled, change the comment, and remove the line.

## How a word is sung

| Question | What Ilya does today | Where |
|---|---|---|
| How are the old spellings онѣ, однѣ, ея, нея, and the endings -ыя and -ія sung? | The page and the IPA keep the printed letters; only the stress and the meaning come from the modern twin | `packages/dictionary/src/pre-reform-normalizer.ts`, `LOOKUP_ONLY_TABLE` |
| Is the ц of the listed -ция and -ционный words hard or soft? Their English twin is rare, or its root is uncertain | Each keeps the reading it had before Grayson's p. 284 was applied | `packages/phonology/src/lexical-palatalization.ts`, the list under NOT RULED |
| Which отч- words come from отец, and so are not a prefix and a root? | Four stems: отчий, отчим, отчизна, отчество | `packages/phonology/src/prefix-boundary.ts`, `LOOK_ALIKE_ROOTS` |
| Do ц, ч, and щ soften a н before them? | Yes. Derwing and Priestly 1980, p. 81, support ч; Grayson p. 209 doesn't say | `packages/phonology/src/palatalization.ts`, `N_TRIGGERS` |
| Do Grayson's "prepositions" take in вокруг, сквозь, близ, из-под, and the like? | They keep their voicing before a voiced consonant, by Dann's ruling of 2026-10-26 | `packages/phonology/src/voicing-rule2.ts`, `VOICING_PREPOSITIONS` |
| Is an unknown word in -юся always reflexive? | Yes, as 8,623 of the dictionary's 8,624 are | `packages/phonology/src/reflexive.ts`, clause 4 |
| Do борщ, скорбь, and церковь keep a soft р in every case form? | Yes | `packages/phonology/src/lexical-r.ts` |
| Why is бог sung with [x]? The comment says Church Slavonic; Grayson p. 144 prints the form | [box] | `packages/phonology/src/transcribe.ts`, `devoiceFinal` |
