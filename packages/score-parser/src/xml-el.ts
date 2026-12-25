/**
 * The part of the DOM that the MusicXML readers use, and the four ways they walk it.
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
