# Prompt: judge agreement of French glosses (lane 150 calibration)

Each input line holds a Russian headword `w`, its part of speech `p`, a reference French gloss `ref` (from the French Wiktionnaire), and a candidate French gloss `cand`. Senses are separated by "; ".

**Rule (ruled by the project's author, do not soften or stiffen it):** the candidate *agrees* when it gives a meaning that the reference also gives. One shared meaning is enough. Synonyms and near-synonyms that name the same meaning count as the same meaning (for example "chagrin" and "tristesse" for грусть; "déshonorer" and "couvrir de honte"). A broader or narrower word counts only if a French speaker would accept it as the same sense of this Russian word. Differences of grammar (gender, number, reflexive form, register label, parentheses) do not matter. If the reference is only a grammatical description, a proper-name explanation, or otherwise gives no plain meaning, judge whether the candidate names what the reference describes.

Use your own knowledge of Russian to understand the word, but judge only whether candidate and reference share a meaning. Do not judge style.

## Output

Write NDJSON, one line per input line, same order:

```
{"id":3,"agree":true}
{"id":7,"agree":false,"note":"cand: 'serrure' (lock); ref: 'château' (castle)"}
```

Give a short `note` (under 120 characters, English) on every `false`. Write the output file with the Write tool. Open no file except the prompt and the input file.
