/**
 * WHERE A SONG MEETS A VOICE, FROM WHAT TEACHERS AND RESEARCHERS OBSERVE (Dann, 2026-12-26).
 *
 * Seven of the eight lines find their place here; the eighth, a line that lies high though every note fits, replaces a
 * verdict and is `singer-blocks.ts`'s (`highLine`). The words are RULED, English and French, and live in `i18n.ts`
 * (`insights.event.sopranoMiddle` and the keys beside it); the rows they cite are `acoustic-event-sources.ts`.
 *
 * Nothing here reads fR1. Each test reads pitch, sung time, or the words, so no line rests on a placeholder value.
 *
 * NO LINE MAY INVITE A SINGER TO LENGTHEN A SINGLE CONSONANT (Dann, 2026-12-26, when a line on final consonants was cut).
 *
 * Tags: RULED (Dann), SOURCED (a page), DESK (reversible, Dann's to change).
 */
import { pitchToMidi, transposePitch, type IntakeTopic, type PhonationTotals, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import type { SungSyllable, SyllableOf } from '$lib/analysis/sung-syllables';
import { zoneShare, type Head } from './acoustic-events';

// ── The numbers ──────────────────────────────────────────────────────

/** B4 to C♯5. SOURCED: Miller 2000, p. 116 (C♯5 for lyric sopranos, C5 for more substantial voices, B4 for still larger ones). */
export const SOPRANO_MIDDLE: { low: Pitch; high: Pitch } = { low: { step: 'B', alter: 0, octave: 4 }, high: { step: 'C', alter: 1, octave: 5 } };
/** RULED 2026-12-26: the soprano line prints from a quarter of the sung time. */
export const SOPRANO_MIDDLE_SHARE = 0.25;

/**
 * F4 to G4. SOURCED: Miller 2000, p. 145: a semitone or a whole tone above E♭4 for the mezzo-soprano, and another semitone
 * or two for the true contralto.
 */
export const CONTRALTO_CHANGE: { low: Pitch; high: Pitch } = { low: { step: 'F', alter: 0, octave: 4 }, high: { step: 'G', alter: 0, octave: 4 } };
/**
 * E4, the lowest place Miller gives the mezzo-soprano's change (2000, p. 145). The line tells a contralto that hers lies "a
 * little higher", so where the primo she typed is at or under this, the line would be false of her voice and does not
 * print (DESK).
 */
export const MEZZO_CHANGE_LOW: Pitch = { step: 'E', alter: 0, octave: 4 };
/** RULED 2026-12-26: the contralto line prints from a third of the sung time. */
export const CONTRALTO_CHANGE_SHARE = 1 / 3;

/** RULED 2026-12-26: the zone under the secondo is its three semitones, from a quarter of the sung time. Nix 2002, p. 218, gives no width. */
export const BELOW_SECONDO_SEMITONES = 3;
export const BELOW_SECONDO_SHARE = 0.25;

/** RULED 2026-12-26: the mezzo line prints from two phrases that climb to the secondo. */
export const MEZZO_CLIMB_PHRASES = 2;

/** SOURCED: Miller 1993, p. 55, names these two pitches and no others. */
export const TENOR_E4: Pitch = { step: 'E', alter: 0, octave: 4 };
export const TENOR_G4: Pitch = { step: 'G', alter: 0, octave: 4 };

/**
 * The consonants Garcia names, m, n, d, and b (*New Treatise*, n.d., p. 47; 1901, p. 55), as Ilya writes them at the start of a syllable:
 * plain, palatalized, or [ɲ]. An affricate that opens with [d] is another consonant.
 */
const NAMED_ONSET = /^ˈ?([mnɲdb]ʲ?)(?![͜͡]|[zʒʑ])/u;

// ── The lines ────────────────────────────────────────────────────────

/** One line that prints, with what fills its blanks. */
export type VoiceLine =
	| { item: 'sopranoMiddle' | 'contraltoChange'; share: number; low: Pitch; high: Pitch }
	| { item: 'belowSecondo'; share: number }
	| { item: 'mezzoClimb'; phrases: number }
	| { item: 'tenorE4'; up: Head; down: Head }
	| { item: 'voicedOnset'; head: Head; consonant: string }
	| { item: 'pretonicYa'; head: Head; word: string; vowel: string };

export type VoiceLineItem = VoiceLine['item'];

/** Which Q6 topic hides each line (DESK): the register lines answer to « passaggi », as the events beside them do; the two about words to none. */
export const VOICE_LINE_TOPIC: Record<VoiceLineItem, IntakeTopic | null> = {
	sopranoMiddle: 'passaggi',
	contraltoChange: 'passaggi',
	belowSecondo: 'passaggi',
	mezzoClimb: 'passaggi',
	tenorE4: 'passaggi',
	voicedOnset: null,
	pretonicYa: null,
};

export interface VoiceLinesInput {
	heads: readonly Head[];
	profile: VoiceProfileSnapshot;
	voiceType: string | undefined;
	time: PhonationTotals;
	/** Absent on a page with no words: the two lines that read them then stay silent. */
	syllableOf?: SyllableOf;
}

const midiOf = (h: Head): number => h.f.note.midi;
const spanOf = (z: { low: Pitch; high: Pitch }) => ({ low: pitchToMidi(z.low), high: pitchToMidi(z.high) });
const reaches = (share: number, threshold: number): boolean => share >= threshold - 1e-12;

function phrasesOf(heads: readonly Head[]): Head[][] {
	const by = new Map<number, Head[]>();
	for (const h of heads) by.set(h.f.note.phrase.index, [...(by.get(h.f.note.phrase.index) ?? []), h]);
	return [...by.values()];
}

/** The phrases that go from under the secondo up to it, or past it. */
export function climbsToSecondo(heads: readonly Head[], secondo: number): number {
	return phrasesOf(heads).filter((p) => {
		const under = p.findIndex((h) => midiOf(h) < secondo);
		return under >= 0 && p.slice(under).some((h) => midiOf(h) >= secondo);
	}).length;
}

/**
 * The first E4 from which the line rises to G4, and the first E4 after it that the line falls to from G4. Each runs in one
 * direction, step by step or by leap, inside one phrase, and G4 itself is sung.
 */
export function tenorE4Pair(heads: readonly Head[]): { up: Head; down: Head } | null {
	const [e4, g4] = [pitchToMidi(TENOR_E4), pitchToMidi(TENOR_G4)];
	const phrases = phrasesOf(heads);
	/** From note `i` of a phrase, reading forward (1) or back (-1): the notes rise without a break until one is G4. */
	const risesToG4 = (p: Head[], i: number, dir: 1 | -1): boolean => {
		for (let j = i + dir; j >= 0 && j < p.length && midiOf(p[j]) > midiOf(p[j - dir]); j += dir) if (midiOf(p[j]) === g4) return true;
		return false;
	};
	const find = (dir: 1 | -1, after: number): Head | undefined => {
		for (const p of phrases) for (let i = 0; i < p.length; i++) if (p[i].k > after && midiOf(p[i]) === e4 && risesToG4(p, i, dir)) return p[i];
		return undefined;
	};
	const up = find(1, -1);
	const down = up && find(-1, up.k);
	return up && down ? { up, down } : null;
}

/** The syllables in the order sung, each with the notes it is sung on. */
function syllablesOf(heads: readonly Head[], syllableOf: SyllableOf): Array<{ s: SungSyllable; heads: Head[] }> {
	const out: Array<{ s: SungSyllable; heads: Head[] }> = [];
	for (const h of heads) {
		const s = syllableOf(h.f.note.eventId);
		if (s) out.push({ s, heads: [h] });
		// A note with a vowel and no syllable of its own carries on the one before it; a note with neither ends it.
		else if (h.f.note.vowel !== undefined && out.length > 0) out[out.length - 1].heads.push(h);
	}
	return out;
}

/** ONE PER SONG (RULED): the highest note at or above the secondo that one of Garcia's consonants starts; the first of equals (DESK). */
function voicedOnset(heads: readonly Head[], secondo: number, syllableOf: SyllableOf): Extract<VoiceLine, { item: 'voicedOnset' }> | null {
	let best: { head: Head; consonant: string } | null = null;
	for (const head of heads) {
		if (midiOf(head) < secondo || (best && midiOf(head) <= midiOf(best.head))) continue;
		const consonant = NAMED_ONSET.exec(syllableOf(head.f.note.eventId)?.ipa ?? '')?.[1];
		if (consonant) best = { head, consonant };
	}
	return best ? { item: 'voicedOnset', ...best } : null;
}

/** The word without the punctuation the score prints round it. */
const bareWord = (text: string): string => text.replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu, '');

/**
 * я in the syllable directly before the stress, sung higher than the stressed syllable. Konoshenko 2020 counts only that
 * syllable (p. 68) and compares the two notes (p. 78). Where a syllable has several notes, every note of the я lies above
 * the note the stress starts on. ONE PER SONG, the first (DESK): the line names one word.
 */
function pretonicYa(heads: readonly Head[], syllableOf: SyllableOf): Extract<VoiceLine, { item: 'pretonicYa' }> | null {
	const sung = syllablesOf(heads, syllableOf);
	for (let k = 0; k + 1 < sung.length; k++) {
		const [ya, next] = [sung[k], sung[k + 1]];
		if (ya.s.word !== next.s.word || !/я/iu.test(ya.s.cyrillic) || ya.s.ipa.includes('ˈ') || !next.s.ipa.includes('ˈ')) continue;
		const vowel = ya.heads[0].f.note.vowel;
		if (vowel === undefined || Math.min(...ya.heads.map(midiOf)) <= midiOf(next.heads[0])) continue;
		const word = bareWord(sung.filter((x, i) => x.s.word === ya.s.word && near(sung, i, k)).map((x) => x.s.cyrillic).join(''));
		return { item: 'pretonicYa', head: ya.heads[0], word, vowel };
	}
	return null;
}

/** Whether every syllable between `i` and `k` is of the same word, so a word sung twice is not joined to itself. */
function near(sung: ReadonlyArray<{ s: SungSyllable }>, i: number, k: number): boolean {
	for (let j = Math.min(i, k); j <= Math.max(i, k); j++) if (sung[j].s.word !== sung[k].s.word) return false;
	return true;
}

/**
 * Every line this song earns for this voice. The voice type decides lines 1, 4, 5, and 7; a typed secondo opens 2, 4, and 6.
 * WHERE THE MEZZO'S CLIMB OR THE TENOR'S E4 PRINTS, THE ZONE UNDER THE SECONDO DOES NOT: they cover the same notes (RULED).
 */
export function voiceLines(i: VoiceLinesInput): VoiceLine[] {
	const { heads, profile, voiceType, time } = i;
	const out: VoiceLine[] = [];
	const secondo = profile.passaggio ? pitchToMidi(profile.passaggio.secondo) : undefined;

	if (voiceType === 'soprano') {
		const share = zoneShare(time, spanOf(SOPRANO_MIDDLE));
		if (reaches(share, SOPRANO_MIDDLE_SHARE)) out.push({ item: 'sopranoMiddle', share, ...SOPRANO_MIDDLE });
	}
	if (voiceType === 'contralto') {
		const zone = contraltoChange(profile);
		const share = zoneShare(time, spanOf(zone));
		if (spanOf(zone).low > pitchToMidi(MEZZO_CHANGE_LOW) && reaches(share, CONTRALTO_CHANGE_SHARE)) out.push({ item: 'contraltoChange', share, ...zone });
	}
	const phrases = voiceType === 'mezzo-soprano' && secondo !== undefined ? climbsToSecondo(heads, secondo) : 0;
	if (phrases >= MEZZO_CLIMB_PHRASES) out.push({ item: 'mezzoClimb', phrases });
	const pair = voiceType === 'tenor' ? tenorE4Pair(heads) : null;
	if (pair) out.push({ item: 'tenorE4', ...pair });
	if (secondo !== undefined && !pair && phrases < MEZZO_CLIMB_PHRASES) {
		const share = zoneShare(time, { low: secondo - BELOW_SECONDO_SEMITONES, high: secondo - 1 });
		if (reaches(share, BELOW_SECONDO_SHARE)) out.push({ item: 'belowSecondo', share });
	}
	if (i.syllableOf) {
		const onset = secondo !== undefined ? voicedOnset(heads, secondo, i.syllableOf) : null;
		if (onset) out.push(onset);
		const ya = pretonicYa(heads, i.syllableOf);
		if (ya) out.push(ya);
	}
	return out;
}

/** RULED 2026-12-26: a song whose notes all fit lies high when this much of its sung time is above the typed working zone. */
export const HIGH_LINE_SHARE = 0.15;

/** The share of sung time above the typed working zone, where it makes the song lie high; null where it does not, or no zone is typed. */
export function highLineShare(time: PhonationTotals, zone: { high: Pitch } | null | undefined): number | null {
	if (!zone) return null;
	const share = zoneShare(time, { low: pitchToMidi(zone.high) + 1, high: Infinity });
	return reaches(share, HIGH_LINE_SHARE) ? share : null;
}

/** The contralto's span: Miller's, or one of the same width from the primo she typed (RULED), as the mezzo's follows hers. */
export function contraltoChange(profile: VoiceProfileSnapshot): { low: Pitch; high: Pitch } {
	const primo = profile.passaggio?.primo;
	const own = spanOf(CONTRALTO_CHANGE);
	if (!primo || pitchToMidi(primo) === own.low) return CONTRALTO_CHANGE;
	return { low: primo, high: transposePitch(primo, own.high - own.low) };
}
