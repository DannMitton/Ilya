import json, sys, re
lang = sys.argv[1]; man = json.load(open('guide-figures.json'))
rows = [l for l in open('/mnt/project-files/guide/pictures/beta/alt-text_r4_2026-12-19.md').read().split('\n') if re.match(r'^\| \d+ \|', l)]
alts = [ [c.strip() for c in r.split('|')[1:-1]] for r in rows ]
order = ['qs-transcribe-3-paste','qs-transcribe-4-text','qs-transcribe-5-card','qs-transcribe-5b-stressed','qs-transcribe-6-page','qs-transcribe-6b-legend','qs-profile-1-name','qs-profile-3-testline','qs-profile-4-take','qs-profile-5-space','qs-reading-1-banner','qs-reading-2-loupe','qs-reading-4-corrections','qs-reading-5-syllables','qs-melody-3a-legend','qs-melody-3b-system','qs-melody-5-ruler','qs-insights-2-head','qs-insights-3-finding','howdo-map','howdo-consonant-1-drag','howdo-consonant-2-after']
h = ['<!doctype html><meta charset=utf-8><style>body{font:14px "Source Sans 3",system-ui,sans-serif;background:#f4f1ea;margin:24px;color:#222}h1{font-size:22px}.r{display:grid;grid-template-columns:260px 1fr 300px;gap:18px;align-items:start;border-top:1px solid #ccc;padding:14px 0}.r img{max-width:100%;max-height:520px;border:1px solid #bbb;border-radius:6px}.n{font-weight:700;font-size:16px}.a{color:#555;font-style:italic}.ph{max-height:520px}</style>',
     f'<h1>GUIDE pictures, 2027a beta, {"English" if lang=="en" else "French"} (shoot build 54ef8fbf: N.324 build (cloud-lane-169 30ba64ee), Dann’s bass voice)</h1>']
for i, name in enumerate(order):
    e = man.get(f'{name}_{lang}', {}); a = alts[i]
    alt = (a[2] if lang == 'en' else a[3]).replace('\\u00A0', '\u00a0').replace(' (see note 1)', '')
    imgs = ''
    if not e.get('phoneOnly'): imgs += f'<img src="webp/{name}_{lang}_desk.webp">'
    if 'phone' in e: imgs += f'<div style="margin-top:8px">Phone:</div><img class=ph src="webp/{name}_{lang}_phone.webp">'
    if name == 'howdo-map': imgs += f'<img class=ph src="webp/howdo-map-b_{lang}_phone.webp">'
    h.append(f'<div class=r><div><div class=n>{a[0]}. {a[1]}</div><div>{name}</div></div><div>{imgs}</div><div class=a>{alt}</div></div>')
open(f'contact-sheet_{lang}.html', 'w').write('\n'.join(h))
