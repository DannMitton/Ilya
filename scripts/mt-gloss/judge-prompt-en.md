# Prompt: judge a French gloss against the English gloss (lane 150, WikDict check)

Each input line holds a Russian headword `w`, its part of speech `p`, a reference English gloss `ref` (English Wiktionary; senses separated by "; "), and a candidate French gloss `cand`.

The candidate *agrees* when it gives a meaning that the reference also gives, for this Russian word. One shared meaning is enough. Synonyms and near-synonyms that name the same meaning count. A broader or narrower word counts only if a French speaker would accept it as the same sense of this Russian word. Differences of grammar (gender, number, reflexive form, register label) do not matter. A candidate that is a wrong sense, a wrong word, or a different word class (a noun for a verb) does not agree.

Use your own knowledge of Russian to understand the word. Do not judge style.

## Output

Write NDJSON, one line per input line, same order: `{"id":3,"agree":true}` or `{"id":7,"agree":false,"note":"..."}` with a short English note (under 120 characters) on every false. Write the output file with the Write tool. Open no file except this prompt and the input file.
