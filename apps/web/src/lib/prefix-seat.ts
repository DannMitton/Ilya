/**
 * WHERE A PREFIX KEEPS ITS LAST CONSONANT on the page (LEARN against TEXT, 2026-12-25).
 *
 * The engine divides by letters alone, and "Open syllables" sends every consonant on to the next vowel. Both cut inside a prefix
 * that Grayson (2012) prints whole. This file names the seams he prints, and nothing else:
 *
 *  - ⟨ъ⟩: the syllable ends before the [j] that the sign separates. объять /ɑb ˈjatʲ/, подъём /pɑd ˈjom/, объедать /ɑb jɪ ˈdɑtʲ/,
 *    разъярять /rʌz ji ˈrʲatʲ/ (p. 194), объект /ɑb ˈjɛkt/ (p. 117), отъезд /ɑt ˈjɛst/ (p. 201). His объект shows that the sign
 *    decides, not the prefix's origin, so адъютант, конъюнктура, and сверхъестественный follow. A prefix with no vowel of its own
 *    (с, в, вз) stays with its root, as his съесть does: несъеденный, киносъёмка, межсъездовский, невзъерошенный.
 *  - ⟨т⟩ or ⟨д⟩ of a prefix before ⟨ц⟩ and another consonant: the two letters are one long consonant, and it opens the later
 *    syllable whole. отцветать /ɑ tʲ‿ːsʲvʲɪ ˈtɑtʲ/ (p. 238), as отца /ɑ ˈtːsɑ/ on the same page, which `geminateOnset` seats.
 *  - ⟨т⟩ or ⟨д⟩ of a prefix before ⟨с⟩: "/t–s/", two sounds and not the one of ⟨ц⟩, so the syllable ends between them.
 *    отстоять /ɑt stɑ ˈjatʲ/, подсказка /pɑt ˈskɑ skɑ/, отсюда /ɑtʲ ˈsʲu dɑ/, подсевать /pɑtʲ sʲɪ ˈvɑtʲ/ (p. 238).
 *  - a prefix before two or more consonants (`clusterSeams`): the syllable ends with the prefix. открытая /ɑt ˈkrɨ tɑ jɑ/ (p. 342),
 *    открываемая /ɑt krɨ ˈvɑ jɛ mɑ jɑ/ (p. 341), разгрызть /rɑz ˈgrɨsʲtʲ/ (p. 338), воскрес /vɑs ˈkrʲɛs/ (p. 292), расцвёл
 *    /rɑsʲ tʲ‿sʲvʲoɫ/ (p. 168), бездна /ˈbʲɛz dnɑ/ and безвозмездный /bʲɪz vɑz ˈmʲɛz dnɨj/ (p. 244).
 *
 *  - a prefix whose last consonant makes a long consonant with the root's first (`longSeam`; Dann, 2026-12-26 07:43 UTC, "yes to
 *    both"). One more consonant follows: the long one opens the later syllable. воззрение /vɑ ˈzʲːrʲe ɲi jɪ/, беззлобие
 *    /bʲɪ zːɫo bi jɪ/ (p. 227), рассмешить /rɑ sʲːmʲɪ ˈʃitʲ/ (p. 233). Two or more follow: it closes the earlier one.
 *    бесстрашние /bʲɪsːˈtrɑʃ ɲi jɪ/ (p. 233, his spelling), the only such word he prints. The count is of sounds: the ⟨ч⟩ of
 *    рассчитывать /rɑ ˈʃʲʃʲi tɨ vɑtʲ/ (p. 236) has none of its own.
 *
 * A DISPLAY SEAT, like `geminateOnset`: the engine's syllables, sounds, and softness are untouched, and so are the score's own
 * hyphens. TEXT, the word card, and MELODY's notes share it through `pageDivision` (syllable-utils.ts). A break the singer typed
 * or dragged wins. Each syllable keeps its one vowel, because a seam is used only between the two vowels it stands between.
 *
 * WHEN IT FAILS: объять prints [ɑ ˈbjatʲ], or a word with no such seam moves. `prefix-seat.test.ts` pins both.
 */
import { isModernVowelLetter } from '@ilya/dictionary';
import { prefixBoundary, renderGeminates, type SyllableData } from '@ilya/phonology';
import type { Letter } from './geminate-letters';

/** The first parts, beyond the prefixes `prefixBoundary` reads through, that the dictionary sets before пред-. */
const FIRST_PART = /^(?:со|зам|спец)(?=пред)/;
const CONSONANT = /[бвгджзклмнпрстфхцчшщ]/;

/** Prefixes that end in a consonant and have a vowel. мез- is Grayson's, p. 244: безмездный, безвозмездный. Longest first. */
const CLOSED_PREFIX = /^(?:через|черес|чрез|обез|обес|пред|без|бес|воз|вос|низ|нис|раз|рас|роз|рос|мез(?=дн)|под|над|от|об|из|ис)/;
/** What can stand before one of them. Longest first. */
const OPEN_PREFIX = /^(?:недо|пере|наи|при|про|не|за|до|по|на|со)/;
/** The prefix's last consonant and the root's first make one long consonant: `longSeam` places it whole. */
const LONG = /^(?:[сз][сзшжчщ]|[тд][тдц]|[бп][бп])/;
/** Words that begin with a prefix's letters and do not have it: искра, искренний, вострый, бестселлер, общность, росток, возрастной, расист. */
const LOOK_ALIKE = /^(?:искр(?!ив.|омс|ош)|востр(?!еб|еп|уб)|бестселлер|общн|рос[тл]|растн|расис)/;

/**
 * Where a syllable starts at a long consonant whose second half is letter `at`: before it, or after it where two or more
 * consonants sound between it and the vowel. Undefined where the two letters do not sound as one long consonant.
 */
function longSeam(letters: readonly Letter[] | undefined, at: number): number | undefined {
	const last = letters?.[at - 1];
	if (!letters || !last) return undefined;
	// a pair of letters (рассвет), or [ʃʲʃʲ], which the engine logs whole on the first letter (the ⟨с⟩ of расчленить)
	if (last.pairWith !== at && !(letters[at].ipa === '' && last.ipa === 'ʃʲʃʲ')) return undefined;
	let sounding = 0;
	for (let i = at + 1; i < letters.length && !isModernVowelLetter(letters[i].char); i++) if (letters[i].ipa) sounding++;
	return sounding >= 2 ? at + 1 : at - 1;
}

/** The seams after a prefix that two or more consonants follow (see above). Several can stand in one word: безвозмездный. */
function clusterSeams(w: string, letters?: readonly Letter[]): number[] {
	const seams: number[] = [];
	for (let at = 0; at < w.length; ) {
		const rest = w.slice(at);
		if (LOOK_ALIKE.test(rest) || prefixBoundary(rest)?.kind === 'look-alike') break;
		const closed = rest.match(CLOSED_PREFIX)?.[0];
		const prefix = closed ?? rest.match(OPEN_PREFIX)?.[0];
		if (!prefix) break;
		at += prefix.length;
		if (!closed || !CONSONANT.test(w[at] ?? '') || !CONSONANT.test(w[at + 1] ?? '')) continue;
		const seam = LONG.test(w.slice(at - 1)) ? longSeam(letters, at) : at;
		if (seam !== undefined) seams.push(seam);
	}
	return seams;
}

/** Where Grayson starts a syllable at a prefix: the index of that syllable's first letter. A long consonant needs the word's `letters`, which carry its sound. */
export function prefixSeams(word: string, letters?: readonly Letter[]): number[] {
	const w = word.toLowerCase();
	const seams: number[] = [];
	for (let at = w.indexOf('ъ'); at > 0; at = w.indexOf('ъ', at + 1)) {
		const before = w.slice(0, at);
		// с, в, вз have no vowel to end a syllable on; транс- and дис- do
		if (/(?:^|[^н])с$|в$|вз$/.test(before) && !/(?:транс|дис)$/.test(before)) continue;
		seams.push(at + 1);
	}
	const outer = w.match(FIRST_PART)?.[0].length ?? 0; // спец|представитель, со|председатель
	const prefix = prefixBoundary(w.slice(outer));
	if (prefix?.kind === 'stop' && /[тд]/.test(prefix.prefix.at(-1)!)) {
		const root = outer + prefix.end + 1;
		if (w[root] === 'с') seams.push(root);
		if (w[root] === 'ц' && CONSONANT.test(w[root + 1] ?? '')) seams.push(root - 1);
	}
	for (const seam of clusterSeams(w, letters)) if (!seams.includes(seam)) seams.push(seam);
	return seams;
}

/** `syllables` with each boundary moved to the seam between its two vowels, or undefined where none moves. */
export function seatPrefixes(syllables: readonly SyllableData[], letters: readonly Letter[] | null, typedBreaks?: readonly number[]): SyllableData[] | undefined {
	if (!letters || syllables.length <= 1) return undefined;
	const seams = prefixSeams(letters.map((l) => l.char).join(''), letters);
	if (seams.length === 0) return undefined;
	const typed = new Set(typedBreaks ?? []);
	const out = syllables.map((s) => ({ ...s }));
	/** The sound of letters `from` to `to` as `ipa` writes it, long consonants doubled or with the length mark; undefined if it is not there. */
	const soundOf = (from: number, to: number, isThere: (sound: string) => boolean) => {
		const sound = letters.slice(from, to).map((l) => l.ipa).join('');
		return [sound, renderGeminates(sound, 'mark')].find(isThere);
	};
	let edge = 0, moved = false;
	for (let i = 0; i + 1 < out.length; i++) {
		const left = out[i], right = out[i + 1];
		edge += Array.from(left.cyrillic).length;
		if (typed.has(edge)) continue;
		const seam = seams.find((s) => s !== edge && !letters.slice(Math.min(s, edge), Math.max(s, edge)).some((l) => isModernVowelLetter(l.char)));
		if (seam === undefined) continue;
		const [cyL, cyR] = [Array.from(left.cyrillic), Array.from(right.cyrillic)];
		if (seam > edge) {
			const sound = soundOf(edge, seam, (x) => right.ipa.startsWith(x));
			if (sound === undefined) continue; // the sounds do not line up with the letters: leave the engine's division
			out[i] = { ...left, cyrillic: left.cyrillic + cyR.slice(0, seam - edge).join(''), ipa: left.ipa + sound };
			out[i + 1] = { ...right, cyrillic: cyR.slice(seam - edge).join(''), ipa: right.ipa.slice(sound.length) };
		} else {
			const sound = soundOf(seam, edge, (x) => left.ipa.endsWith(x));
			if (sound === undefined) continue;
			out[i] = { ...left, cyrillic: cyL.slice(0, seam - edge).join(''), ipa: left.ipa.slice(0, left.ipa.length - sound.length) };
			out[i + 1] = { ...right, cyrillic: cyL.slice(seam - edge).join('') + right.cyrillic, ipa: sound + right.ipa };
		}
		edge = seam;
		moved = true;
	}
	return moved ? out : undefined;
}
