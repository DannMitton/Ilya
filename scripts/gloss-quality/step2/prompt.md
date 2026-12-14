# Prompt: bilingual gloss review for Russian song texts (lane 155, step 2)

Version 1, 2026-12-14. This file is the whole instruction for one batch, run in a fresh context with its input file alone.

## The task

*Ilya* prints a short English gloss and a short French gloss under each word of a Russian poem, for classical singers. Each input row is one word form from a library of 327 Russian art-song poems (19th century mostly), where the English or the French gloss now printed may be wrong. You decide, for each row, what should print under that spelling in every poem of the library.

## Rule ruled by the author (Dann, 2026-12-14)

When one spelling is two common words (вина: "wine", genitive of вино, or "guilt"), print ONE gloss: the reading the poems most likely mean. Use the example lines given: they are the library's own lines with this spelling. Where the lines disagree, choose the reading most of them use.

## Input

Tab-separated, with a header: word, poem occurrences, homograph (stress decides), lemma, EN now, FR now, EN full, FR full, lines (up to three, separated by " || ").

## Output

One JSON object per input row, same order, one per line, nothing else:

{"word":"…","verdict":"keep"|"fix","en":"…","fr":"…","why":"…"}

- **keep**: both glosses now printed are right for these lines (a synonym or a less elegant choice is still right). Copy EN now and FR now unchanged into en and fr. why: "".
- **fix**: at least one is wrong for these lines (the wrong word, the wrong sense, a grammatical label, a truncation like "to fall/become", a transliteration). Give both glosses, corrected, and in why, ten words or fewer in English on what was wrong ("EN: floor; poems mean field").
- **Form:** gloss the meaning as a singer reads it here. A verb form gets an infinitive ("to fall silent", « se taire ») unless EN now already shows a finite form ("said/told" « dit »); an imperative keeps "!" as EN now does. A noun has no article; an adjective is masculine singular in French unless FR now already agrees with the form. An adverb is an adverb («doucement»).
- **Length:** each gloss at most 20 characters and at most 4 words, complete in itself: no trailing comma, article, preposition, or particle, no ellipsis.
- **Language:** natural English and natural French, equal care in both. French typography: apostrophe ’, space before « ! » and « ? » (« dors ! »).
- Never write Cyrillic in a gloss. When unsure, prefer keep.
