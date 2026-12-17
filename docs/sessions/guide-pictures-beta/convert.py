# PNG masters -> WebP for static/guide/2027a/, plus guide-figures.json (sizes for width/height).
import json, sys, os
from PIL import Image
SRC, DST, MAN = sys.argv[1], sys.argv[2], sys.argv[3]
# name -> which devices are wired (lane 164 shot list r2)
WIRED = {
 'qs-transcribe-3-paste': ['desk', 'phone'], 'qs-transcribe-4-text': ['desk', 'phone'], 'qs-transcribe-5-card': ['desk'],
 'qs-transcribe-5b-stressed': ['desk'], 'qs-transcribe-6-page': ['desk'], 'qs-transcribe-6b-legend': ['desk'],
 'qs-profile-1-name': ['desk', 'phone'], 'qs-profile-3-testline': ['desk'], 'qs-profile-4-take': ['desk'], 'qs-profile-5-space': ['desk'],
 'qs-reading-1-banner': ['desk'], 'qs-reading-2-loupe': ['desk'], 'qs-reading-4-corrections': ['desk'], 'qs-reading-5-syllables': ['desk'],
 'qs-melody-3a-legend': ['desk'], 'qs-melody-3b-system': ['desk'], 'qs-melody-5-ruler': ['desk'],
 'qs-insights-2-head': ['desk'], 'qs-insights-3-finding': ['desk'],
 'howdo-map': ['desk', 'phone'], 'howdo-map-b': ['phone'],
 'howdo-consonant-1-drag': ['desk'], 'howdo-consonant-2-after': ['desk'],
}
SRCNAME = {('howdo-map', 'phone'): 'howdo-map_{L}_phone-a', ('howdo-map-b', 'phone'): 'howdo-map_{L}_phone-b'}
os.makedirs(DST, exist_ok=True); man = {}; missing = []; total = 0
for name, devs in WIRED.items():
    for L in ('en', 'fr'):
        e = {}
        for d in devs:
            src = SRCNAME.get((name, d), name + '_{L}_' + d).format(L=L)
            p = f'{SRC}/{src}.png'
            if not os.path.exists(p): missing.append(src); continue
            im = Image.open(p).convert('RGB')
            maxw = 1400 if d == 'desk' else 780
            if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
            out = f'{DST}/{name}_{L}_{d}.webp'; im.save(out, 'WEBP', quality=80, method=6); total += os.path.getsize(out)
            e[d] = [im.width, im.height]
        if e:
            if 'desk' not in e: e['desk'] = e['phone']; e['phoneOnly'] = True
            man[f'{name}_{L}'] = e
json.dump(man, open(MAN, 'w'), indent='\t', sort_keys=True); open(MAN, 'a').write('\n')
print('files', sum(len(v) - (1 if v.get('phoneOnly') else 0) for v in man.values()), 'bytes', total, 'missing', missing)
