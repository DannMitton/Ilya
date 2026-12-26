/**
 * keep-russian.ts: a text the singer brings keeps its Cyrillic and leaves out its Latin (Dann, 2026-12-25: "I think this should work for all
 * text pastes: can we get Ilya to scrape all Cyrillic text but ignore Latin?"). So she can copy a whole web page and paste it.
 *
 * THE ONE EXCEPTION is the poet's own Latin or French (Dann, the same day): the refrain of «Семинарист», "Lumen coelum, sancta Rosa!" in
 * Pushkin's «Жил на свете рыцарь бедный», "benedicite" in Robert's aria. No list decides it. It stays by where it stands: inside a Russian
 * line, closed in by the lines of a stanza, or, where it is Latin itself, beside a Russian line.
 *
 * WHAT IS KEPT CAN HOLD MORE THAN THE POEM: a title, a cycle's name. `poems` are the runs of verse alone, for the singer to choose.
 * Nothing here is final: `brought-text.svelte.ts` holds the whole text, and the card gives it back.
 */
import { seminarianIpa } from '$lib/latin';
import { mendLookAlikes } from './look-alikes';

export interface KeptRussian {
	/** The text with its Latin left out, or as it came (look-alikes mended) where nothing was. */
	text: string;
	/** How many of its lines lost Latin letters. */
	left: number;
	/** Each run of verse in it, where that is less than the whole of `text`. */
	poems: string[];
}

const CYRILLIC = /\p{Script=Cyrillic}/u;
const LATIN = /\p{Script=Latin}/u;
const lettersOf = (text: string, script: RegExp): number => text.match(script)?.length ?? 0;
const cyrillicIn = (text: string): number => lettersOf(text, /\p{Script=Cyrillic}/gu);
const latinIn = (text: string): number => lettersOf(text, /\p{Script=Latin}/gu);

/** Said by a site or a catalogue, and by no poet. */
const FURNITURE = /©|https?:|www\.|\S@\S|\.(com|net|org|ru)\b|\b(copyright|cookies?|privacy|facebook|instagram|twitter|telegram|youtube|home|menu|search|share|print|donate|login|comments?|contents?|translations?|transliterations?)\b|^\W*language:|\bgo to the text\b/i;
/** A line in Russian that stands about a poem and is not in it. */
const RUSSIAN_FURNITURE =
	/^\W*(главная( страница)?|заглавная страница|меню|поиск( по сайту)?|о (сайте|проекте|нас)|контакты|войти|регистрация|поделиться|версия для печати|распечатать|комментарии|(добавить|оставить) комментарий|читать далее|случайная страница|перейти к содержанию|(автор|перевод|источник|рубрика|категория|метки|композитор|музыка|слова)\s*:.*|все права защищены.*|материал из викитеки.*)[^\p{L}]*$/iu;

/** Latin, by its endings and its commonest words. English, French, German, and Italian words that Latin lacks speak against it. */
const LATIN_WORD = /(us|um|is|ae|am|em|as|os|it|at|nt|ibus|que)$/;
const LATIN_KNOWN = new Set('ave maria mater dei deus deo domine salve regina sancta sancte sanctus gloria pater noster amen et in ad cum lux lumen fac mea culpa kyrie eleison dona nobis pace vale memento mori vita brevis ars longa'.split(' '));
const NOT_LATIN = new Set('the of and with my your his her is are was it as at that this by for to from le la les des du un une je tu il elle nous vous mon pas dans pour der die das und ist ich nicht mit di che non per'.split(' '));

function isLatinTongue(line: string): boolean {
	const words = line.toLowerCase().match(/\p{L}+/gu) ?? [];
	if (words.length === 0 || words.some((w) => NOT_LATIN.has(w)) || /\d/.test(line)) return false;
	return words.filter((w) => LATIN_KNOWN.has(w) || seminarianIpa(w) !== null || (w.length > 3 && LATIN_WORD.test(w))).length * 3 >= words.length * 2;
}

/** A site's own marks in a line: a footnote's number at a word's end («Rosa![2]»), and the language's name after its English one. */
const withoutMarks = (line: string): string => line.replace(/(?<=\S)\[\d{1,2}\]/g, '').replace(/(?<=\bRussian )\(Русский\)/g, '');

/** A table's row holds a line and its translation, with a tab or a wide space between them: the cells in Latin letters go. */
function withoutTranslation(line: string): string {
	const cells = line.split(/(\t+| {3,}|(?<=\S) {2}(?=\S))/);
	if (cells.length < 3 || !cells.some((c) => CYRILLIC.test(c))) return line;
	const foreign = (c: string) => LATIN.test(c) && !CYRILLIC.test(c) && c.trim().includes(' ');
	if (!cells.some(foreign)) return line;
	return cells.filter((c) => CYRILLIC.test(c)).join('\t');
}

/** Whether the Latin in a Russian line is the line's own words, and not a label, a gloss in brackets, or a catalogue's number. */
function ownsItsLatin(line: string, beside: boolean): boolean {
	if (FURNITURE.test(line) || /[=|\\/\d_]|\p{Script=Latin}\s*:/u.test(line)) return false;
	if ([...line.matchAll(/[([{][^)\]}]*[)\]}]/g)].some((m) => LATIN.test(m[0]) || CYRILLIC.test(m[0]))) return false;
	return beside || cyrillicIn(line) >= latinIn(line);
}

const GONE = '\u0000';

/** A line's Russian, and the signs that belong to it. */
function russianOf(line: string): string {
	let out = line.replace(/[\p{L}\p{M}\d]+(?:['’.@/:-]*[\p{L}\p{M}\d]+)*/gu, (word) =>
		LATIN.test(word) && !CYRILLIC.test(word) ? GONE : LATIN.test(word) && latinIn(word) >= cyrillicIn(word) ? word.replace(/[\p{Script=Latin}\d]+/gu, GONE) : word,
	);
	for (let before = ''; before !== out; ) {
		before = out;
		out = out
			.replace(/\0[^\p{L}\0([{«“„»”)\]}"]*\0/gu, GONE) // what stands between two words that went
			.replace(/\0\s*\([^\p{L}()]*\)/gu, GONE) // a name's dates
			.replace(/\s*[=|/]\s*\0/g, GONE) // "Сосна = Sosna"
			.replace(/\0[\s.,:]*\d[\d\s.,–-]*/g, GONE) // "op. 28", "no. 3"
			.replace(/\(([^\p{L}()]*)\)|\[([^\p{L}[\]]*)\]|\{([^\p{L}{}]*)\}|«([^\p{L}«»]*)»|“([^\p{L}“”]*)”|"([^\p{L}"]*)"/gu, (all) => (all.includes(GONE) ? GONE : all));
	}
	return out
		.replace(/([—–-])\s*\0[.,;:!?…]*/g, '$1')
		.replace(/(\0["»”)]*)[\s,]*\d{4}[\s\0]*$/, '$1')
		.replace(/[,;:]?\s*\0\s*$/, '')
		.replace(/\0(?=[»”"])/g, '')
		.replace(/[,;:]?\s*\0\s*([.,;:!?…]+)/g, '$1')
		.replace(/\s*\0\s*/g, ' ')
		.replace(/^[\s=|/•·.,;:!?]+|[\s=|/•·]+$/g, '')
		.replace(/^\(([^()]*)\)$/, '$1')
		.replace(/([(«“])\s+|\s+([)»”])/g, '$1$2')
		.trim();
}

type Kind = 'blank' | 'russian' | 'latin' | 'mark';
const kindOf = (line: string): Kind => (CYRILLIC.test(line) ? 'russian' : line.trim() === '' ? 'blank' : LATIN.test(line) ? 'latin' : 'mark');

interface Line {
	kind: Kind;
	/** What stays of it, or null. */
	text: string | null;
	/** It lost Latin letters, or a site's mark. */
	lost: boolean;
	/** It stands outside any poem. */
	outside: boolean;
}

/** Verse, and not a menu in Russian: most lines are more than a word, and some end as sentences and phrases do. */
function isVerse(lines: string[]): boolean {
	const russian = lines.filter((l) => CYRILLIC.test(l));
	const phrases = russian.filter((l) => l.trim().split(/\s+/).length > 1 && l.length <= 160).length;
	const stopped = russian.filter((l) => /[,.;:!?…»”"—–-]$/.test(l.trim())).length;
	return russian.length >= 4 && phrases * 2 >= russian.length && stopped * 4 >= russian.length;
}

/** No blank line at either end. */
function trimmed(lines: string[]): string {
	const said = lines.map((l) => l.trim() !== '');
	return lines.slice(said.indexOf(true), said.lastIndexOf(true) + 1).join('\n');
}

export function keepRussian(brought: string): KeptRussian {
	const source = mendLookAlikes(brought).split('\n');
	if (!source.some((l) => CYRILLIC.test(l)) || !source.some((l) => LATIN.test(l))) return { text: source.join('\n'), left: 0, poems: [] };

	const cells = source.map((l) => withoutTranslation(withoutMarks(l)));
	const kinds = cells.map(kindOf);
	const near = (from: number, step: number, past: Kind[]): Kind => {
		let i = from + step;
		while (i >= 0 && i < kinds.length && past.includes(kinds[i])) i += step;
		return kinds[i] ?? 'blank';
	};
	const russian = kinds.filter((k) => k === 'russian').length;
	/** Closed in by the lines of its stanza, two lines of it at most. */
	const closedIn = (i: number): boolean => {
		let start = i;
		let end = i;
		while (kinds[start - 1] === 'latin') start--;
		while (kinds[end + 1] === 'latin') end++;
		return end - start < 2 && kinds[start - 1] === 'russian' && kinds[end + 1] === 'russian';
	};
	// Where a line in Latin letters follows nearly every Russian one, it is the translation between the lines.
	const between = kinds.filter((k, i) => k === 'latin' && closedIn(i)).length;
	const isPoets = (i: number): boolean => {
		if (FURNITURE.test(cells[i])) return false;
		if (closedIn(i) && between * 3 <= russian) return true;
		const reach: Kind[] = /\s/.test(cells[i].trim()) ? ['blank', 'latin'] : ['latin'];
		return isLatinTongue(cells[i]) && (near(i, -1, reach) === 'russian' || near(i, 1, reach) === 'russian');
	};

	const lines = cells.map((cell, i): Line => {
		const kind = kinds[i];
		const lost = cell !== source[i];
		if (kind === 'blank') return { kind, text: '', lost: false, outside: false };
		if (kind === 'latin') return isPoets(i) ? { kind, text: cell, lost, outside: false } : { kind, text: null, lost: true, outside: FURNITURE.test(cell) || !(closedIn(i) || isPairedStanza(i)) };
		if (kind === 'mark') {
			// Stars, dots, and numbers go with the lines about them.
			const mine = near(i, -1, ['blank', 'mark']) !== 'latin' && near(i, 1, ['blank', 'mark']) !== 'latin';
			return { kind, text: mine ? cell : null, lost: false, outside: !mine };
		}
		const outside = RUSSIAN_FURNITURE.test(cell);
		if (!LATIN.test(cell) || ownsItsLatin(cell, near(i, -1, ['latin']) === 'russian' || near(i, 1, ['latin']) === 'russian')) return { kind, text: cell, lost, outside };
		return { kind, text: russianOf(cell), lost: true, outside: true };
	});
	/** A stanza of a translation that stands after the stanza it translates: as many lines, one or two either way. */
	function isPairedStanza(i: number): boolean {
		let start = i;
		let end = i;
		while (kinds[start - 1] === 'latin') start--;
		while (kinds[end + 1] === 'latin') end++;
		let last = start - 1;
		while (kinds[last] === 'blank') last--;
		let first = last;
		while (kinds[first - 1] === 'russian') first--;
		const mine = end - start + 1;
		return mine > 1 && kinds[last] === 'russian' && Math.abs(last - first + 1 - mine) <= 1 && !cells.slice(start, end + 1).some((c) => FURNITURE.test(c));
	}

	const left = lines.filter((l) => l.lost).length;
	if (left === 0) return { text: source.join('\n'), left, poems: [] };

	/** The lines that stay. A gap that lost a line keeps one blank line, where it had any. */
	const laid = (these: Line[]): string[] => {
		const out: string[] = [];
		let blank = 0;
		let gone = false;
		for (const { text } of these) {
			if (text === null) gone = true;
			else if (text.trim() === '') blank++;
			else {
				for (let n = gone ? Math.min(blank, 1) : blank; n > 0; n--) out.push('');
				out.push(text);
				blank = 0;
				gone = false;
			}
		}
		return out;
	};
	const text = trimmed(laid(lines));
	const runs: Line[][] = [[]];
	for (const line of lines) {
		if (line.outside) runs.push([]);
		else runs[runs.length - 1].push(line);
	}
	const poems = [...new Set(runs.map(laid).filter(isVerse).map(trimmed))].filter((p) => p !== text);
	return { text, left, poems };
}

/** The address, where that is all the text holds; null otherwise. */
export function loneLink(text: string): URL | null {
	const said = text.trim();
	if (!/^(https?:\/\/|www\.)\S+$/i.test(said) && !/^[a-z\d-]+(\.[a-z\d-]+)*\.[a-z]{2,}\/\S*$/i.test(said)) return null;
	try {
		return new URL(/^https?:/i.test(said) ? said : `https://${said}`);
	} catch {
		return null;
	}
}
