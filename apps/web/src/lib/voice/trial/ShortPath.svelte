<!--
	THE SHORTER VOWEL PATH, A TRIAL (`short-path.ts`): one screen that says what a fry is, a test that waits for one, then the vowels. Nothing in it is
	ruled. It takes the place of Welcome, the test fry, and the capture screen, and keeps their engine: the same session, the same take
	(`capture-ritual.svelte.ts`), the same rule for what is stored. The summary stays the wizard's.

	What differs: a fry test ends at the first steady fry and has no way past it without one; a take in which no fry came says so; the voice is named
	by Ilya at the first accepted fry; the voice type is not asked; the three hard vowels wait under "For later"; the chart waits for the summary.
-->
<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import Italics from '$lib/components/Italics.svelte';
	import { t, tv, type Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import { createCaptureRitual } from '../capture-ritual.svelte';
	import { bracket, cueText } from '../chart/screen-logic';
	import { CORE_VOWELS, coreCount, isPersonal, isSung } from '../engine/sung';
	import type { CaptureSession } from '../engine/session';
	import { VOWELS, type CalibratedFormant, type Vowel } from '../engine/types';
	import type { ReadinessRecord } from '../profileStore';
	import { fryView } from '../readiness-view';
	import { failedTake, readingTake, type TakeRecord } from '../takes';
	import { firstVowel, nextVowel, TOUR_HARDEST } from '../tour';
	import type { Visit } from '../visit';
	import { spoken, spokenName } from '../vowel-names';
	import { playExample } from './example-sound';
	import { TRIAL_LISTEN_MS } from './short-path';
	import { say, type TrialWord } from './words';

	type Screen = 'start' | 'quiet' | 'fry' | 'no-fry' | 'no-mic' | 'vowels';

	interface Props {
		session: CaptureSession;
		language: Language;
		voiceType?: string;
		profile: Partial<Record<Vowel, CalibratedFormant>>;
		visit: Visit;
		onVisitHooks?: (hooks: { endTake(): void; closeTicks(): void } | null, was?: { endTake(): void; closeTicks(): void }) => void;
		/** Whether this screen wants the microphone, for the wizard's visit. */
		listening?: boolean;
		/** The first accepted fry: the wizard names a voice if there is none, and keeps the finding. */
		onFryHeard: (record: ReadinessRecord) => void;
		onCaptured: (vowel: Vowel, formant: CalibratedFormant) => void;
		onTake: (record: TakeRecord) => void;
		/** To the summary sheet. */
		onSee: () => void;
	}
	let { session, language, voiceType, profile, visit, onVisitHooks, listening = $bindable(false), onFryHeard, onCaptured, onTake, onSee }: Props = $props();

	const W = (key: TrialWord, vars?: Record<string, string | number>) => say(key, language, vars);
	const sung = $derived(new Set(VOWELS.filter((v) => isSung(profile[v]))));

	let screen = $state<Screen>(untrack(() => (Object.keys(profile).length > 0 ? 'vowels' : 'start')));
	let selected = $state<Vowel>(untrack(() => firstVowel(profile)));
	let pending: Vowel | null = null;
	/** What the last take needs the singer to know: no fry came, or the ritual's own ruled sentence. */
	let after = $state<'none' | 'captured' | 'no-fry' | 'said'>('none');
	/** Takes in a row of the chosen vowel that gave no reading. From the second, a way to leave it for later stands by the button. */
	let misses = $state(0);
	let lastDone = $state<Vowel | null>(null);
	let reducedMotion = $state(false);
	let heading: HTMLHeadingElement | undefined = $state();

	async function show(next: Screen) {
		const moved = (screen === 'quiet' || screen === 'fry') !== (next === 'quiet' || next === 'fry') || next === 'vowels';
		screen = next;
		await tick();
		if (moved) heading?.focus();
	}

	// ── The example ──
	let stopExample = $state.raw<(() => void) | null>(null);
	function toggleExample() {
		if (stopExample) return stopExample();
		stopExample = playExample(() => (stopExample = null));
	}

	// ── The fry test ──
	function tryFry() {
		stopExample?.();
		listening = true;
		void show('quiet');
		visit.resume(); // inside the tap
		session.startReadiness(
			{
				onQuiet: () => void show('fry'),
				onComplete: (result) => finishTest({ result }),
				onError: (error) => finishTest({ error })
			},
			{ prepMs: 0, captureMs: TRIAL_LISTEN_MS, endAtFry: true }
		);
	}
	function finishTest(run: Parameters<typeof fryView>[0]) {
		const view = fryView(run, new Date().toISOString());
		if (!view) return; // the singer stopped it
		if (view.kind === 'accepted') {
			onFryHeard(view.record);
			void show('vowels');
		} else {
			listening = false;
			void show(view.kind === 'no-mic' ? 'no-mic' : 'no-fry');
		}
	}
	function stopTest() {
		if (screen !== 'quiet' && screen !== 'fry') return;
		session.cancel();
		listening = false;
		void show('start');
	}

	// ── The vowels ──
	const ritual = createCaptureRitual({
		session: untrack(() => session),
		reducedMotion: () => reducedMotion,
		primeFirst: () => !session.micRequested,
		onCaptured: (v, f) => {
			onTake(readingTake({ vowel: v, voiceType, visible: 'hidden' }, f));
			onCaptured(v, { ...f, visibility: 'hidden' });
			after = 'captured';
			misses = 0;
			lastDone = v;
			pending = nextVowel(new Set([...sung, v]), v);
		},
		onRolledBack: (v, f) => {
			onTake(readingTake({ vowel: v, voiceType, visible: 'hidden' }, f, true));
			after = 'said';
			misses += 1;
		},
		onFailed: (v, e) => {
			onTake(failedTake({ vowel: v, voiceType, visible: 'hidden' }, e));
			const reason = 'cause' in e ? (e.cause as { reason?: string } | undefined)?.reason : undefined;
			after = reason === 'gate-timeout' ? 'no-fry' : e.code === 'CANCELLED' ? 'none' : 'said';
			if (after !== 'none') misses += 1;
		}
	});
	const running = $derived(ritual.phase !== 'idle' && ritual.phase !== 'landing');
	$effect(() => {
		if (ritual.phase !== 'idle' || pending === null) return;
		selected = pending;
		pending = null;
	});

	function startTake() {
		stopExample?.();
		after = 'none';
		listening = true;
		visit.resume(); // inside the tap
		ritual.begin(selected);
	}
	function choose(v: Vowel) {
		if (running) return;
		ritual.endDwell();
		pending = null;
		selected = v;
		misses = 0;
		after = 'none';
	}

	const complete = $derived(isPersonal(profile));
	const count = $derived(complete ? tv('capture.count', language, { n: sung.size }) : W('count', { n: coreCount(profile) }));
	const steps = $derived(
		([['breathe', 2], ['sing', 4], ['shape', 2], ['fry', 4]] as const).map(([id, seconds]) => ({
			id,
			seconds,
			part: tv(`capture.part.${id}`, language),
			text: W(id, { v: bracket(selected) }),
			ear: W(id, { v: spoken(selected, language) })
		}))
	);
	const lit = $derived(running ? (ritual.take?.part ?? null) : null);
	const invitation = $derived(sung.size === VOWELS.length ? '' : W('next', { v: bracket(selected) }));
	const cue = $derived.by(() => {
		if (running) return steps.find((s) => s.id === lit)?.text ?? '';
		if (after === 'no-fry') return W('takeNoFry');
		if (after === 'said') return cueText(ritual.cue, language).eye;
		if (after === 'captured' && lastDone) {
			const done = cueText({ key: 'pacifier.captured', vowel: lastDone }, language).eye;
			return ritual.phase === 'landing' ? done : `${done} ${invitation}`;
		}
		return sung.has(selected) ? cueText({ key: 'capture.cue.isCaptured', vowel: selected }, language).eye : invitation;
	});
	const ear = $derived(running ? (steps.find((s) => s.id === lit)?.ear ?? '') : cue.replace(/\[(.+?)\]/g, (_, v) => spoken(v as Vowel, language)));
	const later = $derived(misses < 2 ? null : nextVowel(new Set([...sung, selected]), selected));
	const mainWords = $derived(after === 'no-fry' || after === 'said' || sung.has(selected) ? W('again', { v: bracket(selected) }) : W('start', { v: bracket(selected) }));
	const vowelLabel = (v: Vowel) => (sung.has(v) ? `${spokenName(v, language)}, ${tv('capture.button.sung', language)}` : spokenName(v, language));

	const hooks = {
		endTake: () => {
			if (screen === 'quiet' || screen === 'fry') stopTest();
			ritual.cancel();
			listening = false;
		},
		closeTicks: () => ritual.closeTicks()
	};
	untrack(() => onVisitHooks?.(hooks));
	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const change = () => (reducedMotion = mq.matches);
		mq.addEventListener('change', change);
		return () => {
			mq.removeEventListener('change', change);
			stopExample?.();
			if (screen === 'quiet' || screen === 'fry') session.cancel();
			ritual.destroy();
			onVisitHooks?.(null, hooks);
		};
	});
	function onKeydown(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		if (ritual.cancellable) ritual.cancel();
		else if (screen === 'quiet' || screen === 'fry') stopTest();
		else return;
		e.preventDefault();
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#snippet example(sub: boolean)}
	<div class="example">
		<button type="button" class="play" onclick={toggleExample}>
			<span class="disc" class:playing={!!stopExample} aria-hidden="true"></span>
			<span>{stopExample ? W('stopPlay') : W('play')}{#if sub}<small>{W('playSub')}</small>{/if}</span>
		</button>
		<p class="stand-in">{W('standIn')}</p>
	</div>
{/snippet}

<div class="path" data-trial-path={screen}>
	<p class="sr-only" role="status" aria-live="polite">{screen === 'vowels' ? ear : screen === 'quiet' ? t('calib.readiness.quiet', language) : screen === 'fry' ? W('how') : ''}</p>

	{#if screen === 'start'}
		<h2 tabindex="-1" bind:this={heading}>{W('title')}</h2>
		<p>{W('profile')}</p>
		<p><Italics text={ilyaItalic(W('what'))} /></p>
		{@render example(true)}
		<details>
			<summary>{W('describe')}</summary>
			<p>{W('description')}</p>
		</details>
		<p class="label">{W('seven')}</p>
		<p class="glyphs">{#each CORE_VOWELS as v (v)}<span>{bracket(v)}</span>{/each}</p>
		<button type="button" class="go" onclick={tryFry}>{W('tryFry')}</button>
		<p class="small"><Italics text={ilyaItalic(W('mic'))} /></p>
	{:else if screen === 'quiet' || screen === 'fry'}
		<h2 tabindex="-1" bind:this={heading}>{W('turn')}</h2>
		{#if screen === 'quiet'}
			<p class="cue">{t('calib.readiness.quiet', language)}</p>
		{:else}
			<p class="cue">{W('how')}</p>
		{/if}
		<div class="wait" class:on={screen === 'fry'} class:still={reducedMotion} aria-hidden="true"></div>
		<p class="small wait-line">{#if screen === 'fry'}<Italics text={ilyaItalic(W('listening'))} />{/if}</p>
		<button type="button" class="quiet-go" onclick={stopTest}>{tv('capture.stop', language)}</button>
	{:else if screen === 'no-fry'}
		<h2 tabindex="-1" bind:this={heading}>{W('turn')}</h2>
		<p class="cue"><Italics text={ilyaItalic(W('noFry'))} /></p>
		<p>{W('noFryHow')}</p>
		{@render example(true)}
		<button type="button" class="go" onclick={tryFry}>{t('calib.roster.tryAgain', language)}</button>
	{:else if screen === 'no-mic'}
		<h2 tabindex="-1" bind:this={heading}>{W('turn')}</h2>
		<p><Italics text={ilyaItalic(t('calib.readiness.noMic', language))} /></p>
		<button type="button" class="go" onclick={tryFry}>{t('calib.roster.tryAgain', language)}</button>
	{:else}
		<div class="head">
			<h2 tabindex="-1" bind:this={heading}>{W('vowels')}</h2>
			<span class="count">{count}</span>
		</div>
		<p class="cue" aria-hidden="true"><Italics text={ilyaItalic(cue)} /></p>
		{#if after === 'no-fry' && !running}
			<p>{W('takeNoFryHow')}</p>
			{@render example(true)}
		{:else}
			<ol class="steps" class:running>
				{#each steps as s (s.id)}
					<li class:lit={lit === s.id} style:--done={lit === s.id ? `${Math.round((ritual.take?.within ?? 0) * 100)}%` : '0%'}>
						<b>{s.part}</b><span class="step-text">{s.text}</span><span class="small">{s.seconds} s</span>
					</li>
				{/each}
			</ol>
		{/if}
		{#if running}
			<button type="button" class="quiet-go" onclick={() => ritual.cancel()}>{tv('capture.stop', language)}</button>
			<span class="link-space" aria-hidden="true"></span>
		{:else}
			{#if complete}<button type="button" class="go" onclick={onSee}>{tv('capture.seeSpace', language)}</button>{/if}
			<button type="button" class={complete ? 'quiet-go' : 'go'} disabled={ritual.phase === 'landing'} onclick={startTake}>{mainWords}</button>
			{#if later}<button type="button" class="link" onclick={() => later && choose(later)}>{tv('capture.stuck.skip', language)}</button>{/if}
			{#if after !== 'no-fry'}
				<button type="button" class="link" onclick={toggleExample}>{stopExample ? W('stopPlay') : W('play')}</button>
				{#if stopExample}<p class="stand-in centred">{W('standIn')}</p>{/if}
			{/if}
		{/if}
		<p class="label" id="trial-core">{W('core')}</p>
		<div class="row" role="group" aria-labelledby="trial-core">{#each CORE_VOWELS as v (v)}{@render vowelButton(v)}{/each}</div>
		<p class="label light" id="trial-later">{W('later')}</p>
		<div class="row later" role="group" aria-labelledby="trial-later">{#each TOUR_HARDEST as v (v)}{@render vowelButton(v)}{/each}</div>
	{/if}
	<p class="mark">{W('mark')}</p>
</div>

{#snippet vowelButton(v: Vowel)}
	<button type="button" class="vowel" class:sung={sung.has(v)} class:selected={v === selected} aria-pressed={v === selected} aria-label={vowelLabel(v)} disabled={running} onclick={() => choose(v)}>
		{v}{#if sung.has(v)}<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 5 9.5 10 3" /></svg>{/if}
	</button>
{/snippet}

<style>
	.path {
		display: flex;
		flex-direction: column;
		gap: var(--space-12);
		width: 100%;
		max-width: 484px;
		margin-inline: auto;
		border-top: 2px solid var(--rose);
		padding-top: var(--space-16);
		box-sizing: border-box;
		text-align: left;
		font-family: var(--font-sans);
		font-size: var(--text-3);
		line-height: 1.45;
		color: var(--ink-primary);
	}
	.path p {
		margin: 0;
	}
	h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-5);
		font-weight: 600;
		line-height: 1.2;
	}
	h2:focus {
		outline: none; /* focus lands here when the screen changes, for a screen reader; it is not a control */
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.count,
	.small {
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.cue {
		min-height: 2.5em;
		font-family: var(--font-serif);
		font-size: var(--text-4);
		line-height: 1.25;
	}
	.example {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}
	.play {
		display: flex;
		gap: var(--space-12);
		align-items: center;
		padding: var(--space-12) var(--space-16);
		border: 1.5px solid var(--rose-jewel);
		border-radius: 999px;
		background: var(--rose-wash);
		font: inherit;
		font-weight: 600;
		color: var(--rose-ink);
		text-align: left;
		cursor: pointer;
	}
	.play small {
		display: block;
		font-size: var(--text-2);
		font-weight: 400;
		color: var(--ink-secondary);
	}
	.disc {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: var(--rose-jewel);
	}
	.disc::after {
		content: '';
		margin-left: var(--space-4);
		border: 7px solid transparent;
		border-left: 12px solid var(--ink-on-jewel);
		border-right: 0;
	}
	.disc.playing::after {
		margin: 0;
		width: 12px;
		height: 12px;
		border: 0;
		background: var(--ink-on-jewel);
	}
	.stand-in {
		padding: var(--space-4) var(--space-8);
		border-left: 2px solid var(--ink-tertiary);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.centred {
		align-self: center;
	}
	details {
		font-size: var(--text-2);
	}
	summary {
		color: var(--rose-ink);
		text-decoration: underline;
		cursor: pointer;
	}
	details p {
		padding-top: var(--space-4);
		color: var(--ink-secondary);
	}
	.label {
		font-size: var(--text-2);
		font-weight: 600;
	}
	.label.light {
		font-weight: 400;
	}
	.glyphs {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-12);
		font-family: var(--font-ipa-label);
		font-size: var(--text-4);
	}
	.go,
	.quiet-go {
		align-self: center;
		min-height: 44px;
		padding: var(--space-8) var(--space-24);
		border-radius: 999px;
		border: 1.5px solid var(--rose-jewel);
		font-family: var(--font-sans);
		font-size: var(--text-3);
		font-weight: 600;
		cursor: pointer;
	}
	.go {
		background: var(--rose-jewel);
		color: var(--ink-on-jewel);
	}
	.go:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.quiet-go {
		background: transparent;
		color: var(--rose-ink);
	}
	/* The link's own room while a take runs, so the vowels below stay where they are. */
	.link-space {
		height: 44px;
	}
	.link {
		align-self: center;
		min-height: 44px;
		border: 0;
		background: none;
		font: inherit;
		font-size: var(--text-2);
		color: var(--rose-ink);
		text-decoration: underline;
		cursor: pointer;
	}
	.wait {
		height: 12px;
		border-radius: 999px;
		background: var(--rose-desk);
		overflow: hidden;
	}
	.wait::after {
		content: '';
		display: block;
		width: 35%;
		height: 100%;
		border-radius: inherit;
		background: transparent;
	}
	.wait.on::after {
		background: var(--rose-jewel);
		animation: sway 2.4s ease-in-out infinite alternate;
	}
	.wait.still::after {
		width: 100%;
		animation: none;
	}
	@keyframes sway {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(186%);
		}
	}
	.wait-line {
		min-height: 1.45em;
	}
	.steps {
		display: grid;
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.steps li {
		display: flex;
		gap: var(--space-8);
		align-items: baseline;
		padding: var(--space-4) var(--space-8);
		border-radius: 6px;
		line-height: 1.3;
	}
	.steps b {
		flex: none;
		width: 5.5rem;
		font-weight: 600;
		color: var(--rose-ink);
	}
	.step-text {
		flex: 1;
	}
	.steps.running li:not(.lit) {
		opacity: 0.62;
	}
	/* The running step fills from the left as its seconds pass. */
	.steps li.lit {
		background: linear-gradient(to right, var(--rose-head) var(--done), var(--rose-wash) var(--done));
	}
	.row {
		display: flex;
		gap: var(--space-8);
	}
	.vowel {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 44px;
		padding: 0;
		border: 1.5px solid var(--rose-jewel);
		border-radius: 999px;
		background: transparent;
		font-family: var(--font-ipa-label);
		font-size: var(--text-4);
		color: var(--ink-primary);
		cursor: pointer;
	}
	.later .vowel {
		flex: none;
		width: 52px;
		border-color: var(--rose); /* paler, not dashed: a dash means "verify this" in Ilya (`shape-vocabulary.test.ts`) */
	}
	.vowel.sung {
		background: var(--rose);
		border-color: var(--rose-jewel);
	}
	.vowel.selected {
		border: 2.5px solid var(--ink-primary);
	}
	.vowel.selected:not(.sung) {
		background: var(--rose-wash);
	}
	.vowel:disabled {
		cursor: default;
	}
	.tick {
		position: absolute;
		right: 4px;
		top: 4px;
		width: 11px;
		height: 11px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.mark {
		padding-top: var(--space-8);
		border-top: 1px solid var(--stone-300);
		font-size: var(--text-1);
		color: var(--ink-secondary);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
