/**
 * The ё ↔ е toggle on a word's typed spelling: swaps е and ё (either case) at the given positions, counted over the
 * letters of the word with punctuation and dashes skipped (the `cleanWord` index, as the singer's toggles are keyed).
 * Moved out of `pipeline.ts`, unchanged, to pay for the rhyme reading's lines there (`pipeline.ts` is at its ceiling).
 */
export function swapYoAt(cyrillic: string, cleanIndices: readonly number[]): string {
	const chars = Array.from(cyrillic);
	let cleanIdx = 0;
	for (let ci = 0; ci < chars.length; ci++) {
		const isPunct = /[.,!?;:"""''–—\-‐‑«»\u2026()\u201C\u201D\u201E\u2018\u2019]/.test(chars[ci]);
		if (isPunct) continue;
		if (cleanIndices.includes(cleanIdx)) {
			switch (chars[ci]) {
				case 'е': chars[ci] = 'ё'; break;
				case 'ё': chars[ci] = 'е'; break;
				case 'Е': chars[ci] = 'Ё'; break;
				case 'Ё': chars[ci] = 'Е'; break;
			}
		}
		cleanIdx++;
	}
	return chars.join('');
}

/**
 * The singer's ⟨ё⟩ marks on one word. A mark that says which letter it chose (`to`, written since lane 186) sets that
 * letter, whatever Ilya now prints. An older mark only says "switched". On a «все» Ilya has since begun to read as всё
 * (`restoredVse`), it was made on the printed е, so the singer had chosen ё: the word stays всё.
 */
export function applyYoToggles(cyrillic: string, toggles: ReadonlyMap<number, 'е' | 'ё' | undefined>, restoredVse = false): string {
	const letters = Array.from(cyrillic);
	const swapped = Array.from(swapYoAt(cyrillic, [...toggles.keys()]));
	const changed = letters.flatMap((c, i) => (c === swapped[i] ? [] : [i]));
	const wants = [...toggles].sort((a, b) => a[0] - b[0]).map(([, to]) => to ?? (restoredVse ? 'ё' : undefined));
	changed.forEach((at, k) => {
		const to = changed.length === wants.length ? wants[k] : undefined;
		if (to && letters[at].toLowerCase() === to) swapped[at] = letters[at];
	});
	return swapped.join('');
}
