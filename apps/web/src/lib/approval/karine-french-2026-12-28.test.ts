/**
 * Karine St-Pierre's French, adopted under Dann's word of 2026-12-28 23:29 UTC. Karine is a francophone voice teacher.
 * A song is « une pièce »; « chant » is singing, and CHANT is the tab. The room is « autour de vous ».
 * A singer presses a button (« appuyez sur »); « touchez » stays for a note, a word, or a mark on the page.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stringKeys, t } from '../i18n';

const guideFrench = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8').split('{:else}')[0];

describe('Karine St-Pierre’s French', () => {
	it.each([
		['welcome.caution', 'Vérifiez toujours les informations auprès de votre professeure, de votre professeur ou de votre coach.'],
		['meta.title', 'Air ou titre de la pièce'],
		['songs.new', 'Nouvelle pièce'],
		['songs.count.one', '1 pièce'],
		['collide.take', 'Prendre celle de ce fichier'],
		['collide.mine', 'Conserver la mienne']
	])('%s', (key, fr) => {
		expect(t(key, 'fr')).toBe(fr);
	});

	// `(?!\p{L})` and not `\b`: JavaScript counts the « é » of « chanté » as the end of a word.
	const SONG = /(?<!\p{L})(?:un|ce|cet|votre|nouveau|autre|chaque|vos|ces|les|autres|plusieurs|quel) chants?(?!\p{L})/giu;

	it('no line the app shows calls a song « un chant »', () => {
		// « votre chant » in INSIGHTS and in VOICE's questions is the person's singing.
		const singing = ['insights.verdict.highLine', 'insights.r2.vowels.ring', 'insights.event.sopranoMiddle', 'insights.event.belowSecondo', 'insights.event.contraltoChange', 'voiceIntake.softHigh.stem'];
		const left = stringKeys().filter((k) => !singing.includes(k) && (t(k, 'fr').match(SONG) ?? []).some((m) => !m.endsWith('CHANT')));
		expect(left).toEqual([]);
	});

	it('the GUIDE’s two buttons for a score Ilya knows (Dann, 2026-12-29 00:01 UTC)', () => {
		expect(guideFrench.replace(/<[^>]*>/g, '')).toContain('Choisissez Ouvrir l’autre pièce pour retrouver le travail qu’elle contient déjà, ou Recommencer ici pour créer la nouvelle pièce à partir du fichier.');
	});

	it('nor does the French GUIDE', () => {
		expect(guideFrench).toContain('Que fait');
		expect((guideFrench.match(SONG) ?? []).filter((m) => !m.endsWith('CHANT'))).toEqual([]);
	});
});
