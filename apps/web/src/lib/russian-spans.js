/**
 * RUSSIAN WORDS SAY THEY ARE RUSSIAN (lane 192, 2026-12-24; WCAG 3.1.2, Language of Parts).
 *
 * A screen reader picks its voice from `lang`. The page is `en` or `fr`, so a Cyrillic word with no `lang` of its own is
 * read by an English or a French voice, which spells it, skips it, or says "Cyrillic letter". Lane 172 marked the words
 * of a transcription; LEARN alone holds some 1,400 lines with Russian in them, so there the mark is written by the build:
 *
 * - `russianSpans` is a Svelte preprocessor (`svelte.config.js`). It wraps each run of Cyrillic in the markup of the
 *   files it is given in `<span lang="ru">`, and leaves the source as Dann edits it.
 * - `markRussian` does the same to a string of HTML (the word card's notes).
 * - `splitRussian` cuts plain text into runs, for `Ru.svelte`.
 *
 * Plain JavaScript, because `svelte.config.js` imports it before TypeScript is there. Scripts, styles, comments, SVG
 * drawings, `{…}` expressions, and anything already inside `lang="ru"` are left alone. IPA is left alone too:
 * `spoken-ipa.js` says it in words, because no voice was found that reads it (Dann's VoiceOver walk, 2026-12-21, finding g).
 */

/** Cyrillic letters with their stress marks, and the spaces and light punctuation that join two such words. */
const RUN = /[\u0400-\u04FF][\u0400-\u04FF\u0300-\u036F]*(?:[\s\u00A0,.\-\u2010\u2011\u2013\u2026\u2019]+[\u0400-\u04FF][\u0400-\u04FF\u0300-\u036F]*)*/g;

/**
 * Cut `text` into runs, Russian and not, in order; joined, they are `text`.
 * @param {string} text
 * @returns {{ text: string; ru: boolean }[]}
 */
export function splitRussian(text) {
	const out = [];
	let at = 0;
	for (const m of text.matchAll(RUN)) {
		if (m.index > at) out.push({ text: text.slice(at, m.index), ru: false });
		out.push({ text: m[0], ru: true });
		at = m.index + m[0].length;
	}
	if (at < text.length) out.push({ text: text.slice(at), ru: false });
	return out;
}

/** @param {string} text */
const wrap = (text) => text.replace(RUN, '<span lang="ru">$&</span>');

/** Elements whose text is not prose, or cannot hold a span. */
const LEFT_ALONE = new Set(['script', 'style', 'svg', 'textarea', 'title', 'option', 'select']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/**
 * The index just past a `{…}` that opens at `i`: nested braces and quoted strings are honoured.
 * @param {string} s @param {number} i
 */
function pastBraces(s, i) {
	let depth = 0;
	for (; i < s.length; i++) {
		const c = s[i];
		if (c === '{') depth++;
		else if (c === '}') {
			if (--depth === 0) return i + 1;
		} else if (c === '"' || c === "'" || c === '`') {
			// A quote closes on its own line, unless it is a template: an apostrophe in `{#if}` prose cannot run away.
			for (let j = i + 1; j < s.length; j++) {
				if (s[j] === '\\') j++;
				else if (s[j] === c) { i = j; break; }
				else if (s[j] === '\n' && c !== '`') break;
			}
		}
	}
	return s.length;
}

/**
 * The index just past a tag that opens at `i`, quotes and `{…}` values honoured.
 * @param {string} s @param {number} i
 */
function pastTag(s, i) {
	while (i < s.length) {
		const c = s[i];
		if (c === '>') return i + 1;
		if (c === '{') { i = pastBraces(s, i); continue; }
		if (c === '"' || c === "'") {
			const end = s.indexOf(c, i + 1);
			if (end < 0) return s.length;
			i = end + 1;
			continue;
		}
		i++;
	}
	return s.length;
}

/**
 * Wrap every run of Cyrillic in the text of `html` (HTML, or Svelte markup) in `<span lang="ru">`.
 * @param {string} html
 * @returns {string}
 */
export function markRussian(html) {
	let out = '';
	let i = 0;
	while (i < html.length) {
		const c = html[i];
		if (html.startsWith('<!--', i)) {
			const end = html.indexOf('-->', i);
			const j = end < 0 ? html.length : end + 3;
			out += html.slice(i, j);
			i = j;
		} else if (c === '{') {
			const j = pastBraces(html, i);
			out += html.slice(i, j);
			i = j;
		} else if (c === '<' && /[a-zA-Z/]/.test(html[i + 1] ?? '')) {
			let j = pastTag(html, i);
			const tag = html.slice(i, j);
			const name = /^<([\w:-]+)/.exec(tag)?.[1].toLowerCase();
			const closed = tag.endsWith('/>') || (name !== undefined && VOID.has(name));
			if (name && !closed && (LEFT_ALONE.has(name) || /\slang="ru"/.test(tag))) {
				// Skip to this element's own end tag, counting any of the same name inside it.
				const same = new RegExp(`<(/?)${name}(?=[\\s>/])[^>]*>`, 'gi');
				same.lastIndex = j;
				let depth = 1;
				for (let m = same.exec(html); m; m = same.exec(html)) {
					if (m[1]) depth--;
					else if (!m[0].endsWith('/>')) depth++;
					if (depth === 0) { j = same.lastIndex; break; }
				}
			}
			out += html.slice(i, j);
			i = j;
		} else {
			let j = i + 1;
			while (j < html.length && html[j] !== '<' && html[j] !== '{') j++;
			out += wrap(html.slice(i, j));
			i = j;
		}
	}
	return out;
}

/**
 * The preprocessor, for the files whose name `wanted` matches.
 * @param {RegExp} wanted
 * @returns {import('svelte/compiler').PreprocessorGroup}
 */
export function russianSpans(wanted) {
	return {
		name: 'russian-spans',
		markup: ({ content, filename }) => (filename && wanted.test(filename) ? { code: markRussian(content) } : undefined),
	};
}
