/**
 * The GraysonEngine vowel resolver: the score↔GraysonEngine seam (v38 §E.5).
 *
 * `buildVowelResolver(parsed)` returns the `VowelResolver` that
 * `analyzeScore` consumes: per vocal-line event, the operative sung vowel
 * (IPA), or undefined when none applies. The vowels come VERBATIM from
 * Ilya's GraysonEngine via `processText` — the standing constraint: the
 * resolver never synthesizes IPA, never guesses, and resolves to
 * undefined wherever the mapping is not certain (analyzeScore omits such
 * events, which is the engine's own semantics for unresolvable vowels).
 *
 * How the mapping works, in four honest moves:
 *
 * 1. WORD RECONSTRUCTION (score-side only). The selected verse's syllables
 *    are walked in vocal-line order; `whole` is a word, `start`…`end` joins
 *    one (a note the verse does not sing carries no syllable for it).
 *    Malformed sequences (a `middle` with no open word, a `start` inside an
 *    open word) close and open words defensively rather than throwing: real
 *    engraving is imperfect. The verse's syllable per event comes from
 *    `versesInfo` when present (authoritative and self-describing, §A.98),
 *    falling back to the primary `syllable` on single-verse notes.
 *
 * 2. TRANSCRIPTION. The reconstructed words are joined into one line and
 *    fed through the full `processText` pipeline — stress lookup,
 *    clitics, cross-word assimilation — not a reduced path. The
 *    architectural guardrail stands: this module imports the pipeline,
 *    never @ilya/phonology directly.
 *
 *    N.10 CORRECTS A CLAIM THAT USED TO SIT HERE. This comment said the IPA
 *    "is exactly what Ilya's Transcription tab would print." That was true
 *    when written, and the override feature made it false: this call passes
 *    no `ProcessTextOptions`, so it sees none of the singer's stress
 *    overrides and none of their ё toggles (E.31 §1.2). It is now the
 *    FALLBACK run. Where the singer has transcribed the same word, their
 *    result is used instead — see move 3 — and only there do the two
 *    surfaces agree by construction rather than by luck.
 *
 * 3. ALIGNMENT, in two independent passes.
 *
 *    Score words against THIS module's own pipeline words: walked in
 *    parallel and matched on their cleaned Cyrillic. One divergence class
 *    is handled, the pipeline's hyphenated-particle expansion ("велит-ли"
 *    becomes two tokens), matched by joining two pipeline words. A mismatch
 *    latches this walk off, because its index is meaningless afterwards.
 *
 *    Score words against the SINGER'S transcribed words (N.10, Dann's
 *    ruling of 7 August): a longest common subsequence over the cleaned
 *    forms, in `underlay-donor.ts`. A paired word is read from the singer's
 *    transcription, overrides included; an unpaired one falls back to the
 *    first pass; a word neither pass supplies is omitted and the walk
 *    continues. Fail-soft per word, which is Path C of E.31 §1.5.
 *
 * 4. VOWEL EXTRACTION. The k-th score syllable of a word maps to the
 *    engine's syllable k; its vowel is the single vowel-typed character
 *    of that syllable in the engine's transcription log, taken verbatim
 *    (a leading stress mark is stripped from the KEY only — fR1 keys are
 *    bare glyphs). Zero or multiple vowel entries, or a glyph outside
 *    the ten sung vowels (Mitton 2020, Fig 4.2), resolve to undefined.
 *
 * Melisma: a note on which the selected verse sings no new syllable
 * sustains the previous syllable's vowel ("sustain", the overlay engine's
 * documented semantics); a rest ends the sustain. A note whose syllable
 * belongs only to other verses is, for the selected verse, exactly such a
 * continuation.
 *
 * DISPLAY IPA (Dann, 2026-07-17): the underlay's second line is the full
 * syllable transcription (consonants and vowel, verbatim from the
 * engine's `syllables[sylIdx].ipa`), not the single extracted vowel that
 * drives the acoustic forecast. Unlike the vowel, which sustains across
 * melisma continuation notes for the turning/timbre/crossing marks, the
 * display IPA appears only at syllable onset and is blank on melisma
 * continuation notes ("the IPA will blank"), matching the Cyrillic line's
 * existing onset-only behaviour. `buildUnderlayResolvers` builds both
 * from one reconstruction pass; `buildVowelResolver` is a thin wrapper
 * kept for existing callers that need only the acoustic vowel.
 *
 * A word whose score-side note-to-syllable count and pipeline-side
 * syllable count diverge is honestly omitted entirely, never guessed.
 * That divergence has two possible causes, not one: a genuine encoding
 * problem, or a composer's deliberate elision (two syllables set on one
 * rhythmic value; rare in Russian, real in opera recitative and dialect
 * folk song). Both are legitimate inputs, not errors, and today's word
 * reconstruction cannot yet tell them apart, so both honestly omit rather
 * than guess which vowel governs the note. A future elision-aware pass
 * could recognise `SyllableInfo.segments`/`parseFlag: 'elided'` explicitly
 * and resolve both vowels onto the one note; that is not built here.
 */

import { VOWEL_LETTER } from '@ilya/dictionary';
import { processText } from '$lib/pipeline';
import { openSyllabify } from '$lib/syllable-utils';
import { SYNTACTIC_BREAK } from '$lib/syntactic-break';
import { modernSyllables } from '$lib/typed-hyphens';
import { cleanForAlignment, collectScoreWords, scoreWordsText, type ScoreWord } from './score-words';
import { flattenTranscribedWords, matchDonors } from './underlay-donor';
import type { SyllableData } from '@ilya/phonology';
import type { LineData, WordStackData } from '$lib/types';
import type { ParsedScore, VocalLineEvent, VowelResolver } from '@ilya/score-parser';
import { verseEntryOf, vowelResolverAbstentions } from '@ilya/score-parser';

/**
 * The IPA primary-stress mark, U+02C8. The engine's own symbol, declared at
 * `packages/phonology/src/engine.ts:230` as `'stress': 'ˈ'`; repeated here
 * rather than imported because that table is private to the engine. If it is
 * ever exported, import it and delete this.
 */
const STRESS_MARK = 'ˈ';

/** The ten Russian sung vowels (engine/types.ts `Vowel`), as a lookup set. */
const TEN_VOWELS: ReadonlySet<string> = new Set([
	'i',
	'e',
	'ɪ',
	'ɨ',
	'ɛ',
	'a',
	'ɑ',
	'ʌ',
	'o',
	'u'
]);

/** Combining marks and stress marks tolerated on a log vowel entry; the
 * bare glyph is the fR1 key. Anything else fails the ten-vowel check. */
const STRESS_MARKS = /[ˈˌ]/g;

/**
 * QUEUE row 25. The spelling a pipeline word had on the page: the engraver's
 * where intake modernised an old one (`preReformSource`), the singer's where ё
 * was restored (`originalInput`), else the word as transcribed.
 */
function printedSpelling(w: WordStackData): string {
	return w.preReformSource ?? w.originalInput ?? w.cleanWord;
}

/**
 * Does the score's cleaned word spell these pipeline words? In their modern
 * form, as printed, or as Text displays them (a lookup-only twin keeps the
 * printed word on the page and reads its letter-mapped form, QUEUE row 25).
 */
function spellsAs(words: readonly WordStackData[], clean: string): boolean {
	const keys = [words.map((w) => w.cleanWord), words.map(printedSpelling), words.map((w) => w.cyrillic)];
	return keys.some((parts) => cleanForAlignment(parts.join('')) === clean);
}

/**
 * How many pipeline words, from `at`, one score word is: 1, or 2 where the pipeline split a word the score joins (a hyphenated
 * particle, «в бью» in one cell). 0 where neither spells it, and the walk has lost its place.
 */
export function wordsSpelling(pipelineWords: readonly WordStackData[], at: number, clean: string): 0 | 1 | 2 {
	const [one, two] = [pipelineWords[at], pipelineWords[at + 1]];
	if (one && spellsAs([one], clean)) return 1;
	return one && two && spellsAs([one, two], clean) ? 2 : 0;
}

/**
 * The single vowel (bare glyph) of the word's syllable `sylIdx`, verbatim
 * from the engine's transcription log, or undefined when the syllable
 * does not carry exactly one vowel from the ten-vowel roster.
 */
export function vowelOfSyllable(w: WordStackData, sylIdx: number): string | undefined {
	const entries = w.result.transcriptionLog.filter(
		(e) => e.features?.type === 'vowel' && e.syllableIndex === sylIdx
	);
	if (entries.length !== 1) return undefined;
	const bare = entries[0].ipa.replace(STRESS_MARKS, '');
	return TEN_VOWELS.has(bare) ? bare : undefined;
}

/**
 * The full syllable's IPA (consonants and vowel), verbatim from the
 * engine's `syllables` array at the given index: the underlay's "line 2"
 * display value (Dann, 2026-07-17), distinct from `vowelOfSyllable`'s
 * single extracted vowel, which drives only the acoustic forecast.
 * Undefined only when the engine produced no syllable at that index,
 * which should not occur wherever `vowelOfSyllable` also succeeded, since
 * both read the same `sylIdx` from the same `w.result`.
 */
function ipaOfSyllable(syllables: readonly SyllableData[], sylIdx: number): string | undefined {
	const syl = syllables[sylIdx];
	if (!syl) return undefined;
	// Stress is a FLAG on the syllable (`engine.ts:52-56`), not a character in
	// its `.ipa`, so reading `.ipa` alone silently dropped it and the printed
	// page carried Ilya's transcription with the stress removed (Dann at the
	// browser, 2026-08-06). The mark precedes its syllable, which is how the
	// engine's own word-level output reads: ɑtʲ + ˈtʲɛ + nʌk.
	//
	// The character is the engine's, declared at `engine.ts:230` as
	// `'stress': 'ˈ'` (U+02C8), not one chosen here.
	//
	// No monosyllable special case, per Dann's ruling 2026-08-06: a stressed
	// monosyllable takes a mark, and clitics and negation particles do not
	// because the engine does not mark them stressed. The stress model is the
	// engine's business, not this resolver's.
	//
	// Guarded against a double mark in case a future engine change embeds it.
	return syl.isStressed && !syl.ipa.includes(STRESS_MARK) ? STRESS_MARK + syl.ipa : syl.ipa;
}

/**
 * Both per-event resolvers built from one parsed score: the acoustic
 * vowel (sustained across a melisma, feeding the turning/timbre/crossing
 * marks) and the full-syllable display IPA (onset only; undefined on
 * melisma continuation notes, matching the Cyrillic line's own onset-only
 * behaviour).
 */
export interface UnderlayResolvers {
	/** The operative sung vowel per event; sustains across melisma. */
	vowel: VowelResolver;
	/** The full syllable IPA for display; present only at syllable onset. */
	ipa: (event: VocalLineEvent) => string | undefined;
	/**
	 * QUEUE row 25: the Cyrillic to print under a note whose word the score
	 * spells the old way, in the modern spelling Text shows, divided where the
	 * score divides it («шум-на-го» prints «шум-но-го»). Undefined for every
	 * other note, which prints the score's own text.
	 */
	cyrillic?: (event: VocalLineEvent) => string | undefined;
	/**
	 * N.10b: true at a syllable ONSET this builder declined to transcribe.
	 *
	 * Dann's ruling of 7 August, E.29 §5.1 ruled A. Every abstention in this
	 * module is deliberate and every one of them was invisible: the syllable
	 * keeps its Cyrillic and simply has nothing above it. This reports them
	 * so the renderer can say so.
	 *
	 * FALSE on a melisma continuation note, which is correctly silent rather
	 * than withheld, and false wherever `ipa` returned a string. The two are
	 * mutually exclusive by construction.
	 */
	withheld: (event: VocalLineEvent) => boolean;
}

/**
 * Build both resolvers for one parsed score and one verse (`verseNumber`,
 * default 1). All work happens here, once; both returned functions are Map
 * lookups, safe to call per event in `analyzeScore`'s hot loop and the
 * renderer's underlay pass. Each verse sings the same notes with different
 * text, so a per-verse overlay is this builder run once per verse, feeding the
 * unchanged verse-agnostic `analyzeScore` (Option 1, Dann 2026-07-17).
 */
export function buildUnderlayResolvers(
	parsed: ParsedScore,
	verseNumber = 1,
	options: {
		openSyllabification?: boolean;
		/**
		 * N.10: the singer's own transcription, `lines` from `+page.svelte`.
		 *
		 * Passed RAW, never `effectiveLines`: that view has already had open
		 * syllabification and the per-word boundary overrides applied for
		 * Transcribe's display, and this builder applies its own open
		 * syllabification below (`syllablesOf`), so it would be sliced twice.
		 * Absent means no donor pass runs at all, which is the pre-N.10
		 * behaviour exactly.
		 */
		transcribedLines?: readonly LineData[];
	} = {},
): UnderlayResolvers {
	const byEventVowel = new Map<string, string>();
	const byEventIpa = new Map<string, string>();
	const byEventCyrillic = new Map<string, string>();
	// N.10b: the onsets this builder declined to transcribe.
	const withheldOnsets = new Set<string>();
	/** Withhold every nucleus of a word, at its onset event. */
	const withholdWord = (sw: ScoreWord): void => {
		for (const slot of sw.slots) {
			if (slot.length > 0) withheldOnsets.add(slot[0]);
		}
	};

	// N.8: the singer's open-syllable preference, applied to the IPA line only.
	//
	// `openSyllabify` (`syllable-utils.ts:48`) re-slices the engine's syllables
	// so inter-vocalic consonants migrate rightward into the following onset,
	// which is the consonant-forward division Gould sanctions at r22 to r24
	// and which her Fit note calls the right priority for a tool whose whole
	// subject is sung sound. It PRESERVES the syllable count, so the score's
	// syllable-to-note mapping and its start/middle/end types are untouched:
	// only IPA characters move between adjacent notes.
	//
	// Dann's ruling, 2026-08-06: the IPA line follows this preference, the
	// Cyrillic line stays the engraver's as printed in the score the singer
	// performs from. The two can therefore differ wherever an engraver's
	// hyphenation differs from Ilya's open division, which is accepted.
	//
	// Memoised per word: a word spanning several notes is re-sliced once.
	const slicedByWord = new Map<WordStackData, readonly SyllableData[]>();
	const syllablesOf = (w: WordStackData): readonly SyllableData[] => {
		let s = slicedByWord.get(w);
		if (!s) {
			s = options.openSyllabification ? openSyllabify(w.result.syllables, w.typedBreaks) : w.result.syllables;
			slicedByWord.set(w, s);
		}
		return s;
	};

	const scoreWords = collectScoreWords(parsed, verseNumber);
	const byId = new Map(parsed.vocalLine.map((e) => [e.id, e]));
	if (scoreWords.length > 0) {
		let pipelineWords: WordStackData[] = [];
		try {
			const lines = processText(scoreWordsText(scoreWords));
			pipelineWords = lines[0]?.words ?? [];
		} catch {
			// A pipeline failure resolves nothing; the overlay stays honest
			// (notation renders, no acoustic claims).
			pipelineWords = [];
		}

		// N.10: one donor slot per score word, null where the singer has not
		// transcribed that word. Empty when no transcription was passed, so
		// every word takes the fallback and the page is what it was before.
		const donorWords = options.transcribedLines
			? flattenTranscribedWords(options.transcribedLines)
			: [];
		const donorFor =
			donorWords.length > 0
				? matchDonors(
						scoreWords.map((w) => w.clean),
						donorWords.map((w) => cleanForAlignment(printedSpelling(w))),
					)
				: [];

		let j = 0;
		// Once the fallback walk loses sync its `j` means nothing, so it is
		// latched off rather than allowed to re-sync at a wrong offset and
		// print a confident wrong syllable.
		let localLost = false;
		for (let swIdx = 0; swIdx < scoreWords.length; swIdx++) {
			const sw = scoreWords[swIdx];
			// Match this score word to one pipeline word, or to two when the
			// pipeline split a hyphenated particle.
			let matched: WordStackData[] | null = null;
			if (!localLost) {
				const taken = wordsSpelling(pipelineWords, j, sw.clean);
				if (taken > 0) matched = pipelineWords.slice(j, j + taken);
				else localLost = true;
				j += taken;
			}
			// N.10, Path C (E.31 §1.5). Where the singer has transcribed this
			// word, THEIR transcription wins: `pipeline.ts:270-277` writes the
			// override onto the pre-transcribe word BEFORE the engine runs at
			// `:288`, so the donor carries the correction in its stress flag and
			// in its reduced vowels, not merely as a mark. Where they have not,
			// the fallback run stands for that word alone.
			const donorIdx = donorFor[swIdx];
			if (donorIdx !== undefined && donorIdx !== null) {
				matched = [donorWords[donorIdx]];
			}
			// Fail-soft per word: nothing honest to print HERE, but a later word
			// the singer did transcribe still resolves. Path A blanked the rest
			// of the page from this point and was rejected for it. N.10b: and it
			// now says so at the syllable rather than leaving a blank.
			if (!matched) {
				withholdWord(sw);
				continue;
			}

			// The word's syllables, concatenated across a particle split.
			//
			// N.9. A word with no vowel can never own a slot on the score side:
			// `close()` gives a slot only to a syllable matching VOWEL_LETTER
			// (`:181`) and merges the rest into a neighbour (`:183`, `:188`).
			// The engine nevertheless returns one syllable for it
			// (`engine.ts:1119` falls back to `[word]`, and `:1879` pushes one
			// entry per element), so counting it here made the two sides count
			// by different rules and the guard below omitted words that had
			// aligned correctly. Found by Dann at the browser, 2026-08-06, on
			// "в последний" and "в раздоре"; the same host resolves without the
			// clitic in front of it, on the same page.
			//
			// The clitic's IPA is not dropped, and where it goes is not decided
			// here: `pipeline.ts:752-758` and `syllable-utils.ts:300-315` both
			// already tuck a vowelless proclitic into the front of its host,
			// after the stress mark when the host's IPA carries one, and append
			// a vowelless enclitic. This mirrors that rule at syllable
			// granularity, which is the granularity the underlay prints at.
			// `ipaContent` is the field those two sites read for exactly this
			// purpose (`types.ts:80`).
			const sylOwners: Array<{ word: WordStackData; localIdx: number }> = [];
			let procliticIpa = '';
			let encliticIpa = '';
			for (const mw of matched) {
				if (!VOWEL_LETTER.test(mw.cleanWord)) {
					const cliticIpa = mw.ipaContent || ipaOfSyllable(syllablesOf(mw), 0) || '';
					// Before any nucleus it is proclitic, after one enclitic:
					// the same ordering `matched` was built in.
					if (sylOwners.length === 0) procliticIpa += cliticIpa;
					else encliticIpa += cliticIpa;
					continue;
				}
				for (let k = 0; k < mw.syllables.length; k++) {
					sylOwners.push({ word: mw, localIdx: k });
				}
			}
			// The score's per-note syllable count and the engine's per-word
			// syllable count must agree for this word to resolve; when they
			// diverge, the whole word is honestly omitted rather than guessed.
			// The divergence has two possible causes, not one: a genuine
			// encoding problem, or a composer's deliberate elision (two
			// syllables set on one rhythmic value; rare in Russian, real in
			// opera recitative and dialect folk song). Both are legitimate
			// inputs, and today's reconstruction cannot yet tell them apart,
			// so both honestly omit rather than guess which vowel governs the
			// note (see the module doc comment).
			if (sylOwners.length !== sw.slots.length) {
				// N.10b: this is the abstention E.29 §5.1 asked about by name, and
				// the one Dann found on the Kabalevsky page with a checklist. It
				// stays an abstention; it stops being a silent one.
				withholdWord(sw);
				continue;
			}

			// QUEUE row 25: a word intake modernised prints its modern spelling under the notes.
			if (matched.some((w) => w.preReformSource)) {
				const events = sw.slots.flat().filter((id) => byId.get(id) && verseEntryOf(byId.get(id)!.syllable, verseNumber));
				const texts = events.map((id) => verseEntryOf(byId.get(id)!.syllable, verseNumber)!.text);
				const modern = modernSyllables(texts, cleanForAlignment(matched.map((w) => w.cyrillic).join('')));
				if (modern) events.forEach((id, k) => modern[k] !== texts[k] && byEventCyrillic.set(id, modern[k]));
			}

			for (let k = 0; k < sw.slots.length; k++) {
				const owner = sylOwners[k];
				const slot = sw.slots[k];
				const vowel = vowelOfSyllable(owner.word, owner.localIdx);
				if (vowel) {
					// Sustained across the whole slot (onset + any melisma
					// continuation events): the acoustic marks persist through
					// the sustain.
					for (const eventId of slot) {
						byEventVowel.set(eventId, vowel);
					}
				}
				let ipa = ipaOfSyllable(syllablesOf(owner.word), owner.localIdx);
				// Row 139: a typed # follows the word's last syllable in the IPA line, and nowhere else.
				if (ipa !== undefined && owner.word.syntacticBreak && owner.localIdx === syllablesOf(owner.word).length - 1) ipa += SYNTACTIC_BREAK;
				// N.9: the vowelless clitics that own no slot ride on the
				// syllables at either end, following `pipeline.ts:752-758`.
				// A stress mark stays leftmost; the clitic tucks in behind it.
				if (ipa !== undefined && procliticIpa && k === 0) {
					ipa = ipa.startsWith(STRESS_MARK)
						? STRESS_MARK + procliticIpa + ipa.slice(STRESS_MARK.length)
						: procliticIpa + ipa;
				}
				if (ipa !== undefined && encliticIpa && k === sw.slots.length - 1) {
					ipa = ipa + encliticIpa;
				}
				if (slot.length > 0) {
					if (ipa) {
						// Onset only: the display IPA does not repeat under melisma
						// continuation notes.
						byEventIpa.set(slot[0], ipa);
					} else {
						// N.10b: the word aligned, and THIS syllable still produced
						// nothing. `ipaOfSyllable` returns undefined only where the
						// engine holds no syllable at that index, which should not
						// happen after the count guard above; it is withheld rather
						// than dropped so that if it ever does, the page says so
						// instead of printing a gap nobody can account for.
						withheldOnsets.add(slot[0]);
					}
				}
			}
		}
	}

	// N.171: the events a folded `#` left with no syllable in this verse. By
	// shape they are melisma continuations, and the sustain pointer above
	// joined them to the verse's last slot; they carry no text, so they
	// abstain (`diction-marks.ts:49-52`). Empty wherever nothing was folded.
	for (const eventId of vowelResolverAbstentions(parsed.dictionMarks, verseNumber)) {
		byEventVowel.delete(eventId);
		byEventIpa.delete(eventId);
	}

	return {
		vowel: (event) => byEventVowel.get(event.id),
		ipa: (event) => byEventIpa.get(event.id),
		cyrillic: (event) => byEventCyrillic.get(event.id),
		withheld: (event) => withheldOnsets.has(event.id)
	};
}

/**
 * Build the acoustic-vowel resolver for one parsed score and one verse
 * (`verseNumber`, default 1). All work happens here, once; the returned
 * function is a Map lookup, safe to call per event in `analyzeScore`'s hot
 * loop. A thin wrapper over `buildUnderlayResolvers` for callers that need
 * only the acoustic vowel.
 */
export function buildVowelResolver(parsed: ParsedScore, verseNumber = 1): VowelResolver {
	return buildUnderlayResolvers(parsed, verseNumber).vowel;
}
