# Seat GuideFigure in GuideContent.svelte (EN and FR) from the alt-text ruling file. Idempotent: strips earlier GuideFigure lines first.
import re, sys
SRC = '/home/user/Ilya/apps/web/src/lib/components/Reading/GuideContent.svelte'
ALT = sys.argv[1]
rows = [[c.strip() for c in l.split('|')[1:-1]] for l in open(ALT).read().split('\n') if re.match(r'^\| \d+ \|', l)]
alt = {int(r[0]): (r[2], r[3]) for r in rows}
# (screen id, step number or entry id, [(figure name, alt row)])
PLAN = [
 ('guide-qs-transcribe', 3, [('qs-transcribe-3-paste', 1)]),
 ('guide-qs-transcribe', 4, [('qs-transcribe-4-text', 2)]),
 ('guide-qs-transcribe', 5, [('qs-transcribe-5-card', 3), ('qs-transcribe-5b-stressed', 4)]),
 ('guide-qs-transcribe', 6, [('qs-transcribe-6-page', 5), ('qs-transcribe-6b-legend', 6)]),
 ('guide-qs-profile', 1, [('qs-profile-1-name', 7)]),
 ('guide-qs-profile', 3, [('qs-profile-3-testline', 8)]),
 ('guide-qs-profile', 4, [('qs-profile-4-take', 9)]),
 ('guide-qs-profile', 5, [('qs-profile-5-space', 10)]),
 ('guide-qs-reading', 1, [('qs-reading-1-banner', 11)]),
 ('guide-qs-reading', 2, [('qs-reading-2-loupe', 12)]),
 ('guide-qs-reading', 4, [('qs-reading-4-corrections', 13)]),
 ('guide-qs-reading', 5, [('qs-reading-5-syllables', 14)]),
 ('guide-qs-melody', 3, [('qs-melody-3a-legend', 15), ('qs-melody-3b-system', 16)]),
 ('guide-qs-melody', 5, [('qs-melody-5-ruler', 17)]),
 ('guide-qs-insights', 2, [('qs-insights-2-head', 18)]),
 ('guide-qs-insights', 3, [('qs-insights-3-finding', 19)]),
 ('guide-start-map', None, [('howdo-map', 20), ('howdo-map-b', 20)]),
 ('guide-do-move-consonant', None, [('howdo-consonant-1-drag', 21), ('howdo-consonant-2-after', 22)]),
]
s = open(SRC).read()
s = re.sub(r'\n\t*<GuideFigure [^\n]*/>', '', s)
s = re.sub(r" <GuideFigure name=\"[^\"]*\" alt=\{'(?:[^'\\\\]|\\\\.)*'\} \{language\} />", '', s)
split = s.index('{:else}', s.index("{#if language === 'fr'}"))
halves = {'fr': (0, split), 'en': (split, len(s))}
def js(t):
    t = t.replace('\\u00A0', '\u00a0').replace('\\u00a0', '\u00a0').replace(' (see note 1)', '')
    return "'" + t.replace('\\', '\\\\').replace("'", "\\'") + "'"
def fig(name, row, L, ind):
    a = alt[row][0 if L == 'en' else 1]
    return f' <GuideFigure name="{name}" alt={{{js(a)}}} {{language}} />'
out = s
for L in ('fr', 'en'):
    for screen, step, figs in PLAN:
        a, b = (0, out.index('{:else}', out.index("{#if language === 'fr'}"))) if L == 'fr' else (out.index('{:else}', out.index("{#if language === 'fr'}")), len(out))
        seg = out[a:b]
        if step is not None:
            i = seg.index(f'data-screen="{screen}"'); j = seg.index('<ol class="qs-steps">', i)
            k = j
            for _ in range(step): k = seg.index('<li>', k + 1)
            e = seg.index('</li>', k)
            ins = ''.join(fig(n, r, L, '') for n, r in figs)
            seg = seg[:e].rstrip() + ins + seg[e:]
        else:
            i = seg.index(f'id="{screen}"'); e = seg.index('</div>', i)  # end of the guide-entry
            if screen == 'guide-start-map': e = seg.index('</dl>', i) + len('</dl>')
            ins = ''.join(fig(n, r, L, '') for n, r in figs)
            seg = seg[:e].rstrip() + ins + seg[e:]
        out = out[:a] + seg + out[b:]
# retire the [PICTURE] marks now served (keep any CHECK AT FREEZE note)
out = out.replace('<!-- [PICTURE]; [CHECK AT FREEZE] -->', '').replace('<!-- [PICTURE]; [CHECK AT FREEZE: lane 117] -->', '<!-- [CHECK AT FREEZE: lane 117] -->')
out = out.replace('<!-- [CHECK AT FREEZE: align with the ratified fry essay, N.174]; [PICTURE] -->', '<!-- [CHECK AT FREEZE: align with the ratified fry essay, N.174] -->')
out = out.replace('<!-- [PICTURE]; [CHECK AT FREEZE: phone drag, N204-g-TOUCH-1] -->', '<!-- [CHECK AT FREEZE: phone drag, N204-g-TOUCH-1] -->')
out = out.replace('<!-- [PICTURE: one labelled screen]; [CHECK AT FREEZE: every name] -->', '<!-- [CHECK AT FREEZE: every name] -->')
if "import GuideFigure" not in out:
    out = out.replace("\timport GuideSchematic from './GuideSchematic.svelte';", "\timport GuideSchematic from './GuideSchematic.svelte';\n\timport GuideFigure from './GuideFigure.svelte';")
out = re.sub(r'(</li>) +(\n)', r'\1\2', out)
out = re.sub(r'[ \t]+\n', '\n', out) if False else out
open(SRC, 'w').write(out)
print('figures', out.count('<GuideFigure '))
