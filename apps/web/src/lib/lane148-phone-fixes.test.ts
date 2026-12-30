/** Lane 148, the phone fixes for 2027a (Dann 2026-12-14): the source-level pins that the Playwright walk does not reach. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ilyaItalic, italicRuns } from './italics';
import { t } from './i18n';
import { TAB_NAME_KEY } from './destinations';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

describe('fix 10: the VOICE first screen', () => {
	it('sets the name in italics without touching the ratified words', () => {
		expect(ilyaItalic('Ilya peut utiliser… ce qu’Ilya mesure.')).toBe('*Ilya* peut utiliser… ce qu’*Ilya* mesure.');
		expect(ilyaItalic('*Ilya* already')).toBe('*Ilya* already');
		expect(ilyaItalic('Ilyas')).toBe('Ilyas');
		for (const lang of ['en', 'fr'] as const)
			expect(italicRuns(ilyaItalic(t('calib.welcome.lede', lang))).filter((r) => r.title).map((r) => r.text)).toEqual(['Ilya', 'Ilya', 'Ilya', 'Ilya']); // A1 adds two sentences that name Ilya; lane 173 adds one more
	});
	it('the choice comes before Begin on every screen: the touch-only order rule is gone', () => {
		expect(read('./voice/VoiceTypeFirst.svelte')).not.toMatch(/order:\s*1/);
		const w = read('./voice/CalibrationWizard.svelte');
		expect(w.indexOf('<VoiceTypeFirst')).toBeLessThan(w.indexOf("T('calib.welcome.beginButton')"));
	});
});

describe('fix 2: the pull names the tab it returns to', () => {
	it('with the existing words, in both languages', () => {
		expect(read('./components/Drawer/DrawerPull.svelte')).toContain("t(TAB_NAME_KEY[activeTab] ?? 'drawer.paper', language)");
		expect(Object.values(TAB_NAME_KEY).map((k) => t(k, 'fr'))).toEqual(['Texte', 'Chant', 'Remarques', 'Guide', 'Leçons']);
	});
	it('the reading view is READING VIEW, with the ruled phone notice', () => {
		expect(t('aid.label', 'en')).toBe('Reading view');
		expect(t('aid.label', 'fr')).toBe('Vue de lecture');
		expect(t('aid.phoneNotice', 'en')).toBe('or turn your phone sideways');
		expect(t('aid.phoneNotice', 'fr')).toBe('ou tournez votre téléphone à l’horizontale');
	});
});

describe('fix 4: the empty INSIGHTS page', () => {
	it('carries the ruled line and button', () => {
		expect(t('insights.silence.begins', 'en')).toBe('INSIGHTS begins with your voice. In VOICE, sample your seven core vowels in vocal fry or choose a voice type, and this page shows how the piece sits in it.');
		expect(t('insights.silence.begins', 'fr')).toBe('Les REMARQUES commencent par votre voix. Dans VOIX, échantillonnez vos sept voyelles de base en friture vocale ou choisissez un type de voix, et cette page montre comment la pièce s’y place.');
		expect(t('insights.silence.openVoice', 'en')).toBe('Open VOICE');
		expect(t('insights.silence.openVoice', 'fr')).toBe('Ouvrir VOIX');
	});
});

describe('fix 8: the GUIDE line on saving a PDF', () => {
	it('is in the print entry, in both languages, word for word', () => {
		const g = read('./components/Reading/GuideContent.svelte');
		expect(g).toContain('To keep a PDF on your phone, tap PRINT. On iPhone, tap the share button in the print options, then Save to Files. On Android, choose Save as PDF as the printer.');
		expect(g).toContain('Pour garder un PDF sur votre téléphone, appuyez sur IMPRIMER. Sur iPhone, appuyez sur le bouton de partage dans les options d’impression, puis Enregistrer dans Fichiers. Sur Android, choisissez Enregistrer au format PDF comme imprimante.');
	});
});

describe('fix 6: hit areas of 44 px', () => {
	it('the tabs, LEARN, GUIDE, and the language pill carry an invisible 44 px box', () => {
		for (const f of ['./components/DeskHead.svelte', './components/HeaderBar.svelte']) expect(read(f)).toContain('top: calc(50% - 22px);');
	});
});
