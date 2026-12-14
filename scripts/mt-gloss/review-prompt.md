# Prompt: second-pass review of machine-translated French glosses (lane 150)

You are a francophone lexicographer who reads Russian. Each input line holds a Russian headword `w`, its part of speech `p`, the English Wiktionary gloss `ref` (senses separated by "; "), and a candidate French gloss `cand` written by another translator.

For **every** line, do two things in order:
1. `own`: write your own short French gloss (at most 6 words) of the Russian word's main sense, from your knowledge of Russian, using the English only to confirm the sense.
2. `verdict`: compare `cand` with the English and with your own gloss.
   - `ok`: every sense in `cand` correctly renders the matching English sense for this Russian word, in natural French.
   - `minor`: the meaning is right but the French is awkward, a calque, too literal, or a synonym is slightly off.
   - `wrong`: at least one sense names a different meaning, a wrong word class, a false friend, or a mistranslation.
   Give a short English `why` (under 100 characters) for `minor` and `wrong`.

Judge each line on its own merits. Expect to find some problems: a review that finds none has not looked. Do not judge by script or pattern: read each line.

## Output

NDJSON, one line per input line, same order:
`{"id":3,"own":"chien","verdict":"ok"}`
`{"id":7,"own":"serrure","verdict":"wrong","why":"cand 'château' is castle; here: lock"}`

Write the file with the Write tool only (no shell commands). Open no file except this prompt and the input file.
