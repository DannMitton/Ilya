/**
 * «О»: THE PREPOSITION OR THE EXCLAMATION (song trial, 2026-12-24).
 *
 * The preposition («о том», about; «о сырую землю», against) leans on the next word and is unstressed. The
 * exclamation («О милый мой!») is a word of its own, stressed [o]. Ilya told them apart by place alone: first in
 * the line, the exclamation; anywhere else, the preposition. In the 327 library poems that sounded and glossed
 * «О тайнах неба и земли» as an exclamation, and «О лес! о жизнь! о солнца свет!» as a preposition.
 *
 * GRAMMAR DECIDES FIRST. The preposition takes the prepositional case, or the accusative when it means
 * "against". An exclamation is followed by a nominative, a verb, or a particle. So the form of the next word
 * settles most lines, and where it fits both (О горе, О счастье) the place in the line still decides.
 *
 * - A prepositional or feminine accusative form: the preposition, wherever it stands.
 * - A form that is neither: the exclamation at the start of a line. Inside a line it also needs a mark before it
 *   or an exclamation mark after the next word, because the masculine accusative looks like the nominative.
 * - A verb of striking in the line («О скалы грозные дробятся … волны»): "against", the preposition.
 */

/** What this reads of a word. The lemma and part of speech are the reading the page shows. */
export interface OWord {
	cleanWord: string;
	punctuation: string;
	lemma?: string;
	pos?: string;
}

type Fit = 'preposition' | 'exclamation' | 'either';

const VOCATIVE = new Set(['боже', 'господи', 'отче', 'друже', 'старче', 'владыко', 'царю']);

/** Pronouns in the prepositional case. */
const PREPOSITIONAL = new Set([
	'нём', 'нем', 'ней', 'них', 'том', 'той', 'тех', 'тебе', 'себе', 'нас', 'вас', 'ком', 'чём', 'чем', 'всём', 'всем', 'всей', 'всех',
	'этом', 'этой', 'этих', 'моём', 'моем', 'моей', 'моих', 'твоём', 'твоем', 'твоей', 'твоих', 'своём', 'своем', 'своей', 'своих',
	'нашем', 'нашей', 'наших', 'вашем', 'вашей', 'ваших', 'одном', 'одной', 'двух', 'трёх', 'обоих',
]);

/** These say nothing of the case: the word after them does. */
const TRANSPARENT = new Set(['его', 'её', 'ее', 'их']);

const STRIKING = new Set([
	'биться', 'бить', 'разбиться', 'разбиваться', 'разбить', 'ударить', 'ударять', 'удариться', 'ударяться', 'дробиться', 'раздробиться',
	'плескать', 'плескаться', 'хлестать', 'стучать', 'стучаться', 'стукнуть', 'опереться', 'опираться', 'споткнуться', 'спотыкаться',
	'тереться', 'точить', 'сломать', 'ломаться',
]);

/** Masculine nouns in -ь: their -и is a plural (гости, кони), never the prepositional singular. */
const MASCULINE_SOFT = /(тель|арь|ень|онь|ость|язь)$/;
const FEMININE_IN_SPITE = /(ность|лость|кость|дость|рость|тень|лень|осень|весть|сень|ступень|длань|ладонь)$/;

const form = (word: OWord | undefined): string => (word?.cleanWord ?? '').normalize('NFC').toLowerCase();

/** A modifier in the prepositional is also a genitive («О бедных пленниц стая!»), and the noun beside it tells which. */
function agreeing(words: readonly OWord[], i: number, w: string): Fit {
	const noun = words[i + 1];
	if (noun?.pos !== 'noun' || words[i].punctuation) return 'preposition';
	if (/[ыи]х$/.test(w) && !/(ах|ях)$/.test(form(noun))) return 'exclamation';
	return /(ой|ей)$/.test(w) && fitOf(words, i + 1) === 'exclamation' ? 'exclamation' : 'preposition';
}

function fitOf(words: readonly OWord[], i: number): Fit {
	const word = words[i];
	const w = form(word).replace(/(то|нибудь|либо)$/, (tail, _t, at) => (at >= 3 && /^(ком|ч[её]м|том)/.test(form(word)) ? '' : tail));
	if (!w) return 'either';
	if (VOCATIVE.has(w)) return 'exclamation';
	if (PREPOSITIONAL.has(w)) return /^(мо|тво|сво|наш|ваш|эт|вс|одн)/.test(w) ? agreeing(words, i, w) : 'preposition';
	if (TRANSPARENT.has(w)) return fitOf(words, i + 1);
	const lemma = (word.lemma ?? '').toLowerCase();
	if (!lemma) {
		// No lemma: a dictionary headword (друг, смерть, как), or a form from Ilya's own list. The ending is all there is.
		if (/(ах|ях|ом|ем|ём|ых|их|ую|юю)$/.test(w) && w.length > 4) return 'preposition';
		return /[ьбвгджзйклмнпрстфхцчшщ]$/.test(w) && !/(ой|ей)$/.test(w) ? 'exclamation' : 'either';
	}

	if (word.pos === 'adj' || /[ыио]й$/.test(lemma) && word.pos !== 'noun' && word.pos !== 'name') {
		if (w === lemma) return /ой$/.test(w) ? fitOf(words, i + 1) : 'exclamation';
		return /(ом|ем|ём|ой|ей|ых|их|ую|юю)$/.test(w) ? agreeing(words, i, w) : 'exclamation';
	}
	if (word.pos !== 'noun' && word.pos !== 'name') return word.pos ? 'exclamation' : 'either';

	if (w === lemma || w === 'поле' || /[иь]е$/.test(w)) return /[оеё]$/.test(w) ? 'either' : 'exclamation';
	if (/(ах|ях|е)$/.test(w)) return 'preposition';
	if (/[ую]$/.test(w)) return /[ая]$/.test(lemma) ? 'preposition' : 'either';
	if (/и$/.test(w) && /(ь|ия|ие|ий|ье)$/.test(lemma)) {
		if (MASCULINE_SOFT.test(lemma) && !FEMININE_IN_SPITE.test(lemma)) return 'exclamation';
		return /(ые|ие|мои|твои|вы)$/.test(form(words[i + 1])) ? 'exclamation' : 'preposition';
	}
	return /[ыиая]$/.test(w) ? 'exclamation' : 'either';
}

/** «О скалы грозные дробятся»: a noun or adjective after it, and a verb of striking in the line. */
function againstVerb(words: readonly OWord[], i: number): boolean {
	const next = words[i + 1];
	const struck = next?.pos === 'noun' || next?.pos === 'adj' || ['берег', 'камень', 'утёс', 'утес', 'борт'].includes(form(next));
	return struck && !next.punctuation && words.some((w) => STRIKING.has((w.lemma ?? '').toLowerCase()));
}

/** True when the «о» at `i` is the exclamation. False for the preposition, and for any other word. */
export function isOExclamation(words: readonly OWord[], i: number, lineEndsWithQuestion: boolean): boolean {
	if (form(words[i]) !== 'о') return false;
	if (/[,!]/.test(words[i].punctuation)) return true;
	const fit = fitOf(words, i + 1);
	if (fit === 'preposition') return false;
	const next = words[i + 1];
	if (againstVerb(words, i)) return false;
	const cried = /!/.test(next?.punctuation ?? '');
	const marked = i > 0 && words[i - 1].punctuation.length > 0;
	if (fit === 'exclamation') return i === 0 || marked || cried || VOCATIVE.has(form(next));
	return (i === 0 && !lineEndsWithQuestion) || (marked && cried);
}

/**
 * What «о» means where it stands, when that is not the plain "about" of the clitic table: the exclamation, or
 * "against" before an accusative (Wiktionary, о, preposition, sense with the accusative). Null leaves the table's.
 */
export function oGloss(words: readonly OWord[], i: number, exclamation: boolean): { en: string; fr: string } | null {
	if (form(words[i]) !== 'о') return null;
	if (exclamation) return { en: 'oh, O', fr: 'ô, oh' };
	const next = words[i + 1];
	const lemma = (next?.lemma ?? '').toLowerCase();
	const accusative = /(ую|юю)$/.test(form(next)) || (next?.pos === 'noun' && /[ая]$/.test(lemma) && /[ую]$/.test(form(next)));
	return accusative || (fitOf(words, i + 1) !== 'preposition' && againstVerb(words, i)) ? { en: 'against', fr: 'contre' } : null;
}
