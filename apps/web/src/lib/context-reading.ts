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
 * through `lookup`, because `pipeline.ts` is the one file that imports the engine.
 */

import SECOND_LOCATIVE_DATA from './second-locative.json';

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
}

type Entry = { s?: number; stress?: number; l?: string; lemma?: string; p?: string; pos?: string; g?: unknown; gloss?: unknown };
export type HomographLookup = (word: string) => { allEntries?: Entry[] } | null;

/** Prepositions that take only the genitive. */
const GENITIVE = ['из', 'изо', 'у', 'до', 'от', 'ото', 'для', 'без', 'безо', 'около', 'возле', 'из-за', 'из-под'];

/** word -> the words before it that select a reading, and that reading (its stress and lemma). */
export const CONTEXT_READINGS: Record<string, { after: string[]; s: number; l: string }> = {
	горе: { after: ['по', 'к', 'ко'], s: 1, l: 'гора' },
	// Lane 169 (Grayson 2012): a pronoun subject names the verb; a genitive preposition names the genitive singular.
	берегу: { after: ['я'], s: 2, l: 'беречь' }, // я берегу́, I keep (not бе́регу, to the shore)
	начал: { after: ['он'], s: 0, l: 'начать' }, // он на́чал /on ˈnɑ tʃʲɑɫ/ p. 271
	начало: { after: ['оно'], s: 0, l: 'начать' }, // оно на́чало p. 271
	начала: { after: ['она'], s: 2, l: 'начать' }, // она начала́ p. 271
	окна: { after: GENITIVE, s: 1, l: 'окно' }, // из окна́ /ɑk ˈnɑ/, "of the window (gen. sing)" p. 265
	села: { after: GENITIVE, s: 1, l: 'село' }, // из села /isʲ‿sʲɪ ˈɫɑ/ p. 233
	дома: { after: GENITIVE, s: 0, l: 'дом' }, // у до́ма (not дома́, houses)
};

/**
 * THE SECOND LOCATIVE. After в, во, or на, a word in `second-locative.json` is the
 * locative, stressed on its ending: в саду́, на берегу́, в лесу́, в тени́. Its
 * dative or genitive spelling is the same word stressed elsewhere (к са́ду), which
 * is what the dictionary keeps. The table is every end-stressed singular form that
 * English Wiktionary's declension tables tag locative (via kaikki.org, CC BY-SA 4.0,
 * read 2026-12-14 from the maintainer's English dump): 172 forms. Left out: pre-reform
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
 */
const AFTER_NADO_PREPOSITION = new Set(['мной', 'мною', 'всем', 'всеми', 'всей', 'всею', 'всём', 'лбом', 'льдом', 'ртом', 'рвом', 'мхом', 'льном', 'рожью']);
const NADO_FR = 'il faut';

function readNado(line: ContextReadingWord[], i: number): void {
	const word = line[i];
	const next = line[i + 1]?.cleanWord.toLowerCase();
	if (word.promotedFromClitic || word.stress < 0 || (next !== undefined && !word.punctuation && AFTER_NADO_PREPOSITION.has(next))) return;
	word.promotedFromClitic = true;
	const en = typeof word.gloss === 'string' ? word.gloss : (word.gloss as { en?: string } | null)?.en;
	word.gloss = { en: en ?? '', fr: NADO_FR };
}

/**
 * «ТО» STANDING APART IS THE WORD (lane 186). The particle is written with a hyphen («кто-то», `hyphen-compound.ts`); то with
 * spaces around it is "that", or the то of «то … то», and both are stressed: «в то утро», «одно и то же», «всё не то!», «простая
 * песня то была». The engine's clitic list knows only the particle, so 34 of them in the library printed with no stress.
 * It stays the particle in two places, where old print and typed text drop the hyphen: after a question word or a personal
 * pronoun («кто то», «он то»), and closing its clause after a word that does not lead into it («во раздолье то, душа просится»).
 */
const TAKES_TO = new Set(['кто', 'кого', 'кому', 'кем', 'ком', 'что', 'чего', 'чему', 'чем', 'чём', 'чей', 'где', 'куда', 'откуда', 'когда', 'как', 'какой', 'какая', 'какое', 'какие', 'каким', 'какую', 'какого', 'почему', 'зачем', 'отчего', 'я', 'ты', 'он', 'она', 'оно', 'мы', 'вы', 'они', 'мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им', 'его', 'её', 'их', 'вот']);
const LEADS_TO = new Set(['в', 'во', 'на', 'за', 'про', 'о', 'об', 'под', 'через', 'и', 'а', 'но', 'да', 'или', 'иль', 'не', 'ни', 'это', 'даже', 'только', 'лишь', 'всё', 'все']);

function readTo(line: ContextReadingWord[], i: number): void {
	const word = line[i];
	const prev = line[i - 1];
	if (!prev || prev.punctuation || word.promotedFromClitic || word.stress < 0) return;
	const before = prev.cleanWord.toLowerCase();
	if (TAKES_TO.has(before)) return;
	const next = line[i + 1]?.cleanWord.toLowerCase();
	const closes = next === undefined || (!!word.punctuation && !(word.punctuation === ',' && /^(что|чего|чему|чем|о|как|кто)$/u.test(next)));
	if (closes && !LEADS_TO.has(before)) return;
	word.promotedFromClitic = true;
}

/** Applies the rules to one line, in place. */
export function applyContextReadings(line: ContextReadingWord[], lookup: HomographLookup): void {
	line.forEach((word, i) => {
		if (word.cleanWord.toLowerCase() === 'надо') return readNado(line, i);
		if (word.cleanWord.toLowerCase() === 'то') return readTo(line, i);
		const locative = NOT_LOCATIVE.has(word.cleanWord.toLowerCase()) ? undefined : SECOND_LOCATIVE[word.cleanWord.toLowerCase()];
		if (locative && word.stressSource === 'dictionary' && afterLocativePreposition(line, i)) {
			word.stress = locative[0];
			word.originalStress = locative[0];
			word.originalStressSource = word.stressSource;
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
 * Ё READ FROM THE PREPOSITION BEFORE IT (lane 163, 2026-12-17). Three printed spellings are each two words,
 * and the dictionary keeps the е-word: моем is мо́ем (we wash) or моём (my), нем is нем (mute) or нём (him, it),
 * чем is чем (with what; than) or чём (what). After в, во, о, об, обо, на, or при, only the ё-word can stand:
 * those prepositions take the prepositional case, and моём, нём, and чём are the prepositional forms. Neither a
 * verb nor a short adjective follows them, and the instrumental чем follows с, not these. The tester was
 * Tchaikovsky's «Средь шумного бала», «в моем сердце», which read "to wash".
 * The word then reads as a restored ё, exactly as lane 160's твоём does: the same mark, and the ⟨ё⟩ on the
 * letter row switches it back to е. Elsewhere (мы моем руки, он нем, лучше чем) the printed word stays.
 * Only the word straight after the preposition; не and an adjective between are not read.
 */
const PREPOSITIONAL_ONLY = new Set(['в', 'во', 'о', 'об', 'обо', 'на', 'при']);
export const YO_AFTER_PREPOSITION: Record<string, string> = { моем: 'моём', нем: 'нём', чем: 'чём' };

/** `readSpelling`'s result with the lookup swapped for the ё-word's, marked restored, where the rule applies. */
export function withContextYo<L extends object, T extends { bareWord: string; lookup: L | null; twin?: unknown; modernisedForm?: unknown }>(
	read: T,
	prev: string | undefined,
	lookup: (word: string) => L | null,
): T {
	// A score printed before 1918 sets въ, объ, моемъ: the hard sign closing a word is dropped before the
	// match, as intake modernisation drops it from the word itself (lane 180, «въ моемъ сердцѣ», op. 38 no. 3).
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
