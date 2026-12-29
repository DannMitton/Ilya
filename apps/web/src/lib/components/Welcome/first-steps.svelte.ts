/** The first page as the page holds it: when it opens, and where its three ways in go. */
import type { TabId } from '$lib/destinations';
import { inputViews } from '$lib/text/input-views.svelte';
import { hasSeenWelcome } from '$lib/welcome-seen';
import { ringNext } from './first-ring';

export const FIRST_PAGE_SEEN_KEY = 'ilya:firstPageSeen';
export type FirstPlace = 'text' | 'score' | 'voice';

export interface FirstStepsPage {
	songCount: () => number;
	inStudio: () => boolean;
	goToTab: (tab: TabId, then?: () => void) => void;
	openInput: () => void;
	openVoice: () => void;
}

export class FirstSteps {
	open = $state(false);
	#page: FirstStepsPage;
	constructor(page: FirstStepsPage) {
		this.#page = page;
	}
	show = (): void => void (this.open = true);
	close = (): void => void (this.open = false);
	/** By itself once, after the welcome sheet, for a singer with no song. */
	offer = (): void => {
		try {
			if (!hasSeenWelcome(() => localStorage) || this.#page.songCount() > 0 || localStorage.getItem(FIRST_PAGE_SEEN_KEY)) return;
			localStorage.setItem(FIRST_PAGE_SEEN_KEY, '1');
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
			// INPUT takes a text and a score. It asks for the one the singer chose, beside the page they came for.
			this.#page.goToTab(place === 'score' ? 'markup' : 'text', () => {
				inputViews.wantsScore = place === 'score';
				this.#page.openInput();
			});
		}
	};
}
