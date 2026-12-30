const { createRequire } = require('module');
const req = createRequire('/home/user/Ilya/apps/web/package.json');
const { chromium } = req('playwright');
const SCORE = '/home/user/Ilya/docs/sessions/measure-phase1_r1_2026-10-02/tchaikovsky-op38-3-voice.musicxml';
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
// Sample mezzo (as the Facebook card lane): the seven core vowels recorded; [ɪ ʌ ɨ] left for Ilya to synthesize (lane 162).
const CORE = { i: [339, 1999], e: [571, 1796], 'ɛ': [605, 1537], a: [660, 1360], 'ɑ': [679, 1187], o: [539, 968], u: [381, 942] };
const P = (step, octave, alter = 0) => ({ step, octave, alter });
// Dann's own recordings (ruled 2026-12-17 18:54 UTC); the FR pictures show the name « Voix exemple ».
const DANN = JSON.parse(require('fs').readFileSync(process.env.VOICE_FILE || '/mnt/project-files/sample-voice_shane.profiles.v2_2026-12-17.json', 'utf8')).voices[0];
function sampleVoice(L, opts) { if (process.env.TEMPLATE_VOICE) return templateVoice(L, opts); return { ...DANN, name: L === 'fr' ? 'Voix exemple' : 'Sample voice' }; }
function templateVoice(L, opts = {}) {
  const now = new Date().toISOString(); const formants = {};
  if (opts.recorded !== false) for (const [v, [f1, f2]] of Object.entries(CORE)) formants[v] = { f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', plausibility: 'plausible', source: 'measured-user', picker: 'path', noiseFloor: 'measured' };
  const v = { id: 'v', name: L === 'en' ? 'Sample voice' : 'Voix exemple', createdAt: now, updatedAt: now, formants, voiceType: 'mezzo-soprano' };
  if (opts.recorded !== false) v.calibratedAt = now;
  if (opts.characteristics !== false) v.characteristics = { rangeLow: P('G', 3), rangeHigh: P('A', 5), tessituraLow: P('C', 4), tessituraHigh: P('E', 5), passaggioPrimary: P('E', 4), passaggioSecondary: P('F', 5), source: 'manual' };
  return v;
}
async function ctxFor(b, L, dev, voice /* object | null */) {
  const ctx = await b.newContext({ ...dev, permissions: ['microphone'] });
  const store = voice ? JSON.stringify({ version: 2, activeId: voice.id, voices: [voice] }) : '';
  await ctx.addInitScript(([l, s]) => { if (sessionStorage.getItem('_i')) return; sessionStorage.setItem('_i', '1'); localStorage.setItem('ilya:welcomeSeen', '1'); localStorage.setItem('ilya:firstPageSeen', '1'); localStorage.setItem('ilya:language', l); if (s) localStorage.setItem('shane.profiles.v2', s); }, [L, store]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.goto('http://localhost:5173/?capture=stub');
  await page.locator('textarea.text-input').first().waitFor({ state: 'attached', timeout: 60000 });
  await page.waitForTimeout(2500);
  return { ctx, page };
}
async function loadScore(page, file = SCORE) { await page.locator('input.hidden-input').setInputFiles(file); await page.locator('[data-word-index="0-0"]').first().waitFor({ state: 'attached', timeout: 60000 }); await page.waitForTimeout(2500); }
async function launch(extra = []) { return chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', ...extra] }); }
const isPhone = (page) => page.viewportSize().width < 768;
module.exports = { launch, ctxFor, loadScore, sampleVoice, SCORE, DESK, PHONE, isPhone };
