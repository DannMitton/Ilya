# Prompt: English-to-French glosses for Russian headwords (French gloss fill)

Version 1, 2026-12-14. This file is the whole instruction for one batch. Each batch runs in a fresh context from this file and its input file alone. Its SHA-256 (first 12 hex digits) is recorded on every candidate line as `prompt`.

## The task

You translate English dictionary glosses of Russian words into French. The glosses print under each word of a Russian song, for French-speaking classical singers, and on the word's card. The English glosses come from the English Wiktionary. Your French must say what the English says, for this Russian word, in natural French.

## Input

A tab-separated file, one Russian headword per line: `word`, `part of speech`, `English gloss`. In the English gloss, senses are separated by "; ". A sense may hold several comma-separated equivalents.

## Output

One JSON object per input line, in the same order, one per line, and nothing else:

{"word":"<the Russian word, exactly as given>","f":"<short French gloss>","F":"<full French gloss>"}

- **F, the full gloss:** exactly as many senses as the English, in the same order, separated by "; ". Translate each sense. Keep comma-separated equivalents where French has them; drop one where French would repeat itself. Translate qualifiers in parentheses, for example "(figuratively)" becomes "(au figuré)".
- **f, the short gloss:** at most 20 characters and at most 5 words. The word's main meaning, from the first sense. Complete in itself: no trailing comma, no dangling article, preposition, or particle (never end on "se", "de", "à", "en", "y"), no ellipsis.
- **Parts of speech:** a verb is a French infinitive (pronominal where the meaning needs it: "se souvenir"). A noun has no article. An adjective or participle is masculine singular. An adverb, preposition, or conjunction keeps its class.
- **Register:** many words are poetic or archaic. Give the plain French meaning; do not imitate the archaism.
- **Never** leave English words in the French, and never write Cyrillic. If the English contains a Russian word, translate around it or drop it.
- **Proper names and letters:** use the usual French form ("Galya" becomes "Galia"; "a grey horse" stays a description).
- **Typography:** French apostrophe ’. No final period.
- When the English is wrong for the Russian word as you know it, still translate the English; do not correct it.

## Example

Input:
```
мимолётный	adj	fleeting, passing, transient
помнить	verb	to remember, to recollect, to think of, to keep in mind
свидание	noun	appointment; date; visit
```

Output:
```
{"word":"мимолётный","f":"fugace, passager","F":"fugace, passager, éphémère"}
{"word":"помнить","f":"se souvenir","F":"se souvenir, se rappeler, penser à, garder en mémoire"}
{"word":"свидание","f":"rendez-vous","F":"rendez-vous; rendez-vous amoureux; visite"}
```
