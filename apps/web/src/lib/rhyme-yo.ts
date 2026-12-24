/**
 * A restored ё yields to a rhyme on е (Grayson 2012, p. 252; ruled by Dann 2026-12-18, item 6). Poets kept a stressed е where
 * speech has ё when the rhyme asks for it: Grayson sings с землей /s‿zʲimʲ ˈlʲej/, not землёй. Ilya restores ё over a dotless
 * е-entry (lane 160), so before it does, it reads the rhyme.
 *
 * THE RULE.
 *  1. A candidate is a line-final word whose ё Ilya restored (stressSource 'yo-restored'); the singer's own ё is never touched.
 *  2. A partner is another line-final word of the same stanza, within RHYME_LINK_LINES lines, whose known stress (not inferred,
 *     not an unresolved homograph) falls on a written е or э.
 *  3. They rhyme when the candidate, spelled with е, and the partner have the same letters from the stressed vowel to the end
 *     (землей, моей: -ей). Then the candidate is rebuilt from its typed е spelling with restoration suppressed, so it reads
 *     [ˈlʲej] with the same stress. The singer's ё toggle still switches it.
 *
 * WHEN IT FAILS: «С землей / моей» reads землёй [lʲoj] at the line end. `rhyme-yo.pipeline.test.ts` pins it.
 */
import { isModernVowelLetter } from '@ilya/dictionary';
import { RHYME_LINK_LINES } from './rhyme-reading';

export interface RhymeYoWord {
	cyrillic: string;
	cleanWord: string;
	stress: number;
	stressSource: string;
	isHomograph: boolean;
	originalInput: string | null;
}

/** The letters from the stressed vowel to the end, or null when the stress is not on a vowel. */
function tail(word: string, stress: number): string | null {
	let n = -1;
	const letters = [...word.toLowerCase()];
	for (let i = 0; i < letters.length; i++) if (isModernVowelLetter(letters[i]) && ++n === stress) return letters.slice(i).join('');
	return null;
}
const known = (w: RhymeYoWord) => w.stress >= 0 && w.stressSource !== 'inferred' && (!w.isHomograph || w.stressSource.startsWith('user-'));

/** Rebuilds, in place, each line-final restored ё that rhymes on е. `rebuild` reads a spelling with restoration suppressed. */
export function keepRhymingE<W extends RhymeYoWord>(lines: W[][], endsStanza: readonly boolean[], rebuild: (spelling: string, was: W) => W): void {
	let stanza = 0;
	const ends = lines.map((line, i) => {
		const s = stanza;
		if (endsStanza[i]) stanza++;
		return { at: i, stanza: s, word: line[line.length - 1] };
	});
	for (const c of ends) {
		if (!c.word || c.word.stressSource !== 'yo-restored' || /^всё$/i.test(c.word.cleanWord)) continue; // всё is read from its grammar (`vse-yo.ts`), and все is another word
		const eTail = tail(c.word.cleanWord.replace(/ё/g, 'е'), c.word.stress);
		if (!eTail || !eTail.startsWith('е')) continue;
		const partner = ends.find((p) => p !== c && p.word && p.stanza === c.stanza && Math.abs(p.at - c.at) <= RHYME_LINK_LINES
			&& p.word.stressSource !== 'yo-restored' && known(p.word) && /^[еэ]/.test(tail(p.word.cleanWord, p.word.stress) ?? '')
			&& tail(p.word.cleanWord, p.word.stress)!.replace(/^э/, 'е') === eTail);
		if (!partner) continue;
		const line = lines[c.at];
		const typed = c.word.originalInput ?? c.word.cyrillic.replace(/ё/g, 'е').replace(/Ё/g, 'Е');
		line[line.length - 1] = rebuild(typed, c.word);
	}
}
