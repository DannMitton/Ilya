"""Phone layout of the How Ilya works schematic: the same parts as gen.py, narrower, for phone screens.
Run like gen.py: python3 gen_mobile.py fr.json out.svg. It reuses gen.py's drawing helpers and styles,
and reads phone wording (keys ending in _m, with | for line breaks) from the same JSON."""
import os
_src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gen.py')).read()
exec(_src[:_src.index("WID=960;")])
T=66; H=T/2
_tile=tile
def tile(*a,**k):
    if len(a)<7: k.setdefault('size',T)
    _tile(*a,**k)
for _k in [k for k in L if k.endswith('_m')]: L[_k[:-2]]=L[_k]  # phone wording: same words, broken into shorter lines
WID=520
A,B,Cc=92,248,428; RL,RR=B-88,B+88; AX=334
Y1,Y2,YD,Y3,Y4,Y5,Y6=330,475,620,770,915,1065,1225; E=H+3; ST=T
FT,FB=118,1335; DX=WID//2
def cloudm(cx,cy,key):
    o.append(f'<path d="{sq(cx,cy,42)}" fill="#fff" stroke="{INK3}" stroke-width="1.6"/>')
    o.append(f'<g transform="translate({cx},{cy}) scale(.64)" fill="none" stroke="{INK3}" stroke-width="2.6" stroke-linejoin="round">{I["cloud"]}</g>')
    lines=L[key+'_m'][1].split('|') if key+'_m' in L else L[key][1].split('|')
    o.append(f'<text x="{cx+30}" y="{cy-8}" class="n" style="text-anchor:start">{L[key][0]}</text>')
    for i,t in enumerate(lines): o.append(f'<text x="{cx+30}" y="{cy+11+i*17}" class="s" style="text-anchor:start;font-size:13px">{t}</text>')
cloudm(40,44,'web'); cloudm(262,44,'models')
o.append(f'<rect x="12" y="{FT}" width="{WID-24}" height="{FB-FT}" rx="26" fill="#ECE6D8"/>')
BT=FT+20; BH=132; BW=WID-56
line([(40,66),(40,FT+8),(DX-110,FT+8),(DX-110,BT-3)],dash=True); line([(262,66),(262,FT+8),(DX+110,FT+8),(DX+110,BT-3)],dash=True)
o.append(f'<rect x="{DX-BW//2}" y="{BT}" width="{BW}" height="{BH}" rx="30" fill="#F5F1E8" stroke="#D8D4C8" stroke-width="1.5"/>')
ix=DX-BW//2+62
o.append(f'<g transform="translate({ix},{BT+66}) scale(.8)" fill="none" stroke="{INK2}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="-36" y="-20" width="50" height="34" rx="3"/><path d="M-44 19 H22"/><path d="M34 -28 V28" stroke-width="2.2"/><rect x="46" y="-16" width="20" height="36" rx="4"/><path d="M53 15 H59"/></g>')
tx=ix+70; sl=L['store_m'][0].split('|')
o.append(f'<text x="{tx}" y="{BT+36}" class="dv" style="font-size:19px">{L["device"][0]}</text><text x="{tx}" y="{BT+62}" class="s" style="text-anchor:start;font-size:14px">{L["device"][1]}</text>'+''.join(f'<text x="{tx}" y="{BT+84+i*19}" class="s" style="text-anchor:start;font-size:14px">{t}</text>' for i,t in enumerate(sl)))
tile(A,Y1,SG,'text','in_text'); tile(B,Y1,LV,'score','in_score'); tile(Cc,Y1,RS,'voice','in_voice')
tile(RL,Y2,SG,'treader','treader','dash'); tile(RR,Y2,LV,'mreader','mreader','dash')
d1,d2=('dict_fr','dict_en') if L['lang'][0]=='fr' else ('dict_en','dict_fr')
DXo=42
tile(A-DXo,YD,SG,'dict',d1,'wash',ST); tile(A+DXo,YD,SG,'dict',d2,'wash',ST)
tile(A,Y3,SG,'ipa','transcribe','mid'); tile(B,Y3,LV,'won','won','mid'); tile(Cc,Y3,RS,'profile','profile','mid')
tile(AX,Y4,'#3A352F','analysis','analysis','mid',side='right')
[o.append(f'<path d="{sq(x,Y5+9,T)}" fill="#3A2F25" opacity=".45" filter="url(#hiw-lift)"/>') for x in (A,B,Cc)]
tile(A,Y5,SG,'pageText','TEXT'); tile(B,Y5,LV,'staff','MELODY'); tile(Cc,Y5,RS,'bars','INSIGHTS')
tile(A,Y6,SG,'card','card','wash',ST); tile(B,Y6,LV,'loupe','loupe','wash',ST)
LB=H+50
# Russian text runs down between the two Wiktionary tiles into Transcription
line([(A,Y1+LB),(A,Y3-E)])
dl=YD+H+46
line([(A-DXo,dl),(A-DXo,Y3-26),(A-H-1,Y3-26)],arrow=False); line([(A+DXo,dl),(A+DXo,Y3-26),(A+H+1,Y3-26)],arrow=False)
line([(A,Y3+H+66),(A,Y5-E)])  # below a two-line subtitle
line([(A+E,Y3),(B-E,Y3)])
line([(B,Y1+H+66),(B,Y3-E)])  # starts below the two-line subtitle
line([(B-E,Y1),(RL,Y1),(RL,Y2-E)]); line([(B+E,Y1),(RR,Y1),(RR,Y2-E)])
line([(RL+E,Y2),(B-16,Y2),(B-16,Y3-E)]); line([(RR-E,Y2),(B+16,Y2),(B+16,Y3-E)])
line([(Cc,Y1+LB),(Cc,Y3-E)])
line([(B+E,Y3),(AX-16,Y3),(AX-16,Y4-E)]); line([(Cc-E,Y3),(AX+16,Y3),(AX+16,Y4-E)])
line([(AX-12,Y4+E),(AX-12,Y5),(B+E,Y5)]); line([(AX+12,Y4+E),(AX+12,Y5),(Cc-E,Y5)])
# satellites hang below their screens
line([(A,Y5+LB),(A,Y6-H-2)],arrow=False); line([(B,Y5+LB),(B,Y6-H-2)],arrow=False)
lx=165
line([(B-H-2,Y6),(lx,Y6),(lx,Y3+22),(B-E,Y3+22)])
exec(_src[_src.index("# footer"):].replace("HT=FB+20","HT=FB+16"))
# Both drawings sit in the page at once (CSS shows one), so the phone one gets its own ids.
_p=sys.argv[2]; _t=open(_p).read().replace('hiw-ah','hiw-p-ah').replace('hiw-lift','hiw-p-lift'); open(_p,'w').write(_t)
