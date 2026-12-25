// N.72 (Dann's ruling, 2026-08-16). MINIMUM FORM ONLY: a new deploy must be
// able to reach a singer who already has Ilya loaded.
//
// THE BUG THIS ENDS. This was the literal 'ilya-v1' and never changed, so every
// deploy shipped a BYTE-IDENTICAL service worker. The browser only installs a
// new worker when the script's bytes differ, so it never installed one, the old
// worker went on serving `cached || networkFetch`, and the first version a
// tester loaded was the version they kept forever. Dann's words: that is not a
// feature gap, it is a delivery failure, and it grows with every commit.
//
// `__BUILD_VERSION__` is replaced at build time by `scripts/stamp-sw.mjs` with
// SvelteKit's own per-build version. **That script exits non-zero if it cannot
// stamp**, because a silent failure would ship this placeholder to everyone and
// reproduce the exact bug while looking fine.
//
// DELIBERATELY NOT IN THIS: `skipWaiting`, `clients.claim`, and the update
// prompt. Dann ruled them separable polish. The accepted cost is that a new
// worker WAITS until every client is gone, so a singer may need to close the
// tab rather than merely reload.
const CACHE_VERSION = 'ilya-__BUILD_VERSION__';
const CACHE_STATIC = `${CACHE_VERSION}-static`;

const APP_SHELL = [
  '/',
  '/favicon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// EVERYTHING ILYA PROMISES OFFLINE IS KEPT, not only what a singer has opened.
// `scripts/stamp-sw.mjs` writes `/offline-files.json` from the finished build, so
// no part can be added to Ilya and left off the list:
// - `shell`: the app's own scripts and styles. Kept while the worker installs,
//   all or nothing, so a stored page always has the scripts it names.
// - `files`: every other file, with a hash of its bytes: the converters, the PDF
//   and HEIC readers, the poem reader, the fonts, and the GUIDE's pictures. Kept
//   in the background once the page asks (`src/lib/keep-offline.ts`), and never
//   while a score is being read. Row 113 did this for the HEIC decoder alone.
// - `light`: the few of those kept even where data is dear (a cellular connection,
//   or a browser that saves data), so a page of music can still be drawn. There,
//   whatever else the singer has used is kept too, and whatever this browser has
//   downloaded already, at no cost.
// - `scan`: what the score reader needs beside its models (homr-web keeps those).
//   Kept once a score has been read (homr-web then holds its models), never ahead of it.
// The dictionary is in none of them: the app keeps it in IndexedDB.
const LIST = '/offline-files.json';
/** What this cache holds, url to hash. A file whose hash moved is fetched again. */
const KEPT = '/offline-kept.json';
const AT_ONCE = 2; // few, and `priority: 'low'`: the singer's own requests come first
/** Where homr-web keeps its models. It exists once a score has been read. */
const READER_MODELS = 'homr-web-models';

const readJson = (cache, url) =>
  cache.match(url).then((hit) => (hit ? hit.json() : null)).catch(() => null);

/** A missing file can be answered with the app's page: that is not the file. */
const isTheFile = (url, response) =>
  response.ok && (url.endsWith('.html') || !(response.headers.get('content-type') || '').includes('text/html'));

async function fetchList() {
  const response = await fetch(LIST, { cache: 'no-cache' });
  if (!isTheFile(LIST, response)) throw new Error('no list of offline files');
  return response;
}

async function installShell() {
  const cache = await caches.open(CACHE_STATIC);
  const response = await fetchList();
  const { shell } = await response.clone().json();
  await cache.addAll([...APP_SHELL, ...shell]);
  await cache.put(LIST, response);
}

/**
 * Bring this cache up to the list. A file another of Ilya's caches holds with the
 * same hash is copied, so an update downloads only what changed. A file that fails
 * is left for the next time; nothing here ever rejects a page.
 *
 * `network`: may anything be fetched at all. `all`: may everything be; where not,
 * only `light`, `used` (what the page has loaded on this visit), the score reader
 * once it has read a score, and what the browser holds already. A browser may not
 * hold a large file it has just downloaded, so a used part is asked for by name.
 * `signal`: stop, the page needs the connection.
 */
async function keepFiles({ network, all, used = [], signal }) {
  const cache = await caches.open(CACHE_STATIC);
  if (network) {
    await fetchList().then((response) => cache.put(LIST, response)).catch(() => {});
    if (!(await cache.match('/'))) await cache.add('/').catch(() => {});
  }
  const list = await readJson(cache, LIST);
  if (!list) return;
  const kept = (await readJson(cache, KEPT)) || {};
  const others = [];
  for (const key of await caches.keys()) {
    if (!key.startsWith('ilya-') || key === CACHE_STATIC) continue;
    const other = await caches.open(key);
    others.push({ cache: other, kept: (await readJson(other, KEPT)) || {} });
  }
  const held = async (url) => {
    for (const c of [cache, ...others.map((o) => o.cache)]) if (await c.match(url)) return true;
    return false;
  };
  const wanted = Object.entries(list.files);
  const scanned = await caches.has(READER_MODELS);
  for (const entry of Object.entries(list.scan)) if (scanned || (await held(entry[0]))) wanted.push(entry);
  const wantedHere = new Set([...list.shell, ...list.light, ...used]);
  // The score reader's own files, and the workers it runs in, whose requests no page can name.
  if (scanned) for (const [url] of wanted) if (/^\/(omr|_app\/immutable\/workers)\//.test(url)) wantedHere.add(url);

  const keep = async ([url, hash]) => {
    // A file under /_app/immutable/ is named by its content: held is right.
    const named = url.startsWith('/_app/immutable/');
    if ((named || kept[url] === hash) && (await cache.match(url))) return;
    let response;
    for (const other of others) {
      if (!response && (named || other.kept[url] === hash)) response = await other.cache.match(url);
    }
    if (!response) {
      if (!network) return;
      if (all || wantedHere.has(url)) response = await fetch(url, { cache: named ? 'default' : 'no-cache', priority: 'low', signal });
      else response = await alreadyHere(url, hash);
      if (!response || !isTheFile(url, response)) return;
    }
    await cache.put(url, response);
    kept[url] = hash;
    await cache.put(KEPT, new Response(JSON.stringify(kept)));
  };
  const work = async () => {
    for (let entry = wanted.shift(); entry && !signal?.aborted; entry = wanted.shift()) await keep(entry).catch(() => {});
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
}

/** The file as the browser's own cache holds it, if it holds this build's. Nothing is downloaded. */
async function alreadyHere(url, hash) {
  const response = await fetch(url, { cache: 'only-if-cached', mode: 'same-origin' }).catch(() => null);
  if (!response || !response.ok) return null;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer()));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('').startsWith(hash) ? response : null;
}

/** One round at a time. A round that is asked for while the same one runs is that one. */
let round = null;
let rounds = Promise.resolve();
const pause = () => round?.stop.abort();
function keep(all, used) {
  if (round && round.all === all && !round.stop.signal.aborted) return rounds;
  pause();
  const mine = (round = { all, stop: new AbortController() });
  rounds = rounds
    .then(() => keepFiles({ network: self.navigator?.onLine !== false, all, used, signal: mine.stop.signal }))
    .catch(() => {})
    .finally(() => { if (round === mine) round = null; });
  return rounds;
}

self.addEventListener('install', (event) => {
  event.waitUntil(installShell());
});

// The page asks after every load, after every reading, and whenever the connection
// changes, so a download that was cut short is finished later.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'keep-offline-files') event.waitUntil(keep(event.data.all === true, event.data.used ?? []));
  if (event.data?.type === 'pause-offline-files') pause();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // Take what the older caches hold before they go: the singer may be offline now.
    keepFiles({ network: false })
      .catch(() => {})
      .then(() => caches.keys())
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('ilya-') && key !== CACHE_STATIC)
            .map((key) => caches.delete(key))
        )
      )
  );
});

// Row 163. How long the page may take from the network before the stored one
// serves in its place (a slow connection must not hold the first paint). A fetch
// that outlasts the wait still lands in the cache, so the next open is current.
const NAVIGATE_WAIT_MS = 3000;

function networkFirstPage(request, event) {
  const cached = () =>
    caches.open(CACHE_STATIC).then((cache) => cache.match(request).then((hit) => hit || cache.match('/')));
  const network = fetch(request).then((response) => {
    if (response && response.status === 200 && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_STATIC).then((cache) => cache.put(request, copy)).catch(() => {});
    }
    return response;
  });
  // Keep the worker alive for a fetch that loses the race, so it can still update the cache.
  event.waitUntil(network.catch(() => {}));
  const late = new Promise((resolve) => setTimeout(() => resolve(null), NAVIGATE_WAIT_MS));
  return Promise.race([network, late])
    .then((response) => (response && response.ok ? response : cached().then((hit) => hit || response || network)))
    .catch(() => cached().then((hit) => hit || network));
}

async function networkFirstFile(request, event) {
  const cache = await caches.open(CACHE_STATIC);
  const stored = await cache.match(request);
  try {
    const response = await fetch(request);
    if (response.status === 200 && response.type === 'basic' && isTheFile(request.url, response)) {
      const etag = response.headers.get('etag');
      if (!stored || !etag || stored.headers.get('etag') !== etag) {
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
    }
    return response;
  } catch (err) {
    if (stored) return stored;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // Never intercept dictionary files — app manages these in IndexedDB
  if (url.pathname.includes('dictionary.') && url.pathname.endsWith('.json')) return;
  // Lane 146b: nor the compact binaries (`.bin`, `.bin.gz`), kept once in IndexedDB as one ArrayBuffer each.
  if (url.pathname.includes('dictionary.') && (url.pathname.endsWith('.bin') || url.pathname.endsWith('.bin.gz'))) return;

  // homr's models, about 213 MB, are kept by homr-web in a cache of its own.
  if (/^\/omr\/models\/[0-9a-f]{64}\//.test(url.pathname)) return;

  // The rest of the score reader. The host marks these files `max-age=0`, so the
  // browser's HTTP cache will not serve them offline. Network first, because their
  // names do not carry their content and the parts must match each other.
  if (url.pathname.startsWith('/omr/')) {
    event.respondWith(networkFirstFile(request, event));
    return;
  }

  // Network-first for version probe (powers the update notice)
  if (url.pathname.endsWith('/_app/version.json')) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  // Network-first for dictionary manifest
  if (url.pathname.endsWith('dictionary-manifest.json')) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
    return;
  }

  // Row 163 (Dann 2026-10-30 14:04). The page itself is fetched fresh while the
  // network answers: a stored `/` names the entry files of the build that stored
  // it, and after a deploy those files no longer exist, so serving it stale left a
  // returning singer a blank page once. Offline (or after NAVIGATE_WAIT_MS) the
  // stored page serves, as before.
  if (request.mode === 'navigate' || url.pathname === '/') {
    event.respondWith(networkFirstPage(request, event));
    return;
  }

  // Stale-while-revalidate for everything else
  event.respondWith(
    caches.open(CACHE_STATIC).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request).then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        });
        // After a deploy the next worker holds the new files while this one still serves.
        return cached || networkFetch.catch((err) => caches.match(request).then((hit) => hit || Promise.reject(err)));
      })
    )
  );
});
