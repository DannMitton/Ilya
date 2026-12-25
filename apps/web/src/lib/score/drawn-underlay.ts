/**
 * What each seated note draws: its Cyrillic, its IPA, and its hyphen or extender (N.204, entry 33). Nothing here is stored.
 */
import { wordKey } from '$lib/text-diff';
import { isModernVowelLetter } from '@ilya/dictionary';
import type { LineData, SyllableOverride, WordStackData } from '$lib/types';
import { applyReconstitution } from '$lib/reconstitution';
import { reslicedSyllables } from '$lib/syllable-utils';
import { STRESS_MARK, type SlotOrigin, slotKey, type Slot, type PairingMap, buildSlotQueue } from './slot-queue';
import { applyBlank } from './shift-lyrics';

/* -- The override layer (R7) ------------------------------------- */

/**
 * Wrap a vowel resolver so a hand pairing outranks it, INCLUDING the
 * resolver's whole-word withhold (`vowel-resolver.ts:523-529`). A withhold
 * is Ilya declining to guess; a pairing is the singer not guessing.
 *
 * A `syllable` pairing wins even when its own `vowel` is undefined, because
 * "the singer paired this and no vowel resolved" is a different fact from
 * "no pairing exists here", and falling through would print an acoustic
 * mark the singer never asked for.
 *
 * GENERIC over the event type rather than importing `VocalLineEvent`, so
 * this module stays free of a score-parser dependency.
 *
 * It must be generic and NOT a plain `{ id: string }` parameter, and the
 * reason is the trap I fell into: parameter positions are contravariant, so
 * a `VowelResolver` is assignable to `(ev: { id: string }) => ...` only if
 * `{ id: string }` satisfies `VocalLineEvent`, which it does not. Having an
 * `id` makes the assignment work in the RETURN position and fail in the
 * ARGUMENT position. Inferring `E` from the caller sidesteps both.
 */
export function withPairedVowel<E extends { id: string }>(
	base: (ev: E) => string | undefined,
	map: PairingMap | undefined,
	/** N.159: the drawn vowel outranks the stored one, so a note drawn `ɛ`
	 *  under Reconstitution is forecast as `ɛ`, not as the stored `ɪ`. */
	drawn?: DrawnUnderlay,
): (ev: E) => string | undefined {
	if (!map) return base;
	return (ev) => {
		const p = map[ev.id];
		if (p?.kind === 'syllable') {
			const d = drawn?.[ev.id];
			return d ? d.vowel : p.vowel;
		}
		return base(ev);
	};
}

/**
 * The Cyrillic a pairing puts under each note. Undefined when there is
 * none, so the renderer takes its existing no-op path and an unpaired score
 * renders byte-for-byte as it did before N.55b.
 *
 * `blank` IS THE THIRD ANSWER, and N.111 increment 3 is why it exists. The
 * renderer reads `cyrPreview?.[id] ?? ev.syllable?.text ?? ''`
 * (`staff-renderer.ts:709`, `:2462`), so on a lyric-bearing score an event
 * ABSENT from this record is not blank: it draws the file's own cell. An event
 * mapped to the EMPTY STRING is blank, because `??` keeps an empty string and
 * the renderer's own `if (cyr || ipa)` then draws nothing.
 *
 * Only a note inside a seated run belongs here, and only while it carries no
 * pairing of its own: the seat moved the text off it, so the file's cell there
 * is stale rather than silent. Dann walked the stale reading on `7875892` as
 * the `ка ка` close and ruled it 2026-09-04. Nothing is written into the map
 * for those notes, because Ilya may claim neither an `empty` note nor a
 * melisma (E.46); the blankness is a fact about the run, not a decision about
 * the note.
 */
export function pairedCyrillic(
	map: PairingMap | undefined,
	blank?: ReadonlySet<string>,
): Record<string, string> | undefined {
	if (!map) return undefined;
	const out: Record<string, string> = {};
	for (const [id, p] of Object.entries(map)) {
		if (p.kind === 'syllable' && p.cyrillic) out[id] = p.cyrillic;
	}
	applyBlank(out, blank);
	return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * N.119. The stress acute on the score's Cyrillic underlay.
 *
 * `Apply stress acutes` puts U+0301 on the stressed vowel of a word on
 * Transcription (`Paper/WordStack.svelte`, `displayCyrillic`). This does the
 * same for the syllable under a note, and it does not carry a word index to
 * do it: the stressed syllable is the one whose own IPA holds the engine's
 * stress mark (`STRESS_MARK`), and the acute goes on the vowel of that
 * syllable's own Cyrillic.
 *
 * THE FOUR CONDITIONS OF WORDSTACK TRAVEL WITH IT, read from the word the
 * pairing came from (`origin`, looked up in the transcription's own lines):
 * no stress index or a negative one, a clitic, inferred stress, and `ё`,
 * which is inherently stressed and never takes an acute. The word is
 * confirmed by `origin.word`; a pairing whose word has moved or gone is
 * left bare, because a confidence signal that cannot be checked is not shown.
 *
 * A SYLLABLE HOLDING MORE THAN ONE VOWEL LETTER IS LEFT BARE. The engine cuts
 * at every vowel, so only a moved boundary makes one, and nothing on the
 * pairing says which vowel is stressed. A vowelless clitic fused into the
 * slot carries no vowel, so it never adds one.
 *
 * Returns a new record; the input is not touched.
 */
export function stressAcutedCyrillic(
	cyr: Record<string, string>,
	map: PairingMap | undefined,
	lines: readonly LineData[] | undefined,
): Record<string, string> {
	if (!map || !lines) return cyr;
	const out: Record<string, string> = { ...cyr };
	for (const [id, text] of Object.entries(cyr)) {
		const p = map[id];
		if (p?.kind !== 'syllable' || !p.ipa.includes(STRESS_MARK)) continue;
		const word = lines[p.origin.lineIndex]?.words[p.origin.wordIndex];
		if (!word || word.cleanWord !== p.origin.word) continue;
		if (!wordTakesAcute(word)) continue;
		const marked = withAcute(text);
		if (marked !== undefined) out[id] = marked;
	}
	return out;
}

/** The word half of WordStack's conditions: a stress index, no clitic, and
 *  no inferred stress. Shared by `stressAcutedCyrillic` and `drawPairings`
 *  so the two cannot disagree. */
function wordTakesAcute(word: WordStackData): boolean {
	if (word.stressIndex === undefined || word.stressIndex < 0) return false;
	if (word.isProclitic || word.isEnclitic) return false;
	return word.stressSource !== 'inferred';
}

/** The syllable half: the acute on the one vowel letter of `text`, or
 *  undefined where there is not exactly one, or where it is `ё`. */
function withAcute(text: string): string | undefined {
	const chars = [...text];
	const at = chars.flatMap((c, i) => (isModernVowelLetter(c) ? [i] : []));
	if (at.length !== 1) return undefined;
		if (chars[at[0]] === 'ё' || chars[at[0]] === 'Ё') return undefined;
		chars[at[0]] += '\u0301';
	return chars.join('');
}

/* ── N.159, the drawing step ────────────────────────────────────── */

/** The switches that change how a seated syllable is DRAWN, never what the
 *  singer placed. The four spelling switches (`applyNotationPreferences`)
 *  are not here: `MarkupPane` applies them to whatever this returns,
 *  as it always has. */
export interface DrawSwitches {
	openSyllabification: boolean;
	reconstitution: boolean;
	/** Keyed `lineIndex-wordIndex`. A key PRESENT inverts the global switch
	 *  for that word, exactly as `WordStack.svelte`'s `reconActive` does. */
	spotReconstitution?: ReadonlyMap<string, unknown>;
	/** Keyed `lineIndex-wordIndex`, the Inspector's moved boundaries. */
	syllableOverrides?: ReadonlyMap<string, SyllableOverride>;
}

/** What one seated note draws. Never stored. */
export interface DrawnSyllable {
	/** The Cyrillic AS PLACED. Open syllables re-divides the IPA only. */
	cyrillic: string;
	ipa: string;
	vowel: string | undefined;
	/** Whether the Cyrillic takes the stress acute when the switch is on. */
	acute: boolean;
	/** True where the poem identified the seat's word and the note is drawn
	 *  from it; false where the note draws its stored text, as before. */
	answered: boolean;
}

/** Event id to what the note draws. Syllable pairings only. */
export type DrawnUnderlay = Record<string, DrawnSyllable>;

/** U+0000 between syllables while one word is reconstituted as a whole. No
 *  IPA holds it, and `applyReconstitution` passes it through untouched. */
const SYLLABLE_SEAM = String.fromCharCode(0);

/**
 * The word with every reduced vowel restored, syllable by syllable.
 *
 * ONE POSITIONAL WALK OVER THE WHOLE WORD, which is what Transcription does
 * (`pipeline.ts`, `tw.ipaReconstituted = applyReconstitution(ipaCore, ...)`,
 * and again after a re-cut in `syllable-utils.ts`). The syllables are joined
 * on a seam, walked once against the word's own log, and split back, so the
 * n-th vowel of the word meets the n-th log entry however the word is cut.
 * A re-cut moves consonants only (`syllable-utils.ts`), so the walk lines up.
 *
 * The log's vowel entries are restored the same way, one entry at a time, so
 * `vowelOfSyllable` hands the forecast the restored vowel.
 */
function reconstitutedWord(w: WordStackData): WordStackData {
	const log = w.result?.transcriptionLog;
	if (!log) return w;
	const parts = applyReconstitution(
		w.syllables.map((s) => s.ipa ?? '').join(SYLLABLE_SEAM),
		log,
	).split(SYLLABLE_SEAM);
	if (parts.length !== w.syllables.length) return w;
	return {
		...w,
		syllables: w.syllables.map((s, i) => ({ ...s, ipa: parts[i] })),
		result: {
			...w.result,
			transcriptionLog: log.map((e) =>
				e.features?.type === 'vowel' ? { ...e, ipa: applyReconstitution(e.ipa, [e]) } : e,
			),
		},
	};
}

/**
 * N.159. WHAT EACH SEATED NOTE DRAWS, worked out fresh from the live poem.
 *
 * Transcription obeys every Notation switch as it draws; the score obeyed
 * four, and Reconstitution, Open syllables, and some acutes never reached it.
 * This is the score's drawing step for those. It is a sibling of
 * `refreshPairings` and composes over its output (`shownPairings`).
 *
 * HOW. It builds a DRAWN copy of `lines` in which each word is re-cut by the
 * shared rule (`reslicedSyllables`) and then reconstituted where the global
 * switch, inverted by a spot key, says so. It runs the existing
 * `buildSlotQueue` over that copy, so the clitic fusion and the punctuation
 * rule are the shipped ones, not a second copy. Each seat is looked up by its
 * `(line, word, slot)` and must match `origin.word`, the same test as
 * `refreshPairings` and `reseat.ts`.
 *
 * A SEAT THE POEM CANNOT IDENTIFY draws its stored text, as it did before
 * this existed. It is never re-keyed, moved, or erased.
 *
 * NOTHING IS STORED AND NOTHING IS WRITTEN. The map is read and never
 * mutated. The placement writers (`firstPass`, `placeSyllable`, `reseat.ts`)
 * keep copying the RAW slot; copying this would bake the singer's current
 * switches into their record.
 *
 * IT NEVER READS `effectiveLines` (`+page.svelte`). Pass it the RAW `lines`.
 * It re-cuts the engine's own syllables once, here. `effectiveLines` carries
 * a re-cut display string, and feeding the score from it is the double slice
 * N.10 ruled out; `draw-pairings.test.ts` holds that line.
 */
export function drawPairings(
	map: PairingMap,
	lines: readonly LineData[],
	switches: DrawSwitches,
): DrawnUnderlay {
	const drawnLines: LineData[] = lines.map((line) => ({
		...line,
		words: line.words.map((w) => {
			const cut = reslicedSyllables(
				w,
				switches.syllableOverrides,
				switches.openSyllabification,
			);
			const recut = cut ? { ...w, syllables: cut } : w;
			const spot = switches.spotReconstitution?.has(wordKey(w.lineIndex, w.wordIndex)) ?? false;
			const recon = spot ? !switches.reconstitution : switches.reconstitution;
			return recon ? reconstitutedWord(recut) : recut;
		}),
	}));
	const byOrigin = new Map<string, Slot>();
	for (const s of buildSlotQueue(drawnLines)) {
		byOrigin.set(slotKey(s.origin), s);
	}
	const out: DrawnUnderlay = {};
	for (const [eventId, p] of Object.entries(map)) {
		if (p.kind !== 'syllable') continue;
		const o = p.origin;
		const slot = byOrigin.get(slotKey(o));
		const word = lines[o.lineIndex]?.words[o.wordIndex];
		if (
			slot === undefined ||
			word === undefined ||
			o.word === undefined ||
			slot.origin.word !== o.word ||
			word.cleanWord !== o.word
		) {
			out[eventId] = {
				cyrillic: p.cyrillic,
				ipa: p.ipa,
				vowel: p.vowel,
				acute: false,
				answered: false,
			};
			continue;
		}
		out[eventId] = {
			cyrillic: p.cyrillic,
			ipa: slot.ipa,
			vowel: slot.vowel,
			acute: slot.ipa.includes(STRESS_MARK) && wordTakesAcute(word),
			answered: true,
		};
	}
	return out;
}

/**
 * N.159. The stress acute from the drawing step: `stressAcutedCyrillic`'s
 * job, with the word already found. The syllable half of the conditions
 * (one vowel letter, not `ё`) is the same function.
 */
export function drawnAcutedCyrillic(
	cyr: Record<string, string>,
	drawn: DrawnUnderlay,
): Record<string, string> {
	const out: Record<string, string> = { ...cyr };
	for (const [id, text] of Object.entries(cyr)) {
		if (!drawn[id]?.acute) continue;
		const marked = withAcute(text);
		if (marked !== undefined) out[id] = marked;
	}
	return out;
}

/** N.160's instrument: how many seats draw from the live poem and how many
 *  keep their stored text. Counted, never shown. */
export function drawnSeatCount(drawn: DrawnUnderlay): { live: number; stored: number } {
	let live = 0;
	let stored = 0;
	for (const d of Object.values(drawn)) {
		if (d.answered) live++;
		else stored++;
	}
	return { live, stored };
}

/**
 * WHERE INSIDE ITS WORD each paired syllable stands, in the renderer's own
 * vocabulary, so hyphens and extenders are drawn from the words on the page
 * rather than from the words the publisher engraved.
 *
 * N.113b item 3, and the defect it closes is Dann's, seen on the page
 * 2026-09-07 late. `staff-renderer.ts` took its Cyrillic from `pairedCyrillic`
 * and its word position from `ev.syllable?.type`, which is the FILE's own
 * division. The two agree only while every seat sits where the publisher's
 * underlay put it. A melisma mark shifts every seat after it by one, so on
 * Without Sun no. 1 the word-final «ня» of «песня» reached the renderer wearing
 * the `start` of the syllable the file had engraved there, the extender loop
 * skipped it, and the hyphen loop drew a raised dash under the sustained note.
 * A hyphen says the word continues. It had ended.
 *
 * THE WORD IS THE KEY, and it is three fields rather than two.
 * `origin.lineIndex` and `origin.wordIndex` alone are not a word: score-origin
 * seats carry `lineIndex 0` with their own running `wordIndex`
 * (`memo-n113a-walk_r1_2026-09-07.md` §9.2, 59 of 96 seats on the walk
 * fixture), so they share a coordinate space with the poem's own line 0.
 * `origin.word` carries the word's cleaned Cyrillic verbatim and separates
 * them.
 *
 * `slotIndex` IS THE ORDINAL WITHIN THE WORD, which is what makes this a count
 * rather than a guess: the first slot opens the word, the last closes it, and a
 * word with one slot is `whole`. The largest `slotIndex` present is the word's
 * last, and a word only partly placed cannot make that wrong here, because a
 * word runs out of slots only when the notes run out, and a melisma run needs a
 * marked note after the syllable that opens it.
 */
export function pairedSyllableType(
	map: PairingMap | undefined,
	order?: readonly string[],
): Record<string, 'whole' | 'start' | 'middle' | 'end'> | undefined {
	if (!map) return undefined;
	const key = (o: SlotOrigin) => `${o.lineIndex}\u0000${o.wordIndex}\u0000${o.word}`;
	const last = new Map<string, number>();
	for (const p of Object.values(map)) {
		if (p.kind !== 'syllable' || !p.cyrillic) continue;
		const k = key(p.origin);
		const seen = last.get(k);
		if (seen === undefined || p.origin.slotIndex > seen) last.set(k, p.origin.slotIndex);
	}
	const out: Record<string, 'whole' | 'start' | 'middle' | 'end'> = {};
	for (const [id, p] of Object.entries(map)) {
		if (p.kind !== 'syllable' || !p.cyrillic) continue;
		const end = last.get(key(p.origin));
		if (end === undefined) continue;
		const first = p.origin.slotIndex <= 0;
		const closes = p.origin.slotIndex >= end;
		out[id] = first && closes ? 'whole' : first ? 'start' : closes ? 'end' : 'middle';
	}
	/* THE POEM'S WORD OVERRIDES THE SCORE'S SHORTER ONE (N.112, applied; Dann
	   2026-09-20). A note seated from the score's own words can close a word the
	   poem has since made longer: the file's «одинока» closes on «ка», and a «я»
	   the singer typed into the poem and placed on the next note is slot 4 of
	   «одинокая». The two seats have different origins, so each reads as the end
	   of its own word and the hyphen loop, which joins only a start or middle to
	   what follows, draws nothing between them. A syllable that is NOT the first
	   of its word directly after a note typed `end` (or `whole`) proves that note
	   does not close anything, so it is retyped `middle` (or `start`). ADJACENCY
	   IS THE HYPHEN LOOP'S: the next seated note in `order`, rests skipped.
	   Without `order` the map alone cannot say what follows what, and this is
	   skipped. */
	if (order) {
		let prev: string | undefined;
		for (const id of order) {
			const p = map[id];
			if (p?.kind !== 'syllable' || !p.cyrillic || out[id] === undefined) continue;
			if (prev !== undefined && p.origin.slotIndex > 0) {
				const before = map[prev];
				if (before?.kind === 'syllable' && key(before.origin) !== key(p.origin)) {
					if (out[prev] === 'end') out[prev] = 'middle';
					else if (out[prev] === 'whole') out[prev] = 'start';
				}
			}
			prev = id;
		}
	}
	return Object.keys(out).length > 0 ? out : undefined;
}
