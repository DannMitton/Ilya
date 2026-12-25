/**
 * The part of the DOM that the MusicXML readers use, and the ways they walk it.
 * A browser element and the tests' small DOM both fit it.
 */
export interface XmlEl {
	readonly tagName: string;
	getAttribute(name: string): string | null;
	getElementsByTagName(name: string): ArrayLike<XmlEl>;
	readonly children: ArrayLike<XmlEl>;
	readonly textContent: string | null;
}

export const kids = (el: XmlEl): XmlEl[] => Array.from(el.children);
export const directChildren = (el: XmlEl, tag: string): XmlEl[] => kids(el).filter((c) => c.tagName === tag);
export const firstChild = (el: XmlEl, tag: string): XmlEl | undefined => kids(el).find((c) => c.tagName === tag);
export const textOf = (el: XmlEl | undefined): string => (el?.textContent ?? '').trim();
export const childText = (el: XmlEl, tag: string): string => textOf(firstChild(el, tag));
export const descendants = (el: XmlEl, tag: string): XmlEl[] => Array.from(el.getElementsByTagName(tag));
export const firstDesc = (el: XmlEl, tag: string): XmlEl | undefined => descendants(el, tag)[0];

/** A whole number above nought, or undefined where the text holds none. */
export function positiveInt(text: string | null): number | undefined {
	const n = parseInt(text || '', 10);
	return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** A whole number in an attribute, or undefined where it is absent or not a number. */
export function intAttr(el: XmlEl, name: string): number | undefined {
	const v = el.getAttribute(name);
	if (v === null) return undefined;
	const n = parseInt(v, 10);
	return Number.isFinite(n) ? n : undefined;
}
