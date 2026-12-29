<!--
	THE BREATHING CIRCLE (Dann 2026-12-29; `circle-on.ts` says where it stands). It draws what `VowelCapture.svelte` decides, and decides nothing about the readings: one large circle
	that is the button, the take, and the result; one word under it; and, once a vowel is kept, the ten vowels in two rows of five, the last three dashed until recorded.

	The motion is `motion.ts`: each frame asks where the circle wants to be and eases toward it. The take's own clock (`capture-ritual.svelte.ts`) moves it, and the fry pulses only while the
	session hears a steady fry. Under reduced motion the frames only set the state: nothing pulses, swells, or flies.
-->
<script module lang="ts">
	export { CIRCLE_PACE, circleOn } from './circle-on';
	/** What the stage is for while no take runs: the first vowel, the next one, a third sample, or the seven kept. */
	export type CircleMode = 'first' | 'ready' | 'again' | 'plenty';
</script>

<script lang="ts">
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { t, tv, type Language } from '$lib/i18n';
	import type { CaptureRitual, RitualCue } from '../capture-ritual.svelte';
	import type { CalibratedFormant, Vowel } from '../engine/types';
	import { CORE_VOWELS, isSung } from '../engine/sung';
	import { TAKE_SECONDS } from '../count-in';
	import { TOUR_HARDEST, TOUR_ORDER } from '../tour';
	import { vowelList } from '../finish-early';
	import { spoken } from '../vowel-names';
	import { askAgain, bracket, cueText } from '../chart/screen-logic';
	import { playExample } from '../opening/example-sound';
	import { CIRCLE_PACE } from './circle-on';
	import { say, type CircleWord } from './words';
	import { BAND, FULL, ROSE, clamp, css, disc, ease, hex, hueAt, mix, opening, places, poseAt, wordFade, type Landed, type Moment, type Pose } from './motion';

	let { language, ritual, mode, selected, next, profile, notice, noFry, reducedMotion, label, onPress, onPick, onSeeSpace, children }: {
		language: Language;
		ritual: CaptureRitual;
		mode: CircleMode;
		selected: Vowel;
		/** The vowel that comes when the landing is over, or null when nothing more is asked. */
		next: Vowel | null;
		profile: Partial<Record<Vowel, CalibratedFormant>>;
		/** What became of the last take, where the singer needs to read it. */
		notice: RitualCue | null;
		noFry: boolean;
		reducedMotion: boolean;
		/** A vowel's accessible name, with its state. */
		label: (v: Vowel) => string;
		onPress: () => void;
		onPick: (v: Vowel) => void;
		onSeeSpace: () => void;
		/** The microphone's line and the panels, under the words. */
		children?: Snippet;
	} = $props();

	/** The lock-in's times, in seconds from the landing: the vowel leaves the circle, reaches its place, and the next one comes. */
	const LEAVES = 0.55;
	const FLIGHT = 0.65;
	/** The opening into the vowel space: how long it is watched before the summary. */
	const OPEN_MS = 3000;
	const SEGMENTS = 180;

	const phase = $derived(ritual.phase);
	const running = $derived(phase !== 'idle' && phase !== 'landing' && phase !== 'asking');
	const vowel = $derived(ritual.vowel ?? selected);
	const landed = $derived<Landed>(phase !== 'landing' ? null : ritual.cue.key !== 'pacifier.captured' ? 'miss' : profile[vowel]?.uncertain ? 'apart' : 'lock');
	const kept = $derived(new Set(TOUR_ORDER.filter((v) => isSung(profile[v]))));
	const left = $derived(TOUR_HARDEST.filter((v) => !kept.has(v)));
	let opened = $state(false);
	const plenty = $derived(mode === 'plenty' && phase === 'idle');
	const rows = $derived(!running && kept.size > 0);

	// ── The words ──────────────────────────────────────────────────────────
	interface Words {
		head?: string;
		lines?: string[];
		/** Said to a screen reader; absent, the words themselves, each vowel by its spoken name. */
		ear?: string;
	}
	const w = (key: CircleWord, vars?: Record<string, string>) => say(key, language, vars);
	/** The fry hasn't come after two seconds: the stage's word gains its line. */
	let late = $state(false);
	const words = $derived.by((): Words => {
		if (opened) return { ear: t('capture.seeSpace', language) };
		if (phase === 'breathe' || phase === 'rest') return { head: w('breathe') };
		if (phase === 'sing') return { head: w('sing') };
		if (phase === 'shape') return { head: w('silence') };
		if (phase === 'listening') return late ? { head: w('fry'), lines: [w('sink')] } : { head: w('fry') };
		if (phase === 'sweep') return { head: w('fry') };
		if (phase === 'settling') return { head: w('settle') };
		const about = (cue: RitualCue): Words => ({ lines: [cueText(cue, language).eye], ear: cueText(cue, language).ear });
		if (landed === 'lock') return { head: tv('capture.cue.isCaptured', language, { v: bracket(vowel) }) };
		if (landed === 'miss') return about(ritual.cue);
		if (landed === 'apart') return {};
		if (noFry) return { head: w('noFry'), lines: [w('noFryHow')] };
		// A take that the singer stopped needs no line of its own.
		const last = notice && notice.key !== 'pacifier.cancelled' ? notice : null;
		if (mode === 'plenty') {
			const lines = last ? [cueText(last, language).eye] : [];
			if (left.length === 0) return { head: w('ten'), lines };
			const rest = vowelList(left, language);
			return { head: w('plenty'), lines: [...lines, w(left.length === 3 ? 'plenty3' : left.length === 2 ? 'plenty2' : 'plenty1', { rest })] };
		}
		if (last) return about(last);
		if (mode === 'again') return { lines: [askAgain(selected, language).eye], ear: askAgain(selected, language).ear };
		if (mode === 'first') return { head: w('seven'), lines: [w('sitting'), t('capture.cue.rest', language)] };
		return { head: tv('capture.cue.ready', language, { v: bracket(selected) }) };
	});
	const spokenWords = $derived(words.ear ?? [words.head, ...(words.lines ?? [])].filter(Boolean).join(' ').replace(/\[([^\]]+)\]/g, (_, v: Vowel) => spoken(v, language)));
	const wordsKey = $derived(JSON.stringify([words.head, words.lines]));
	/** A sentence in its parts, so each vowel is set in the phonetic face and *Ilya* in italic. */
	const pieces = (s: string) => s.split(/(\[[^\]]+\]|Ilya|vous-même)/).filter(Boolean);
	/** « See your / vowel space »: the button's words on two lines inside the circle. */
	const caption = $derived.by(() => {
		const all = t('capture.seeSpace', language).split(' ');
		return [all.slice(0, 2).join(' '), all.slice(2).join(' ')];
	});

	// ── The frames ─────────────────────────────────────────────────────────
	interface Frame extends Pose {
		d: string;
		/** The words' strength, the vowel's, and the caption's. */
		word: number;
		glyph: number;
		cap: number;
	}
	const START: Frame = { r: FULL, band: BAND, line: hex(ROSE.head), p: 0, on: 0, pulse: 0, d: disc(FULL, 0, 0), word: 1, glyph: 1, cap: 0 };
	let f = $state.raw<Frame>(START);
	/** The vowel in the circle: it changes only while it can't be seen. */
	let shown = $state<Vowel | null>(untrack(() => (mode === 'plenty' ? null : selected)));
	let gone = $state(false);
	/** The captured vowel is on its way: its place in the row waits for it, and then its tick draws itself. */
	let arriving = $state<Vowel | null>(null);
	let drawing = $state<Vowel | null>(null);

	const wanted = $derived<Vowel | null>(opened || plenty ? null : gone ? next : vowel);
	/** The line's colours, one for each short piece of the band. */
	const hues = $derived(Array.from({ length: SEGMENTS }, (_, i) => css(hueAt((i + 0.5) / SEGMENTS, ritual.frys))));
	const lit = $derived(Math.floor(f.p * SEGMENTS));
	const at = (a: number) => `${(100 + BAND * Math.sin(a)).toFixed(3)} ${(100 - BAND * Math.cos(a)).toFixed(3)}`;
	const bow = (from: number, to: number) => `M${at((from * 2 * Math.PI) / SEGMENTS)}A${BAND} ${BAND} 0 0 1 ${at((to * 2 * Math.PI) / SEGMENTS)}`;
	const BOWS = Array.from({ length: SEGMENTS }, (_, i) => bow(i, i + 1.25));

	let began = 0;
	let read = 0;
	let raf = 0;
	/** Runs the frames until nothing moves. Started again by any change of state. */
	let wake = () => {};
	$effect(() => {
		void phase;
		began = performance.now();
		late = false;
		if (phase !== 'landing') gone = false;
	});
	$effect(() => {
		void ritual.take;
		read = performance.now();
	});
	$effect(() => {
		void [phase, wanted, plenty, opened, reducedMotion];
		untrack(() => wake());
	});

	/** The take's progress now: the ritual reports it 20 times a second, and the frames fill in between. */
	function moment(now: number): Moment {
		let take = ritual.take;
		if (take && !reducedMotion && !take.holding && phase !== 'settling' && phase !== 'landing') {
			const seconds = take.part === 'breathe2' ? CIRCLE_PACE.restMs / 1000 : TAKE_SECONDS[take.part];
			take = { ...take, within: Math.min(phase === 'listening' ? 0.25 : 1, take.within + (now - read) / 1000 / seconds) };
		}
		return { phase, take, frys: ritual.frys, landed, since: (now - began) / 1000, reduced: reducedMotion };
	}

	onMount(() => {
		let was = 0;
		let still = 0;
		const frame = (now: number) => {
			const dt = Math.min(0.1, was ? (now - was) / 1000 : 0.016);
			was = now;
			const m = moment(now);
			const g = poseAt(m);
			const to = (a: number, b: number, tau: number) => (reducedMotion || Math.abs(b - a) < 0.0005 ? b : a + (b - a) * (1 - Math.exp(-dt / tau)));
			if (phase === 'listening' && m.since > 2) late = true;
			let glyph = f.glyph;
			if (shown !== wanted) {
				glyph = reducedMotion || gone ? 0 : Math.max(0, glyph - dt / 0.12);
				if (glyph === 0) shown = wanted;
			} else glyph = reducedMotion ? 1 : Math.min(1, glyph + dt / 0.4);
			const r = to(f.r, g.r, 0.11);
			const pulse = to(f.pulse, g.pulse, 0.11);
			f = {
				r,
				pulse,
				band: to(f.band, g.band, 0.22),
				line: reducedMotion ? g.line : mix(f.line, g.line, 1 - Math.exp(-dt / 0.22)),
				p: g.on ? (g.p < f.p - 0.2 || !f.on ? g.p : Math.max(f.p, to(f.p, g.p, 0.06))) : f.p,
				on: g.on ? 1 : f.on > 0.01 && !reducedMotion ? f.on * Math.exp(-dt / (phase === 'settling' ? 0.45 : 0.12)) : 0,
				d: disc(r, 2 * pulse, now / 1000),
				word: wordFade(m),
				glyph,
				cap: to(f.cap, plenty ? 1 : 0, plenty ? 0.25 : 0.07)
			};
			// At rest nothing is left to draw, so the frames stop.
			still = phase === 'idle' && !opened ? still + dt : 0;
			raf = still < 2 ? requestAnimationFrame(frame) : 0;
		};
		wake = () => {
			still = 0;
			if (!raf) {
				was = 0;
				raf = requestAnimationFrame(frame);
			}
		};
		wake();
		return () => {
			cancelAnimationFrame(raf);
			stopExample?.();
			for (const x of timers) clearTimeout(x);
		};
	});

	// ── The captured vowel goes to its place ───────────────────────────────
	let stage: HTMLElement;
	let button: HTMLButtonElement;
	let timers: ReturnType<typeof setTimeout>[] = [];
	const later = (s: number, fn: () => void) => void timers.push(setTimeout(fn, s * 1000));
	$effect(() => {
		const what = landed;
		if (what !== 'lock' && what !== 'apart') return;
		untrack(() => {
			const v = vowel;
			if (reducedMotion) return;
			arriving = v;
			later(LEAVES, () => void fly(v, what === 'lock'));
		});
		return () => {
			for (const x of timers) clearTimeout(x);
			timers = [];
			flying?.remove();
			arriving = null;
			drawing = null;
		};
	});
	let flying: HTMLElement | null = null;
	async function fly(v: Vowel, tickToo: boolean) {
		await tick();
		const place = stage.querySelector<HTMLElement>(`[data-circle-vowel="${v}"] .symbol`);
		if (!place || !stage.animate) return void (arriving = null);
		gone = true;
		const g = document.createElement('span');
		g.className = 'flying';
		g.textContent = v;
		g.setAttribute('aria-hidden', 'true');
		stage.append(g);
		flying = g;
		const home = stage.getBoundingClientRect();
		const from = button.getBoundingClientRect();
		const to = place.getBoundingClientRect();
		const own = g.getBoundingClientRect();
		const big = (from.width / 200) * (50 / parseFloat(getComputedStyle(g).fontSize));
		const x0 = from.left + from.width / 2 - home.left - own.width / 2;
		const y0 = from.top + from.height / 2 - home.top - own.height / 2;
		const x1 = to.left + to.width / 2 - home.left - own.width / 2;
		const y1 = to.top + to.height / 2 - home.top - own.height / 2;
		const move = (x: number, y: number, z: number) => `translate(${x}px, ${y}px) scale(${z})`;
		g.animate(
			[
				{ transform: move(x0, y0, big), color: '#fff', opacity: 1 },
				{ transform: move(x0 + (x1 - x0) * 0.4, y0 + (y1 - y0) * 0.5, (big + 1) / 2), color: ROSE.ink, opacity: 0.12, offset: 0.5 }, // faint as it crosses the disc's edge
				{ transform: move(x1, y1, 1), color: ROSE.ink, opacity: 1 }
			],
			{ duration: FLIGHT * 1000, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }
		);
		later(FLIGHT, () => {
			g.remove();
			arriving = null;
			if (tickToo) drawing = v;
		});
	}

	// ── The circle opens into the vowel space ──────────────────────────────
	interface Mark {
		v: Vowel;
		from: [number, number];
		to: [number, number];
	}
	let wordsBox: HTMLElement;
	/** The words' height as the circle opens: they go, and nothing under them moves. */
	let room = $state(0);
	let marks = $state.raw<Mark[]>([]);
	let open = $state(0);
	let openFor = $state(0);
	const spots = $derived(places(profile, TOUR_ORDER));
	const outline = $derived(opening(spots, open));
	function unfold() {
		const o = button.getBoundingClientRect();
		const z = 200 / o.width;
		marks = [...spots].map(([v, to]) => {
			const b = stage.querySelector(`[data-circle-vowel="${v}"] .symbol`)?.getBoundingClientRect();
			return { v, to, from: b ? [(b.left + b.width / 2 - o.left) * z, (b.top + b.height / 2 - o.top) * z] : to };
		});
		room = wordsBox.offsetHeight;
		opened = true;
		if (reducedMotion) {
			open = 1;
			openFor = 9;
		} else {
			const t0 = performance.now();
			const step = (now: number) => {
				openFor = Math.max(0, now - t0) / 1000;
				open = ease(clamp(openFor / 1.3));
				if (openFor < OPEN_MS / 1000) requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		}
		setTimeout(onSeeSpace, OPEN_MS);
	}

	// ── Presses ────────────────────────────────────────────────────────────
	let stopExample: (() => void) | null = null;
	function press() {
		stopExample?.();
		if (opened) return;
		if (plenty) unfold();
		else onPress();
	}
	function hear() {
		stopExample?.();
		stopExample = playExample(
			() => {},
			() => (stopExample = null)
		);
	}
	const inert = $derived(opened || landed === 'lock' || landed === 'apart');
	const does = $derived(plenty ? t('capture.seeSpace', language) : w(running ? 'stop' : 'record', { v: spoken(vowel, language) }));
	const seen = $derived(clamp((f.r - 25) / 15));
</script>

{#snippet text(s: string)}
	{#each pieces(s) as x, i (i)}{#if x === 'Ilya'}<em>Ilya</em>{:else if x === 'vous-même'}<span class="whole">{x}</span>{:else if x.startsWith('[')}<span class="ipa">{x}</span>{:else}{x}{/if}{/each}
{/snippet}

<div class="stage" class:ended={plenty || opened} bind:this={stage} data-circle={phase} data-circle-mode={mode}>
	<p class="sr-only" role="status" aria-live="polite">{spokenWords}</p>
	<button type="button" class="circle" aria-label={does} aria-disabled={inert || undefined} bind:this={button} onclick={() => !inert && press()}>
		<svg viewBox="0 0 200 200" aria-hidden="true">
			{#if opened}
				<path d={outline} fill={css(mix(hex(ROSE.jewel), hex('#F1E0E4'), open))} stroke={ROSE.ink} stroke-width="1.5" stroke-linejoin="round" stroke-opacity={0.35 * open} />
				{#each marks as m, i (m.v)}
					{@const q = ease(clamp(openFor - 0.12 * i))}
					<text class="mark" x={m.from[0] + (m.to[0] - m.from[0]) * q} y={m.from[1] + (m.to[1] - m.from[1]) * q + 7} font-size={18 + 6 * q} stroke-width={5 * q}>{m.v}</text>
				{/each}
			{:else}
				<circle cx="100" cy="100" r={f.band} fill="none" stroke={css(f.line)} stroke-width="10" />
				<g fill="none" stroke-width="10" opacity={f.on} data-line={f.p.toFixed(3)}>
					{#each BOWS as d, i (i)}{#if i < lit}<path {d} stroke={hues[i]} stroke-linecap={i === 0 ? 'round' : undefined} />{/if}{/each}
					{#if f.p > 0.003}<path d={bow(Math.max(0, f.p * SEGMENTS - 1), Math.min(f.p * SEGMENTS, SEGMENTS - 0.01))} stroke={css(hueAt(f.p, ritual.frys))} stroke-linecap="round" />{/if}
				</g>
				<!-- The vowel twice: in ink on the paper, and in white where the disc is behind it. -->
				{#if shown}<text class="vowel out" x="100" y="117" opacity={f.glyph}>{bracket(shown)}</text>{/if}
				<path d={f.d} fill={ROSE.jewel} opacity={seen} />
				<clipPath id="circle-disc"><path d={f.d} /></clipPath>
				<g clip-path="url(#circle-disc)" opacity={seen}>{#if shown}<text class="vowel in" x="100" y="117" opacity={f.glyph}>{bracket(shown)}</text>{/if}</g>
				<g class="cap" opacity={f.cap}>{#if f.cap > 0.01}<text x="100" y="95">{caption[0]}</text><text x="100" y="117">{caption[1]}</text>{/if}</g>
			{/if}
		</svg>
	</button>

	<div class="words" aria-hidden="true" style:opacity={f.word} style:min-height={room ? `${room}px` : undefined} bind:this={wordsBox}>
		{#key wordsKey}
			<div class="said">
				{#if words.head}<p class="word" class:long={words.head.length > 16}>{@render text(words.head)}</p>{/if}
				{#each words.lines ?? [] as line, i (i)}<p class:quiet={mode === 'first' && i > 0}>{@render text(line)}</p>{/each}
			</div>
		{/key}
	</div>
	{#if noFry && phase === 'idle'}<button type="button" class="hear" onclick={hear}>{w('hear')}</button>{/if}
	{@render children?.()}

	<div class="vowels" class:away={!rows} class:swell={plenty} inert={!rows} role="group" aria-label={tv('capture.vowels', language)}>
		{#each TOUR_ORDER as v (v)}
			<button
				type="button"
				class:later={!CORE_VOWELS.includes(v) && !kept.has(v)}
				class:now={v === selected && !plenty && !opened && phase !== 'landing'}
				class:left={opened && kept.has(v)}
				data-circle-vowel={v}
				aria-label={label(v)}
				aria-pressed={v === selected}
				onclick={() => !inert && onPick(v)}
			>
				<span class="symbol" class:waiting={arriving === v}>{v}</span>
				{#if kept.has(v) && !profile[v]?.uncertain && arriving !== v}
					<svg class="tick" class:draws={drawing === v} viewBox="0 0 16 14" aria-hidden="true"><path d="M2 7.5 6 11.5 14 2.5" /></svg>
				{/if}
			</button>
		{/each}
	</div>
</div>

<style>
	.stage {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-12);
		padding-top: var(--space-8);
	}
	.circle {
		width: min(18rem, 72vw, 42vh);
		aspect-ratio: 1;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;
		transition: width 0.5s ease-in-out;
		-webkit-tap-highlight-color: transparent;
	}
	.ended .circle {
		width: min(15rem, 60vw, 36vh);
	}
	.circle[aria-disabled] {
		cursor: default;
	}
	.circle:focus-visible {
		outline: 3px solid var(--ink-primary);
		outline-offset: 4px;
	}
	.circle svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.vowel {
		font-family: var(--font-ipa-label);
		font-size: 50px; /* type: in the drawing's own units, a quarter of the circle */
		text-anchor: middle;
	}
	.out {
		fill: var(--rose-ink);
	}
	.in,
	.cap {
		fill: #fff;
	}
	.cap {
		font-family: var(--font-sans);
		font-size: 17.5px; /* type: in the drawing's own units */
		font-weight: 600;
		text-anchor: middle;
	}
	.mark {
		font-family: var(--font-ipa-label);
		text-anchor: middle;
		fill: var(--rose-ink);
		stroke: var(--paper-light);
		stroke-linejoin: round;
		paint-order: stroke;
	}
	.words {
		width: 100%;
		min-height: 7.5rem;
		text-align: center;
	}
	.said {
		animation: said 0.35s ease-out;
	}
	@keyframes said {
		from {
			opacity: 0;
		}
	}
	.words p {
		margin: var(--space-8) 0 0;
		font-size: var(--text-4);
		line-height: 1.4;
		text-wrap: balance;
	}
	.words .quiet {
		margin-top: var(--space-16);
		font-size: var(--text-3);
		color: var(--ink-secondary);
	}
	.words .word {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 2.75rem; /* type: the stage's one word, read from arm's length while singing */
		font-weight: 300;
		line-height: 1.15;
		color: var(--rose-ink);
	}
	.words .word.long {
		font-size: clamp(1.5rem, 7vw, 2rem); /* type: a sentence in the word's place, on one line on a phone */
	}
	.whole {
		white-space: nowrap;
	}
	.ipa {
		font-family: var(--font-ipa-label);
		font-weight: 400;
	}
	.word .ipa {
		font-size: 0.84em;
	}
	.hear {
		min-height: 44px;
		padding: 0 var(--space-20);
		border: 0;
		background: none;
		color: var(--rose-ink);
		font: inherit;
		font-size: var(--text-4);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;
	}
	.vowels {
		display: grid;
		grid-template-columns: repeat(5, 3.25rem);
		gap: var(--space-8) var(--space-12);
		justify-content: center;
		animation: said 0.3s ease-out;
	}
	.vowels.away {
		visibility: hidden;
	}
	.vowels button {
		position: relative;
		height: 3.25rem;
		padding: 0 0 0.5rem;
		border: 1.5px solid var(--rose-ink);
		border-radius: 50%;
		background: none;
		color: var(--ink-primary);
		font-family: var(--font-ipa-label);
		font-size: 1.45rem; /* type: the vowel in its small circle */
		line-height: 1;
		cursor: pointer;
	}
	.vowels .later {
		border-style: dashed;
	}
	.vowels .now {
		color: var(--rose-ink);
		background: var(--rose-wash);
		box-shadow: inset 0 0 0 1px var(--rose-ink);
	}
	.vowels .left {
		visibility: hidden;
	}
	.vowels button:focus-visible,
	.hear:focus-visible {
		outline: 3px solid var(--ink-primary);
		outline-offset: 2px;
	}
	.symbol {
		display: inline-block;
	}
	.waiting {
		opacity: 0;
	}
	.tick {
		position: absolute;
		left: calc(50% - 7.5px);
		bottom: 5px;
		width: 15px;
		height: 13px;
	}
	.tick path {
		fill: none;
		stroke: #2f6b3a; /* the one green outside the take: a vowel Ilya kept */
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 20;
	}
	.draws path {
		animation: draws 0.3s ease-out;
	}
	@keyframes draws {
		from {
			stroke-dashoffset: 20;
		}
	}
	/* The seven kept: their circles swell together, once. The dashed ones stay still. */
	.swell button:not(.later) {
		animation: swell 1.1s ease-in-out 0.25s;
	}
	@keyframes swell {
		50% {
			transform: scale(1.1);
			background: var(--rose-wash);
		}
	}
	/* A short window: the circle gives up its room first, so the ten vowels stay in view. */
	@media (max-height: 800px) {
		.stage {
			gap: var(--space-8);
			padding-top: 0;
		}
		.circle {
			width: min(16rem, 72vw, 38vh);
		}
		.ended .circle {
			width: 24vh;
		}
		.words {
			min-height: 6rem;
		}
		.words p {
			margin-top: var(--space-4);
			font-size: var(--text-3);
			line-height: 1.35;
		}
		.ended .word,
		.ended .word.long {
			font-size: 1.625rem; /* type: the heading on a short phone, on one line in both languages */
		}
		.vowels {
			grid-template-columns: repeat(5, 3rem);
			gap: var(--space-4) var(--space-12);
		}
		.vowels button {
			height: 3rem;
		}
	}
	@media (max-width: 359px) {
		.vowels {
			column-gap: var(--space-4);
		}
	}
	.stage > :global(.flying) {
		position: absolute;
		left: 0;
		top: 0;
		font-family: var(--font-ipa-label);
		font-size: 1.45rem; /* type: as in its small circle */
		line-height: 1;
		pointer-events: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.circle {
			transition: none;
		}
		.said,
		.vowels,
		.draws path,
		.swell button:not(.later) {
			animation: none;
		}
	}
</style>
