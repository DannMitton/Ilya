<script lang="ts">
  import { onMount } from 'svelte';
  import type { Language } from '$lib/i18n';
  import { DEAD_IOS_KEY, DECLINE_KEY, declineIsFresh } from '$lib/install-decline';
  import { installPlatform } from '$lib/install-platform';

  import { plainLabel } from '$lib/first-success';

  interface Props {
    language?: Language;
    /** Lane 148 fix 3: the singer has seen Ilya work once (`first-success.ts`); the banner waits until then. */
    ready?: boolean;
    /** A phone held upright: the reason line names the phone, so it shows there only. */
    phone?: boolean;
    /** Lane 158: the singer is at work in CONTROLS on the phone layout (the drawer is raised); the banner waits until it lowers. */
    busy?: boolean;
  }

  let { language = 'en', ready = false, phone = false, busy = false }: Props = $props();


  // The 'beforeinstallprompt' event is a de facto web standard, implemented
  // by Chromium browsers, but is not part of TypeScript's DOM lib, so the
  // event and its payload are typed by hand here rather than assumed as 'any'.
  interface BeforeInstallPromptEvent extends Event {
    prompt(): Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  }

  interface Strings {
    heading: string;
    body: string;
    install: string;
    dismiss: string;
    ios_heading: string;
    ios_body: string;
    /** Ratified by Dann 2026-11-09 23:14. The banner stays down for Chrome on iOS wherever this is not a string. */
    ios_chrome_body: string | null;
    ios_dismiss: string;
    /** Lane 148 fix 3 (Dann 2026-12-14): why installing helps, shown on a phone only. */
    phone_reason: string;
  }

  const strings: Record<'en' | 'fr', Strings> = {
    en: {
      heading: 'Make <em>Ilya</em> yours',
      body: 'Install <em>Ilya</em> on this device for your own persistent workspace. It works offline too.',
      install: 'Install',
      dismiss: 'Not now',
      ios_heading: 'Add <em>Ilya</em> to your Home Screen',
      ios_body: 'Tap the <strong>Share</strong> button below, then choose <strong>Add to Home Screen</strong>.',
      ios_chrome_body: 'In Chrome, tap the <strong>Share</strong> button at the right inside the address bar, tap <strong>View More</strong>, then choose <strong>Add to Home Screen</strong>.',
      ios_dismiss: 'Got it',
      phone_reason: 'It helps keep your songs and your voice profile on this phone.'
    },
    fr: {
      heading: "Faites d'<em>Ilya</em> le vôtre",
      body: "Installez <em>Ilya</em> sur cet appareil pour disposer de votre propre espace de travail persistant. <em>Ilya</em> fonctionne aussi hors ligne.",
      install: 'Installer',
      dismiss: 'Plus tard',
      ios_heading: 'Ajoutez <em>Ilya</em> à votre écran d’accueil',
      ios_body: 'Appuyez sur le bouton <strong>Partager</strong> en bas, puis choisissez <strong>Sur l’écran d’accueil</strong>.',
      ios_chrome_body: 'Dans Chrome, appuyez sur le bouton <strong>Partager</strong>, à droite dans la barre d’adresse, puis sur <strong>Afficher plus</strong>, et choisissez <strong>Sur l’écran d’accueil</strong>.',
      ios_dismiss: 'Compris',
      phone_reason: 'Cela aide à garder vos chants et votre profil vocal sur ce téléphone.'
    }
  };

  let deferredPrompt = $state<BeforeInstallPromptEvent | null>(null);
  let visible = $state(false);
  let isIos = $state(false);
  let isChrome = $state(false);
  /** The delay this platform waits once the banner may rise (iOS 6 s, others 8 s), or null while it may not. */
  let delay = $state<number | null>(null);
  /* The delay starts at the first success, not at the page's open: a banner over the first song is in the way of the first song. */
  $effect(() => {
    if (!ready || delay === null) return;
    const wait = delay;
    const timer = setTimeout(() => { due = true; }, wait);
    return () => clearTimeout(timer);
  });

  /* NEVER OVER THE SINGER'S TYPING (lane 158; found on Dann's iPhone 2026-12-15). The first typed line is a first success, so the
     banner's delay could end while the keyboard was still up, and the banner rose over the text box. Now it rises only once no
     text field has focus and CONTROLS is down, after a short settle, and it steps aside (without a decline) if a field takes focus. */
  const SETTLE_MS = 1500;
  let due = $state(false);
  let typing = $state(false);
  const editable = (el: Element | null): boolean =>
    el instanceof HTMLTextAreaElement ||
    (el instanceof HTMLInputElement && !['button', 'checkbox', 'radio', 'range', 'submit', 'reset', 'file', 'color'].includes(el.type)) ||
    (el instanceof HTMLElement && el.isContentEditable);
  $effect(() => {
    const read = () => { typing = editable(document.activeElement); };
    const later = () => setTimeout(read, 0);
    read();
    document.addEventListener('focusin', read);
    document.addEventListener('focusout', later);
    return () => { document.removeEventListener('focusin', read); document.removeEventListener('focusout', later); };
  });
  $effect(() => {
    if (!due || visible || typing || busy) return;
    const timer = setTimeout(() => { if (mayAsk()) visible = true; due = false; }, SETTLE_MS);
    return () => clearTimeout(timer);
  });
  const shown = $derived(visible && !typing && !busy);

  // N.105. Every storage call here is wrapped, because a private-mode Safari
  // throws on write and a thrown decline must not take the banner's own logic
  // down with it. On a throw we behave as though nothing is stored, which is
  // the state the singer was in before this item.

  /** May Ilya ask right now? Read at each decision point, never cached. */
  function mayAsk(): boolean {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(DECLINE_KEY);
    } catch {
      // localStorage unavailable (private browsing)
    }
    return !declineIsFresh(stored, new Date());
  }

  /** Record a decline. One key, one rule, both platforms. */
  function recordDecline() {
    try {
      localStorage.setItem(DECLINE_KEY, new Date().toISOString());
    } catch {
      // localStorage unavailable (private browsing)
    }
  }

  onMount(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    // The iOS path's old key. sessionStorage, so it died with the tab and
    // nothing reads it now. Removed rather than left to sit.
    try {
      sessionStorage.removeItem(DEAD_IOS_KEY);
    } catch {
      // sessionStorage unavailable (private browsing)
    }

    const ua = navigator.userAgent;
    const platform = installPlatform(ua);

    if (platform !== 'other') {
      isIos = true;
      isChrome = platform === 'ios-chrome';
      // Chrome on iOS is held down until its instruction line is a ratified string.
      if (mayAsk() && (!isChrome || typeof t.ios_chrome_body === 'string')) {
        delay = 6000;
      }
      return;
    }

    // The listener stays registered and still calls preventDefault even when
    // a decline is fresh. Returning before it would hand the singer Chrome's
    // own install affordance in place of this banner, which is a second nag
    // in the shape of a fix. Only the banner is held back.
    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      if (!mayAsk()) return;
      delay = 8000;
    });
  });

  async function install() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    // A dismissed native prompt is a decline too. An accepted one writes
    // nothing: the app is installed, and display-mode: standalone above
    // already keeps the banner down.
    if (outcome === 'dismissed') recordDecline();
    deferredPrompt = null;
    visible = false;
  }

  function dismiss() {
    visible = false;
    deferredPrompt = null;
    recordDecline();
  }

  let t = $derived(strings[language] ?? strings.en);

  /* THE SHARE GLYPH (closing polish lane, step 3, desk default): an open-topped rounded square with an arrow rising from its middle, drawn from
     plain shapes, not Apple's symbol. Inserted after the first `</strong>` (the word Share or Partager) so the strings stay as ratified. */
  const SHARE_GLYPH =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:inline-block;width:1em;height:1em;margin-left:0.2em;vertical-align:-0.15em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/><path d="M12 15V3M8 7l4-4 4 4"/></svg>';
  const withGlyph = (html: string) => html.replace('</strong>', `</strong>${SHARE_GLYPH}`);
</script>

{#if shown}
  <div class="install-prompt" role="region" aria-label={plainLabel(isIos ? t.ios_heading : t.heading)}>
    <div class="install-prompt-inner">
      <p class="install-heading">{@html isIos ? t.ios_heading : t.heading}</p>
      <p class="install-body">{@html isIos ? withGlyph(isChrome ? (t.ios_chrome_body ?? '') : t.ios_body) : t.body}</p>
      {#if phone}<p class="install-body">{t.phone_reason}</p>{/if}
      <div class="install-actions">
        {#if !isIos}
          <button class="install-btn-primary" onclick={install}>{t.install}</button>
        {/if}
        <button class="install-btn-ghost" onclick={dismiss}>{isIos ? t.ios_dismiss : t.dismiss}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .install-prompt {
    position: fixed;
    /* This cleared the phone's 56px tab bar, which N.73 S1 deleted. Not
       bottom: 0, which is the only other honest value: this is a floating
       card with an 8px radius and a drop shadow, and flush against the
       viewport edge it loses both, under the iOS home indicator. 16px is a
       gap, where 56px was clearance for furniture. */
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    width: min(480px, calc(100vw - 32px));
    background: var(--paper, #f5f0e8);
    border: 1px solid var(--sage);
    border-radius: 12px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.12);
    padding: 20px 24px;
    z-index: 9000;
    animation: slide-up 0.3s ease;
  }

  /* CLEAR OF THE PULL AND PRINT (lane 148 fix 3). Wherever the CONTROLS pull exists (under 1400 wide, `layout.ts`), the banner stands in the
     middle of the screen, over the song's words only: the pull holds the bottom edge, PRINT and Read sit under the page, and the reading view's
     way back to the page and the tabs hold the top. Measured at 390 by 844 and 820 by 1180, EN and FR. The desk keeps the bottom. */
  @media (max-width: 1399.98px) {
    .install-prompt {
      bottom: auto;
      top: 50%;
      transform: translate(-50%, -50%);
      padding: 1rem 1rem;
      animation-name: rise-in;
    }
    .install-prompt-inner { gap: 0.5rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .install-prompt { animation: none; }
  }

  @keyframes rise-in {
    from { opacity: 0; transform: translate(-50%, calc(-50% + 12px)); }
    to   { opacity: 1; transform: translate(-50%, -50%); }
  }

  @keyframes slide-up {
    from { opacity: 0; transform: translateX(-50%) translateY(12px); }
    to   { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  .install-prompt-inner { display: flex; flex-direction: column; gap: 8px; }

  .install-heading {
    font-family: 'Source Serif 4', serif;
    font-size: var(--text-3);
    font-weight: 600;
    color: var(--ink, #1a1612);
    margin: 0;
  }

  .install-body {
    font-family: 'Source Sans 3', sans-serif;
    font-size: var(--text-2);
    color: var(--ink-secondary, #5a5248);
    margin: 0;
    line-height: 1.5;
  }

  .install-actions { display: flex; gap: 0.5rem; margin-top: 4px; }

  /* PILL ENDS, N.108 increment 4. Ruled by Dann 2026-09-03 from the
     calibration ritual's own two buttons (`CalibrationWizard.svelte`'s
     `.wizard-primary` and `.wizard-secondary`, `border-radius: 999px`):
     "The buttons shown here can form the template. Can we make other
     buttons share its rounded ends?" Only the corners move; the fill, the
     border, the type and the padding are untouched. */
  .install-btn-primary {
    font-family: 'Source Sans 3', sans-serif;
    font-size: var(--text-2);
    font-weight: 600;
    background: var(--sage-jewel);
    color: var(--ink-on-jewel);
    border: none;
    border-radius: 999px;
    padding: 0.5rem 1rem;
    cursor: pointer;
    transition: background 0.15s;
  }

  .install-btn-primary:hover { background: var(--sage-ink); }

  .install-btn-ghost {
    font-family: 'Source Sans 3', sans-serif;
    font-size: var(--text-2);
    color: var(--ink-secondary, #5a5248);
    background: transparent;
    border: 1px solid var(--border, #d4cec8);
    border-radius: 999px;
    padding: 0.5rem 1rem;
    cursor: pointer;
  }

  .install-btn-ghost:hover { background: var(--surface-subtle, #ede8e0); }

  @media print { .install-prompt { display: none; } }
</style>
