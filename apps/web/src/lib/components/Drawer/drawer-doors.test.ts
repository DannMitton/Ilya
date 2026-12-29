import { beforeEach, describe, expect, it } from 'vitest';
import type { VoiceSeam } from '$lib/voice/seam';
import { DrawerDoors } from './drawer-doors.svelte';
import { BAND_IDS, STATION_IDS } from './sections.svelte';

let log: string[];
let doors: DrawerDoors;
const aVoice = { voices: [{ id: 'v', name: 'Dann' }] } as unknown as VoiceSeam;

beforeEach(() => {
	log = [];
	doors = new DrawerDoors({ raise: () => void log.push('raise'), reveal: (id) => void log.push(id) });
});

describe('the doors into the drawer', () => {
	it('opens the recording screen for a saved voice, and tells two equal requests apart', () => {
		doors.seam = aVoice;
		doors.voice('record');
		expect(doors.calibrating).toBe(true);
		expect(doors.request).toEqual({ phase: 'record', n: 1, fromRest: true });
		doors.voice('record');
		expect(doors.request).toEqual({ phase: 'record', n: 2, fromRest: false });
	});

	it('opens the VOICE pane where no voice is saved', () => {
		doors.voice('record');
		expect(doors.calibrating).toBe(false);
		expect(log).toEqual(['raise', BAND_IDS.scoreMarkup]);
	});

	it('opens VOICE’s opening with no voice saved, and leaves a recording screen that is already up alone', () => {
		doors.opening();
		expect(doors.calibrating).toBe(true);
		expect(doors.request).toEqual({ phase: 'opening', n: 1, fromRest: true });
		doors.opening();
		expect(doors.request?.n).toBe(1);
	});

	it('scrolls to a band’s head', () => {
		doors.input();
		expect(log).toEqual(['raise', BAND_IDS.input]);
		expect([doors.scrollTarget, doors.scrollRequest]).toEqual([`[data-band-head="${BAND_IDS.input}"]`, 1]);
	});

	it('follows a link only after the recording screen has closed, and once', () => {
		doors.seam = aVoice;
		doors.voice('summary');
		log = [];
		doors.station('describe', 'range');
		expect(log).toEqual([]);
		expect(doors.request?.phase).toBe('leave');
		doors.left();
		expect(doors.calibrating).toBe(false);
		expect(log).toEqual(['raise', BAND_IDS.scoreMarkup, STATION_IDS.describeVoice]);
		expect(doors.scrollTarget).toBe('[data-describe="range"]');
		doors.left();
		expect(log).toHaveLength(3);
	});

	it('opens the passaggio fields', () => {
		doors.seam = aVoice;
		doors.station('describe', 'passaggi');
		expect(doors.scrollTarget).toBe('[data-describe="passaggi"]');
	});

	it('stops at the VOICE band where there is no voice to describe', () => {
		doors.station('insights');
		expect(log).toEqual(['raise', BAND_IDS.scoreMarkup]);
		expect(doors.scrollRequest).toBe(0);
	});
});
