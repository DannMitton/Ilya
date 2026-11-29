import json, numpy as np
from PIL import Image
from scipy import ndimage

OUT = '/home/claude/out'
key = json.load(open(f'{OUT}/key.json'))
img = np.array(Image.open(f'{OUT}/p4.png').convert('L'))
H, W = img.shape
SPACE = 19.25
INK = img < 160          # ink mask, threshold stated

def window(top, bot, pad_up, pad_dn, other_top=None, other_bot=None):
    y0 = int(max(0, top - pad_up)); y1 = int(min(H, bot + pad_dn))
    if other_top is not None:  # never cross the midpoint to the neighbour line
        y1 = min(y1, other_top)
    if other_bot is not None:
        y0 = max(y0, other_bot)
    return y0, y1

def features(y0, y1):
    strip = INK[y0:y1]
    if strip.size == 0: return None
    # drop staff lines: any scanline over 55% of width is a rule, not text
    per = strip.sum(1)
    wide = per > 0.55 * W
    strip = strip.copy(); strip[wide] = False
    per = strip.sum(1)
    tot = int(per.sum())
    if tot < 200: return None
    mx = per.max()
    core = per >= 0.5 * mx
    idx = np.where(core)[0]
    # longest contiguous run of core scanlines
    runs, s = [], idx[0]
    for a, b in zip(idx, idx[1:]):
        if b != a + 1: runs.append((s, a)); s = b
    runs.append((s, idx[-1]))
    c0, c1 = max(runs, key=lambda r: r[1] - r[0])
    ch = c1 - c0 + 1
    asc = int(per[:c0].sum()); dsc = int(per[c1+1:].sum())
    # connected components reaching well outside the core
    lab, n = ndimage.label(strip)
    out_cc = 0; cc = 0
    for sl in ndimage.find_objects(lab):
        ys = sl[0]; h = ys.stop - ys.start
        if h < 4 or (sl[1].stop - sl[1].start) < 3: continue
        cc += 1
        if ys.start < c0 - 0.18 * ch or ys.stop > c1 + 0.18 * ch: out_cc += 1
    return dict(ink=tot, core_h=int(ch),
                asc=round(asc / tot, 4), dsc=round(dsc / tot, 4),
                out=round((asc + dsc) / tot, 4),
                cc=cc, cc_out=out_cc,
                cc_out_frac=round(out_cc / cc, 4) if cc else None)

rows = []
for s in map(str, range(1, 17)):
    rt, rb = key['key'][s]; gt, gb = key['ger'][s]
    mid = (rb + gt) / 2
    r = features(*window(rt, rb, 0.85 * SPACE, 0, other_top=int(mid)))
    g = features(*window(gt, gb, 0, 0.85 * SPACE, other_bot=int(mid)))
    rows.append((s, r, g))

print(f"{'sys':>3} | {'CYRILLIC out':>12} {'cc_out':>7} {'ink':>6} | {'LATIN out':>10} {'cc_out':>7} {'ink':>6}")
print('-' * 72)
R, G = [], []
for s, r, g in rows:
    if not r or not g:
        print(f'{s:>3} | INCOMPLETE'); continue
    R.append(r); G.append(g)
    print(f"{s:>3} | {r['out']:>12.4f} {r['cc_out_frac']:>7.3f} {r['ink']:>6} |"
          f" {g['out']:>10.4f} {g['cc_out_frac']:>7.3f} {g['ink']:>6}")

def stat(v, k): 
    a = np.array([x[k] for x in v], float); return a.min(), a.mean(), a.max()
print()
for k in ('out', 'cc_out_frac'):
    rl, rm, rh = stat(R, k); gl, gm, gh = stat(G, k)
    print(f"{k:12} Cyrillic {rl:.3f}..{rh:.3f} (mean {rm:.3f})   Latin {gl:.3f}..{gh:.3f} (mean {gm:.3f})"
          f"   SEPARATED: {rh < gl}")
