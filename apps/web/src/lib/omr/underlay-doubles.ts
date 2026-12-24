/**
 * Takes out a letter the reader wrote twice for one shape (lane 188, 2026-12-24).
 *
 * The left half of «ы» is a soft sign, and at some sizes the reader writes both: «раздольньых» for «раздольных». A large capital is
 * read as its small letter and again as itself: «мМного» for «Много».
 *
 * WHAT IT CHECKS. The spelling alone, and only where it cannot be Russian in either orthography: a soft or a hard sign is never followed by «ы», and a
 * word never opens with a small letter and then the same letter as a capital. Nothing else is touched, so no printed word can change.
 *
 * Pure.
 */
import type { Token } from './underlay-seat';

/** The places in `chars` of the letters written twice. */
function doubled(chars: readonly string[]): Set<number> {
	const out = new Set<number>();
	const first = chars.findIndex((c) => /\p{L}/u.test(c));
	chars.forEach((c, i) => {
		const next = chars[i + 1];
		if (next === undefined) return;
		if (/[ьъ]/iu.test(c) && /ы/iu.test(next)) out.add(i);
		else if (i === first && c !== next && c.toUpperCase() === next) out.add(i);
	});
	return out;
}

/** The token without the letters written twice; the token itself where there are none. */
export function dropDoubles(token: Token): Token {
	const chars = [...token.text];
	const twice = doubled(chars);
	if (twice.size === 0) return token;
	const text = chars.filter((_, i) => !twice.has(i)).join('');
	if (!token.syms) return { ...token, text };
	const gone = doubled(token.syms.map((s) => s.c));
	return { ...token, text, syms: token.syms.filter((_, i) => !gone.has(i)) };
}
