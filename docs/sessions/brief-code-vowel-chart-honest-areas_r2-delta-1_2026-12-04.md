# Brief, delta 1 to lane 106 (vowel chart made honest), 2026-12-04

Written by the desk (Opus 5.5) 2026-12-05 00:5x UTC, after Fable's as-built read (`review-fable-lane-106-as-built_r1_2026-12-04.md`, finding 1, BLOCKING), checked by the desk against `cloud-lane-106` at `e3b99d22`. Same branch, one more commit, no pull request.

## The defect

`apps/web/src/lib/voice/chart/zones.ts:113`, as built:

```ts
const onPlaceholder = !personal && !sungHere && vowel in DERIVE_ANCHORS;
```

Below five stable core vowels, a lavender vowel [ɪ ɨ a ʌ] the singer HAS sung takes `windowFor` on her own anchors (`basis: 'guard'`). The brief r2 item 4 (line 31), the lane's own header (`zones.ts:15`), and Dann's ruled `sheet.provenance` (`i18n.ts:2615`, "applied to the staff's values until you have recorded five core vowels, and to your own after that") all say a lavender oval follows the staff's values until the voice is personal, sung or not.

## The change

1. Drop `!sungHere` from that condition, so every lavender oval of a voice not yet personal is drawn from the template's anchors with the guard's margins, `basis: 'placeholder'`. For a sung lavender vowel there is no placeholder dot; the oval is still the template's. Update the comment at `zones.ts:112` to match.
2. Add a test that fails on `e3b99d22` and passes after: a declared bass with fewer than five stable core vowels and [a] (and [ʌ]) sung; each of those zones has `basis: 'placeholder'` and equals the zone drawn with that vowel unsung.
3. Re-run the item 2 measure and report whether any sung lavender dot now sits outside its oval, with the count. A sung dot outside a guide oval is allowed; report it, do not fix it.
4. Change no string and nothing else. The guard is untouched.

## Done when

- The new test fails on `e3b99d22` and passes on the new commit; the full unit suite passes.
- Scenario (c) pictures re-taken, EN and FR, desktop and phone and print.
- A short report: the diff, the test, the count from step 3.

## Not established

Whether a sung lavender dot will land outside its template oval for Dann's readings; step 3 measures it. NOT ESTABLISHED beats a complete invented answer.
