/**
 * The ways into the drawer from elsewhere on the page: a link in a sentence, a tapped word, the VOICE pane's own doors.
 *
 * The recording screen can cover the whole drawer. It never opens by itself on a visit, so whether it is up is not remembered. A link
 * pressed while it is up asks it to close first, and is followed once it has (`leave`), so a take in progress is put away properly.
 */
import type { OpenKind, VoiceRequest, VoiceSeam } from '$lib/voice/seam';
import { BAND_IDS, STATION_IDS } from './sections.svelte';

export interface DoorsPage {
	/** On a phone, brings the drawer up. */
	raise(): void;
	/** Opens a band or station. */
	reveal(id: string): void;
}

export class DrawerDoors {
	/** Whether the recording screen covers the drawer. */
	calibrating = $state(false);
	/** What the page last asked of the recording screen. `n` tells two equal requests apart. */
	request = $state<VoiceRequest | null>(null);
	/** What the recording screen publishes of the saved voices. Raw, because it holds commands. */
	seam = $state.raw<VoiceSeam | undefined>(undefined);
	/** What the drawer scrolls to, as a selector, or '' for the chosen word's card. Each `scrollRequest` asks once. */
	scrollTarget = $state('');
	scrollRequest = $state(0);
	#afterLeave: (() => void) | null = null;
	#page: DoorsPage;

	constructor(page: DoorsPage) {
		this.#page = page;
	}

	get hasVoice(): boolean {
		return !!this.seam?.voices.length;
	}

	scrollTo(target: string): void {
		this.scrollTarget = target;
		this.scrollRequest += 1;
	}

	#ask(phase: VoiceRequest['phase'], fromRest: boolean): void {
		this.request = { phase, n: (this.request?.n ?? 0) + 1, fromRest };
	}

	/** The VOICE pane's doors. With no voice saved the recording screen has nothing to show, so the pane opens onto its first form. */
	voice = (kind: OpenKind): void => {
		this.#page.raise();
		if (!this.hasVoice) return this.#page.reveal(BAND_IDS.scoreMarkup);
		this.#ask(kind, !this.calibrating);
		this.calibrating = true;
	};

	/** VOICE's opening. It needs no voice saved: the singer's turn makes one. Over the recording screen it changes nothing. */
	opening = (): void => {
		this.#page.raise();
		if (this.calibrating) return;
		this.#ask('opening', true);
		this.calibrating = true;
	};

	/** The recording screen is put away, as ← Back does. */
	exit = (): void => {
		this.calibrating = false;
	};

	/** The recording screen has closed because it was asked to: the link that asked is followed. */
	left = (): void => {
		this.exit();
		const follow = this.#afterLeave;
		this.#afterLeave = null;
		follow?.();
	};

	#whenLeft(follow: () => void): void {
		if (!this.calibrating) return follow();
		this.#afterLeave = follow;
		this.#ask('leave', false);
	}

	/** A band's head. It leaves the recording screen, also for VOICE: a page that asks for a voice means the pane, where one is described or recorded. */
	band(id: string): void {
		this.#whenLeft(() => {
			this.#page.raise();
			this.#page.reveal(id);
			this.scrollTo(`[data-band-head="${id}"]`);
		});
	}

	input = (): void => this.band(BAND_IDS.input);
	voiceBand = (): void => this.band(BAND_IDS.scoreMarkup);

	/** One of VOICE's two stations, or the fields for the range or the passaggi in the first. A link scrolls the drawer to what it opens (Dann 2026-11-16). */
	station(which: 'describe' | 'insights', at?: 'range' | 'passaggi'): void {
		this.#whenLeft(() => {
			this.#page.raise();
			this.#page.reveal(BAND_IDS.scoreMarkup);
			if (!this.hasVoice) return;
			const id = which === 'describe' ? STATION_IDS.describeVoice : STATION_IDS.insightsShares;
			this.#page.reveal(id);
			this.scrollTo(at ? `[data-describe="${at}"]` : `[data-station="${id}"]`);
		});
	}
}
