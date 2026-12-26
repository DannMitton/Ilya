import type { GraceNote } from '@ilya/score-parser';

/** The grace notes that lean on one note: those before it, and the after-graces, each in the order given. */
export interface GraceSides {
	before: GraceNote[];
	after: GraceNote[];
}

/** Grace notes gathered by the note each leans on. */
export function gracesByPrincipal(graces: readonly GraceNote[] | undefined): Map<string, GraceSides> {
	const out = new Map<string, GraceSides>();
	for (const g of graces ?? []) {
		const sides = out.get(g.principalId) ?? { before: [], after: [] };
		(g.after ? sides.after : sides.before).push(g);
		out.set(g.principalId, sides);
	}
	return out;
}
