/**
 * The one registry of the works Ilya cites (brief
 * `docs/sessions/brief-code-guide-sources_r1_2026-09-27.md`; Dann 2026-09-27
 * 00:58, "I want unassailable citation"). Insights' comments
 * (`insights/comment-sources.ts`), and the Guide's Sources section
 * (`GuideSources.svelte`) read it, so no copy is typed by hand twice.
 *
 * EVERY VALUE HERE WAS READ, NEVER SUPPLIED. A "Read from" comment names where, so no file path ships to a browser. A field
 * nobody read is `null` and prints nothing. The Insights works were read from
 * the extraction records (N.168, 2026-09-25); the others from the places the
 * app already cites them. Titles stay in English in both languages.
 *
 * A work the app cites without enough to reference it (no title) is not here:
 * it is on `OWED`, so the registry test can tell a known gap from a new one.
 */
import type { Run } from './italics';
import type { Language } from '$lib/i18n';

/** The Guide's three groups (ratified 2026-09-27 01:02). */
export type SourceGroup = 'diction' | 'voice' | 'texts';
export const SOURCE_GROUPS: readonly SourceGroup[] = ['diction', 'voice', 'texts'];

export interface Work {
	key: string;
	/** Surname, as the short citation prints it. */
	author: string;
	/** As the full reference prints it: surname first. */
	authorFull: string;
	/** Cut at the colon, as `draft-three-comments_r2` §0 fixes them. */
	shortTitle: string;
	fullTitle: string;
	/** Null where the title page prints none: cited "n.d.", « s. d. ». */
	year: number | null;
	edition: string | null;
	place: string | null;
	publisher: string | null;
	/** A reprint or reissue note, as the source record gives it. */
	printing: string | null;
	isbn: string | null;
	/** A thesis's degree, "D.M.A.", printed before its university (`publisher`). */
	degree: string | null;
	/** An article's journal and its volume and issue as printed; the title then sits in quotation marks. */
	container: { title: string; volume: string; pages?: string } | null;
	url: string | null;
	/** What the work does for Ilya: the Guide's Sources groups it by this. */
	group: SourceGroup;
}

export const WORKS: Record<string, Work> = {
	grayson2012: {
		key: 'grayson2012',
		author: 'Grayson',
		authorFull: 'Grayson, Craig M.',
		shortTitle: 'Russian Lyric Diction',
		fullTitle: 'Russian Lyric Diction: A Practical Guide with Introduction and Annotations and a Bibliography with Annotations on Selected Sources',
		year: 2012,
		edition: null,
		place: null,
		publisher: 'University of Washington',
		printing: null,
		isbn: null,
		degree: 'D.M.A.',
		container: null,
		url: null,
		group: 'diction',
		// Read from: `NOTICES.md` and `README.md`, which agree
	},
	yanushevskaya2015: {
		key: 'yanushevskaya2015',
		author: 'Yanushevskaya and Bunčić',
		authorFull: 'Yanushevskaya, Irena, and Daniel Bunčić',
		shortTitle: 'Russian',
		fullTitle: 'Russian',
		year: 2015,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of the International Phonetic Association', volume: '45/2' },
		url: null,
		group: 'diction',
		// Read from: `LearnContent.svelte`, Unit 1 sources
	},
	montgomery2021: {
		key: 'montgomery2021',
		author: 'Montgomery',
		authorFull: 'Montgomery, Cheri',
		shortTitle: 'Russian Lyric Diction Workbook',
		fullTitle: 'Russian Lyric Diction Workbook',
		year: 2021,
		edition: null,
		place: null,
		publisher: 'STM',
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'diction',
		// Read from: `LearnContent.svelte`
	},
	challis2006: {
		key: 'challis2006',
		author: 'Challis',
		authorFull: 'Challis, Natalia',
		shortTitle: 'The Singer’s Rachmaninoff',
		fullTitle: 'The Singer’s Rachmaninoff',
		year: 2006,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'diction',
		// Read from: `LearnContent.svelte`
	},
	mitton2020: {
		key: 'mitton2020',
		author: 'Mitton',
		authorFull: 'Mitton, Daniel A.',
		shortTitle: 'Sung Russian for the Low Male Voice Classical Singer',
		fullTitle: 'Sung Russian for the Low Male Voice Classical Singer: The Latent Pedagogical Value of Sung Russian',
		year: 2020,
		edition: null,
		place: null,
		publisher: 'University of Toronto',
		printing: null,
		isbn: null,
		degree: 'D.M.A.',
		container: null,
		url: 'https://hdl.handle.net/1807/100864',
		group: 'voice',
		// Read from: `README.md`
	},
	pacheco2013: {
		key: 'pacheco2013',
		author: 'Pacheco',
		authorFull: 'Pacheco, Alberto José Vieira',
		shortTitle: 'Angelica Catalani’s Voice According to a Method of Statistical Analysis',
		fullTitle: 'Angelica Catalani’s Voice According to a Method of Statistical Analysis',
		year: 2013,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Singing', volume: '69, no. 5' },
		url: null,
		group: 'voice',
		// VERIFIED by the desk 2026-10-08 02:10 (QUEUE row 50): the NATS *Journal of Singing* index lists
		// "Angelica Catalani's Voice According to a Method of Statistical Analysis", Pacheco, Alberto José
		// Vieira, 2013 May/Jun, vol. 69, no. 5, start page 557; Dann's copy, `~/Documents/Voice Pedagogy
		// Library/V-Z/Vieira_Pacheco_AJ (2013) - Angelica Catalanis Voice According to a Method of Statistical
		// Analysis - JOS 069_05.pdf`, runs pp. 557 to 566, and p. 559, under "Tessitura", gives the method
		// the footnote paraphrases. Insights no longer prints "CITATION NOT YET VERIFIED" beside it.
		// Read from: `i18n.ts`, `insights.footnote.tessitura`; verified against the article, p. 559 (the desk, 2026-10-08)
	},
	richter2002: {
		key: 'richter2002',
		author: 'Richter',
		authorFull: 'Richter, Laurence R.',
		shortTitle: 'Mussorgsky’s Complete Song Texts',
		fullTitle: 'Mussorgsky’s Complete Song Texts',
		year: 2002,
		edition: null,
		place: 'Geneseo, NY',
		publisher: 'Leyerle Publications',
		printing: null,
		isbn: '1-878617-31-1',
		degree: null,
		container: null,
		url: null,
		group: 'texts',
		// Read from: `NOTICES.md`
	},
	miller2004: {
		key: 'miller2004',
		author: 'Miller',
		authorFull: 'Miller, Richard',
		shortTitle: 'Solutions for Singers',
		fullTitle: 'Solutions for Singers: Tools for Performers and Teachers',
		year: 2004,
		edition: null,
		place: null,
		publisher: 'Oxford University Press',
		printing: null,
		isbn: '978-0-19-516005-5',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/long-works-toc-screen_miller-2004_r1_2026-09-24.md, copyright page
	},
	bozeman2025: {
		key: 'bozeman2025',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth',
		shortTitle: 'Practical Vocal Acoustics',
		fullTitle: 'Practical Vocal Acoustics',
		year: 2025,
		edition: '2nd ed.',
		// Publisher and ISBN supplied by Dann 2026-10-11 21:36 (the ISBN's check digit verified by the desk), the place
		// 21:37 (`OPEN.md`; QUEUE row 78a).
		place: 'New York',
		publisher: 'Bloomsbury',
		printing: null,
		isbn: '979-8-7651-6228-6',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/_extraction/sources_bozeman-PVA2_batch-A.md
	},
	saenger1916: {
		key: 'saenger1916',
		author: 'Saenger',
		authorFull: 'Saenger, Oscar',
		shortTitle: 'The Oscar Saenger Course in Vocal Training',
		fullTitle: 'The Oscar Saenger Course in Vocal Training: A Complete Course of Vocal Study for the Tenor Voice on Victor Records',
		year: 1916,
		edition: null,
		place: 'Camden, NJ',
		publisher: 'Victor Talking Machine Company',
		printing: null,
		isbn: null,
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: title page and copyright page of the library PDF (PDF pp. 12 and 13), 2026-12-24
	},
	reid1975: {
		key: 'reid1975',
		author: 'Reid',
		authorFull: 'Reid, Cornelius L.',
		shortTitle: 'Voice: Psyche and Soma',
		fullTitle: 'Voice: Psyche and Soma',
		year: 1975,
		edition: null,
		place: 'New York',
		publisher: 'Joseph Patelson Music House',
		printing: 'third printing 1999',
		isbn: '0-915282-00-3',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/_synthesis/memo-fable-reid-1975-front_r1_2026-09-24.md
	},
	mckinney1994: {
		key: 'mckinney1994',
		author: 'McKinney',
		authorFull: 'McKinney, James C.',
		shortTitle: 'The Diagnosis and Correction of Vocal Faults',
		fullTitle: 'The Diagnosis and Correction of Vocal Faults',
		year: 1994,
		edition: null,
		place: null,
		publisher: 'Waveland',
		printing: 'reissued 2005',
		isbn: null,
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/_synthesis/memo-sonnet-mckinney-1994_r1_2026-09-23.md
	},
	riggs1992: {
		key: 'riggs1992',
		author: 'Riggs',
		authorFull: 'Riggs, Seth',
		shortTitle: 'Singing for the Stars',
		fullTitle: 'Singing for the Stars: A Complete Program for Training Your Voice',
		year: 1992,
		edition: null,
		place: null,
		publisher: 'Alfred Publishing',
		printing: null,
		isbn: null,
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: the book's PDF, p. 76, which starts at the Foreword, with no title or copyright page. Subtitle and publisher from three library catalogue records that agree (University of Costa Rica, UCR.000563173; Schaumburg, 687135; Kabale, 5112), and the 1992 printing from Open Library, 2026-12-30. Those records print other years, so place, edition, and ISBN stay empty
	},
	titzeVerdoliniAbbott2012: {
		key: 'titzeVerdoliniAbbott2012',
		author: 'Titze and Verdolini Abbott',
		authorFull: 'Titze, Ingo R., and Katherine Verdolini Abbott',
		shortTitle: 'Vocology',
		fullTitle: 'Vocology: The Science and Practice of Voice Habilitation',
		year: 2012,
		edition: null,
		place: 'Salt Lake City',
		publisher: 'National Center for Voice and Speech',
		printing: null,
		isbn: '978-0-9834771-1-2',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: the book, in photographs of its pages (p. 268, 2026-12-30); its title page was not photographed, so authors, place, publisher, year, and ISBN are from the University of Iowa's record, the National University of Costa Rica's (CR.UNA01000308323), and the publisher's own page, 2026-12-30
	},
	chapman2012: {
		key: 'chapman2012',
		author: 'Chapman',
		authorFull: 'Chapman, Janice L.',
		shortTitle: 'Singing and Teaching Singing',
		fullTitle: 'Singing and Teaching Singing: A Holistic Approach to Classical Voice',
		year: 2012,
		edition: '2nd ed.',
		place: 'San Diego',
		publisher: 'Plural Publishing',
		printing: null,
		isbn: '978-1-59756-426-7',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: the title and copyright pages, and p. 70, in Dann's photographs, 2026-12-30
	},
	bozeman2021: {
		key: 'bozeman2021',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth W.',
		shortTitle: 'Kinesthetic Voice Pedagogy 2',
		fullTitle: 'Kinesthetic Voice Pedagogy 2: Motivating Acoustic Efficiency',
		year: 2021,
		edition: null,
		place: null,
		publisher: 'Inside View Press',
		printing: null,
		// Supplied by Dann 2026-09-30 12:15; the copyright page is not among the photos.
		isbn: '978-1-7335060-3-8',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/_synthesis/memo-sonnet-kvp2_r1_2026-09-25.md, line 3
	},
	miller1986: {
		key: 'miller1986',
		author: 'Miller',
		authorFull: 'Miller, Richard',
		shortTitle: 'The Structure of Singing',
		fullTitle: 'The Structure of Singing',
		year: 1986,
		edition: null,
		// Title and copyright pages, PDF pp. 1 to 8 (read by the desk, 2026-09-30).
		place: 'New York',
		publisher: 'Schirmer Books',
		printing: null,
		isbn: null,
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/long-works-toc-screen_r1_2026-09-23.md, §6; the imprint from the title and copyright pages, PDF pp. 1 to 8 (desk, 2026-09-30)
	},
	titze2017: {
		key: 'titze2017',
		author: 'Titze, Maxfield, and Walker',
		authorFull: 'Titze, Ingo R., Lynn M. Maxfield, and Megan C. Walker',
		shortTitle: 'A Formant Range Profile for Singers',
		fullTitle: 'A Formant Range Profile for Singers',
		year: 2017,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Voice', volume: '31, no. 3', pages: '382.e9\u2013382.e13' },
		url: 'https://doi.org/10.1016/j.jvoice.2016.08.014',
		group: 'voice',
		// The title, journal, volume, issue, and pages are Dann's ruling of 2026-11-13 16:05 and the OWED line of 2026-11-14 21:3x (`OPEN.md`, "RESONANCE PROFILE",
		// PATH 1; "THE fRn AND Fn SENTENCE"). The first names and the DOI are from the ratified Guide essay's reference list (`draft-guide-fry-essay_r1_2026-09-30.md`
		// line 20, "Checked 2026-09-30"); the DOI was not opened in this session.
		// Read from: `docs/memory/OPEN.md`, "THE fRn AND Fn SENTENCE" (2026-11-14 21:26) for the citation; first names and DOI from `docs/sessions/draft-guide-fry-essay_r1_2026-09-30.md` line 20
	},
	barreda2018: {
		key: 'barreda2018',
		author: 'Barreda and Nearey',
		authorFull: 'Barreda, Santiago, and Terrance M. Nearey',
		shortTitle: 'A Regression Approach to Vowel Normalization for Missing and Unbalanced Data',
		fullTitle: 'A Regression Approach to Vowel Normalization for Missing and Unbalanced Data',
		year: 2018,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of the Acoustical Society of America', volume: '144, no. 1', pages: '500\u2013520' },
		url: 'https://doi.org/10.1121/1.5047742',
		group: 'voice',
		// (Dann 2026-12-16 04:35 UTC): the method behind the synthetic [ɪ], [ɨ], and [ʌ] (`voice/engine/synthesis.ts`). Read from the article in Dann's
		// library for `research-vowel-prediction_r2_2026-12-16.md`. The authors' first names read from the PDF, p. 1, by the desk (2026-12-16).
		// Read from: project files `voice-profile/research-vowel-prediction_r2_2026-12-16.md`, line 13 (article in Dann\u2019s library); first names from the PDF, p. 1 (desk, 2026-12-16)
	},
	bozeman2013: {
		key: 'bozeman2013',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth',
		shortTitle: 'Practical Vocal Acoustics',
		fullTitle: 'Practical Vocal Acoustics: Pedagogic Applications for Teachers and Singers',
		year: 2013,
		// The FIRST edition, which carries the footnote at p. 11, n. 7 that the Guide cites. The second edition (`bozeman2025`) paginates differently, and its page for
		// this note is NOT ESTABLISHED. The Vox Musicæ series number (9) is on the record and has no field here.
		edition: '1st ed.',
		place: 'Hillsdale, NY',
		publisher: 'Pendragon Press',
		printing: null,
		isbn: null,
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: `docs/memory/OPEN.md`, "THE fRn AND Fn SENTENCE" (2026-11-14 21:26): the author's publications page, the Holy Cross library catalogue, and WorldCat read 2026-11-14 21:36 (first edition, print, Pendragon Press, Hillsdale, NY, 2013); Dann owns both editions (21:31)
	},
	howell2025: {
		key: 'howell2025',
		author: 'Howell',
		authorFull: 'Howell, Ian',
		// The title page settles the subtitle and the ISBN (cloth): the desk's citation file, lane 120, 2026-12-09.
		shortTitle: 'Hearing Singing',
		fullTitle: 'Hearing Singing: A Guide to Functional Listening and Voice Perception',
		year: 2025,
		edition: null,
		place: 'Lanham, MD',
		publisher: 'Rowman & Littlefield',
		printing: null,
		isbn: '979-8-8818-0463-3',
		group: 'voice',
		degree: null,
		container: null,
		url: null,
		// Read from: Insights Research/_extraction/sources_howell-HS_batch-B.md; title page per `docs/sessions/citations-lane-120_r1_2026-12-09.md`, C
	},
	// The works of the desk's citation file, `docs/sessions/citations-lane-120_r1_2026-12-09.md`, as given there.
	// Bozeman 2017: the year and the volume are not printed in the PDF (its metadata says March-April 2016); the desk rules the year 2017 and the volume empty.
	bozeman2017: {
		key: 'bozeman2017',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth',
		shortTitle: 'Studio Metaphors for Acoustic Pedagogy',
		fullTitle: 'Studio Metaphors for Acoustic Pedagogy',
		year: 2017,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'VoicePrints', volume: '', pages: '4\u20136' },
		url: null,
		group: 'voice',
		// Read from: Library, A-C/Bozeman_K (2017) - Studio Metaphors for Acoustic Pedagogy - VoicePrints.pdf (printed pp. 4 to 6); year and volume not printed (PDF metadata says March-April 2016)
	},
	bozeman2010: {
		key: 'bozeman2010',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth W.',
		shortTitle: 'The Role of the First Formant in Training the Male Singing Voice',
		fullTitle: 'The Role of the First Formant in Training the Male Singing Voice',
		year: 2010,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Singing', volume: '66, no. 3', pages: '291\u2013297' },
		url: null,
		group: 'voice',
		// Read from: Library, A-C/Bozeman_K (2010), JOS 066_03.pdf, p. 291 footer: "Journal of Singing, January/February 2010, Volume 66, No. 3, pp. 291-297"
	},
	// Herbst 2020: cited by the ratified Guide essay "Why Ilya listens to your fry". Every value is from that essay's reference list
	// (`docs/sessions/draft-guide-fry-essay_r1_2026-09-30.md`, Sources; its page check: "Herbst p. 178: PDF page 4 of an article starting p. 175. Checked 2026-09-30").
	// The library PDF was not opened in this session (the desk to confirm).
	herbst2020: {
		key: 'herbst2020',
		author: 'Herbst',
		authorFull: 'Herbst, Christian T.',
		shortTitle: 'Registers',
		fullTitle: 'Registers: The Snake Pit of Voice Pedagogy, Part 1: Proprioception, Perception, and Laryngeal Mechanisms',
		year: 2020,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Singing', volume: '77, no. 2', pages: '175\u2013190' },
		url: null,
		group: 'voice',
		// Read from: `docs/sessions/draft-guide-fry-essay_r1_2026-09-30.md`, Sources and Page checks (article read 2026-09-30)
	},
	bozeman2022: {
		key: 'bozeman2022',
		author: 'Bozeman',
		authorFull: 'Bozeman, Kenneth W.',
		shortTitle: 'The Case for Acoustic Registers',
		fullTitle: 'The Case for Acoustic Registers',
		year: 2022,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Singing', volume: '79, no. 2', pages: '181\u2013187' },
		url: 'https://doi.org/10.53830/TXTB1962',
		group: 'voice',
		// Read from: Library, A-C/Bozeman_K (2022), JOS 079_02 181-187.pdf, p. 181 footer
	},
	// Title and copyright pages not photographed: subtitle, place, publisher, and ISBN NOT READ.
	miller1993: {
		key: 'miller1993',
		author: 'Miller',
		authorFull: 'Miller, Richard',
		shortTitle: 'Training Tenor Voices',
		fullTitle: 'Training Tenor Voices',
		year: 1993,
		edition: null,
		place: 'New York',
		publisher: 'Schirmer Books',
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: Dann's photographs ~/Downloads/IMG_6118 to IMG_6152 (printed folios read); no PDF; title and copyright pages not photographed, so place and publisher are from a library catalogue record (Holy Cross, b1314267), 2026-12-26, which gives no ISBN
	},
	miller2008: {
		key: 'miller2008',
		author: 'Miller',
		authorFull: 'Miller, Donald Gray',
		shortTitle: 'Resonance in Singing',
		fullTitle: 'Resonance in Singing: Voice Building through Acoustic Feedback',
		year: 2008,
		edition: null,
		place: null,
		publisher: 'Inside View Press',
		printing: null,
		isbn: '978-0-9755307-5-7',
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: Library, M-O/Miller_D (2008) - Resonance in Singing.pdf, title and copyright pages
	},
	// Volume and issue from the file name (the desk to confirm).
	joliveau2004: {
		key: 'joliveau2004',
		author: 'Joliveau, Smith, and Wolfe',
		authorFull: 'Joliveau, Elodie, John Smith, and Joe Wolfe',
		shortTitle: 'Vocal Tract Resonances in Singing: The Soprano Voice',
		fullTitle: 'Vocal Tract Resonances in Singing: The Soprano Voice',
		year: 2004,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of the Acoustical Society of America', volume: '116, no. 4', pages: '2434\u20132439' },
		url: 'https://doi.org/10.1121/1.1791717',
		group: 'voice',
		// Read from: Library, J-L/Joliveau_E et al (2004), JASA 116_04 2434-2439.pdf; volume and issue from the file name (desk to confirm)
	},
	garnier2010: {
		key: 'garnier2010',
		author: 'Garnier, Henrich, Smith, and Wolfe',
		authorFull: 'Garnier, Maëva, Nathalie Henrich, John Smith, and Joe Wolfe',
		shortTitle: 'Vocal Tract Adjustments in the High Soprano Range',
		fullTitle: 'Vocal Tract Adjustments in the High Soprano Range',
		year: 2010,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of the Acoustical Society of America', volume: '127, no. 6', pages: '3771\u20133780' },
		url: 'https://doi.org/10.1121/1.3419907',
		group: 'voice',
		// Read from: Library, Insights Research/Garnier_M et al (2010), JASA 127_06 3771-3780.pdf
	},
	henrich2011: {
		key: 'henrich2011',
		author: 'Henrich, Smith, and Wolfe',
		authorFull: 'Henrich, Nathalie, John Smith, and Joe Wolfe',
		shortTitle: 'Vocal Tract Resonances in Singing: Strategies Used by Sopranos, Altos, Tenors, and Baritones',
		fullTitle: 'Vocal Tract Resonances in Singing: Strategies Used by Sopranos, Altos, Tenors, and Baritones',
		year: 2011,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of the Acoustical Society of America', volume: '129, no. 2', pages: '1024\u20131035' },
		url: 'https://doi.org/10.1121/1.3518766',
		group: 'voice',
		// Read from: Library, G-I/Henrich_N et al (2011), JASA 129_02 1024-1035.pdf, first page
	},
	// The desk: "Maxfield, Lynn", no middle initial, as this article prints it.
	miller2000: {
		key: 'miller2000',
		author: 'Miller',
		authorFull: 'Miller, Richard',
		shortTitle: 'Training Soprano Voices',
		fullTitle: 'Training Soprano Voices',
		year: 2000,
		edition: null,
		place: 'New York',
		publisher: 'Oxford University Press',
		printing: null,
		isbn: '978-0-19-513018-8',
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: the book, in photographs of its pages; its title page was not photographed, so place, publisher, and ISBN are from two library catalogue records that agree (University of Southern Indiana, 367216; Berklee, bk28736), 2026-12-26
	},
	nix2002: {
		key: 'nix2002',
		author: 'Nix',
		authorFull: 'Nix, John',
		shortTitle: 'Criteria for Selecting Repertoire',
		fullTitle: 'Criteria for Selecting Repertoire',
		year: 2002,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Singing', volume: '58, no. 3', pages: '217\u2013221' },
		url: null,
		group: 'voice',
		// Read from: the article
	},
	garciaNd: {
		key: 'garciaNd',
		author: 'Garcia',
		authorFull: 'Garcia, Manuel',
		shortTitle: 'New Treatise on the Art of Singing',
		fullTitle: 'Garcia’s New Treatise on the Art of Singing: A Compendious Method of Instruction, with Examples and Exercises for the Cultivation of the Voice',
		year: null,
		edition: 'rev. ed.',
		place: 'Boston',
		publisher: 'Oliver Ditson Company',
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: the title page and selected pages of the scan the page numbers come from (University of Michigan, archive.org agq3849.0001.001.umich.edu). The title page prints no year, so the work is cited "n.d." (RULED by Dann, 2026-12-28). Penn's Online Books Page says about 1870; IMSLP's history of the firm gives this form of the publisher's name from 1888
	},
	garcia1901: {
		key: 'garcia1901',
		author: 'Garcia',
		authorFull: 'Garcia, Manuel',
		shortTitle: 'École de Garcia',
		fullTitle: 'École de Garcia, traité complet de l’art du chant en deux parties',
		year: 1901,
		edition: '11th ed.',
		place: 'Paris',
		publisher: 'Heugel et Cie',
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: the title page and selected pages of the scan the page numbers come from; in French
	},
	konoshenko2020: {
		key: 'konoshenko2020',
		author: 'Konoshenko',
		authorFull: 'Konoshenko, Maria',
		shortTitle: 'Vowel Reduction in Russian Classical Singing',
		fullTitle: 'Vowel Reduction in Russian Classical Singing: The Case of Unstressed /a/ after Palatalised Consonants',
		year: 2020,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Italian Journal of Linguistics', volume: '32, no. 1', pages: '65\u201384' },
		url: 'https://doi.org/10.26346/1120-2726-148',
		group: 'diction',
		// Read from: the journal’s PDF
	},
	lauricella2021: {
		key: 'lauricella2021',
		author: 'Lauricella',
		authorFull: 'Lauricella, Amanda',
		shortTitle: 'Selecting Solo Literature for the Developing Classical Singer',
		fullTitle: 'Selecting Solo Literature for the Developing Classical Singer: A Pedagogical Repertoire Guide for Teachers of Voice',
		year: 2021,
		edition: null,
		place: null,
		publisher: 'University of Wisconsin\u2013Madison',
		printing: null,
		isbn: null,
		degree: 'D.M.A.',
		container: null,
		url: null,
		group: 'voice',
		// Read from: the title page of the university library’s PDF, a written project for the degree
	},
	faure1886: {
		key: 'faure1886',
		author: 'Faure',
		authorFull: 'Faure, Jean-Baptiste',
		shortTitle: 'La voix et le chant',
		fullTitle: 'La voix et le chant, traité pratique',
		year: 1886,
		edition: null,
		place: 'Paris',
		publisher: 'Henri Heugel',
		printing: null,
		isbn: null,
		degree: null,
		container: null,
		url: null,
		group: 'voice',
		// Read from: the title page and selected pages of a scan; in French. The title page prints no year: the portrait facing it is signed 1886, and IMSLP gives 1886
	},
	maxfield2017: {
		key: 'maxfield2017',
		author: 'Maxfield, Palaparthi, and Titze',
		authorFull: 'Maxfield, Lynn, Anil Palaparthi, and Ingo R. Titze',
		shortTitle: 'New Evidence That Nonlinear Source-Filter Coupling Affects Harmonic Intensity and fo Stability During Instances of Harmonics Crossing Formants',
		fullTitle: 'New Evidence That Nonlinear Source-Filter Coupling Affects Harmonic Intensity and fo Stability During Instances of Harmonics Crossing Formants',
		year: 2017,
		edition: null,
		place: null,
		publisher: null,
		printing: null,
		isbn: null,
		degree: null,
		container: { title: 'Journal of Voice', volume: '31, no. 2', pages: '149\u2013156' },
		url: 'https://doi.org/10.1016/j.jvoice.2016.04.010',
		group: 'voice',
		// Read from: Library, Insights Research/Maxfield_L et al (2017), JOV 031_02 149-156.pdf: NIH author manuscript, "Published in final edited form as: J Voice. 2017 March; 31(2): 149-156."
	},
};

/** The works of one group, alphabetical by author then year, as the Guide lists them. */
export function worksIn(group: SourceGroup): string[] {
	return Object.keys(WORKS)
		.filter((k) => WORKS[k].group === group)
		.sort(byAuthorAndYear);
}

/** Alphabetical by author, then by year; an author's undated work comes after the dated ones. */
export function byAuthorAndYear(a: string, b: string): number {
	return WORKS[a].authorFull.localeCompare(WORKS[b].authorFull, 'en') || (WORKS[a].year ?? Infinity) - (WORKS[b].year ?? Infinity) || 0;
}

/** The year as a citation prints it. « s. d. » is « sans date » (DESK DEFAULT). */
export function yearText(work: Work, language: Language): string {
	return work.year === null ? (language === 'fr' ? 's.\u00a0d.' : 'n.d.') : String(work.year);
}

/** A full stop, unless the text ends on one ("n.d."). */
const stopped = (text: string): string => (text.endsWith('.') ? text : `${text}.`);

/**
 * A work's short author line in the reader's language: "Joliveau, Smith, and Wolfe" reads « Joliveau, Smith et Wolfe »
 * in French (walk 5, 2026-12-09: the English "and" printed inside French citations).
 */
export function authorIn(author: string, language: Language): string {
	return language === 'fr' ? author.replace(/,? and /g, ' et ') : author;
}

/**
 * Works the app cites by author and year but gives no title for, so no full
 * reference can be printed without supplying one. Each is owed a record.
 * Key: the surname as the text prints it, and the year.
 */
export const OWED: Record<string, string> = {
	'Vennard 1967': 'GUIDE, "The vowel chart and its departure from Vennard" (lane 132; RATIFIED by Dann 2026-12-09 13:58): *Singing: The Mechanism and the Technic*, 1967, p. 137, given in the sentence; its full reference is not yet in Sources',
	'Challis 1989': 'Learn, the survey of earlier guides (`LearnContent.svelte`): "pioneering Rachmaninoff volume", no title',
	'Piatak 1991': 'Learn, the same survey; the title *Russian Songs and Arias* is in Grayson\'s introduction as the Guide quotes it (`GuideContent.svelte`), with no year',
	'Richter 1999': 'Learn, the same survey: "six-volume series (1999-2008)", no titles',
	'Belov 2004': 'Learn, the same survey: "libretti", no title',
	'Olin 2012': 'Learn, the same survey, no title',
	'McMaster 2012': 'Learn, the same survey: "in Sheil, 2012", no title',
	'Thomas 2010': 'Learn, the same survey: "in Karna, 2010", no title',
	'Lindblom 1983': 'Learn: "economy of speech gestures", no title',
	'Derwing 1980': 'Learn: "Derwing and Priestly (1980, 76–87)", no title',
	// Bolla's *A Conspectus of Russian Speech Sounds* is 1981 (the publisher's catalogue; `PRODUCT.md`). Learn read "1980" until the desk's amendment of 2026-11-13, which corrected it here and in Learn.
	'Bolla 1981': 'Learn: "Bolla 1981, 8", no title; and the drawing credit, `capture.credit.plate` (RATIFIED by Dann 2026-11-13 11:35): "after Bolla (1981), plate {n}"',
	// Insights round 2's sources line (`i18n.ts`, `insights.r2.sourcesLine`, QUEUE row 66), as the accepted drawing cites them; no full reference is on file yet.
	'Titze 2007': 'Insights `insights.r2.sourcesLine`: "Titze 2007, p. 200", no title',
	'Titze 2012': 'Insights `insights.r2.sourcesLine`: "Titze 2012, p. 544", no title. NOT *Vocology* (`titzeVerdoliniAbbott2012`), which is another work of that year',
	'Titze 2008': 'Insights `insights.r2.sourcesLine`: "after Titze 2008", no title',
	// The stage note on ⟨и⟩ of -кий (`data/blurb-composer.json`, `velar-adjectival:и`, ratified 2026-11-11 22:53; rhyme lane 49): "Avanesov 1989, p. 660". No title, place, or publisher is on file in this tree; none is supplied here.
	'Avanesov 1989': 'The Inspector\'s stage note on ⟨и⟩ of -кий (`velar-adjectival:и`, `data/blurb-composer.json`): "Avanesov 1989, p. 660", no title',
	'Popolo 2003': 'Insights `insights.r2.sourcesLine`: "Titze, Švec, and Popolo 2003", the vocal loading index (*JSLHR* 46(4), pp. 919-932, as `singing-measures.ts` cites it); not registered',
};

/**
 * The work in full, as "Sources cited" and the tap print it. Null fields
 * print nothing. French follows the OQLF's « Notices bibliographiques par
 * types de documents » (`frenchReference`); English keeps its own style.
 */
export function fullReference(workKey: string, language: Language = 'en'): Run[] {
	if (language === 'fr') return frenchReference(workKey);
	const w = WORKS[workKey];
	const author = { text: `${w.authorFull.replace(/\.$/, '')}. ` };
	const tail = `${w.isbn ? ` ISBN ${w.isbn}.` : ''}${w.url ? ` ${w.url}.` : ''}`;
	// An article: the title in quotation marks, then the journal in italics (Pacheco's form in `i18n.ts`).
	if (w.container)
		return [author, { text: `“${w.fullTitle}.” ` }, { text: w.container.title, title: true }, { text: `${w.container.volume ? ` ${w.container.volume}` : ''} (${yearText(w, language)})${w.container.pages ? `: ${w.container.pages}` : ''}.${tail}` }];
	const imprint = [w.degree, w.place && w.publisher ? `${w.place}: ${w.publisher}` : w.publisher, yearText(w, language), w.printing]
		.filter((s): s is string => !!s)
		.join(', ');
	return [
		author,
		{ text: w.fullTitle, title: true },
		{ text: `${w.edition ? `, ${w.edition.replace(/\.$/, '')}` : ''}. ${stopped(imprint)}${tail}` },
	];
}

/* ── French: the OQLF notice ─────────────────────────────────────────
   Brief `brief-code-french-references-oqlf_r1_2026-09-30.md`, under Dann's
   ruling of 2026-09-30 21:39. Models read from the OQLF's « Notices
   bibliographiques par types de documents » (vitrinelinguistique.oqlf.gouv.qc.ca/23252,
   read by Code 2026-09-30):

   - livre: « NOM, Prénom. *Titre : sous-titre*, numéro de l'édition, lieu de
     publication, maison d'édition, date de publication, … »
   - thèse: « BALLARIN, Sophie. *Titre*, Thèse (Ph. D.), Université de
     Montréal, 2009, … »
   - article: « NOM, Prénom. « Titre », *Nom de la revue*, volume, numéro,
     date de publication, … », as « vol. 8, no 4 ».

   For a work in another language the OQLF keeps the author's name, the title
   (its capitals and its punctuation), and the publisher as published; the
   edition, the place, and the date follow French usage. So nothing here
   touches a title, a name, or a publisher: the surname is set in capitals,
   as the model sets it, and the frame around them is French. */

/** A surname in capitals; a Mc prefix keeps its case, « McKINNEY » (DESK DEFAULT). */
const capitals = (surname: string) =>
	/^Mc/.test(surname) ? `Mc${surname.slice(2).toLocaleUpperCase('fr-CA')}` : surname.toLocaleUpperCase('fr-CA');

/** "Grayson, Craig M." to « GRAYSON, Craig M. »; a second author « et Prénom NOM »; a middle author, "Given Surname", gets the same capitals. */
function frenchAuthor(full: string): string {
	// The trailing period is the notice's own, added after, as in English.
	const [first, second] = full.replace(/\.$/, '').split(', and ');
	const comma = first.indexOf(', ');
	const surnameLast = (name: string) => {
		const space = name.lastIndexOf(' ');
		return `${name.slice(0, space)} ${capitals(name.slice(space + 1))}`;
	};
	// After the first author's surname: his or her given names, then any further authors as "Given Surname".
	const rest = comma === -1 ? [] : first.slice(comma + 2).split(', ');
	const lead = comma === -1 ? capitals(first) : [`${capitals(first.slice(0, comma))}`, rest[0], ...rest.slice(1).map(surnameLast)].join(', ');
	if (!second) return lead;
	return `${lead}, et ${surnameLast(second)}`;
}

/** "2nd ed." to « 2e éd. », as the OQLF's « 3e éd. ». */
function frenchEdition(edition: string): string {
	if (edition === 'rev. ed.') return 'éd. rév.';
	const m = /^(\d+)(?:st|nd|rd|th) ed\.?$/.exec(edition);
	if (!m) return edition;
	return `${m[1]}${m[1] === '1' ? 're' : 'e'} éd.`;
}

/** "Lanham, MD" to « Lanham (MD) », so the place holds no comma of its own in a comma-separated notice. */
function frenchPlace(place: string): string {
	const m = /^(.+), ([A-Z]{2})$/.exec(place);
	return m ? `${m[1]} (${m[2]})` : place;
}

/** The registry's printing notes, in French. DESK DEFAULT; an unknown note prints as written. */
const FRENCH_PRINTING: Record<string, string> = {
	'third printing 1999': '3e tirage, 1999',
	'reissued 2005': 'réédition, 2005',
};

/** "69, no. 5" to « vol. 69, no 5 »; "45/2" to « vol. 45, no 2 ». */
function frenchVolume(volume: string): string {
	const m = /^(\d+)(?:, no\. |\/)(\d+)$/.exec(volume);
	return m ? `vol. ${m[1]}, no ${m[2]}` : volume;
}

function frenchReference(workKey: string): Run[] {
	const w = WORKS[workKey];
	const author = { text: `${frenchAuthor(w.authorFull)}. ` };
	const tail = `${w.isbn ? ` ISBN ${w.isbn}.` : ''}${w.url ? ` ${w.url}.` : ''}`;
	if (w.container)
		return [
			author,
			{ text: `«\u00a0${w.fullTitle}\u00a0», ` },
			{ text: w.container.title, title: true },
			{ text: `${w.container.volume ? `, ${frenchVolume(w.container.volume)}` : ''}, ${yearText(w, 'fr')}${w.container.pages ? `, p.\u00a0${w.container.pages}` : ''}.${tail}` },
		];
	const parts = [
		w.edition ? frenchEdition(w.edition) : null,
		w.degree ? `Thèse (${w.degree})` : null,
		w.place ? frenchPlace(w.place) : null,
		w.publisher,
		yearText(w, 'fr'),
		w.printing ? (FRENCH_PRINTING[w.printing] ?? w.printing) : null,
	].filter((x): x is string => !!x);
	return [author, { text: w.fullTitle, title: true }, { text: `, ${stopped(parts.join(', '))}${tail}` }];
}
