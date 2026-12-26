/** What the GUIDE's and LEARN's outlines share: the shape of a section, and what the table of contents asks of the tree. */
import { t, type Language } from './i18n';

export interface OutlineNode {
	id: string;
	/** An i18n label key; or, instead, `en` and `fr`. */
	key?: string;
	en?: string;
	fr?: string;
	children?: readonly OutlineNode[];
	/** Drawn as the document's title, at the top of its list. */
	title?: boolean;
	/** A section with nothing under it, set in line with the ones that have a chevron. */
	indented?: boolean;
}

/** The label the table of contents shows for a section. */
export function outlineLabel(node: OutlineNode, language: Language): string {
	if (node.key) return t(node.key, language);
	return (language === 'fr' ? node.fr : node.en) ?? '';
}

/** Every section, depth first, in page order. */
export function outlineNodes<N extends OutlineNode>(nodes: readonly N[]): N[] {
	return nodes.flatMap((n) => [n, ...outlineNodes((n.children ?? []) as readonly N[])]);
}

/** Answers, for one outline, which sections hold an id: outermost first, and [] for a top-level section or an id the outline does not have. */
export function outlineParents(outline: readonly OutlineNode[]): (id: string) => readonly string[] {
	const parents = new Map<string, readonly string[]>();
	const walk = (nodes: readonly OutlineNode[], above: readonly string[]) => {
		for (const n of nodes) {
			parents.set(n.id, above);
			if (n.children) walk(n.children, [...above, n.id]);
		}
	};
	walk(outline, []);
	return (id) => parents.get(id) ?? [];
}

/** The ids whose sections fold open and shut. */
export function foldingIds(outline: readonly OutlineNode[]): ReadonlySet<string> {
	return new Set(outlineNodes(outline).filter((n) => n.children?.length).map((n) => n.id));
}
