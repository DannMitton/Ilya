/**
 * The key at bar 1 of a song that opens with the piano alone (the fifty-song trial, 2026-12-26).
 *
 * Where an engraver leaves the voice's staff out of the first systems, homr-web writes bars of rest for the voice, with
 * no key and no clef, and the first key it states is in the bar where the voice's staff appears. MusicXML reads a part
 * with no key as one with no sharps or flats, so the KEY row said "no sharps or flats", the first bars drew no
 * signature, and a transposed page was reckoned from a key the song does not have. Six of 41 scans: Tchaikovsky op. 38
 * nos. 1, 2, 4, and 6 among them.
 *
 * The page does print the key there, on the piano's staves. So the voice takes the piano's key from bar 1, with any
 * change the piano shows before the voice's staff appears, as long as the two agree where it does. Where they
 * disagree, or no piano was read, the voice's own first key counts from bar 1. The voice's first clef comes with it.
 *
 * A voice staff that is printed from bar 1 states its clef there (and its key, even with no sharps or flats), so a
 * first key after a clef is a change of key and stays where it is. Pure.
 */
import { childElements, inner, squash, whole } from './score-xml';

/** The first child of that name in a bar's `<attributes>`, whole, or null. */
function stated(measure: string, name: 'key' | 'clef'): string | null {
	const bar = childElements(measure)[0];
	if (!bar) return null;
	const body = inner(measure, bar);
	for (const a of childElements(body)) {
		if (a.name !== 'attributes') continue;
		const attributes = inner(body, a);
		const found = childElements(attributes).find((c) => c.name === name);
		if (found) return whole(attributes, found);
	}
	return null;
}

/** The key as MusicXML means it: its sharps or flats, its mode, and nothing of how it was written. */
const meaning = (key: string | null): string | null => key && squash(key.replace(/^<key\b[^>]*>|<\/key>$/g, ''));

/** The bar without the first statement of `element`, and without the `<attributes>` that leaves empty. */
const without = (measure: string, element: string): string => measure.replace(element, () => '').replace(/<attributes>\s*<\/attributes>/, '');

/** The bar with these elements stated after its opening `<attributes>`, in one `<attributes>` of their own. */
function withStated(measure: string, elements: string): string {
	const bar = childElements(measure)[0];
	const body = inner(measure, bar);
	const next = childElements(body).find((c) => c.name !== 'attributes');
	const at = bar.innerStart + (next ? next.start : body.length);
	return `${measure.slice(0, at)}<attributes>${elements}</attributes>${measure.slice(at)}`;
}

/**
 * The voice's bars with the key stated from bar 1, where the song opens with the piano alone; else the bars as they are.
 * `piano` holds the piano's bars, one for one with the voice's, null where no piano was read.
 */
export function keyFromBarOne(voice: readonly string[], piano: readonly (string | null)[]): string[] {
	const out = [...voice];
	const entry = voice.findIndex((m) => stated(m, 'key') !== null);
	if (entry < 1) return out;
	if (voice.slice(0, entry).some((m) => /<pitch[\s>]/.test(m) || stated(m, 'clef') !== null)) return out;
	const key = stated(voice[entry], 'key') as string;
	const clef = stated(voice[entry], 'clef');

	/** The piano's changes of key up to the bar where the voice's staff appears. */
	const changes: { bar: number; key: string }[] = [];
	for (let bar = 0; bar <= entry; bar++) {
		const its = stated(piano[bar] ?? '', 'key');
		if (its !== null && meaning(its) !== meaning(changes.at(-1)?.key ?? null)) changes.push({ bar, key: its });
	}
	const agree = changes[0]?.bar === 0 && meaning(changes.at(-1)?.key ?? null) === meaning(key);

	out[entry] = without(out[entry], key);
	if (clef) out[entry] = without(out[entry], clef);
	for (const c of agree ? changes : [{ bar: 0, key }]) out[c.bar] = withStated(out[c.bar], c.key + (c.bar === 0 ? (clef ?? '') : ''));
	return out;
}
