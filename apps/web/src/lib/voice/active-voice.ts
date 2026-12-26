/** The voice the drawer is working on, as VOICE publishes it whenever anything about it changes. MELODY, INSIGHTS, and the drawer's lines read it; only VOICE writes. */
import type { IntakeAnswers } from '@ilya/score-parser';
import type { CalibratedFormant, VoiceCharacteristics, Vowel } from './engine/types';
import type { VoiceTypeChoice } from './profileStore';

export interface ActiveVoice {
	formants: Partial<Record<Vowel, CalibratedFormant>>;
	/** Missing only before the first voice is named. */
	name?: string;
	characteristics?: VoiceCharacteristics;
	/** The date INSIGHTS prints, ISO 8601: when the voice was recorded, else when it last changed. */
	updatedAt?: string;
	/** What the singer said of their voice, for INSIGHTS' comments. */
	intake?: IntakeAnswers;
	/** The voice type the singer chose, which INSIGHTS prints after the name. */
	type?: VoiceTypeChoice;
}

export const NO_VOICE: ActiveVoice = { formants: {} };
