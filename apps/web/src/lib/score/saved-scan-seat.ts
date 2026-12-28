/**
 * saved-scan-seat.ts: a song already saved from a scan, whose words an earlier Ilya placed late (N.204, row K-B1).
 *
 * Until `underlay@8`, a syllable with no note was glued onto its neighbour's note, and the arrival step then pushed every later
 * syllable one note late. A new scan no longer does that, but a saved song keeps the placements it was saved with, because a
 * restore must never question what the singer did (`ScoreArrival`). So the saved song would stay wrong.
 *
 * THE TEST: is anything in the words the singer's? The kept reading is still beside the song when the scan is read again, so the
 * earlier placements can be worked out again from it. Where the Lyrics are that reading's own words, no word carries the singer's
 * gloss or mark, no note is corrected, and every placement is the one the earlier Ilya makes, nothing there is the singer's, and the page seats the new
 * reading's words as it does for a new scan. ONE DIFFERENCE ANYWHERE LEAVES THE SONG ALONE: Ilya cannot tell her decision from its
 * own mistake.
 *
 * WHAT THE POEM DID IS NOT THE SINGER'S. It gives Lyrics its line breaks (row 108 B), and mends, joins, and fills words. `scan-replay.ts` takes the
 * same steps on the kept reading, and a song that stands exactly where they end is set as a new scan is, poem and all. A song mended by an earlier
 * join may differ from that by single words («шрочь» to «прочь»): a changed word that is a word of the poem is carried over to the new reading,
 * whoever changed it, and where the new reading has no such word to correct, the song is left alone.
 *
 * The marks, the IPA, and the vowel are not compared: they are read from the slot, and a sound rule corrected since then changes them with no
 * decision of hers.
 */
import { processText } from '$lib/pipeline';
import type { ParseResult } from '@ilya/score-parser';
import type { PairingMap } from './pairings';
import { firstSeats, replayScan } from './scan-replay';
import { collectScoreWords, scoreWordsText } from './score-words';
import { foldLetters } from '$lib/text/poem-match';
import { wordKey } from '$lib/text-diff';

export interface SavedScanSong {
	/** The song's Lyrics. */
	text: string;
	/** The poem on the song, or ''. */
	poem: string;
	pairings: PairingMap;
	/** A gloss, a word mark, or a corrected note of the singer's stands on this song. */
	marked: boolean;
}

export interface SeatAgain {
	/** The new reading's words, for the Lyrics: seat these. */
	words: string;
	/** The seated Lyrics with the poem's corrections put back; the same text where there are none. */
	corrected: (lyrics: string) => string;
	/** The poem had worked on the earlier reading's words, and is to work on these. */
	joins: boolean;
}

const tokensOf = (text: string): string[] => text.split(/\s+/u).filter(Boolean);
const lettersOf = (word: string): string => word.normalize('NFC').toLowerCase().replaceAll('ё', 'е').replace(/[^\p{L}]/gu, '');
const timesIn = (tokens: readonly string[], token: string): number => tokens.filter((t) => t === token).length;

/** What each note holds, without what is read back from the slot, its old or modern spelling with it («АФровъ», «АФров»). `changed`: a word that differs only in its letters, by its line and place. */
function sameSeats(saved: PairingMap, earlier: PairingMap, changed: ReadonlySet<string>): boolean {
	const ids = Object.keys(saved);
	if (ids.length !== Object.keys(earlier).length) return false;
	return ids.every((id) => {
		const [p, q] = [saved[id], earlier[id]];
		if (!q || p.kind !== q.kind) return false;
		if (p.kind !== 'syllable' || q.kind !== 'syllable') return true;
		const [a, b] = [p.origin, q.origin];
		if (a.lineIndex !== b.lineIndex || a.wordIndex !== b.wordIndex || a.slotIndex !== b.slotIndex) return false;
		return changed.has(wordKey(a.lineIndex, a.wordIndex)) || (foldLetters(p.cyrillic) === foldLetters(q.cyrillic) && foldLetters(a.word ?? '') === foldLetters(b.word ?? ''));
	});
}

/**
 * How to seat this song again, or null where it is to be left as it is.
 *
 * @param before the kept reading, arranged as it was then (`ingestReadingAsBefore`)
 * @param now the new reading
 */
export function seatAgain(song: SavedScanSong, before: ParseResult | null | undefined, now: ParseResult): SeatAgain | null {
	if (!before || song.marked || !Object.values(song.pairings).some((p) => p.kind === 'syllable')) return null;
	const was = tokensOf(scoreWordsText(collectScoreWords(before.score, 1)));
	const is = tokensOf(song.text);
	const words = scoreWordsText(collectScoreWords(now.score, 1));
	if (was.length === 0 || words === '') return null;
	const text = song.text.trim();
	const replayed = replayScan(before, song.poem);
	// The singer took the poem's repairs back.
	if (replayed.some((ilyas) => ilyas.unmended.trim() === text && ilyas.text.trim() !== text)) return null;
	if (replayed.some((ilyas) => ilyas.text.trim() === text && sameSeats(song.pairings, ilyas.pairings, new Set()))) return { words, corrected: (lyrics) => lyrics, joins: true };
	if (was.length !== is.length) return null;

	const poem = new Set(tokensOf(song.poem).map(lettersOf));
	const next = tokensOf(words);
	const fixes = new Map<string, string>();
	for (const [i, token] of was.entries()) {
		if (is[i] === token) continue;
		if (!poem.has(lettersOf(is[i])) || (fixes.get(token) ?? is[i]) !== is[i]) return null;
		fixes.set(token, is[i]);
	}
	// Every place the word was misread was corrected, and the new reading has it as often, so putting the correction back can touch no other word.
	for (const [token, fixed] of fixes) if (timesIn(is, token) > 0 || (timesIn(next, token) !== timesIn(was, token) && timesIn(next, fixed) === 0)) return null;

	// The stored text with the scan's own words in it, in the stored lines.
	let at = 0;
	const lines = processText(song.text.replace(/\S+/gu, () => was[at++]), { language: 'en' });
	const own = processText(song.text, { language: 'en' });
	if (own.length !== lines.length || own.some((l, i) => l.words.length !== lines[i].words.length)) return null;
	const changed = new Set(own.flatMap((l, li) => l.words.flatMap((w, wi) => (w.cleanWord === lines[li].words[wi].cleanWord ? [] : [`${li}-${wi}`]))));

	if (!firstSeats(before, lines).some((map) => sameSeats(song.pairings, map, changed))) return null;
	return { words, joins: false, corrected: (lyrics) => (fixes.size === 0 ? lyrics : lyrics.replace(/\S+/gu, (token) => fixes.get(token) ?? token)) };
}
