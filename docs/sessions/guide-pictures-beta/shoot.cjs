// GUIDE beta pictures (r2 shot list). Run against a dev server on 5173 serving the shoot build.
const { launch, ctxFor, loadScore, sampleVoice, DESK, PHONE, isPhone } = require('./lib.cjs');
const _l = require('./lib.cjs');
const OUT = process.env.OUT || '/home/user/shoot/png';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : ['en', 'fr'];
const DEVS = process.env.DEVS ? process.env.DEVS.split(',') : ['desk', 'phone'];
const SCAN = '/home/user/Ilya/tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf';
const POEM = 'Гаснут дальней Альпухары\nЗолотистые края,\nНа призывный звон гитары\nВыйди, милая моя!';
const R = {
  CONTROLS: /^(controls|les commandes)$/i, REPERTOIRE: /^(repertoire|répertoire)$/i, PIECE: /^(piece|pièce)$/i, INPUT: /^(input|entrée)$/i,
  ANALYSIS: /^(analysis|analyse)$/i, VOICE: /^(voice|voix)$/i, TEXT: /^(TEXT|TEXTE)$/, MELODY: /^(MELODY|CHANT)$/, INSIGHTS: /^(INSIGHTS|APERÇUS)$/,
};
const band = (page, re) => page.getByRole('button', { name: re }).and(page.locator(':not([data-link])')).first();
async function setBand(page, re, open) { const b = band(page, re); if (!(await b.count()) || !(await b.isVisible().catch(() => false))) return; const ex = (await b.getAttribute('aria-expanded')) === 'true'; if (ex !== open) { await b.click(); await page.waitForTimeout(600); } }
async function sheetOpen(page) { const bx = await band(page, R.INPUT).boundingBox().catch(() => null); return !!bx && bx.y < page.viewportSize().height - 60; }
async function openSheet(page) { if (!isPhone(page) || (await sheetOpen(page))) return; await page.locator('.drawer-pull').click(); await page.waitForTimeout(1000); }
async function closeSheet(page) { if (!isPhone(page) || !(await sheetOpen(page))) return; await page.locator('.drawer-pull').click(); await page.waitForTimeout(1000); }
async function toTab(page, re) { await closeSheet(page); await page.getByRole('tab', { name: re }).click(); await page.waitForTimeout(2500); }
async function toMelody(page) {
  await toTab(page, R.MELODY);
  await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 60000 }); await page.waitForTimeout(1500);
  // Leave the app's own octave reading (a bass reads a treble line an octave lower); do not press As written (Fable r4).
  await page.waitForTimeout(1500);
}
const bb = async (loc) => { const b = await loc.first().boundingBox(); if (!b) throw new Error('no box'); return b; };
// Screenshot the viewport, or a clip around one or more locators (padded, kept inside the viewport).
async function shot(page, name, locs, pad = 16, minW = 0) {
  await page.waitForTimeout(500);
  const path = `${OUT}/${name}.png`;
  if (!locs) return page.screenshot({ path });
  const boxes = []; for (const l of [].concat(locs)) boxes.push(await bb(l));
  const vw = page.viewportSize();
  let x0 = Math.min(...boxes.map(b => b.x)) - pad, y0 = Math.min(...boxes.map(b => b.y)) - pad;
  let x1 = Math.max(...boxes.map(b => b.x + b.width)) + pad, y1 = Math.max(...boxes.map(b => b.y + b.height)) + pad;
  if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2; }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(vw.width, x1); y1 = Math.min(vw.height, y1);
  return page.screenshot({ path, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
}
async function fillScorePiece(page) {
  await openSheet(page); await setBand(page, R.INPUT, false); await setBand(page, R.PIECE, true);
  const f = page.getByPlaceholder(/^(Opera, song cycle|Opéra, cycle)/).first(); if (await f.count()) { await f.fill('Op. 38, no. 3'); await page.keyboard.press('Tab'); }
  const tr = page.getByLabel(/^(Poet or librettist|Poète ou librettiste)$/).first(); if (await tr.count()) { await tr.click(); await page.waitForTimeout(400); await page.locator('input.select-search').first().fill('Tolst'); await page.waitForTimeout(600); const o = page.getByRole('option', { name: /Tolsto/ }).first(); if (await o.count()) await o.click(); }
  await page.waitForTimeout(400); await setBand(page, R.PIECE, false); await closeSheet(page);
}
async function fillPiece(page, L) {
  // Fill the song's title so the page head is not the placeholder (Fable r1, item 9).
  await openSheet(page); await setBand(page, R.INPUT, false); await setBand(page, R.PIECE, true);
  const set = async (ph, v) => { const f = page.getByPlaceholder(ph).first(); if (await f.count()) { await f.fill(v).catch(e => console.log('meta', String(ph), e.message.split('\n')[0])); await page.keyboard.press('Tab'); await page.waitForTimeout(300); } };
  await set(/^(Aria or song title|Aria ou titre du chant)$/, 'Серенада Дон-Жуана');
  await set(/^(Opera, song cycle|Opéra, cycle)/, 'Op. 38, no. 1');
  const pick = async (ph, typed, re) => { const tr = page.getByLabel(ph).first(); if (!(await tr.count())) return console.log('no field', String(ph)); await tr.click(); await page.waitForTimeout(400); const f = page.locator('input.select-search').first(); await f.fill(typed); await page.waitForTimeout(600);
    const o = page.getByRole('option', { name: re }).first(); if (await o.count()) await o.click(); else { console.log('no option', String(re)); await page.keyboard.press('Enter'); } await page.waitForTimeout(400); };
  await pick(/^(Composer|Compositrice ou compositeur)$/, 'Tchaik', /Tchaikovsky|Tchaïkovski|Чайковск/);
  await pick(/^(Poet or librettist|Poète ou librettiste)$/, 'Tolst', /Tolsto/);
  await page.keyboard.press('Tab'); await setBand(page, R.PIECE, false);
}
// Make the viewport tall enough to hold a whole paper page, then shoot that page (the page foot carries the legend).
async function tallPaper(page, name, idx = 0) {
  const vw = page.viewportSize(); await page.setViewportSize({ width: vw.width, height: isPhone(page) ? 2400 : 2200 }); await page.waitForTimeout(1500);
  const pp = page.locator('.paper-page').nth(idx); await pp.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
  const b = await bb(pp); await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: Math.min(b.width + 16, page.viewportSize().width), height: Math.min(b.height + 16, page.viewportSize().height - b.y) } });
  await page.setViewportSize(vw); await page.waitForTimeout(800);
}
async function drawerShot(page, name) { await page.waitForTimeout(500); if (isPhone(page)) return page.screenshot({ path: `${OUT}/${name}.png` }); return page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: 0, y: 48, width: 512, height: page.viewportSize().height - 48 } }); }
async function tapWord(page, w) { const l = page.locator(`${isPhone(page) ? '.reading-aid' : '.paper-container'} [data-word-index]`, { hasText: w }).first(); await l.scrollIntoViewIfNeeded(); try { await l.click({ timeout: 5000 }); } catch { await l.focus(); await page.keyboard.press('Enter'); } }
const S = {};
// ---------- Transcribe ----------
S.transcribe = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, null);
  await fillPiece(page, L);
  await openSheet(page); await setBand(page, R.INPUT, true);
  await page.locator('textarea.text-input').first().fill(POEM); await page.waitForTimeout(3500);
  const inputBand = band(page, R.INPUT);
  const receipt = page.locator('textarea.text-input').first();
  await receipt.scrollIntoViewIfNeeded();
  await shot(page, `qs-transcribe-3-paste_${L}_${dn}`, isPhone(page) ? null : [inputBand, receipt, page.getByText(/^(4 lines|4 lignes|4 vers)$/).first()], 6);
  await closeSheet(page);
  await page.getByRole('tab', { name: R.TEXT }).click(); await page.waitForTimeout(2000);
  await shot(page, `qs-transcribe-4-text_${L}_${dn}`, isPhone(page) ? null : [page.locator('.paper-container .paper-page').first().locator('h1, .title, [class*=title]').first(), page.locator('.paper-container [data-word-index]').last()], 40, 1000);
  if (isPhone(page)) { await ctx.close(); return; } // phone reading view opens no card on a tap (finding); the card shots are desk crops
  // the word card
  await tapWord(page, 'Альпухары'); await page.waitForTimeout(1800);
  await openSheet(page); await setBand(page, R.ANALYSIS, true);
  const card = page.locator('.atom').first(); await card.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(600);
  const anaBand = band(page, R.ANALYSIS);
  const syl = page.locator('.stress-circle').nth(2);
  await syl.click().catch(e => console.log('syl3', e.message.split('\n')[0])); await page.waitForTimeout(900);
  const src = page.getByRole('button', { name: /^(Composer|Compositrice ou compositeur)$/ }).first();
  await src.scrollIntoViewIfNeeded().catch(() => {});
  await shot(page, `qs-transcribe-5-card_${L}_${dn}`, [anaBand, src], 12, 0);
  await src.click().catch(e => console.log('composer', e.message.split('\n')[0])); await page.waitForTimeout(1500);
  await card.evaluate(e => e.scrollIntoView({ block: 'center' })).catch(() => {}); await page.waitForTimeout(500);
  await shot(page, `qs-transcribe-5b-stressed_${L}_${dn}`, [anaBand, page.locator('.ribbon-body').first()], 12);
  // settle призывный with Dictionary
  await closeSheet(page);
  await tapWord(page, 'призывный'); await page.waitForTimeout(1500);
  await openSheet(page); await setBand(page, R.ANALYSIS, true);
  await page.locator('.stress-circle').nth(1).click().catch(e => console.log('syl2', e.message.split('\n')[0])); await page.waitForTimeout(700);
  await page.getByRole('button', { name: /^(Dictionary|Dictionnaire)$/ }).first().click().catch(e => console.log('dict', e.message.split('\n')[0])); await page.waitForTimeout(1500);
  await closeSheet(page);
  await page.reload(); await page.locator('.paper-container [data-word-index]').nth(5).waitFor({ state: 'attached', timeout: 120000 }); await page.waitForTimeout(3000); // no selection box on призывный (Fable r2)
  await shot(page, `qs-transcribe-6-page_${L}_${dn}`, [page.locator('.paper-container .paper-page').first().locator('h1, .title, [class*=title]').first(), page.locator('.paper-container [data-word-index]').last()], 40, 1000);
  { const vw = page.viewportSize(); await page.setViewportSize({ width: vw.width, height: 2200 }); await page.waitForTimeout(1500);
    const pp = page.locator('.paper-container .paper-page').first(); const pb = await bb(pp);
    const lg = pp.getByText(/^(Verified in dictionary|Vérifié dans le dictionnaire)$/).first(); const lb = await bb(lg);
    await page.screenshot({ path: `${OUT}/qs-transcribe-6b-legend_${L}_${dn}.png`, clip: { x: pb.x, y: lb.y - 24, width: pb.width, height: pb.y + pb.height - lb.y + 24 } });
    await page.setViewportSize(vw); }
  await ctx.close();
};

// ---------- Profile ----------
S.profile = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, null);
  await openSheet(page); await setBand(page, R.INPUT, false); await setBand(page, R.VOICE, true);
  const vb = band(page, R.VOICE); await vb.scrollIntoViewIfNeeded();
  const name = page.locator('input[type=text]').last(); await name.fill(L === 'en' ? 'Sample voice' : 'Voix exemple'); await page.waitForTimeout(300);
  const start = page.getByRole('button', { name: /^(start|commencer|démarrer)$/i }).first();
  await shot(page, `qs-profile-1-name_${L}_${dn}`, isPhone(page) ? null : [vb, start, page.getByText(/storage|stockage/i).first()], 14);
  await start.click(); await page.waitForTimeout(900);
  await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles|enregistrer vos voyelles)/i }).first().click(); await page.waitForTimeout(900);
  await page.getByLabel('Mezzo-soprano').first().check(); await page.waitForTimeout(400);
  await page.getByRole('button', { name: /^(begin|commencer)$/i }).click(); await page.waitForTimeout(900);
  await page.locator('.wizard, .calibration, body').getByRole('button', { name: /^(start|commencer|démarrer)$/i }).first().click();
  await page.waitForTimeout(2600);
  const panel = async () => isPhone(page) ? null : [page.getByRole('button', { name: /back|retour/i }).first(), page.locator('.drawer, .sheet, aside').getByText(/./).last()];
  if (isPhone(page)) await drawerShot(page, `qs-profile-3-testline_${L}_${dn}`); else await shot(page, `qs-profile-3-testline_${L}_${dn}`, [page.getByRole('button', { name: /back|retour/i }).first(), page.getByText(/^(Fry|Friture)$/).first()], 20, 470);
  await page.getByRole('button', { name: /^(continue|continuer)$/i }).click({ timeout: 30000 }); await page.waitForTimeout(1500);
  // a take of [i], caught mid-fry
  const go = page.getByRole('button', { name: /^(start|commencer|démarrer) \[i\]/i }).first();
  await go.click().catch(e => console.log('start i', e.message.split('\n')[0]));
  await page.getByText(/(in vocal fry\.|en friture vocale\.)/).first().waitFor({ timeout: 20000 }).catch(e => console.log('fry prompt', e.message.split('\n')[0])); await page.waitForTimeout(50);
  if (isPhone(page)) await drawerShot(page, `qs-profile-4-take_${L}_${dn}`); else { const bk = await bb(page.getByRole('button', { name: /back|retour/i }).first()); const st = await bb(page.getByRole('button', { name: /^(stop|arrêter)$/i }).first()); const x0 = Math.max(0, bk.x - 20), x1 = Math.max(st.x + st.width + 20, x0 + 470); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/qs-profile-4-take_${L}_${dn}.png`, clip: { x: x0, y: Math.max(0, bk.y - 20), width: x1 - x0, height: st.y + st.height + 8 - Math.max(0, bk.y - 20) } }); }
  await ctx.close();
  // the vowel space, on the sample voice
  const v = await ctxFor(b, L, dev, sampleVoice(L));
  const p2 = v.page; await openSheet(p2); await setBand(p2, R.INPUT, false); await setBand(p2, R.VOICE, true);
  await p2.getByRole('button', { name: /^(your vowel space|votre espace vocalique)/i }).first().click().catch(e => console.log('space', e.message.split('\n')[0])); await p2.waitForTimeout(2500);
  await drawerShot(p2, `qs-profile-5-space_${L}_${dn}`);
  await p2.screenshot({ path: `${OUT}/qs-profile-5-spacefull_${L}_${dn}.png`, fullPage: true });
  await v.ctx.close();
};
// ---------- MELODY and INSIGHTS ----------
S.melody = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, sampleVoice(L));
  await loadScore(page); await fillScorePiece(page); if (!isPhone(page)) await setBand(page, R.INPUT, false);
  await toMelody(page);
  await shot(page, `qs-melody-3-page_${L}_${dn}`, null);
  const leg = page.locator('.score-page').first().locator('ul.legend, [class*=legend]').first();
  await shot(page, `qs-melody-3a-legend_${L}_${dn}`, [leg], 3).catch(e => console.log('legend', e.message.split('\n')[0]));
  const hit = page.locator(`.score-page [data-hit^="${process.env.SYS_HIT || 'm32-'}"]`).first(); await hit.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  { const pb = await bb(page.locator('.score-page').first()); const hb = await bb(hit); await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/qs-melody-3b-system_${L}_${dn}.png`, clip: { x: pb.x, y: Math.max(0, hb.y - (Number(process.env.SYS_TOP) || 20)), width: pb.width, height: Number(process.env.SYS_H) || 135 } }); }
  await hit.click(); await page.locator('.loupe .loupe-body').waitFor({ timeout: 20000 }); await page.waitForTimeout(1200);
  await shot(page, `qs-melody-4-loupe_${L}_${dn}`, [page.locator('.loupe').first()], 10);
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  await page.locator('.score-page').first().evaluate(e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(600);
  await openSheet(page); await setBand(page, R.PIECE, true);
  await page.getByRole('button', { name: /^(Try another key|Essayer une autre tonalité)$/ }).first().click(); await page.waitForTimeout(1200);
  const radios = page.locator('.node-hit[role=radio]'); const n = await radios.count(); let sel = -1;
  for (let i = 0; i < n; i++) if ((await radios.nth(i).getAttribute('aria-checked')) === 'true') sel = i;
  await radios.nth(Math.max(0, sel - 1)).click().catch(e => console.log('stop', e.message.split('\n')[0])); await page.mouse.move(5, 5); await page.waitForTimeout(6000);
  await shot(page, `qs-melody-5-ruler_${L}_${dn}`, null);
  await ctx.close();
};
S.insights = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, sampleVoice(L));
  await loadScore(page); await fillScorePiece(page); if (!isPhone(page)) await setBand(page, R.INPUT, false);
  await toTab(page, R.INSIGHTS); await page.waitForTimeout(5000);
  await tallPaper(page, `qs-insights-2-page1_${L}_${dn}`, 0);
  await tallPaper(page, `qs-insights-3-page2_${L}_${dn}`, 1).catch(e => console.log('p2', e.message.split('\n')[0]));
  await ctx.close();
};
// ---------- How do I ----------
S.consonant = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, sampleVoice(L));
  await loadScore(page); await fillScorePiece(page); if (!isPhone(page)) await setBand(page, R.INPUT, false);
  await tapWord(page, 'дивно'); await page.waitForTimeout(1500);
  await openSheet(page); await setBand(page, R.INPUT, false); await setBand(page, R.ANALYSIS, true);
  const card = page.locator('.ribbon-body').first(); await card.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(700);
  const atom = page.locator('.atom.draggable', { hasText: 'в' }).first(); const a = await bb(atom);
  const x0 = a.x + a.width / 2, y0 = a.y + a.height / 2;
  await page.mouse.move(x0, y0); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x0 + i * 4.5, y0 + i * 0.6); await page.waitForTimeout(30); }
  const ab = band(page, R.ANALYSIS);
  await shot(page, `howdo-consonant-1-drag_${L}_${dn}`, [card], 14);
  await page.mouse.up(); await page.waitForTimeout(600); await page.mouse.move(5, 5); await page.waitForTimeout(800);
  await shot(page, `howdo-consonant-2-after_${L}_${dn}`, [card], 14);
  await ctx.close();
};

// ---------- Correct Ilya's reading (scan) ----------
S.reading = async (b, L, dev, dn) => {
  const { ctx, page } = await ctxFor(b, L, dev, sampleVoice(L));
  await page.locator('input.hidden-input').setInputFiles(SCAN);
  await page.locator('[data-word-index]').nth(5).waitFor({ state: 'attached', timeout: 600000 }); await page.waitForTimeout(4000);
  await openSheet(page); await setBand(page, R.INPUT, true);
  const banner = page.getByText(/(synthesis from an image|synthèse qu.Ilya a faite)/i).first();
  await banner.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(600);
  const bx = banner.locator('xpath=ancestor::*[contains(@class,"banner") or contains(@class,"notice")][1]');
  await shot(page, `qs-reading-1-banner_${L}_${dn}`, [banner], 8).catch(e => console.log('banner', e.message.split('\n')[0]));
  await page.screenshot({ path: `${OUT}/qs-reading-1-bannerfull_${L}_${dn}.png` });
  // Correct the scan's sung words in LYRICS first, so SYLLABLES shows a true reading (Dann 2026-12-20: "these images are for posterity").
  // Words from the engraved score of the same song (score-parser approval sunless-01-engraved).
  if (!process.env.NO_LYRICS_FIX) {
    // A scan's words arrive in LYRICS, which INPUT already shows.
    const ta = page.locator('textarea.text-input').filter({ visible: true }).first();
    console.log('LYRICS BEFORE', JSON.stringify((await ta.inputValue().catch(() => '')).slice(0, 400)));
    await ta.fill('Комнатка тесная, тихая, милая;\nТень непроглядная, тень безответная;\nДума глубокая, песня унылая;\nВ бьющемся сердце надежда заветная,\nБыстрый полёт за мгновеньем мгновения;\nВзор неподвижный на счастье далёкое;\nМного сомнения, много терпения.\nВот она, ночь моя, ночь одинокая.'); await page.keyboard.press('Tab'); await page.waitForTimeout(4000);
    console.log('LYRICS AFTER', JSON.stringify((await ta.inputValue().catch(() => '')).slice(0, 120)));
    await page.screenshot({ path: `${OUT}/zz-lyrics_${L}_${dn}.png` });
  }
  await setBand(page, R.INPUT, false);
  await toMelody(page);
  if (!process.env.NO_LYRICS_FIX) { // the reading skips bar 8's fourth note, so every later syllable sits one note early: clear placements from that note to the end, then place from it (96/96)
    const h = page.locator('.score-page [data-hit^="m7-"]'); console.log('m7 hits', await h.count());
    await h.nth(3).scrollIntoViewIfNeeded(); await h.nth(3).click(); await page.locator('.loupe .loupe-body').waitFor({ timeout: 20000 }); await page.waitForTimeout(1000);
    const lp = page.locator('.loupe').first(); await lp.getByRole('tab', { name: /^(syllables|syllabes)$/i }).first().click(); await page.waitForTimeout(600);
    const tg = lp.locator('.loupe-syl-toggle'); if ((await tg.getAttribute('aria-expanded')) !== 'true') { await tg.click(); await page.waitForTimeout(1000); }
    const slots = page.locator('.loupe-syl-slot'); const texts = await slots.allTextContents(); const k = texts.findIndex(t => t.startsWith('серд'));
    console.log('serd slot', k, texts.slice(k - 3, k + 3));
    await lp.getByRole('button', { name: /^(Clear placements|Retirer les placements)$/ }).first().click(); await page.waitForTimeout(500);
    await lp.getByRole('button', { name: /^(to the end|jusqu.à la fin)$/ }).first().click(); await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/zz-fix1_${L}.png` });
    const fh = lp.getByRole('button', { name: /^(Place from here|Placer à partir d.ici)$/ }).first(); console.log('fromHere enabled', await fh.isEnabled());
    if (process.env.FROM_HERE !== '0') { await fh.click(); await page.waitForTimeout(1500); }
    await page.screenshot({ path: `${OUT}/zz-fix2_${L}.png` });
    console.log('UNPLACED NOW', JSON.stringify(await slots.evaluateAll(es => es.map((e, i) => e.classList.contains('is-placed') ? '' : i + ':' + e.textContent).filter(Boolean))));
    await page.keyboard.press('Escape'); await page.waitForTimeout(800);
    const cl = page.locator('.loupe').getByRole('button', { name: /^(close|fermer)$/i }).first(); if (await cl.isVisible().catch(() => false)) await cl.click();
    await page.locator('.score-page').first().evaluate(e => e.scrollIntoView({ block: 'start' })); await page.waitForTimeout(800);
  }
  await page.locator('.score-page [data-hit]').first().click(); await page.locator('.loupe .loupe-body').waitFor({ timeout: 20000 }); await page.waitForTimeout(1200);
  const tag = page.locator('.loupe').first();
  const next = page.getByRole('button', { name: /^(Next bar|Mesure suivante)/i }).first();
  let found = false;
  const BAR = Number(process.env.BAR ?? 1);
  if (process.env.SAMPLE) { for (let i = 0; i < 18; i++) { await shot(page, `zz-bar-${i}_${L}_${dn}`, [tag], 4); await next.click().catch(() => {}); await page.waitForTimeout(900); } await ctx.close(); return; }
  for (let i = 0; i < BAR; i++) { await next.click().catch(() => {}); await page.waitForTimeout(900); }
  console.log('short bar found', found);
  await shot(page, `qs-reading-2-loupe_${L}_${dn}`, [tag], 0);
  const vw = page.viewportSize(); await page.setViewportSize({ width: vw.width, height: isPhone(page) ? 1100 : 1700 }); await page.waitForTimeout(1200);
  const pane = async (re, name) => {
    await tag.getByRole('tab', { name: re }).first().click().catch(e => console.log('tab', String(re), e.message.split('\n')[0])); await page.waitForTimeout(800);
    const tg = tag.locator('.loupe-syl-toggle'); if ((await tg.getAttribute('aria-expanded')) !== 'true') { await tg.click(); await page.waitForTimeout(1200); }
    await shot(page, name, [tag], 0);
  };
  if (process.env.PROBE_SYL) { await tag.getByRole('tab', { name: /^(syllables|syllabes)$/i }).first().click(); await page.waitForTimeout(800);
    const tg = tag.locator('.loupe-syl-toggle'); if ((await tg.getAttribute('aria-expanded')) !== 'true') { await tg.click(); await page.waitForTimeout(1200); }
    const info = await page.locator('.loupe-syl-slot').evaluateAll(es => es.map((e, i) => (e.classList.contains('is-placed') ? '' : 'UNPLACED ') + i + ':' + e.textContent).filter(x => x.startsWith('UNPLACED')));
    console.log('SLOTS', await page.locator('.loupe-syl-slot').count(), JSON.stringify(info)); await ctx.close(); return; }
  await pane(/^corrections$/i, `qs-reading-4-corrections_${L}_${dn}`);
  await pane(/^(syllables|syllabes)$/i, `qs-reading-5-syllables_${L}_${dn}`);
  await ctx.close();
};
/** labels: [{text, box:{x,y,width,height}, at:'top'|'bottom'|'left'|'right'|'inside-right', dx, dy}] */
async function overlay(page, labels) {
  await page.evaluate((labels) => {
    document.getElementById('__lbl')?.remove();
    const root = document.createElement('div'); root.id = '__lbl';
    root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight); svg.style.cssText = 'position:absolute;inset:0';
    root.appendChild(svg);
    for (const l of labels) {
      const b = l.box; const tx = b.x + (l.ax ?? 0.5) * b.width, ty = b.y + (l.ay ?? 0.5) * b.height;
      const chip = document.createElement('div'); chip.textContent = l.text;
      chip.style.cssText = 'position:absolute;background:#26302b;color:#fbf8f1;font:700 12px/22px "Source Sans 3",system-ui,sans-serif;width:22px;height:22px;text-align:center;border-radius:50%;border:2px solid #fbf8f1;box-shadow:0 1px 4px rgba(0,0,0,.3)';
      if (l.outline) { const o = document.createElement('div'); const p = l.outline; o.style.cssText = `position:absolute;left:${p.x - 6}px;top:${p.y - 6}px;width:${p.width + 12}px;height:${p.height + 12}px;border:2px dashed #26302b;border-radius:26px`; root.appendChild(o); }
      root.appendChild(chip);
      const w = chip.offsetWidth, h = chip.offsetHeight;
      const cx = tx + (l.dx ?? 0), cy = ty + (l.dy ?? 0);
      chip.style.left = Math.round(Math.min(Math.max(cx - w / 2, 4), innerWidth - w - 4)) + 'px'; chip.style.top = Math.round(cy - h / 2) + 'px';
      if (l.dx || l.dy) {
        const line = document.createElementNS(NS, 'line'); line.setAttribute('x1', tx); line.setAttribute('y1', ty); line.setAttribute('x2', cx); line.setAttribute('y2', cy);
        line.setAttribute('stroke', '#26302b'); line.setAttribute('stroke-width', '1.5'); svg.appendChild(line);
        const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('cx', tx); dot.setAttribute('cy', ty); dot.setAttribute('r', '3.5'); dot.setAttribute('fill', '#26302b'); dot.setAttribute('stroke', '#fbf8f1'); dot.setAttribute('stroke-width', '1.5'); svg.appendChild(dot);
      }
    }
    document.body.appendChild(root);
  }, labels);
}

  S.map_desk = async (b, L) => {
    const { ctx, page } = await ctxFor(b, L, DESK, sampleVoice(L));
    await loadScore(page); await fillScorePiece(page); await toMelody(page);
    await setBand(page, /^(input|entrée)$/i, false);
    const hit = page.locator('.score-page [data-hit="m9-1-4"]').first(); await hit.scrollIntoViewIfNeeded(); await hit.click();
    await page.locator('.loupe .loupe-body').waitFor(); await page.waitForTimeout(1200);
    const lb = [];
    const BANDS = [['2', /^(repertoire|répertoire)$/i], ['3', /^(piece|pièce)$/i], ['4', /^(input|entrée)$/i], ['5', /^(analysis|analyse)$/i], ['6', /^(voice|voix)$/i]];
    for (const [k, re] of BANDS) lb.push({ text: k, box: await bb(band(page, re)), ax: 0.62, ay: 0.5 });
    const top = await bb(band(page, /^(repertoire|répertoire)$/i));
    const vb = await bb(band(page, /^(voice|voix)$/i));
    const bottom = vb.y + vb.height + 52;
    const panel = { x: top.x, y: top.y, width: top.width, height: bottom - top.y };
    lb.push({ text: '1', box: { x: panel.x, y: panel.y + panel.height, width: panel.width, height: 0 }, ax: 0.5, ay: 0, dy: 26, outline: panel });
    for (const [n, k] of [['7', 'TEXT'], ['8', 'MELODY'], ['9', 'INSIGHTS']]) lb.push({ text: n, box: await bb(page.getByRole('tab', { name: R[k] })), ay: 1, dy: 22 });
    lb.push({ text: '11', box: await bb(page.getByRole('button', { name: /^(LEARN|LEÇONS)$/ }).or(page.getByRole('link', { name: /^(LEARN|LEÇONS)$/ }))), ay: 1, dy: 22 });
    lb.push({ text: '10', box: await bb(page.locator('.loupe').first()), ax: 0.5, ay: 0, dy: -18 });
    await overlay(page, lb); await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/howdo-map_${L}_desk.png` }); await ctx.close();
  };
S.map_phone = async (b, L) => {
    const { ctx, page } = await ctxFor(b, L, PHONE, sampleVoice(L));
    await loadScore(page); await fillScorePiece(page); await toMelody(page);
    const hit = page.locator('.score-page [data-hit="m9-1-4"]').first(); await hit.scrollIntoViewIfNeeded(); await hit.click();
    await page.locator('.loupe .loupe-body').waitFor(); await page.waitForTimeout(1200);
    const lb = [];
    for (const [n, k] of [['7', 'TEXT'], ['8', 'MELODY'], ['9', 'INSIGHTS']]) lb.push({ text: n, box: await bb(page.getByRole('tab', { name: R[k] })), ay: 1, dy: 20 });
    lb.push({ text: '11', box: await bb(page.getByRole('button', { name: /^(LEARN|LEÇONS)$/ }).or(page.getByRole('link', { name: /^(LEARN|LEÇONS)$/ }))), ay: 1, dy: 20 });
    lb.push({ text: '10', box: await bb(page.locator('.loupe').first()), ax: 0.5, ay: 0, dy: -16 });
    lb.push({ text: '1', box: await bb(page.getByRole('button', { name: /^(controls|les commandes)$/i })), ax: 0.5, ay: 0, dy: -24 });
    await overlay(page, lb); await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/howdo-map_${L}_phone-a.png` });
    await page.evaluate(() => document.getElementById('__lbl')?.remove());
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await openSheet(page); await setBand(page, /^(input|entrée)$/i, false); await page.waitForTimeout(600);
    const lb2 = [];
    for (const [k, re] of [['REPERTOIRE', /^(repertoire|répertoire)$/i], ['PIECE', /^(piece|pièce)$/i], ['INPUT', /^(input|entrée)$/i], ['ANALYSIS', /^(analysis|analyse)$/i], ['VOICE', /^(voice|voix)$/i]]) lb2.push({ text: { REPERTOIRE: '2', PIECE: '3', INPUT: '4', ANALYSIS: '5', VOICE: '6' }[k], box: await bb(band(page, re)), ax: 0.62, ay: 0.5 });
    await overlay(page, lb2); await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/howdo-map_${L}_phone-b.png` }); await ctx.close();
  };
module.exports = { fillScorePiece, S, R, band, setBand, openSheet, closeSheet, toTab, toMelody, shot, bb, fillPiece, OUT, SCAN };
if (require.main === module) (async () => {
  const b = await launch();
  for (const L of LANGS) for (const dn of DEVS) for (const k of Object.keys(S)) {
    if (ONLY && !ONLY.includes(k)) continue;
    if ((k === 'map_desk' && dn !== 'desk') || (k === 'map_phone' && dn !== 'phone')) continue;
    if (dn === 'phone' && ['insights', 'consonant', 'melody'].includes(k)) continue;
    try { await S[k](b, L, dn === 'desk' ? DESK : PHONE, dn); console.log('ok', k, L, dn); } catch (e) { console.log('FAIL', k, L, dn, e.message.split('\n').slice(0,4).join(' / ')); }
  }
  await b.close();
})();
