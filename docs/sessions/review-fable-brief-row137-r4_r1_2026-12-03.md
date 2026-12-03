# Review r1 of brief r4: the name a saved or printed page takes (QUEUE row 137)

2026-12-03, Fable, scoped delta review. Read at `Shane`, HEAD `f775c536`, read-only.
Under review: `docs/sessions/brief-code-row137-page-name_r4_2026-12-03.md` (md5 `f1f26f0e`, 205 lines).
Predecessor: `docs/sessions/brief-code-row137-page-name_r3_2026-11-27.md` (md5 `7354fd73`).
Scope: the one change (the composer's spelling follows the page's language), its consequences, and the record of the struck identifier. r3's untouched steps were not re-reviewed.

## 1. Verdict

**SEND WITH AMENDMENTS.** The one change is sound against the code. Amendment 1 is must-apply before sending; 2 to 4 tighten done-whens a defect survives; 5 and 6 are optional.

1. **MUST APPLY. `OPEN.md` does not carry what r4 says it carries.** r4 `:27-28` says the section THE NAME A PRINTED OR SAVED PAGE TAKES "carries the whole sequence". At the working tree (`docs/memory/OPEN.md`, md5 `fa54625b`, modified and uncommitted) that section runs `:4541-4571`, and its latest ruling is the 00:30 amendment: identifier last, in parentheses, shape `<composer> - <title> - <document> (<identifier>)` (`:4552`). Neither the 00:36 language ruling nor the 00:40 strike is in it; neither quoted sentence appears anywhere under `docs/memory/` or in any other `docs/sessions/*2026-12-03*` file. A lane that reads `OPEN.md` meets a standing ruling that contradicts the brief. Fix: the desk records 00:36 and 00:40 in that section before sending, or r4 `:27-28` drops the pointer.
2. **Done-when 2 names a composer with a French form.** As written, 2a is asserted on the name function alone, and item 2 checks only the three page names in the running page. A page that passes the French page name but calls the composer step with no language, or with a non-reactive one, passes every item. Fix: item 2's running-page strings are taken with a table composer whose French differs (Mussorgsky), so the three French strings read `Moussorgski - … - TEXTE / CHANT / APERÇUS`, and one string is re-read after switching language without a reload.
3. **Done-whens 2b and 2c assert a literal, not sameness.** "Reads the same in both languages" and "unchanged in both languages" are satisfied by an implementation that is wrong the same way twice (the given name instead of the surname, or an empty composer falling through to the title). Fix: 2b asserts for example `Stravinsky - …` in English and in French (`composers-poets.ts:49`, no `french` field); 2c asserts the literal surname of a named custom composer in both.
4. **Done-when 9 lists 2a to 2d.** Item 9 (`:186-187`) is the list of what the unit test covers and it was not updated; "three documents by two languages, all six different" passes with a composer absent from the table.
5. **Optional, a pin against a later table entry.** After this change every matched composer reaches the sibling in prose order, "Given Surname (dates)", with the comma gone, so the sibling's last-word branch is the only one a table entry ever takes. All 27 entries hold today (section 2). A later entry with a two-word surname would lose its first word in the filename, where r3 would have kept it for a "Surname, Given" stored form. A one-loop test closes it: for every entry in `COMPOSERS` and both languages, the sibling applied to `formatEntryForDisplay(entry, language)` equals `personNameForDisplay(entry, language).split(',')[0].trim()`.
6. **Optional wording.** r4 `:95` says an unmatched composer "comes back unchanged". It comes back trimmed (`composers-poets.ts:160`, `:184`), and an empty or absent composer comes back as `''` (`:159`). Neither harms the chain; the brief may say "trimmed, otherwise unchanged".

## 2. The one change: sound

**Claim: matching is always against the English forms. CONFIRMED.** `formatNameForPaper` (`apps/web/src/lib/composers-poets.ts:158-185`) tests three shapes and each is built from `entry.latin`: the stored "Surname, Given" (`:166`), the prose form built from `entry.latin` (`:170-173`), and `formatForPaper(entry)` (`:178`), which is `proseWithDates(entry.latin, entry.dates)` (`:119-121`). `entry.french` is read nowhere in the match. `composers-poets.test.ts:136-140` pins that a French spelling arriving as a stored value is not matched.

**Claim: `language` steers only the return. CONFIRMED.** All three match branches return `formatEntryForDisplay(entry, language)` (`:167`, `:174`, `:179`), which is `proseWithDates(personNameForDisplay(entry, language), entry.dates)` (`:141-143`). `personNameForDisplay` returns `entry.french` only when `language === 'fr'` and the field exists, `entry.latin` otherwise (`:130-132`).

**Claim: an unmatched name comes back unchanged. CONFIRMED, with the trim noted in amendment 6** (`:160`, `:184`; pinned at `composers-poets.test.ts:129-134`).

**The doc comment says what r4 says it says** (`:153-156`). **The two call sites r4 cites are as cited:** `components/Paper/TitlePage.svelte:88` and `insights/InsightsPane.svelte:287`, both `formatNameForPaper(…, COMPOSERS, language)`.

**The surname step on what the function returns.** The sibling repeats `extractSurname`'s rules (`page-config.ts:169-178`): strip every parenthesized group (`:170`), take the text before a comma if there is one (`:172-174`), otherwise the last whitespace-separated word (`:176-177`).

- Matched, French, Mussorgsky: `proseWithDates('Moussorgski, Modeste', '1839–1881')` gives `Modeste Moussorgski (1839–1881)` (`:102-108`, entry `:41`; the same string is pinned at `composers-poets.test.ts:109-110`). Parentheses stripped gives `Modeste Moussorgski`; no comma; last word `Moussorgski`. **Correct.**
- Matched, English: `Modest Mussorgsky (1839–1881)` gives `Mussorgsky`. **Correct.**
- Unmatched: the string is the stored one, so the sibling behaves exactly as under r3.
- Done-when 5's literal still holds: `Nikolai Rimsky-Korsakov` matches the prose branch (`:173`, entry `:45`), returns `Nikolai Rimsky-Korsakov (1844–1908)`, and the last word is `Rimsky-Korsakov`. The hyphen is not whitespace.

**The French forms, scanned (`COMPOSERS`, `:29-55`, 27 entries, 22 with a `french` field).** Every `french` value is "Surname, Given" with exactly one comma and a single-token surname. No particle, no two-word surname, no accented capital. One hyphenated surname, `Rimski-Korsakov` (`:45`), survives a whitespace split. Diacritics inside surnames: `Nápravník` (`:42`), `Taneïev` (`:51`), `Tchaïkovski` (`:52`). The shared sanitizer replaces only `\ / : * ? " < > |` and control characters (`library/binder.ts:75-81`), so these pass through; the byte cap counts them as two bytes each (`:83-84`), which touches the song part only at 180 bytes. `POETS` is not passed by r4's call and was not assessed beyond noting `Tolstoy, Alexei K.` (`:91`) would also resolve by last word.

**A limit, not a defect:** matching is exact and case-sensitive (`:166`, `:173`, `:178`). A composer stored as a bare surname, or with a patronymic, is a custom entry and stays English on a French page. The printed title page behaves identically through the same call, so filename and page still agree, which is the property r4 claims.

## 3. The four new done-whens

- **2a. Holds on the function; a wiring defect survives.** It catches: no language passed inside the function; the surname taken before the lookup (a bare `Mussorgsky` does not match); `POETS` passed for `COMPOSERS`; a sibling taking the first word. It does not catch the page failing to pass `language` to the composer step, because it is asserted on the name function only. Amendment 2.
- **2b. A defect survives.** Sameness across two languages passes when both are wrong alike. It also cannot fail by the mechanism it names: with no `french` field `personNameForDisplay` returns `latin` whatever the language (`:131`). Worth keeping as a pin, with a literal. Amendment 3.
- **2c. A defect survives, the same one.** "Unchanged" is loose, since the composer is reduced to a surname either way. Amendment 3.
- **2d. Passes on any implementation today.** No title-translation path exists for it to guard: a search of `apps/web/src` for a French title field found none. Harmless as a pin against a later desk; no amendment.

## 4. Unintended differences between r3 and r4

**None found.** `diff` of the two files shows exactly five hunks: the title line; the header block with the new section WHAT r4 CHANGES (r4 `:3-28`); the new composer bullet in step 1 (`:91-95`); the amended surname bullet (`:99`); the four new done-whens (`:170-175`). Every other line is byte-identical.

**One consequence of the header:** the base moved from `79d6d18e` to `f775c536` while "every line read 2026-11-27" (`:47`) stands. Of the files the brief cites, only `i18n.ts` and `scripts/ratchets.json` changed between the two commits. `i18n.ts:210`, `:228`, `:232` still hold the three tab keys; `ratchets.json:8` still reads 5533 and `wc -l` on `routes/+page.svelte` returns 5533. `+page.svelte`, `page-config.ts`, `library/songs.ts`, `library/binder.ts`, `voice/chart/print-sheet.ts`, and `composers-poets.ts` are unchanged between the commits, so r3's line citations into them stand as cleared.

**The three-part name is internally consistent.** The words "student" and "identifier" occur only in r4 `:23-27`. Step 1 (`:87`, `:96`), the site table's closing note (`:158`), and done-when 5 (`:180-181`) all describe surname, title, page name, and nothing implies a fourth part. The inconsistency is outside the brief, in `OPEN.md` (amendment 1).

## 5. Outside the scope

- r4 `:99` is one long unwrapped line where the rest of the file wraps near 120 columns. Cosmetic.
- The brief cites `songs.ts`, `binder.ts`, `print-sheet.ts`, and `text-header.ts` without their directories (`lib/library/`, `lib/library/`, `lib/voice/chart/`, `lib/text/`). Carried from r3; a lane finds them by name.

## 6. What could not be established

- **The rulings of 2026-12-03 00:36 and 00:40 themselves.** Their only record in the tree is r4. Not verifiable from here.
- **Which shapes of composer string are in storage today**, and so how often a French page falls to the custom-entry path. `metadata-provenance.ts:80` and `text/poem-metadata.ts:51` canonicalize through `formatNameForPaper` with no language; the hand-typed path was not traced.
- **Whether the page's `language` (`+page.svelte:238`) reaches a pure function reactively** in the form the lane will write. Not built; amendment 2 is the check.
- Nothing was run: no build, no gates, no Playwright.
