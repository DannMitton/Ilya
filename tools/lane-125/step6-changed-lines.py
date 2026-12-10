"""Lane 125, step 6: pair each changed IPA line of family 2's poem library with its source line, and sort it.

usage: python3 -I step6-changed-lines.py <before poem-library.ipa.txt> <after poem-library.ipa.txt>
Classes: holds «…»; holds a parenthesis; holds a curly quote; holds none. A line in two classes is listed under the first.
Also flags any line that loses a stress mark (fewer U+02C8 after than before)."""
import sys

def pairs(path):
    out, poem, src = [], '', None
    for line in open(path, encoding='utf-8').read().split('\n'):
        if line.startswith('── '):
            poem = line
        elif line.startswith('  ') and src is not None:
            out.append((poem, src, line[2:])); src = None
        elif line and not line.startswith('  '):
            src = line
    return out

a, b = pairs(sys.argv[1]), pairs(sys.argv[2])
assert len(a) == len(b), (len(a), len(b))
classes = {'ellipsis': [], 'parenthesis': [], 'curly quote': [], 'none': []}
lost, poems = [], set()
for (pa, sa, ia), (pb, sb, ib) in zip(a, b):
    assert (pa, sa) == (pb, sb)
    if ia == ib:
        continue
    poems.add(pa)
    if '…' in sa: k = 'ellipsis'
    elif '(' in sa or ')' in sa: k = 'parenthesis'
    elif any(c in sa for c in '“”„‘’'): k = 'curly quote'
    else: k = 'none'
    classes[k].append((pa, sa, ia, ib))
    if ib.count('ˈ') < ia.count('ˈ'): lost.append((pa, sa, ia, ib))
total = sum(len(v) for v in classes.values())
print(f'Changed IPA lines: {total}, in {len(poems)} poems (of {len(a)} lines).')
for k, v in classes.items(): print(f'  holds {k}: {len(v)}')
print(f'Lines that lose a stress mark: {len(lost)}')
for k, v in classes.items():
    print(f'\n## holds {k}\n')
    for pa, sa, ia, ib in v:
        print(f'{pa}\n{sa}\n  before: {ia}\n  after:  {ib}')
if lost:
    print('\n## lose a stress mark\n')
    for pa, sa, ia, ib in lost: print(f'{pa}\n{sa}\n  before: {ia}\n  after:  {ib}')
