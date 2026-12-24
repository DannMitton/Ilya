import sys,json,difflib;from score import *
v=sys.argv[1]
ids=sys.argv[2:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(f'out/{v}/*.json'))
for id in ids:
    if id in('9858','6858') or not truth(id): continue
    a=twords(id);p=json.load(open(f'out/{v}/{id}.json'))['p'];b=[norm(''.join(s['text'] for s in w['syllables'])) for w in p['words']]
    for op,i,j,k,l in difflib.SequenceMatcher(None,a,b,False).get_opcodes():
        if op!='equal': print(id,' '.join(a[i:j]),'=>','|'.join(b[k:l]), '  JOIN' if ''.join(a[i:j])==''.join(b[k:l]) else '')
