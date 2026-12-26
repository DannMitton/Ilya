/**
 * The key at bar 1 of a song that opens with the piano alone (the fifty-song trial, 2026-12-26).
 *
 * Where an engraver leaves the voice's staff out of the first systems, homr-web writes bars of rest for the voice, with
 * no key and no clef, and the first key it states is in the bar where the voice's staff appears. MusicXML reads a part
 * with no key as one with no sharps or flats, so the KEY row said "no sharps or flats", the first bars drew no
 * signature, and a transposed page was reckoned from a key the song does not have. Six of 41 scans: Tchaikovsky op. 38
 * nos. 1, 2, 4, and 6 among them.
 *
 * So the voice's own first key counts from bar 1, and its first clef with it. The piano's staves print a key there too,
 * and are not asked: where they agree with the voice they add nothing, and where they don't, a misread signature looks
 * the same as a change of key in the prelude. Taken for a change, a misreading would name the wrong key for the whole
 * song. Passed over, a real change costs one signature, over bars in which the voice rests.
 *
 * A voice staff that is printed from bar 1 states its clef there (and its key, even with no sharps or flats), so a
 * first key after a clef is a change of key and stays where it is. Pure.
 */
import { childElements, inner, whole } from './score-xml';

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

/** The voice's bars with the key stated from bar 1, where the song opens with the piano alone; else the bars as they are. */
export function keyFromBarOne(voice: readonly string[]): string[] {
	const out = [...voice];
	const entry = voice.findIndex((m) => stated(m, 'key') !== null);
	if (entry < 1) return out;
	if (voice.slice(0, entry).some((m) => /<pitch[\s>]/.test(m) || stated(m, 'clef') !== null)) return out;
	const key = stated(voice[entry], 'key') as string;
	const clef = stated(voice[entry], 'clef');
	out[entry] = without(out[entry], key);
	if (clef) out[entry] = without(out[entry], clef);
	out[0] = withStated(out[0], key + (clef ?? ''));
	return out;
}
