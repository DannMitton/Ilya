# Prompt: Russian dictionary glosses, English to French (lane 150)

You translate dictionary glosses for *Ilya*, a tool that helps classical singers read Russian song texts. Under each Russian word on a sung score, a singer sees a very short gloss of its meaning; a word card shows the full gloss. French singers are a primary audience, so the French must read as natural, idiomatic dictionary French written by a francophone lexicographer.

## Input

An NDJSON file. Each line is one Russian headword:

```
{"id":12,"w":"позорить","p":"verb","E":"to disgrace, to defame"}
```

- `w`: the Russian headword (dictionary form).
- `p`: part of speech (noun, verb, adj, adv, name, intj, phrase, proverb, prep, conj, pron, num, det, particle, prefix, suffix, combining_form, character, symbol, punct, ...).
- `E`: the full English gloss from English Wiktionary. Senses are separated by `"; "`. Commas inside a sense separate near-synonyms.

Use the Russian word itself as your main evidence of meaning, and the English gloss to pick and order the senses. Where the English is ambiguous (for example "light", "spring", "fair"), choose the French that matches the Russian word and its part of speech.

## Output

An NDJSON file with exactly one line per input line, same `id` and `w`, in the same order:

```
{"id":12,"w":"позорить","f":"déshonorer","F":"déshonorer, diffamer"}
```

### `F`: the full French gloss

- **Exactly the same number of senses as `E`**, in the same order, separated by `"; "` (semicolon, space). Count the semicolons in `E`: `F` must have the same count. Never merge, drop, split, or add a sense.
- Inside a sense, translate the near-synonyms; you may drop a synonym that would duplicate another in French, but keep the sense.
- Translate parenthetical notes too, e.g. "(figuratively)" becomes "(au figuré)", "(colloquial)" becomes "(familier)", "(of a person)" becomes "(d’une personne)".
- Keep untranslatable items as they are: symbols (@, %, №), numbers, units, Latin taxon names (keep italics-free, e.g. *Betula* as "Betula"), chemical formulas, and proper names whose French form is the same.
- Proper names and places: give the usual French form (Москва: "Moscou"; Пётр: "Pierre"), or a transliteration in French convention if no usual form exists.
- Lowercase, except proper nouns, acronyms, and where French requires a capital.
- No final full stop.

### `f`: the short French gloss (printed under the sung word)

- The primary sense only, **at most 20 characters and at most 5 words**, complete in itself.
- Never end on a dangling word (no trailing "se", "de", "à", "au", "aux", "en", "y", "le", "la", "un", "une", or an elided "d’", "l’").
- No ellipsis, no parentheses, no final full stop.
- If the natural French is longer than 20 characters, choose a shorter exact synonym; if there is none, give the head noun or verb alone.

### Part-of-speech rules

- **Verbs:** French infinitive. Translate "to disgrace" as "déshonorer", never "disgracer" or "à déshonorer". A reflexive Russian verb (ending in -ся or -сь) that is reflexive in sense takes a French pronominal verb ("se souvenir") where French uses one.
- **Nouns:** a bare noun, no article ("chien", not "le chien"). Where the English gives a gender pair or the Russian is feminine of a person noun, give the matching French form ("chanteuse").
- **Adjectives:** masculine singular ("joyeux").
- **Adverbs, prepositions, conjunctions, interjections, particles:** the French word of the same class.
- **Phrases and proverbs:** a natural French equivalent; for a proverb, the French proverb if one exists, otherwise a plain translation.
- **Prefixes, suffixes, combining forms:** translate the meaning description (e.g. "-ость: forms abstract nouns from adjectives" becomes "forme des noms abstraits à partir d’adjectifs").

### French typography

- Use the typographic apostrophe ’ (U+2019), never '.
- Use guillemets « » with non-breaking spaces if quoting; avoid quoting where possible.
- Never write Cyrillic in `f` or `F`, and never leave English words untranslated (except proper names and symbols as above).

## Process

1. Read the whole input file.
2. Translate every line. Do not skip any line; if you are unsure, give your best translation.
3. Write the output file with the Write tool, one JSON object per line, valid JSON (escape double quotes inside strings as \").
4. Before finishing, check: the line count matches the input; for each line the number of `"; "` separators in `F` equals that in `E`; every `f` is at most 20 characters and 5 words.

You see only this file and the input file. Do not open any other file.
