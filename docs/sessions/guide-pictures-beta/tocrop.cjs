// INSIGHTS crops: the head (step 2) and one finding (step 3), from page 1 of the paper.
const { launch, ctxFor, loadScore, sampleVoice, DESK } = require('./lib.cjs');
const { R, setBand, toTab, OUT, fillScorePiece } = require('./shoot.cjs');
(async () => { const b = await launch();
 for (const L of (process.env.LANGS || 'en,fr').split(',')) {
  const { ctx, page } = await ctxFor(b, L, DESK, sampleVoice(L));
  await loadScore(page); await fillScorePiece(page); await setBand(page, R.INPUT, false);
  await toTab(page, R.INSIGHTS); await page.waitForTimeout(5000);
  await page.setViewportSize({ width: 1440, height: 2200 }); await page.waitForTimeout(1500);
  const pp = page.locator('.paper-page').filter({ visible: true }).first(); const pb = await pp.boundingBox();
  // head: from the page top to the end of the first section after "How this key sits"
  const key = pp.getByText(/^(How this key sits for you|Cette tonalité vous convient-elle\?)$/i).first();
  const kb = await key.boundingBox().catch(() => null);
  const where = pp.getByText(/^(Where this piece meets your voice|Là où cette pièce rencontre votre voix)$/i).first();
  const wb = await where.boundingBox().catch(() => null);
  // One finding that names its bars, as the picture's description says. The first on the page may speak of the whole song.
  const box = pp.locator('.comment.event', { hasText: /each leap crosses|chaque saut franchit/ }).first();
  const fb = await box.boundingBox().catch(() => null);
  console.log(L, !!kb, !!wb, fb);
  if (kb) await page.screenshot({ path: `${OUT}/qs-insights-2-head_${L}_desk.png`, clip: { x: pb.x, y: pb.y, width: pb.width, height: kb.y - pb.y - 6 } });
  if (fb) await page.screenshot({ path: `${OUT}/qs-insights-3-finding_${L}_desk.png`, clip: { x: pb.x + 20, y: fb.y - 14, width: pb.width - 40, height: fb.height + 28 } });
  await ctx.close(); }
 await b.close(); })();
