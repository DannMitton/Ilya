/**
 * THE CAPTURE LOG'S SWITCH (audit i-F10). VOICE writes what it does to the browser's console only where the address holds `?voicelog=1`.
 * The log names the microphone and prints every measurement, so a singer's console stays empty. The switch works in every build, because a
 * capture that fails is read on the singer's own device: `docs/memory/ENVIRONMENT.md` says which line to ask for.
 */
export function voiceLogOn(search: string = typeof location === 'undefined' ? '' : location.search): boolean {
	return new URLSearchParams(search).get('voicelog') === '1';
}
