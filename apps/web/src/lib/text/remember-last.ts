/**
 * A function of one text that remembers the last few texts it was asked about. On a keystroke, several parts of the app read the same LYRICS and
 * the same POEM, and only one of the two has changed. The answer is shared, so nobody may change it.
 */
export function rememberLast<T>(make: (text: string) => T, keep: number): (text: string) => T {
	let held: [string, T][] = [];
	return (text) => {
		const hit = held.find(([known]) => known === text);
		if (hit) return hit[1];
		const made = make(text);
		held = [[text, made] as [string, T], ...held].slice(0, keep);
		return made;
	};
}
