/** The fourth line as the page holds it: the prepared translations once they arrive, and whether the singer shows them. */
import { recall, remember, TRANSLATIONS_KEY } from '$lib/device-store';
import type { Language } from '$lib/i18n';
import type { LineData } from '$lib/types';
import { withTranslations, type FourthLines } from './fourth-line';

export class FourthLine {
	/** On from the start (Dann 2026-12-28): "we will default to fourth line on, and the user can opt to toggle it off at will". */
	shown = $state(true);
	#prepared = $state.raw<FourthLines | null>(null);

	constructor(arriving: Promise<FourthLines | null>) {
		void arriving.then((prepared) => (this.#prepared = prepared));
	}

	/** The singer's choice, kept on this device. */
	readonly show = (value: boolean): void => {
		this.shown = value;
		remember(TRANSLATIONS_KEY, JSON.stringify(value));
	};

	/** What this device keeps: read at the start, and again after an import brings it. */
	restore(): void {
		const kept = recall(TRANSLATIONS_KEY);
		if (kept === 'true' || kept === 'false') this.shown = kept === 'true';
	}

	/** The lines as TEXT prints them. They carry their translations whether or not the singer shows them, so no word moves when the switch does. */
	print(lines: LineData[], language: Language, knownPoem: string | undefined): LineData[] {
		return withTranslations(lines, this.#prepared, language, knownPoem);
	}
}
