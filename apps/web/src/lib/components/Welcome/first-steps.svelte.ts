/**
 * THE TRIAL as the page holds it (`voice/trial/short-path.ts`): when the first-steps sheet opens, and where its three ways in go. With no `?trial=vowels` in the
 * address, `on` is false, the sheet never opens, and the bar keeps its released behaviour.
 */
import type { TabId } from '$lib/destinations';
import { inputViews } from '$lib/text/input-views.svelte';
import { ringNext } from '$lib/voice/trial/first-ring';
import { shortPathOn } from '$lib/voice/trial/short-path';
import { hasSeenWelcome } from '$lib/welcome-seen';

const SEEN_KEY = 'ilya:trial:firstSheetSeen';
export type FirstPlace = 'text' | 'score' | 'voice';

/** The sheet's name, for a screen reader: on the sheet, and on *Ilya*'s name in the bar, which opens it. */
export const sheetName = (language: 'en' | 'fr'): string => (language === 'fr' ? 'Ilya\u00a0: ce que vous pouvez faire' : 'Ilya: what you can do');

export interface FirstStepsPage {
	songCount: () => number;
	inStudio: () => boolean;
	goToTab: (tab: TabId, then?: () => void) => void;
	openInput: () => void;
	openVoice: () => void;
}

export class FirstSteps {
	readonly on = shortPathOn();
	open = $state(false);
	#page: FirstStepsPage;
	constructor(page: FirstStepsPage) {
		this.#page = page;
	}
	show = (): void => void (this.open = true);
	close = (): void => void (this.open = false);
	/** By itself once, after the welcome sheet, for a singer with no song. */
	offer = (): void => {
		if (!this.on) return;
		try {
			if (!hasSeenWelcome(() => localStorage) || this.#page.songCount() > 0 || localStorage.getItem(SEEN_KEY)) return;
			localStorage.setItem(SEEN_KEY, '1');
		} catch {
			return; // this browser keeps no storage: the name in the bar still opens it
		}
		this.show();
	};
	voice = (): void => (this.#page.inStudio() ? this.#page.openVoice() : this.#page.goToTab('text', this.#page.openVoice));
	go = (place: FirstPlace): void => {
		ringNext(place);
		if (place === 'voice') this.voice();
		else {
			// INPUT takes both. It asks for the one the singer chose, beside the page they came for.
			this.#page.goToTab(place === 'score' ? 'markup' : 'text', () => {
				inputViews.askForScore(place === 'score');
				this.#page.openInput();
			});
		}
	};
	label = (language: 'en' | 'fr'): string | undefined => (this.on ? sheetName(language) : undefined);
}
