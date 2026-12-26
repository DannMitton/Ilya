/** The word the singer tapped, whose card ANALYSIS shows. */
import { wordKey } from '$lib/text-diff';
import type { LineData, WordStackData } from '$lib/types';

export class ChosenWord {
	word = $state<WordStackData | null>(null);

	/** The key its marks and glosses are stored under, or null with no word chosen. */
	get key(): string | null {
		return this.word && wordKey(this.word.lineIndex, this.word.wordIndex);
	}

	/** The words were made again: the one at the same place takes over, where there is one. */
	reread(lines: readonly LineData[]): void {
		const now = this.word && lines[this.word.lineIndex]?.words?.[this.word.wordIndex];
		if (now) this.word = now;
	}
}
