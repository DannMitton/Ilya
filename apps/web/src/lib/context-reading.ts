/**
 * A HOMOGRAPH READ FROM THE WORD BEFORE IT. Lane 155 (2026-12-14): Dann ruled
 * that where poems mean a homograph's reading with another stress, that reading
 * is the default (го́ре, grief). Where the word before it rules that reading out
 * by grammar, the other reading is printed instead, with its stress, IPA, and
 * gloss together.
 *
 * The one rule today: горе after по, к, or ко is горе́, the dative of гора́
 * (hill, mountain). The dative of го́ре (grief) is горю, so «по горе» can only
 * mean the hill. «на горе» is left alone: «на го́ре» (to one's sorrow) is real.
 * The library line that exposed it: «Вот время: по горе теперь идёт она».
 *
 * Runs after the singer's overrides (step 1.5 of `processText`) and touches only
 * a word whose stress still comes from the dictionary, so it never undoes a
 * singer's mark. The reading it sets is the page's default, so the original
 * stress moves with it, and a reset returns here. The dictionary is reached
 * through `lookup`, so that this file can be tested without the engine.
 */

import { correctedWord } from '@ilya/dictionary';
import { applyJoiningWords } from './joining-words';
import { applyLineReadings } from './line-readings';
import SECOND_LOCATIVE_DATA from './second-locative.json';
import { distance } from './text/poem-join';

/** form -> [the stressed syllable, the lemma] (`second-locative.json`). */
const SECOND_LOCATIVE = SECOND_LOCATIVE_DATA as unknown as Record<string, [number, string]>;

/** What this reads and writes of a pipeline word. */
export interface ContextReadingWord {
	cleanWord: string;
	stress: number;
	stressSource: string;
	originalStress: number;
	originalStressSource: string;
	gloss: unknown;
	pos: string;
	lemma: string;
	punctuation?: string;
	promotedFromClitic?: boolean;
	/** The print carries its own accent (`settled-stress.ts`), which outranks a line reading. */
	printedAccent?: boolean;
	/** The meaning its line gives, shown as it is, ahead of the curated gloss of the spelling. */
	lineGloss?: { en: string; fr: string };
}

type Entry = { s?: number; stress?: number; l?: string; lemma?: string; p?: string; pos?: string; g?: unknown; gloss?: unknown };
export type HomographLookup = (word: string) => { stress?: number | null; allEntries?: Entry[] } | null;

/** Prepositions that take only the genitive. */
const GENITIVE = ['из', 'изо', 'у', 'до', 'от', 'ото', 'для', 'без', 'безо', 'около', 'возле', 'из-за', 'из-под', 'изза', 'изпод']; // `cleanWord` drops the hyphen

/** word -> the words before it that select a reading, and that reading (its stress and lemma). */
const CONTEXT_READINGS: Record<string, { after: string[]; s: number; l: string }> = {
	горе: { after: ['по', 'к', 'ко'], s: 1, l: 'гора' },
	// A pronoun subject names the verb; a genitive preposition names the genitive singular.
	берегу: { after: ['я'], s: 2, l: 'беречь' }, // я берегу́, I keep (not бе́регу, to the shore)
	начал: { after: ['он'], s: 0, l: 'начать' }, // он на́чал /on ˈnɑ tʃʲɑɫ/ p. 271
	начало: { after: ['оно'], s: 0, l: 'начать' }, // оно на́чало p. 271
	начала: { after: ['она'], s: 2, l: 'начать' }, // она начала́ p. 271
	окна: { after: GENITIVE, s: 1, l: 'окно' }, // из окна́ /ɑk ˈnɑ/, "of the window (gen. sing)" p. 265
	села: { after: GENITIVE, s: 1, l: 'село' }, // из села /isʲ‿sʲɪ ˈɫɑ/ p. 233
	дома: { after: GENITIVE, s: 0, l: 'дом' }, // у до́ма (not дома́, houses)
	слова: { after: ['ни', 'прежнем'], s: 0, l: 'слово' }, // ни сло́ва, not a word («Не говори ей ни слова…», anapaest); «Не заводи о прежнем слова» rhymes with больного
};

interface LineReading { s: number; l: string; when: (before: string | undefined, after: string | undefined, word: ContextReadingWord, line: ContextReadingWord[], lineBefore: ContextReadingWord[] | undefined) => boolean }

/**
 * READINGS FROM THE LINE (2026-12-25, the 29 poems added that day, each line read and scanned). Where the word before it is not
 * enough: the word after it, its punctuation, or the line above. Each names the line that showed it.
 */
const LINE_READINGS: Record<string, LineReading> = {
	// «Полно пугаться, мой друг!», «Полно, друг», «Но полно, час настал»: enough. Not «и скорбью сердце полно», full.
	полно: { s: 0, l: 'полно', when: (b, a, w) => (b === undefined || /^(?:но|уж|уже|да|ну)$/.test(b)) && (!!w.punctuation || /(?:ть|ться|ти|чь)$/.test(a ?? '')) },
	// The imperative, not "you look": «Смотрите: хочет говорить», «В землю потом свои кости сложите».
	смотрите: { s: 1, l: 'смотреть', when: (b) => !/^(?:вы|как|что|куда|зачем|если|когда)$/.test(b ?? '') },
	сложите: { s: 1, l: 'сложить', when: (b) => !/^(?:вы|как|если|когда)$/.test(b ?? '') },
	брони: { s: 0, l: 'броня', when: (b) => b === 'блещут' }, // «блещут брони» rhymes with кони
	глоткам: { s: 1, l: 'глоток', when: (b) => b === 'по' }, // «пьем мы по глоткам»: in sips, not throats
	ветра: { s: 0, l: 'ветер', when: (_, a) => a === 'спрашивает' }, // «Ветра спрашивает мать»
	// «Поплелся / Дорогой», along the road, rhymes with убогой: a line of its own that finishes a verb's phrase.
	дорогой: { s: 1, l: 'дорога', when: (_b, _a, _w, line, above) => line.length === 1 && /(?:лся|лась|лось|лись|л|ла|ли|ёт|ет|ит)$/.test(above?.at(-1)?.cleanWord.toLowerCase() ?? '') && !above!.at(-1)!.punctuation },
	лила: { s: 0, l: 'Лила', when: (b) => /^(?:младая|милая)$/.test(b ?? '') }, // «младая Лила» rhymes with пробудила
};

/**
 * THE GENITIVE SINGULAR AFTER A PREPOSITION (song trial, 2026-12-24). воды, горы, волны, стены, поля, леса and
 * their kind are each two forms of one noun: the plural (во́ды) and the genitive singular (воды́). A preposition
 * that takes the genitive rules the nominative and accusative plural out, so the singular is printed:
 * «И светились из воды́», «С по́ля битвы», «С лица́ кончины хладный пот», «от той волны́ морской». The library's
 * metre agrees in each. WHICH SYLLABLE: the genitive singular of a noun in -а, -я, -о, or -е, and of a masculine
 * noun whose plural is in stressed -а, keeps the stress of the nominative singular, so the lemma's own entry
 * gives it and no list of words is kept here. Only a stress the dictionary already holds as a reading of the
 * same lemma is chosen.
 * One or two genitive singular modifiers may stand between (из большого ле́са). Not after у, which often names an
 * owner instead (у милой ру́ки), and after с only in -ого, -его, since с милой is also the instrumental.
 */
const GENITIVE_SINGULAR = new Set([
	...GENITIVE, 'с', 'со', 'близ', 'вдоль', 'вместо', 'вне', 'вокруг', 'кроме', 'мимо', 'насупротив', 'подле',
	'после', 'посреди', 'против', 'ради', 'сверх', 'среди', 'средь',
]);
/**
 * AFTER TWO, THREE, AND FOUR a noun is in the genitive singular too (lane 217): «Вдали чернели две горы́», «Три окна́», «Три ярких гла́за».
 * One adjective in the plural may stand between. час, ряд, след, шаг, and шар stress their ending after a number instead (два часа́, три шага́).
 */
const COUNTS = new Set(['два', 'две', 'три', 'четыре', 'оба', 'обе']);
const COUNTED_MODIFIER = /(ых|их|ые|ие)$/;
const END_STRESSED_WHEN_COUNTED = new Set(['часа', 'ряда', 'следа', 'шага', 'шара']);

const GENITIVE_MODIFIER = /(ого|его|ой|ей)$/;
const NOT_MODIFIER = new Set(['него', 'его', 'ней', 'ей', 'кого', 'чего', 'мной', 'тобой', 'собой', 'никого', 'ничего']);

/** утро moves its stress after these three: с утра́, до утра́, от утра́, с раннего утра́. Elsewhere the genitive is у́тра. */
const BEFORE_UTRA = new Set(['с', 'до', 'от']);

/** The preposition that rules the word at `i`, straight before it or before its modifiers. */
function genitivePreposition(line: ContextReadingWord[], i: number): string | undefined {
	const at = (k: number) => line[k]?.cleanWord.toLowerCase();
	const prev = at(i - 1);
	if (prev === undefined) return undefined;
	if (GENITIVE_SINGULAR.has(prev)) return prev;
	if ((prev === 'за' || prev === 'под') && at(i - 2) === 'из') return 'из'; // «из под снега», printed apart
	const count = COUNTS.has(prev) ? prev : COUNTED_MODIFIER.test(prev) && COUNTS.has(at(i - 2) ?? '') ? at(i - 2) : undefined;
	if (count && !line[i - 1].punctuation) return count;
	for (let k = i - 1; k >= 1 && k >= i - 2; k--) {
		const modifier = at(k)!;
		if (!GENITIVE_MODIFIER.test(modifier) || NOT_MODIFIER.has(modifier)) return undefined;
		const before = at(k - 1)!;
		if (before === 'у') return undefined;
		if (before === 'с' || before === 'со') return /(ого|его)$/.test(modifier) ? before : undefined;
		if (GENITIVE_SINGULAR.has(before)) return before;
	}
	return undefined;
}

/** The entry of `word`'s genitive singular, where its plural is stressed elsewhere; undefined when nothing is to change. */
function genitiveSingular(word: ContextReadingWord, preposition: string, lookup: HomographLookup): Entry | undefined {
	const form = word.cleanWord.toLowerCase();
	if (COUNTS.has(preposition) && END_STRESSED_WHEN_COUNTED.has(form)) return { s: 1 };
	if (form === 'утра') return BEFORE_UTRA.has(preposition) ? lookup(form)?.allEntries?.find((e) => (e.s ?? e.stress) === 1) : undefined;
	if (!/[аяыи]$/.test(form) || !word.lemma || word.lemma === form) return undefined;
	const lemmaStress = lookup(word.lemma)?.stress;
	if (lemmaStress == null || lemmaStress === word.stress) return undefined;
	return lookup(form)?.allEntries?.find(
		(e) => (e.s ?? e.stress) === lemmaStress && (e.l ?? e.lemma) === word.lemma && (e.p ?? e.pos) === 'noun',
	);
}

/**
 * THE SECOND LOCATIVE. After в, во, or на, a word in `second-locative.json` is the
 * locative, stressed on its ending: в саду́, на берегу́, в лесу́, в тени́. Its
 * dative or genitive spelling is the same word stressed elsewhere (к са́ду), which
 * is what the dictionary keeps. The table is every end-stressed singular form that
 * English Wiktionary's declension tables tag locative (via kaikki.org, CC BY-SA 4.0,
 * read 2026-12-14 from the maintainer's English dump): 172 forms, and степи, whose table gives
 * степи́ without the locative tag (в степи́ глухо́й; the library's metre agrees). Left out: pre-reform
 * spellings, forms stressed elsewhere, and связи (в свя́зи с is the prepositional).
 * One word may stand between: an adjective or pronoun in the prepositional, ending in
 * -ом, -ем, -ём, -ой, -ей (в тёмном лесу́), but never the pronouns нём, ней, ком, чём,
 * which close the phrase (в нём кро́ви нет). The lemma and gloss stay.
 * Not read here (`NOT_LOCATIVE`): a form that after в or на is as likely another word,
 * found by the desk on the iMac (2026-12-14). The accusative plural of a noun in -ь
 * (в две́ри, в се́ти, в це́пи, в се́ни, на бро́ви, в ко́сти, в ще́ли), and the accusative
 * of a noun in -а (в по́лу шинели, of пола; одет в па́ру; на по́лку). в тени́, в груди́,
 * в крови́, в ночи́, в дали́, на лету́ stay: there the locative is the usual reading, and the
 * library's poems use it so («в туманной дали», «искры гаснут на лету»).
 * WHEN IT FAILS: «в саду» prints са́ду; «к саду» prints саду́; «в двери» prints двери́.
 */
const LOCATIVE_PREPOSITIONS = new Set(['в', 'во', 'на']);
const PREPOSITIONAL_MODIFIER = /(ом|ем|ём|ой|ей)$/;
const PRONOUNS = new Set(['нём', 'нем', 'ней', 'ком', 'чём', 'чем']);
const NOT_LOCATIVE = new Set([
	'двери', 'сети', 'соцсети', 'электросети', 'цепи', 'сени', 'брови', 'кости', 'щели', 'полуоси',
	'полу', 'пару', 'полку',
]);

function afterLocativePreposition(line: ContextReadingWord[], i: number): boolean {
	const prev = line[i - 1]?.cleanWord.toLowerCase();
	if (prev === undefined) return false;
	if (LOCATIVE_PREPOSITIONS.has(prev)) return true;
	const before = line[i - 2]?.cleanWord.toLowerCase();
	return before !== undefined && LOCATIVE_PREPOSITIONS.has(before) && PREPOSITIONAL_MODIFIER.test(prev) && !PRONOUNS.has(prev);
}

/**
 * «НАДО» IS TWO WORDS (N.204, ledger row n-D9). It is над, "above", with the о it takes before a cluster: надо мной, надо всем.
 * Everywhere else it is на́до, "it is necessary", a stressed word: «Как надо молодость лелеять», «и надо». The engine's clitic
 * list knows only the first, so на́до printed unstressed with the preposition's meaning, or as a bare arrow where nothing followed.
 * The preposition is read only where one of these words follows with no punctuation between. The dictionary's French for the entry
 * is the preposition's, so the French is written here.
 *
 * A SCAN CAN MISREAD «мной». «надо мнорй» is «надо мной» with a letter too many (Musorgsky, Sunless 5, bar 17), so a next word that
 * is no word at all and stands one letter away from мной or мною is read as that pronoun here. Its own letters stay as they were read.
 */
const AFTER_NADO_PREPOSITION = new Set(['мной', 'мною', 'всем', 'всеми', 'всей', 'всею', 'всём', 'лбом', 'льдом', 'ртом', 'рвом', 'мхом', 'льном', 'рожью']);
const NADO_FR = 'il faut';

function followsNadoPreposition(next: string, lookup: HomographLookup): boolean {
	if (AFTER_NADO_PREPOSITION.has(next)) return true;
	return ['мной', 'мною'].some((pronoun) => distance(next, pronoun) === 1) && !lookup(next);
}

function readNado(line: ContextReadingWord[], i: number, lookup: HomographLookup): void {
	const word = line[i];
	const next = line[i + 1]?.cleanWord.toLowerCase();
	if (word.promotedFromClitic || word.stress < 0 || (next !== undefined && !word.punctuation && followsNadoPreposition(next, lookup))) return;
	word.promotedFromClitic = true;
	const en = typeof word.gloss === 'string' ? word.gloss : (word.gloss as { en?: string } | null)?.en;
	word.gloss = { en: en ?? '', fr: NADO_FR };
}

/** Applies the rules to one line, in place. */
export function applyContextReadings(line: ContextReadingWord[], lookup: HomographLookup, lineBefore?: ContextReadingWord[]): void {
	const settled = applyLineReadings(line, lookup);
	applyJoiningWords(line, lookup, lineBefore);
	line.forEach((word, i) => {
		if (settled.has(i)) return;
		if (word.cleanWord.toLowerCase() === 'надо') return readNado(line, i, lookup);
		const locative = NOT_LOCATIVE.has(word.cleanWord.toLowerCase()) ? undefined : SECOND_LOCATIVE[word.cleanWord.toLowerCase()];
		if (locative && word.stressSource === 'dictionary' && afterLocativePreposition(line, i)) {
			// дали opens on the verb, "they gave": a preposition rules it out, so в дали́ takes the noun's meaning (lane 217).
			const noun = word.pos === 'verb' ? lookup(word.cleanWord)?.allEntries?.find((e) => (e.s ?? e.stress) === locative[0] && (e.p ?? e.pos) === 'noun') : undefined;
			if (noun) Object.assign(word, { gloss: noun.g ?? noun.gloss, pos: 'noun', lemma: noun.l ?? noun.lemma ?? word.lemma });
			word.stress = locative[0];
			word.originalStress = locative[0];
			word.originalStressSource = word.stressSource;
			return;
		}
		// The gloss stays: it is the same noun, and the entry of the inflected form only names the case.
		// The exact list outranks it: «для бармена» is ба́рмена, though the dictionary's own entry says барме́на.
		const preposition = word.stressSource === 'dictionary' && !correctedWord(word.cleanWord) ? genitivePreposition(line, i) : undefined;
		const genitive = preposition ? genitiveSingular(word, preposition, lookup) : undefined;
		if (genitive) {
			word.stress = (genitive.s ?? genitive.stress)!;
			word.originalStress = word.stress;
			word.originalStressSource = word.stressSource;
			return;
		}
		const near = LINE_READINGS[word.cleanWord.toLowerCase()];
		if (near && word.stressSource === 'dictionary' && near.when(line[i - 1]?.cleanWord.toLowerCase(), word.punctuation ? undefined : line[i + 1]?.cleanWord.toLowerCase(), word, line, lineBefore)) {
			const found = lookup(word.cleanWord)?.allEntries?.find((e) => (e.s ?? e.stress) === near.s && (e.l ?? e.lemma) === near.l);
			word.stress = near.s;
			word.originalStress = near.s;
			word.originalStressSource = word.stressSource;
			// Only the stress moves for the others: the dictionary has a grammar label or a blank French meaning for those readings.
			if (near.l === 'дорога') {
				word.gloss = found?.g ?? found?.gloss ?? word.gloss;
				word.pos = found?.p ?? found?.pos ?? word.pos;
				word.lemma = near.l;
			}
			return;
		}
		const rule = CONTEXT_READINGS[word.cleanWord.toLowerCase()];
		const prev = line[i - 1];
		if (!rule || !prev || !rule.after.includes(prev.cleanWord.toLowerCase())) return;
		if (word.stressSource !== 'dictionary') return;
		const entry = lookup(word.cleanWord)?.allEntries?.find((e) => (e.s ?? e.stress) === rule.s && (e.l ?? e.lemma) === rule.l);
		if (!entry) return;
		word.stress = rule.s;
		word.originalStress = rule.s;
		word.originalStressSource = word.stressSource;
		word.gloss = entry.g ?? entry.gloss;
		word.pos = entry.p ?? entry.pos ?? word.pos;
		word.lemma = entry.l ?? entry.lemma ?? word.lemma;
	});
}

/**
 * Ё READ FROM THE PREPOSITION BEFORE IT (2026-12-17). Three printed spellings are each two words,
 * and the dictionary keeps the е-word: моем is мо́ем (we wash) or моём (my), нем is нем (mute) or нём (him, it),
 * чем is чем (with what; than) or чём (what). After в, во, о, об, обо, на, or при, only the ё-word can stand:
 * those prepositions take the prepositional case, and моём, нём, and чём are the prepositional forms. Neither a
 * verb nor a short adjective follows them, and the instrumental чем follows с, not these. The tester was
 * Tchaikovsky's «Средь шумного бала», «в моем сердце», which read "to wash".
 * The word then reads as a restored ё, exactly as lane 160's твоём does: the same mark, and the ⟨ё⟩ on the
 * letter row switches it back to е. Elsewhere (мы моем руки, он нем, лучше чем) the printed word stays.
 * сем (lane 217) is seven, or сём (this): «В сем гробе верный чижик мой!»
 * Only the word straight after the preposition; не and an adjective between are not read.
 */
const PREPOSITIONAL_ONLY = new Set(['в', 'во', 'о', 'об', 'обо', 'на', 'при']);
const YO_AFTER_PREPOSITION: Record<string, string> = { моем: 'моём', нем: 'нём', чем: 'чём', сем: 'сём' };

/** `readSpelling`'s result with the lookup swapped for the ё-word's, marked restored, where the rule applies. */
export function withContextYo<L extends object, T extends { bareWord: string; lookup: L | null; twin?: unknown; modernisedForm?: unknown }>(
	read: T,
	prev: string | undefined,
	lookup: (word: string) => L | null,
): T {
	// A score printed before 1918 sets въ, объ, моемъ: the hard sign closing a word is dropped before the
	// match, as intake modernisation drops it from the word itself («въ моемъ сердцѣ», op. 38 no. 3).
	const prevWord = prev?.replace(/[^\p{L}]/gu, '').toLowerCase().replace(/ъ$/u, '');
	const yo = YO_AFTER_PREPOSITION[read.bareWord.replace(/[^\p{L}]/gu, '').toLowerCase()];
	if (!yo || !prevWord || !PREPOSITIONAL_ONLY.has(prevWord) || /[^\p{L}]$/u.test(prev ?? '')) return read;
	const source = (read.lookup as { source?: string } | null)?.source;
	// A pre-1918 spelling (моемъ) has already been modernised to the word matched here, so it reads the same.
	if (read.twin || (source !== 'dictionary' && source !== 'supplement')) return read;
	const entry = lookup(yo);
	if (!entry) return read;
	return { ...read, lookup: { ...entry, source: 'yo-restored', canonicalForm: yo, originalInput: read.bareWord } };
}
