/**
 * «все» READ AS «всё» WHERE THE LINE ALLOWS NO PLURAL (lane 186, 2026-12-24).
 *
 * Print usually drops the dots, so «все» is two words: все [fsʲɛ], "everyone, all" (plural), and всё [fsʲo],
 * "everything" (neuter singular), or "still, all the time" (adverb). Wiktionary has both ("все: alternative
 * spelling of всё"; всё, adverb: "always, all the time", "still": «Он всё тот же»). Ilya printed все every time.
 *
 * THE GRAMMAR. все is only ever a nominative or inanimate accusative PLURAL. So the line reads всё when
 *  1. the next words are a fixed phrase of всё: ещё, же, равно, так же, та же, тот же, нет, то, это; or «, что»; or
 *  2. the next word is a neuter singular it agrees with (всё прошлое, всё время); or
 *  3. it closes a phrase after на, за, во, or про (готов на всё); or
 *  4. its clause has a singular verb or a singular subject pronoun, and NOTHING PLURAL that все could go with.
 * One plural noun, pronoun, or verb in the clause keeps the printed все (Любви все возрасты покорны;
 * меня ребёнком все зовут; мы все сойдём). So does a clause with neither (Ну-те ж все разом). Doubt keeps the print.
 *
 * A clause runs to the punctuation on either side. A preposition's own noun is not counted (к постели).
 * The word then reads as a restored ё, with the same mark, and the ⟨ё⟩ on the letter row switches it back.
 *
 * WHEN IT FAILS, it fails towards the print: «где скрыли все цветы» and «зёрна все размётывал» can be read
 * both ways and stay все. `vse-yo.test.ts` pins both sides. This file reaches the dictionary only through `lookup`.
 */

/** What the rule reads of a word: its letters, and the punctuation after it. */
export interface VseWord {
	cleanWord: string;
	punctuation: string;
}
type Entry = { p?: string; pos?: string; l?: string; lemma?: string };
export type VseLookup = (word: string) => Entry | Entry[] | null | undefined;

const PREPOSITIONS = new Set(
	'в во на за к ко с со о об обо от ото из изо у до для без безо по под подо над надо при про через сквозь меж между перед передо среди средь вокруг из-за из-под против'.split(' '),
);
/** Words все can go with, and numbers it can stand before (все три). */
const PLURAL_WORDS = new Set(
	'мы вы они их эти те мои твои свои наши ваши сами одни другие люди два две три четыре пять шесть семь восемь девять десять сорок оба обе'.split(' '),
);
const SINGULAR_SUBJECTS = new Set('я ты он она оно'.split(' '));
/** Personal and reflexive case forms that end like a plural noun and are not one. */
const NEVER_PLURAL = new Set('меня тебя себя мне тебе себе его ее им ими нам вам нас вас ним ними мной тобой собой или и ни ли если когда тогда всегда никогда иногда куда туда сюда откуда отсюда оттуда навсегда да а вся сама одна эта та моя твоя своя наша ваша'.split(' '));
/** Comparatives that end like other words; those in -ее need no list. */
const COMPARATIVES = new Set('лучше хуже больше более боле меньше менее мене выше ниже дальше далее дале ближе глубже громче тише ярче жарче крепче слаще чаще реже шире гуще чище мягче легче тоньше дольше раньше позже круче суше проще строже'.split(' '));
const SAME = new Set('так такой такая такое тот та то того той тому тем том ту'.split(' '));

const fold = (w: string) => w.toLowerCase().replace(/ё/g, 'е');

function entriesOf(word: string, lookup: VseLookup): { p: string; l: string }[] {
	const hit = lookup(word.toLowerCase()) ?? lookup(fold(word));
	if (!hit) return [];
	return (Array.isArray(hit) ? hit : [hit]).map((e) => ({ p: e.p ?? e.pos ?? '', l: fold(e.l ?? e.lemma ?? '') }));
}

/** 'object' is an infinitive or gerund: with no plural about, все can only be its object, всё. */
type Kind = 'plural' | 'singular' | 'object' | 'neuter' | 'neither';

/** Whether a word could be, or could govern, the plural все, or shows the clause is singular. */
function kindOf(word: string, lookup: VseLookup): Kind {
	const w = fold(word);
	if (PLURAL_WORDS.has(w) || /^\d+$|дцать$|десят$|^сто$|сот$|^двести$|ста$/.test(w)) return 'plural';
	if (w === 'это' || SINGULAR_SUBJECTS.has(w)) return 'singular';
	if (NEVER_PLURAL.has(w)) return 'neither';
	const entries = entriesOf(word, lookup);
	const isVerb = entries.length === 0 ? /(ет|ит|ешь|ишь|ут|ют|ат|ят|ал|ил|ел|ла|ло|ли)(ся|сь)?$/.test(w) : entries.some((e) => e.p === 'verb');
	const stem = isVerb ? w.replace(/с[яь]$/, '') : w;
	// A present or past plural, a мы or вы form, a plural participle.
	if (isVerb && /(ут|ют|ат|ят|ли|ем|им|те|[нт]ы|ые|ие)$/.test(stem)) return 'plural';
	const nominal = entries.length === 0 ? !isVerb : entries.some((e) => !['verb', 'adv', 'conj', 'prep', 'particle', 'intj'].includes(e.p));
	if (nominal && /[ыи]$|[ыи]е$|[ая]не$/.test(w)) return 'plural';
	// голоса, дни, моря: a noun in -а or -я that is not its own dictionary form may be a plural (борьба is not one).
	if (nominal && /[ая]$/.test(w) && (entries.length === 0 || entries.some((e) => e.l !== w && !['adj', 'verb', 'adv'].includes(e.p)))) return 'plural';
	if (isVerb) {
		if (/(ть|ти|чь)$/.test(stem)) return 'object';
		if (/(вши|в|[^л][ая]|ая)$/.test(stem) && !/[нт]а$/.test(stem)) return 'object';
		if (!/(ый|ий|ой|ого|его|ому|ему|ую|ою|ых|их)$/.test(stem)) return 'singular';
	}
	if (entries.some((e) => e.p === 'adj') && /ый$/.test(w)) return 'singular';
	if (entries.some((e) => e.p === 'adj' || e.p === 'adv') && /[^г]о$/.test(w)) return 'neuter';
	return 'neither';
}

/** Dreaming, seeming to see, and longing: with these, всё is "all the time" («Мне всё чудится»). */
const DREAMS = /^(снится|снилась|снился|снилось|чудится|чудилось|мерещится|мерещилось|хочется|хотелось)$/;
/** Verbs that take no accusative, so a non-neuter subject leaves всё only the adverb («Я всё плачу», «гость подходил всё»). */
const NO_OBJECT = new Set('подходить приходить ходить идти бродить бежать лететь плакать рыдать звучать хохотать смеяться спать ждать сидеть стоять молчать думать глядеть вздыхать грустить тосковать лежать бледнеть краснеть расти'.split(' '));

/** The clause has its own singular subject, and a verb that takes no object or no verb at all: всё is the adverb. */
function isAdverb(line: readonly VseWord[], from: number, to: number, i: number, lookup: VseLookup): boolean {
	const words = line.slice(from, to + 1).filter((_, k) => k + from !== i);
	const verbs = words.flatMap((w) => entriesOf(w.cleanWord, lookup).filter((e) => e.p === 'verb').map((e) => ({ w: fold(w.cleanWord), l: e.l })));
	const pronoun = words.some((w) => ['я', 'ты', 'он', 'она'].includes(fold(w.cleanWord)));
	if (verbs.length === 0) return pronoun;
	return verbs.some((v) => NO_OBJECT.has(v.l) && (pronoun || /(л|ла)(ся|сь)?$/.test(v.w)));
}

const ENDS = /[.,!?;:…—–()]/;

export type VseSense = 'everything' | 'still' | 'yet';

/** The reading of the «все» or «всё» at `i`; null keeps the print. */
export function readVse(line: readonly VseWord[], i: number, lookup: VseLookup, nextLine?: readonly VseWord[]): VseSense | null {
	const at = (k: number) => (line[k] ? fold(line[k].cleanWord) : undefined);
	if (at(i) !== 'все') return null; // `fold` has turned a printed всё into this too: for it, only the sense is read
	// не все: not everyone, not all. как все: like everyone.
	if ((at(i - 1) === 'не' || at(i - 1) === 'как') && at(i + 1) !== 'равно' && at(i + 1) !== 'это') return null;
	const afterNot = at(i - 1) === 'не';
	const closed = ENDS.test(line[i].punctuation);
	const n1 = at(i + 1), n2 = at(i + 2), p1 = at(i - 1);

	let from = i, to = i;
	while (from > 0 && !ENDS.test(line[from - 1].punctuation)) from--;
	while (to < line.length - 1 && !ENDS.test(line[to].punctuation)) to++;
	// «Все мирно, тихо спит»: all adverbs so far, so the clause runs on.
	while (to < line.length - 1 && to > i && line[to].punctuation === ',' && line.slice(i + 1, to + 1).every((w) => /[ое]$/.test(fold(w.cleanWord)))) {
		to++;
		while (to < line.length - 1 && !ENDS.test(line[to].punctuation)) to++;
	}
	const kinds: Kind[] = [];
	const verbs: Kind[] = [];
	const others: Kind[] = [];
	let governed = false;
	for (let k = from; k <= to; k++) {
		if (k === i) { governed = false; continue; } // «на все её щелчки»: its own noun counts
		const w = at(k)!;
		if (PREPOSITIONS.has(w)) { governed = true; continue; }
		const kind = kindOf(line[k].cleanWord, lookup);
		const isVerb = entriesOf(line[k].cleanWord, lookup).some((e) => e.p === 'verb');
		(isVerb ? verbs : others).push(kind);
		if (governed) {
			const nounHere = entriesOf(line[k].cleanWord, lookup).some((e) => e.p === 'noun' || e.p === 'pron');
			if (nounHere) governed = false;
			if (!isVerb || nounHere) continue;
		}
		kinds.push(kind);
	}
	// A line that runs on past «все» may give it its noun on the next line («все / Мои печали»).
	if (i === line.length - 1 && !closed) for (const w of (nextLine ?? []).slice(0, 2)) kinds.push(kindOf(w.cleanWord, lookup));
	const plural = kinds.includes('plural');

	if (!closed && n1 !== undefined) {
		// «все ещё видят», «чтоб и все так же ломались»: a plural verb with no other subject needs the plural все.
		const needsSubject = verbs.includes('plural') && !others.includes('plural');
		if (n1 === 'еще') return needsSubject ? null : 'still';
		// всё выше помчусь: ever higher. «Всё выше мира»: everything is above the world.
		if (COMPARATIVES.has(n1)) return n2 !== undefined && entriesOf(line[i + 2].cleanWord, lookup).some((e) => e.p === 'noun') ? 'everything' : 'still';
		if (n1 === 'же' || n1 === 'ж' || n1 === 'таки') return 'yet';
		if (n1 === 'нет') return 'still';
		if (SAME.has(n1) && (n2 === 'же' || n2 === 'ж')) return needsSubject ? null : 'still';
		if (n1 === 'равно' && afterNot && plural) return null; // не все равно просвещены
		if (n1 === 'равно' || n1 === 'то' || n1 === 'одно' || (n1 === 'не' && (n2 === 'то' || n2 === 'так'))) return 'everything';
		if (n1 === 'это') return verbs.includes('plural') ? null : 'everything';
		const next = entriesOf(line[i + 1].cleanWord, lookup);
		if (n1 !== 'ее' && /(ое|ее)$/.test(n1) && next.some((e) => e.p === 'adj' || e.p === 'det' || e.p === 'pron' || e.p === 'noun')) return 'everything';
		if (/(о|е|мя)$/.test(n1) && next.length > 0 && next.every((e) => e.p === 'noun' && (e.l === n1 || e.l === n1.replace(/ие$/, 'ье')))) return 'everything';
	}
	if (DREAMS.test(at(i - 1) ?? '') || DREAMS.test(at(i - 2) ?? '') || DREAMS.test(n1 ?? '') || (n1 === 'б' && DREAMS.test(n2 ?? ''))) return 'still'; // снится ей всё, что …
	// «Всё, что я в мире любила». Not «знают все, что …» or «все, какие знал».
	if (line[i].punctuation === ',' && n1 === 'что' && !plural) return 'everything';
	if (line[i].punctuation === ',' && /^(кто|кого|кому|какие|которые|даже)$/.test(n1 ?? '')) return null;
	if (n1 === 'за' && n2 === 'одного') return null;
	if (p1 === 'это' && !plural) return 'everything';
	if (closed && (p1 === 'вот' || (p1 === 'и' && at(i - 2) === 'вот'))) return 'everything';
	if (p1 && ['на', 'за', 'во', 'про'].includes(p1) && !plural && (closed || i < line.length - 1)) return 'everything';
	if (plural) return null;
	const after = line.slice(i + 1, to + 1).map((w) => fold(w.cleanWord));
	if (after.includes('нет')) return 'still'; // «Всё тебя нет!»
	const clauseCloses = ENDS.test(line[to].punctuation);
	if (kinds.includes('singular')) {
		if (isAdverb(line, from, to, i, lookup)) return 'still';
		// всё не идёт, всё не горе: still not.
		return !closed && n1 === 'не' && n2 !== undefined && entriesOf(line[i + 2].cleanWord, lookup).some((e) => e.p === 'verb' || e.p === 'noun') ? 'still' : 'everything';
	}
	// No finite verb: «всё готово», «всё отдать». Only where the clause closes, so no plural verb can follow on the next line.
	if (clauseCloses && (kinds.includes('neuter') || kinds.includes('object'))) return 'everything';
	return null;
}

/** What the page needs of a pipeline word beside `VseWord`. */
interface PageWord extends VseWord {
	cyrillic: string;
	vse?: VseMark;
}
/** What the rule set on a word: the sense of its всё, and whether the ё is Ilya's own restoration. */
export interface VseMark {
	sense: VseSense;
	restored: boolean;
}

/**
 * The glosses of всё the adverb, beside the curated "everything, tout". Wiktionary, всё, adverb: "always, all the time",
 * "still"; всё же, "still, all the same". French ruled by Dann, 2026-12-24 20:19 UTC (lane 186).
 */
const SENSE_GLOSS: Partial<Record<VseSense, { en: string; fr: string }>> = {
	still: { en: 'still', fr: 'toujours' },
	yet: { en: 'still', fr: 'pourtant' },
};
/** The gloss a sense of всё prints, or null for the word's own. */
export const vseGloss = (word: { vse?: VseMark }): { en: string; fr: string } | null => (word.vse ? SENSE_GLOSS[word.vse.sense] ?? null : null);

/** Whether a word came from «всѣ», the old spelling of the plural все. Before 1918 the two words were spelled apart. */
const wasYat = (w: { preReformSource?: string | null }) => /ѣ/i.test(w.preReformSource ?? '');

/**
 * Applies the rule to every line, in place. Runs on the text as typed, before the singer's marks, so the ⟨ё⟩ they tap
 * is the one on the page. `rebuild` builds the word from its ё spelling and marks it restored.
 */
export function restoreVse<W extends PageWord & { preReformSource?: string | null }>(lines: W[][], lookup: VseLookup, rebuild: (spelling: string, was: W) => W): void {
	// «Все-то» is read as «все»: the particle changes nothing the rule looks at.
	const bare = lines.map((line) => line.map((w) => (/^вс[её][-‐‑]то/i.test(w.cyrillic) ? { ...w, cleanWord: w.cleanWord.slice(0, 3) } : w)));
	const senses = bare.map((line, n) => line.map((w, i) => (/^вс[её]$/i.test(w.cleanWord) && !wasYat(w) ? readVse(line, i, lookup, bare[n + 1]) : null)));
	senses.forEach((row, n) => row.forEach((sense, i) => {
		if (!sense) return;
		const was = lines[n][i];
		const restored = /е/i.test(was.cleanWord);
		lines[n][i] = { ...(restored ? rebuild(was.cyrillic.replace(/е/g, 'ё').replace(/Е/g, 'Ё'), was) : was), vse: { sense, restored } };
	}));
}
