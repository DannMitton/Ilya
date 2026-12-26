/**
 * «КАК» READ FROM ITS LINE (lane 187, 2026-12-26). The page opens «как» on "like, how": most sung lines compare one thing with
 * another. In a question («Как мне быть?»), an exclamation («Как хорошо!»), or a clause that says how something is («Не забыть мне,
 * как она…»), it means "how", and the comparison would mislead. This finds those lines; every other line keeps both meanings.
 *
 * WHAT DECIDES, in this order.
 * 1. The library lines that grammar alone can't tell (`ASKS`, `COMPARES`).
 * 2. A set phrase of comparison or time (как будто, как прежде): it stays.
 * 3. A word of telling, knowing, or perceiving that opens onto it, in its line or closing the line above: how. So does a line
 *    that starts with «как» after a line where it means "how" («Как она глядела! Как с улыбкою…»).
 * 4. The word after it. A comparison names a thing (как дым, как лёгкий звук). A degree word, a short adjective, a verb, or a
 *    pronoun that goes on to its verb starts a clause: how. «Как они,» stops at its mark, so it compares.
 *
 * The French of a question, or before an infinitive («Как мне быть?»), is « comment ». Elsewhere it keeps « comme, comment »: French
 * says « comme » both in a comparison and in an exclamation (« comme c'est beau »), so the pair serves every line.
 *
 * MEASURED on the 356 poems, every line with «как» read by Claude: see `joining-words.test.ts`, which also pins the exceptions.
 */
import type { ContextReadingWord, HomographLookup } from './context-reading';

const HOW = { en: 'how', fr: 'comme, comment' };
const ASKED = { en: 'how', fr: 'comment' };

/** After «как» in the library: a question, an exclamation, or a told clause. */
const ASKS = ['сердце билося живей', 'простую пили воду', 'девушке прилично', 'брата брат', 'меня проклясть', 'двадцать лет', 'при месяце кроток', 'в тебя', 'знать', 'случилосьсталось', 'любовью и радостью дышит', 'другие поживают', 'в последний раз я'];
/** After «как» in the library: a comparison, or a time, though a clause follows. */
const COMPARES = ['я ребёнком', 'я ребенком', 'ты была перед', 'я люблю', 'пережил он', 'раздался так', 'услыхал твой', 'наладили', 'приедете', 'проснешься', 'проснёшься', 'поутру заря', 'были близки'];

/** After «как» these compare, or tell the time. */
const SET_PHRASE = new Set(['будто', 'бы', 'прежде', 'вчера', 'теперь', 'вовеки', 'встарь', 'всегда', 'вдруг', 'только', 'скоро', 'раз', 'мог', 'могу', 'могла', 'можно', 'следует', 'посмотришь', 'нет', 'звали']);
/** Lemmas of telling, knowing, and perceiving. */
const TELLING = new Set(['знать', 'узнать', 'видеть', 'увидеть', 'видать', 'слышать', 'услышать', 'помнить', 'вспомнить', 'припомнить', 'забыть', 'забывать', 'понять', 'понимать', 'сказать', 'рассказать', 'мыслить', 'научить', 'учить', 'читать']);
/** To look tells only when it asks: «Взгляни, как обижен…», but «смотрит, как живая». */
const LOOK = new Set(['взгляни', 'взгляните', 'посмотри', 'посмотрите', 'гляди', 'глядите', 'глянь', 'смотри', 'смотрите']);
/** Words that may stand between the telling and «как». Another noun there is the thing compared. */
const BETWEEN = new Set(['я', 'ты', 'он', 'она', 'мы', 'вы', 'они', 'мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им', 'же', 'ли', 'во', 'сне', 'и', 'желаю']);
const PRONOUN = new Set(['я', 'ты', 'он', 'она', 'мы', 'вы', 'они', 'мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им', 'это']);
const DEGREE = new Set(['надо', 'надобно', 'много', 'мало', 'ещё', 'еще']);
const FULL_ADJECTIVE = /(?:ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|ей|ую|юю|ых|их|ыми|ими|ою|ею)$/;
const INFINITIVE = /(?:ть|ться|ти|чь)$/;

const bare = (w: { cleanWord: string } | undefined) => w?.cleanWord.toLowerCase() ?? '';
const opens = (rest: string, phrases: readonly string[]) => phrases.some((p) => rest === p || rest.startsWith(`${p} `));

type Kind = 'degree' | 'verb' | 'other';
function kindOf(word: ContextReadingWord, lookup: HomographLookup): Kind {
	const form = bare(word);
	const is = (p: string) => word.pos === p || (lookup(form)?.allEntries ?? []).some((e) => (e.p ?? e.pos) === p);
	if (DEGREE.has(form) || is('adv') || (is('adj') && !FULL_ADJECTIVE.test(form))) return 'degree';
	return /^(?:был[аои]?|будет|буду)$/.test(form) || (is('verb') && INFINITIVE.test(form)) || (word.pos === 'verb' && !FULL_ADJECTIVE.test(form)) ? 'verb' : 'other';
}

/** The words just before «как» tell or ask: «Не забыть мне, как…», «О том, / Как…». */
function told(before: readonly ContextReadingWord[]): boolean {
	let i = before.length - 1;
	while (i >= 0 && BETWEEN.has(bare(before[i]))) i--;
	return i >= 0 && (TELLING.has(before[i].lemma) || LOOK.has(bare(before[i])) || (bare(before[i]) === 'том' && bare(before[i - 1]) === 'о'));
}

/** The dictionary leaves some words without a part of speech, so the noun ночь is named here. */
const isInfinitive = (w: ContextReadingWord) => w.pos !== 'noun' && INFINITIVE.test(bare(w)) && !/^(?:ночь|дочь|речь|прочь)$/.test(bare(w));

/** Wanting, asking, and believing: after these «чтоб» says what, not what for. */
const WANTING = new Set(['хотеть', 'желать', 'просить', 'велеть', 'верить', 'следить']);

/** «Чтоб сплесть венок»: an act with nobody named to do it, neither by a pronoun nor by a finite verb. */
const inOrderTo = (after: readonly ContextReadingWord[]) =>
	after.some((w) => isInfinitive(w)) &&
	!after.some((w) => ['я', 'ты', 'он', 'она', 'мы', 'вы', 'они'].includes(bare(w)) || (w.pos === 'verb' && !INFINITIVE.test(bare(w)) && !/(?:в|вши|я)$/.test(bare(w))));

/** «Ты хотел, чтоб я…», "you wanted that": a wish with no act named in between («Я желал бы заснуть, чтоб…» still means "so that"). */
function applyThat(line: ContextReadingWord[], lineBefore?: ContextReadingWord[]): void {
	line.forEach((word, i) => {
		if (!/^чтобы?$/.test(bare(word)) || word.lineGloss) return;
		if (inOrderTo(line.slice(i + 1))) {
			word.lineGloss = { en: 'in order to', fr: 'afin de, pour' };
			return;
		}
		const before = i > 0 ? line.slice(0, i) : (lineBefore ?? []);
		const wish = before.findLastIndex((w) => WANTING.has(w.lemma));
		const acts = before.slice(wish + 1).some((w) => isInfinitive(w));
		const again = i === 0 && before.some((w) => /^чтобы?$/.test(bare(w)) && w.lineGloss);
		if ((wish >= 0 && !acts) || again) word.lineGloss = { en: 'that', fr: 'que' };
	});
}

/** Gives «как» and «чтоб» the meaning their line uses. No stress moves. */
export function applyJoiningWords(line: ContextReadingWord[], lookup: HomographLookup, lineBefore?: ContextReadingWord[]): void {
	applyThat(line, lineBefore);
	applyHow(line, lookup, lineBefore);
}

function applyHow(line: ContextReadingWord[], lookup: HomographLookup, lineBefore?: ContextReadingWord[]): void {
	line.forEach((word, i) => {
		const next = line[i + 1];
		if (bare(word) !== 'как' || word.lineGloss || !next) return;
		const rest = line.slice(i + 1).map(bare).join(' ');
		if (opens(rest, COMPARES)) return;
		const asks = opens(rest, ASKS);
		if (!asks && (SET_PHRASE.has(bare(next)) || bare(line[i + 2]) === 'бы')) return;
		const kind = kindOf(next, lookup);
		const reported = i > 0 ? told(line.slice(0, i)) : !!lineBefore && (told(lineBefore) || lineBefore.some((w) => bare(w) === 'как' && w.lineGloss));
		const pronoun = PRONOUN.has(bare(next)) && (next.punctuation ? next.punctuation.includes('?') : !!line[i + 2]);
		const clause = !word.punctuation && (kind === 'degree' || pronoun || /^же?$/.test(bare(next)) || (kind === 'verb' && !PRONOUN.has(bare(line[i - 1]))));
		if (!asks && !reported && !clause) return;
		const mark = line.slice(i).map((w) => w.punctuation ?? '').find((m) => /[?!.…]/.test(m)) ?? '';
		const infinitive = line.slice(i + 1, i + 3).some((w) => w.pos === 'verb' && INFINITIVE.test(bare(w))) || /^надо/.test(bare(next));
		word.lineGloss = { ...(mark.includes('?') || infinitive ? ASKED : HOW) };
	});
}
