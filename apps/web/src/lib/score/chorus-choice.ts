/**
 * The chorus that follows the soloist's part, joined to a song or taken off it when the singer asks (`ScoreArrival.chooseChorus`), where
 * the Lyrics are no longer the score's own words. Pure.
 */
import type { ReadScore } from './ingestion/ingest';
import { wordLine, wordLineText } from './word-line';

const tokens = (text: string): string[] => text.split(/\s+/u).filter(Boolean);

/** The notes that only the score with its chorus has. */
export function chorusNotes({ result, chorus }: ReadScore): ReadonlySet<string> {
	const solo = new Set(result.score.vocalLine.map((ev) => ev.id));
	return new Set((chorus?.whole.score.vocalLine ?? []).flatMap((ev) => (solo.has(ev.id) ? [] : [ev.id])));
}

/** The words the chorus adds after the soloist's, or '' where the score does not print them so. */
function chorusWords({ result, chorus }: ReadScore): string {
	if (!chorus) return '';
	const solo = tokens(wordLineText(wordLine(result.score)));
	const whole = tokens(wordLineText(wordLine(chorus.whole.score)));
	return solo.every((w, i) => w === whole[i]) ? whole.slice(solo.length).join(' ') : '';
}

/** The singer's Lyrics with the chorus's words after them, or without; null where they stay as they are. */
export function wordsWithChorus(lyrics: string, read: ReadScore, keep: boolean): string | null {
	const words = chorusWords(read);
	if (words === '' || lyrics.trim() === '') return null;
	const own = tokens(lyrics);
	const added = tokens(words);
	const there = own.length >= added.length && added.every((w, i) => w === own[own.length - added.length + i]);
	if (keep) return there ? null : `${lyrics.trimEnd()}\n${words}`;
	if (!there) return null;
	// The singer's own line breaks stay: only the words at the end go.
	let cut = lyrics.trimEnd();
	for (let i = 0; i < added.length; i++) cut = cut.replace(/\s*\S+$/u, '');
	return cut;
}
