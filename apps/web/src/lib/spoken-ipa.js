/**
 * IPA SAID IN WORDS (rulings file, row 60; WCAG 1.1.1 and 1.3.1).
 *
 * No screen-reader voice was found that reads IPA (Dann's VoiceOver walk, 2026-12-21, finding g): it skips the symbols, or says
 * [ɪ], [ɨ], and [i] alike. So every transcription Ilya draws also carries its sounds in words: помню [ˈpomʲ ɲu] is
 * "p, stressed Russian-o, soft m; soft n, cardinal-u", or « p, o russe accentué, m mou; n mou, u cardinal ». A comma parts two
 * sounds and a semicolon two syllables, because a voice pauses at both.
 *
 * - `sayIpa` turns one transcription into words, or gives back null when it holds a symbol this file does not know.
 * - `spokenRuns` finds the IPA in a plain sentence ("Display [ə] instead"), and `markIpa` in a string of HTML.
 * - `spokenIpa` is a Svelte preprocessor (`svelte.config.js`) that marks LEARN and the GUIDE as they are built, so the source stays
 *   as Dann edits it.
 *
 * HOW THE WORDS REACH A SCREEN READER. The symbols sit in an `aria-hidden` span; the words are the wrapper's `data-said`,
 * which `app.css` (`[data-said]::before`) sets as clipped generated content. A screen reader reads generated content; the page's text,
 * its copy and paste, LEARN's Find, and print never hold it. `role="img"` with a label would say "image" after every symbol.
 *
 * THE NAMES. The ten vowels' names are Dann's (`vowel.name.*` in `i18n.ts`, ratified 2026-08-12) and a test holds this table to
 * them. The consonants' are RATIFIED (2026-12-26 07:18 UTC): "consonants are hard and soft (unpalatalized and palatalized) while
 * vowels are bright or dark (forward or backed)". So no consonant is ever dark or bright, and no vowel hard or soft; a test holds
 * every name to it. The few names marked DRAFT below, most of them for LEARN alone, were not shown to Dann.
 *
 * Plain JavaScript, because `svelte.config.js` imports it before TypeScript is there (as `russian-spans.js`).
 */

/** @typedef {'en' | 'fr'} Lang */

/** The vowels: each symbol's name, [English, French]. @type {Record<string, [string, string]>} */
const VOWELS = {
	i: ['cardinal-i', 'i cardinal'],
	e: ['close-e', 'e fermé'],
	ɪ: ['smallcaps-i', 'i petite capitale'],
	ɨ: ['velar-i', 'i vélaire'],
	ɛ: ['open-e', 'e ouvert'],
	a: ['bright-a', 'a clair'],
	ɑ: ['dark-a', 'a sombre'],
	ʌ: ['turned-v', 'v culbuté'],
	o: ['Russian-o', 'o russe'],
	u: ['cardinal-u', 'u cardinal'],
	// DRAFT: the singer's other sign for the reduced vowel (CONTROLS), and the open o LEARN sets beside the Russian one.
	ə: ['schwa', 'schwa'],
	ɔ: ['open-o', 'o ouvert'],
};

/** The consonants. The letter names itself where the symbol is the letter. @type {Record<string, [string, string]>} */
const CONSONANTS = {
	...Object.fromEntries([...'pbtdkfvszmnlrh'].map((c) => [c, [c, c]])),
	ɡ: ['g', 'g'],
	g: ['g', 'g'],
	ʃ: ['sh', 'ch'],
	ʒ: ['zh', 'j'],
	x: ['kh', 'kh'],
	ɣ: ['voiced kh', 'kh voisé'],
	ts: ['ts', 'ts'],
	dz: ['dz', 'dz'],
	tʃ: ['ch', 'tch'],
	dʒ: ['dzh', 'dj'],
	j: ['yod', 'yod'],
	// LEARN's own names, "hard-l" and « l-dur »: "dark" is the vowel's word (dark-a), and ла would say it twice.
	ɫ: ['hard l', 'l dur'],
	// A soft n, whichever of its two signs CONTROLS shows: [ɲ] or [nʲ].
	ɲ: ['n', 'n'],
	// DRAFT: LEARN's comparisons with other languages.
	ʎ: ['palatal l', 'l palatal'],
	χ: ['uvular kh', 'kh uvulaire'],
	ʁ: ['uvular r', 'r uvulaire'],
};

/** Words said beside a sound: [English, French]. English sets them before the name, French after it. */
const SOFT = ['soft', 'mou'];
const LONG = ['long', 'long'];
const STRESSED = ['stressed', 'accentué'];
/** DRAFT, for LEARN alone. */
const DEVOICED = ['devoiced', 'dévoisé'];
const GLIDING = ['gliding', 'glissant'];
const LABIALIZED = ['labialized', 'labialisé'];
/** DRAFT. A `#` the singer typed: `loupe.undo.breakPlaced` says "break" and « frontière ». */
const BREAK = ['break', 'frontière'];
/** DRAFT. A sign named on its own, as LEARN does: the [ʲ] of a soft consonant. */
const SIGNS = /** @type {Record<string, [string, string]>} */ ({ ʲ: ['superscript j', 'yod en exposant'] });

/** DRAFT. LEARN's table of older signs, each a letter with a palatal hook. */
const HOOKED = /** @type {Record<string, string>} */ ({ ᶈ: 'p', ᶀ: 'b', ᶆ: 'm', ᶂ: 'f', ᶌ: 'v', ƫ: 't', ᶁ: 'd', ᶉ: 'r', ᶊ: 's', ᶎ: 'z', ᶋ: 'ʃ', ᶅ: 'l', ᶇ: 'n', ᶄ: 'k', ᶃ: 'ɡ', ᶍ: 'x' });

/** The two-letter consonants, longest first, so [tʃ] is never read as [t] and [ʃ]. */
const PAIRS = ['tʃ', 'dʒ', 'ts', 'dz'];
/**
 * A long affricate as the page writes it (`packages/phonology/src/geminate-notation.ts`): its first half doubled or marked long, or
 * its second. Each is one long sound.
 * @type {[RegExp, string][]}
 */
const LONG_PAIRS = PAIRS.flatMap((p) => {
	const [a, b] = [...p];
	return /** @type {[RegExp, string][]} */ ([
		[new RegExp(`^(?:${a}ʲ(?:ː|${a}ʲ?)|${a}ː)${b}ʲ`), `${p}ʲ`],
		[new RegExp(`^${a}(?:ː|${a})${b}(?!ʲ)`), p],
		...(p === 'tʃ' || p === 'dʒ' ? [/** @type {[RegExp, string]} */ ([new RegExp(`^${a}${b}${b}(?!ʲ)`), p])] : []),
	]);
});

/**
 * Said beside a name: English before it, French after it.
 * @param {string} name @param {string[][]} words @param {0 | 1} at
 */
const dress = (name, words, at) => (at === 0 ? [...words.map((w) => w[0]), name] : [name, ...words.map((w) => w[1]).reverse()]).join(' ');

/**
 * The sounds of one syllable, in words, or null.
 * @param {string} syllable @param {0 | 1} at
 * @returns {string[] | null}
 */
function saySyllable(syllable, at) {
	const out = [];
	let stressed = false;
	let labialized = false;
	let i = 0;
	while (i < syllable.length) {
		const rest = syllable.slice(i);
		if (rest[0] === 'ˈ') { stressed = true; i++; continue; }
		if (rest[0] === 'ʷ') { labialized = true; i++; continue; }
		const longPair = LONG_PAIRS.map(([re, seg]) => ({ m: re.exec(rest), seg })).find((x) => x.m);
		if (longPair?.m) {
			const soft = longPair.seg.endsWith('ʲ');
			out.push(dress(CONSONANTS[soft ? longPair.seg.slice(0, -1) : longPair.seg][at], soft ? [LONG, SOFT] : [LONG], at));
			i += longPair.m[0].length;
			continue;
		}
		const seg = PAIRS.find((p) => rest.startsWith(p)) ?? rest[0];
		const vowel = VOWELS[seg];
		const name = vowel ?? CONSONANTS[seg];
		if (!name) return null;
		i += seg.length;
		const words = [];
		// A ring (devoiced) or an arch (gliding) sits on the letter; then the softness; then the length.
		let mark = '';
		for (; '\u0325\u030A\u032F'.includes(syllable[i] ?? ' '); i++) mark += syllable[i];
		const soft = syllable[i] === 'ʲ';
		if (soft) i++;
		if (vowel && soft) return null;
		let long = syllable[i] === 'ː';
		if (long) i++;
		// A consonant written twice is one long consonant: [ss], [ʃʲʃʲ].
		const whole = seg + mark + (soft ? 'ʲ' : '');
		if (!vowel && !long && syllable.startsWith(whole, i) && (soft || syllable[i + whole.length] !== 'ʲ') && !PAIRS.some((p) => p.length > seg.length && syllable.startsWith(p, i))) {
			long = true;
			i += whole.length;
		}
		if (vowel && stressed) { words.push(STRESSED); stressed = false; }
		if (long) words.push(LONG);
		if (soft || seg === 'ɲ') words.push(SOFT);
		if (labialized) { words.push(LABIALIZED); labialized = false; }
		if (/[\u0325\u030A]/.test(mark)) words.push(DEVOICED);
		if (mark.includes('\u032F')) words.push(GLIDING);
		out.push(dress(name[at], words, at));
	}
	// A stress mark with no vowel after it (one consonant on its own): the first sound carries the word.
	if (stressed && out.length) out[0] = dress(out[0], [STRESSED], at);
	return out;
}

/** @type {Map<string, string | null>} */
const said = new Map();

/**
 * One transcription in words, brackets or slashes and all, or null when it holds something other than IPA.
 * @param {string} ipa @param {Lang} lang
 * @returns {string | null}
 */
export function sayIpa(ipa, lang) {
	const key = lang + ipa;
	const known = said.get(key);
	if (known !== undefined) return known;
	const at = lang === 'fr' ? 1 : 0;
	const bare = ipa.normalize('NFD').trim().replace(/^[[/](.*)[\]/]$/s, '$1');
	/** @type {string[] | null} */
	let out = [];
	// A stress mark opens a syllable even where no space does (pɑdˈjɛst).
	for (const syllable of bare.replace(/(?<=\S)(?=ˈ)/g, ' ').replace(/#/g, ' # ').replace(/[–.]/g, ' ').split(/\s+/)) {
		if (!syllable) continue;
		const words = syllable === '#' ? [BREAK[at]] : SIGNS[syllable] ? [SIGNS[syllable][at]] : saySyllable(syllable, at);
		if (!words) { out = null; break; }
		if (words.length) out.push(words.join(', '));
	}
	const words = out?.length ? out.join('; ') : null;
	said.set(key, words);
	return words;
}

/**
 * IPA in prose: in brackets, or in slashes with no letter, digit, or slash against them (so "and/or" and a URL never match). `sayIpa` then
 * has the last word: "[sic]" holds a c, so it is no transcription. A bare ʲ stands beside a Cyrillic letter in LEARN's list of pairs (б/бʲ): soft.
 */
const IN_PROSE = /\[[^[\]\n<>{}]+\]|(?<![\p{L}\p{N}/:<])\/[^/\n<>{}]+\/(?![\p{L}\p{N}/])|ʲ/gu;

/**
 * Cut a sentence into runs, IPA (`said` holds its words) and not; joined, they are `text`.
 * @param {string} text @param {Lang} lang
 * @returns {{ text: string; said: string | null }[]}
 */
export function spokenRuns(text, lang) {
	const out = [];
	let at = 0;
	for (const m of text.matchAll(IN_PROSE)) {
		const words = m[0] === 'ʲ' ? SOFT[lang === 'fr' ? 1 : 0] : sayIpa(m[0], lang);
		if (!words) continue;
		if (m.index > at) out.push({ text: text.slice(at, m.index), said: null });
		out.push({ text: m[0], said: words });
		at = m.index + m[0].length;
	}
	if (at < text.length) out.push({ text: text.slice(at), said: null });
	return out;
}

/**
 * A sentence with its IPA in words, for an `aria-label`: "Display schwa instead".
 * @param {string} text @param {Lang} lang
 */
export const sayInText = (text, lang) => spokenRuns(text, lang).map((r) => r.said ?? r.text).join('');

/**
 * A table cell's words, or null: LEARN's drills (iːtʲi), told from a word by their ː or ʲ, and its pairs of an older sign and
 * today's (ᶈ → pʲ), "p with a hook, soft p".
 * @param {string} cell @param {Lang} lang
 */
function sayCell(cell, lang) {
	const at = lang === 'fr' ? 1 : 0;
	if (!cell.includes('→')) return /[ːʲ]/.test(cell) ? sayIpa(cell, lang) : null;
	const pairs = cell.split(',').map((p) => p.trim().split(/\s*→\s*/));
	const words = pairs.map(([old, now]) => {
		const sound = HOOKED[old] && now && sayIpa(now, lang);
		return sound ? `${CONSONANTS[HOOKED[old]][at]} ${['with a hook', 'à crochet'][at]}, ${sound}` : null;
	});
	return words.includes(null) ? null : words.join('; ');
}

/** @param {string} words @param {string} ipa */
const wrap = (words, ipa) => `<span data-said="${words}"><span aria-hidden="true">${ipa}</span></span>`;

/**
 * What is not plain text: whole elements left alone, comments, tags, `{…}`, and the three shapes that hold a transcription with markup
 * about it or in it: `<code>[ɨ]</code>`, a table cell (`sayCell`), and LEARN's [ˈpʲ<strong>a</strong>tʲ], whose one letter is in bold.
 */
const SKIP = /<!--[\s\S]*?-->|<(script|style|svg|textarea|title|option|select)\b[\s\S]*?<\/\1>|<code\b([^>]*)>([^<{]*)<\/code>|\[([^[\]\n<>{}]*<strong>[^[\]\n<>{}]+<\/strong>[^[\]\n<>{}]*)\]|(?<=<td>)([^<{]*[ːʲ][^<{]*)(?=<\/td>)|<[a-zA-Z/](?:[^>"'{]|"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*>|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g;

/**
 * Mark the IPA in the text of `html` (HTML, or Svelte markup). A `<code>` whose whole text is IPA carries the words itself.
 * @param {string} html
 * @param {Lang | ((at: number) => Lang)} lang the language, or the language at an offset
 * @returns {string}
 */
export function markIpa(html, lang) {
	const langAt = typeof lang === 'function' ? lang : () => lang;
	/** @param {string} s @param {number} at */
	const prose = (s, at) => spokenRuns(s, langAt(at)).map((r) => (r.said ? wrap(r.said, r.text) : r.text)).join('');
	let out = '';
	let i = 0;
	for (const m of html.matchAll(SKIP)) {
		out += prose(html.slice(i, m.index), i);
		const here = langAt(m.index);
		const ipa = m[3] ?? m[4]?.replace(/<\/?strong>/g, '');
		const words = ipa !== undefined ? sayIpa(ipa, here) : m[5] ? sayCell(m[5], here) : null;
		if (!words) out += m[5] ? prose(m[5], m.index) : m[0];
		else out += m[3] === undefined ? wrap(words, m[0]) : `<code${m[2]} data-said="${words}"><span aria-hidden="true">${m[3]}</span></code>`;
		i = m.index + m[0].length;
	}
	return out + prose(html.slice(i), i);
}

/**
 * The preprocessor, for the files whose name `wanted` matches. LEARN and the GUIDE hold both languages in one file, French inside
 * `{#if language === 'fr'}` (or `{#if fr}`) and English in its `{:else}`; each mark is written in its own branch's language.
 * @param {RegExp} wanted
 * @returns {import('svelte/compiler').PreprocessorGroup}
 */
export function spokenIpa(wanted) {
	return {
		name: 'spoken-ipa',
		markup: ({ content, filename }) => {
			if (!filename || !wanted.test(filename)) return undefined;
			/** @type {{ at: number; lang: Lang }[]} */
			const turns = [];
			/** @type {(Lang | null)[]} */
			const open = [];
			for (const m of content.matchAll(/\{#if\s+([^}]*)\}|\{:else\}|\{\/if\}/g)) {
				if (m[0].startsWith('{#if')) open.push(m[1] === "language === 'fr'" || m[1] === 'fr' ? 'fr' : m[1] === '!fr' ? 'en' : null);
				else if (m[0] === '{:else}') { if (open.at(-1) === 'fr') open[open.length - 1] = 'en'; else if (open.at(-1) === 'en') open[open.length - 1] = 'fr'; }
				else open.pop();
				turns.push({ at: m.index, lang: open.findLast((l) => l !== null) ?? 'en' });
			}
			return { code: markIpa(content, (at) => turns.findLast((x) => x.at <= at)?.lang ?? 'en') };
		},
	};
}
