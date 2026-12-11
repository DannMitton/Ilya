"""The "How Ilya works" schematic in the GUIDE (How Ilya Works chapter).
Run from the repo root:
  python3 tools/guide-schematic/gen.py tools/guide-schematic/en.json apps/web/src/lib/components/Reading/schematic/how-ilya-works.en.svg
  python3 tools/guide-schematic/gen.py tools/guide-schematic/fr.json apps/web/src/lib/components/Reading/schematic/how-ilya-works.fr.svg
Labels live in en.json and fr.json. The SVG is inlined in the page (an <img> SVG cannot use the app's fonts),
so its <style> is scoped to .hiw and its ids carry the hiw- prefix."""
import math, json, sys, re
L=json.load(open(sys.argv[1])); T=76; H=T/2
INK='#1a1612'; INK2='#4a4540'; INK3='#6A655F'; W='#fff'
C={'in':'#5B6E80','read':'#788DB1','rule':'#3A352F','text':'#45693C','card':'#7D9D76','mel':'#6C4D8C','loupe':'#9F85BC','ins':'#7C4E59'}
def sq(cx,cy,s=T,n=5,pts=72):
    h=s/2;p=[]
    for i in range(pts):
        a=2*math.pi*i/pts;c=math.cos(a);si=math.sin(a)
        p.append(f"{cx+h*abs(c)**(2/n)*(1 if c>=0 else -1):.1f},{cy+h*abs(si)**(2/n)*(1 if si>=0 else -1):.1f}")
    return "M"+" L".join(p)+"Z"
def g(cx,cy,body,col=W): return f'<g transform="translate({cx},{cy})" fill="none" stroke="{col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{body}</g>'.replace('#fff',col)
def gl(ch,size,dy,x=0): return f'<text x="{x}" y="{dy}" text-anchor="middle" style="fill:#fff;stroke:none;font-family:\'Source Serif 4\',Georgia,serif;font-size:{size}px;font-weight:600">{ch}</text>'
note=lambda x,y,s=1: f'<ellipse cx="{x}" cy="{y}" rx="{4.6*s}" ry="{3.4*s}" transform="rotate(-20 {x} {y})" fill="#fff" stroke="none"/><path d="M{x+4.2*s} {y-1} V{y-18*s}"/>'
page=lambda i:'<path d="M-13 -18 H7 L13 -12 V18 H-13 Z"/>'+i
corners='<path d="M-18 -9 V-18 H-9 M9 -18 H18 V-9 M18 9 V18 H9 M-9 18 H-18 V9"/>'
I={
 'text': gl('Я',22,-2)+'<path d="M-14 10 H14 M-14 17 H6"/>',
 'score': page('<path d="M-8 -6 H8 M-8 0 H8 M-8 6 H8" stroke-width="1.4"/>'+note(-1,6,.8)),
 'voice':'<rect x="-6" y="-19" width="12" height="22" rx="6"/><path d="M-12 -3 A12 12 0 0 0 12 -3 M0 9 V17 M-7 17 H7"/>',
 'mreader': corners+note(-2,6,.9),
 'treader': corners+gl('Я',20,7),
 'loupe':'<circle cx="-4" cy="-4" r="12"/><path d="M5 5 L15 15" stroke-width="3.2"/>',
 'ipa': gl('[ɑ]',22,7),
 'won': note(-2,-4,1)+gl('а',19,19,0),
 'dict':'<path d="M-16 -15 H-2 Q2 -15 2 -11 V17 Q2 13 -2 13 H-16 Z M18 -15 H6 Q2 -15 2 -11 V17 Q2 13 6 13 H18 Z"/>',
 'profile':'<polygon points="-19,-12 14,-18 20,5 4,18 -16,12" fill="#fff" fill-opacity=".22"/><circle cx="-19" cy="-12" r="3" fill="#fff" stroke="none"/><circle cx="14" cy="-18" r="3" fill="#fff" stroke="none"/><circle cx="20" cy="5" r="3" fill="#fff" stroke="none"/><circle cx="4" cy="18" r="3" fill="#fff" stroke="none"/><circle cx="-16" cy="12" r="3" fill="#fff" stroke="none"/>',
 'analysis':'<rect x="-18" y="-6" width="36" height="12" rx="3" fill="#fff" fill-opacity=".28" stroke="none"/><path d="M-17 12 L-9 -1 L-2 4 L6 -12 L17 -2"/>',
 'pageText': page('<path d="M-8 -8 H5 M-8 -2 H7 M-8 4 H5 M-8 10 H7" stroke-width="1.6"/>'),
 'staff':'<path d="M-18 -10 H18 M-18 -4 H18 M-18 2 H18 M-18 8 H18 M-18 14 H18" stroke-width="1.2"/>'+note(-7,8)+note(8,-1)+'<path d="M-12 -16 Q0 -22 12 -16" stroke-width="2"/>',
 'bars':'<path d="M-14 14 V4 M-5 14 V-4 M4 14 V0 M13 14 V-12" stroke-width="4.5"/>',
 'card':'<rect x="-17" y="-13" width="34" height="26" rx="4"/>'+gl('Я',14,4,-8)+'<path d="M0 -4 H11 M0 3 H9"/>',
 'cloud':'<path d="M-14 9 H13 A8 8 0 0 0 12 -7 A11 11 0 0 0 -8 -9 A9 9 0 0 0 -14 9 Z"/>',
 'device':'<rect x="-15" y="-11" width="30" height="20" rx="2"/><path d="M-19 13 H19"/>',
}
o=[]
SG,LV,RS,NK='#45693C','#6C4D8C','#7C4E59','#3A352F'
SGm,LVm='#7D9D76','#9F85BC'
WASH={SG:'#ECF0EA',LV:'#F1EDF5'}
HEAD={SG:'#C4D3C1',LV:'#D4C8E1',RS:'#DBC8CC'}
WASH={SG:'#ECF0EA',LV:'#F1EDF5',RS:'#F3EDEE'}
MIDC={SG:'#7D9D76',LV:'#9F85BC',RS:'#A57F88'}  # one tier less saturated than the jewel colour
def tile(cx,cy,col,icon,key,mode='fill',size=T,side='below'):
    h=size/2; k=size/T
    def ic(c): return f'<g transform="translate({cx},{cy}) scale({k:.3f})" fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{I[icon]}</g>'.replace('#fff',c)
    if mode in ('wash','dash'):
        d=' stroke-dasharray="7 5"' if mode=='dash' else ''
        o.append(f'<path d="{sq(cx,cy,size-3)}" fill="{WASH[col]}" stroke="{MIDC[col]}" stroke-width="2.6"{d}/>'); o.append(ic(col))  # supporting parts: a lighter perimeter, so only the top and bottom rows are fully saturated
    elif mode=='mid':
        o.append(f'<path d="{sq(cx,cy,size)}" fill="{HEAD.get(col,"#CFC7B6")}"/>'); o.append(ic(col))
    else:
        o.append(f'<path d="{sq(cx,cy,size)}" fill="{col}"/>'); o.append(ic('#fff'))
    n,s_=L[key][0],L[key][1]
    if side=='right':  # label beside the tile, so arrows can leave from its bottom
        sl=s_.split('|'); y0=cy-2-(len(sl)-1)*8
        o.append(f'<text x="{cx+h+14}" y="{y0}" class="n" style="text-anchor:start">{n}</text>')
        for i,t in enumerate(sl): o.append(f'<text x="{cx+h+14}" y="{y0+19+i*17}" class="s" style="text-anchor:start">{t}</text>')
    else:
        o.append(f'<text x="{cx}" y="{cy+h+23}" class="n">{n}</text>')
        for i,t in enumerate(s_.split('|')): o.append(f'<text x="{cx}" y="{cy+h+42+i*17}" class="s">{t}</text>')
    if len(L[key])>2: o.append(f'<text x="{cx}" y="{cy+h+59}" class="s" style="font-style:italic">{L[key][2]}</text>')
    if key+'_badge' in L:
        bt=L[key+'_badge'][0]; bw=len(bt)*9+14
        o.append(f'<rect x="{cx+h-bw+12}" y="{cy-h-10}" width="{bw}" height="22" rx="11" fill="#fff" stroke="{col}" stroke-width="1.6"/><text x="{cx+h-bw/2+12}" y="{cy-h+6}" class="bd" style="fill:{col}">{bt}</text>')
def path(pts,r=12):
    d=f"M{pts[0][0]},{pts[0][1]}"
    for i in range(1,len(pts)-1):
        (x0,y0),(x1,y1),(x2,y2)=pts[i-1],pts[i],pts[i+1]
        def u(a,b):
            dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);return dx/l,dy/l,l
        ax,ay,la=u((x1,y1),(x0,y0)); bx,by,lb=u((x1,y1),(x2,y2)); rr=min(r,la/2,lb/2)
        d+=f" L{x1+ax*rr:.1f},{y1+ay*rr:.1f} Q{x1},{y1} {x1+bx*rr:.1f},{y1+by*rr:.1f}"
    return d+f" L{pts[-1][0]},{pts[-1][1]}"
def line(pts,arrow=True,dash=False):
    o.append(f'<path d="{path(pts)}" fill="none" stroke="{INK3}" stroke-width="1.9"'+(' stroke-dasharray="5 5"' if dash else '')+(' marker-end="url(#hiw-ah)"' if arrow else '')+'/>')
def lab(x,y,t,a='middle'): o.append(f'<text x="{x}" y="{y}" class="a" text-anchor="{a}">{t}</text>')

WID=960; G=40
A=WID//2-216; B,Cc=A+280,A+560; RL,RR=B-140,B+140; AX=(B+Cc)//2
Y1,Y2,Y3,Y4,Y5=330,490,650,800,970; E=H+3; ST=T
def cloudtile(cx,cy,key):
    o.append(f'<path d="{sq(cx,cy,46)}" fill="#fff" stroke="{INK3}" stroke-width="1.6"/>')
    o.append(f'<g transform="translate({cx},{cy}) scale(.7)" fill="none" stroke="{INK3}" stroke-width="2.6" stroke-linejoin="round">{I["cloud"]}</g>')
    o.append(f'<text x="{cx+36}" y="{cy-5}" class="n" style="text-anchor:start">{L[key][0]}</text><text x="{cx+36}" y="{cy+14}" class="s" style="text-anchor:start">{L[key][1]}</text>')
def cloud2(cx,cy,key,side):
    o.append(f'<path d="{sq(cx,cy,46)}" fill="#fff" stroke="{INK3}" stroke-width="1.6"/>')
    o.append(f'<g transform="translate({cx},{cy}) scale(.7)" fill="none" stroke="{INK3}" stroke-width="2.6" stroke-linejoin="round">{I["cloud"]}</g>')
    x=cx+36 if side=='r' else cx-36; an='start' if side=='r' else 'end'
    lines=L[key][1].split('|')
    o.append(f'<text x="{x}" y="{cy-6}" class="n" style="text-anchor:{an}">{L[key][0]}</text>')
    for i,t in enumerate(lines): o.append(f'<text x="{x}" y="{cy+13+i*18}" class="s" style="text-anchor:{an}">{t}</text>')
FT,FB=110,1110
DX=WID//2; BW=620; BT=FT+22; BH=110  # BW fits the longer (French) device line with even air
cloud2(DX-170,48,'web','l'); cloud2(DX+170,48,'models','r')
o.append(f'<rect x="20" y="{FT}" width="{WID-40}" height="{FB-FT}" rx="30" fill="#ECE6D8"/>')
line([(DX-170,74),(DX-170,BT-3)],dash=True); line([(DX+170,74),(DX+170,BT-3)],dash=True)
o.append(f'<rect x="{DX-BW//2}" y="{BT}" width="{BW}" height="{BH}" rx="34" fill="#F5F1E8" stroke="#D8D4C8" stroke-width="1.5"/>')
TW=L.get('device_textw',[360])[0]  # widest device line, measured in the browser
ix=round(DX-(144+TW)/2+44)  # icons span ix-44..ix+66, text starts at ix+100: centre the whole group
o.append(f'<g transform="translate({ix},{BT+56})" fill="none" stroke="{INK2}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="-36" y="-20" width="50" height="34" rx="3"/><path d="M-44 19 H22"/><path d="M34 -28 V28" stroke-width="2"/><rect x="46" y="-16" width="20" height="36" rx="4"/><path d="M53 15 H59"/></g>')
o.append(f'<text x="{ix+100}" y="{BT+40}" class="dv">{L["device"][0]}</text><text x="{ix+100}" y="{BT+68}" class="s" style="text-anchor:start;font-size:15px">{L["device"][1]}</text><text x="{ix+100}" y="{BT+88}" class="s" style="text-anchor:start;font-size:15px">{L["store"][0]}</text>')
tile(A,Y1,SG,'text','in_text'); tile(B,Y1,LV,'score','in_score'); tile(Cc,Y1,RS,'voice','in_voice')
tile(RL,Y2,SG,'treader','treader','dash'); tile(RR,Y2,LV,'mreader','mreader','dash')  # text work is sage, notation lavender (hue-per-idea rule)
tile(A,Y3,SG,'ipa','transcribe','mid'); tile(B,Y3,LV,'won','won','mid'); tile(Cc,Y3,RS,'profile','profile','mid')
tile(AX,Y4,'#3A352F','analysis','analysis','mid',side='right')
[o.append(f'<path d="{sq(x,Y5+9,T)}" fill="#3A2F25" opacity=".45" filter="url(#hiw-lift)"/>') for x in (A,B,Cc)]
tile(A,Y5,SG,'pageText','TEXT'); tile(B,Y5,LV,'staff','MELODY'); tile(Cc,Y5,RS,'bars','INSIGHTS')
SX=150
DY=80; DXc=A-SX; JX=A-SX+ST/2+16
d1,d2=('dict_fr','dict_en') if L['lang'][0]=='fr' else ('dict_en','dict_fr')  # each language puts its own source on top
tile(DXc,Y3-DY,SG,'dict',d1,'wash',ST); tile(DXc,Y3+DY,SG,'dict',d2,'wash',ST)
line([(DXc+ST/2,Y3-DY),(JX,Y3-DY),(JX,Y3-14),(A-H-1,Y3-14)],arrow=False); line([(DXc+ST/2,Y3+DY),(JX,Y3+DY),(JX,Y3+14),(A-H-1,Y3+14)],arrow=False)
tile(A-SX,Y5,SG,'card','card','wash',ST); tile(B-SX,Y5,LV,'loupe','loupe','wash',ST)
LB=H+50
line([(A,Y1+LB),(A,Y3-E)]); line([(A,Y3+LB),(A,Y5-E)])
line([(A+E,Y3),(B-E,Y3)])
fy=Y1+LB
line([(B,fy),(B,Y3-E)])
line([(B-E,Y1),(RL,Y1),(RL,Y2-E)]); line([(B+E,Y1),(RR,Y1),(RR,Y2-E)]); lab((B-E+RL)/2,Y1-9,L['a_scanL'][0]); lab((B+E+RR)/2,Y1-9,L['a_scanR'][0])
line([(RL+E,Y2),(B-18,Y2),(B-18,Y3-E)]); line([(RR-E,Y2),(B+18,Y2),(B+18,Y3-E)])
line([(Cc,Y1+LB),(Cc,Y3-E)])
line([(B+E,Y3),(AX-16,Y3),(AX-16,Y4-E)]); line([(Cc-E,Y3),(AX+16,Y3),(AX+16,Y4-E)])
# Analysis feeds both screens: two arrows leave its bottom and turn, left to MELODY and right to INSIGHTS
line([(AX-12,Y4+E),(AX-12,Y5),(B+E,Y5)]); line([(AX+12,Y4+E),(AX+12,Y5),(Cc-E,Y5)])
# satellites
sh=ST/2+3
line([(A-H-1,Y5),(A-SX+ST/2,Y5)],arrow=False)
line([(B-H-1,Y5),(B-SX+ST/2,Y5)],arrow=False)
line([(B-SX,Y5-sh),(B-SX,Y3+20),(B-E,Y3+20)])
# footer
HT=FB+20
st=f'''<style>.hiw text{{font-family:'Source Sans 3',system-ui,-apple-system,'Segoe UI',sans-serif;fill:{INK}}}
.hiw .n{{font-size:16.5px;font-weight:600;text-anchor:middle}}.hiw .s{{font-size:14px;fill:{INK2};text-anchor:middle}}
.hiw .a{{font-size:13.5px;font-style:italic;fill:{INK2};paint-order:stroke;stroke:#ECE6D8;stroke-width:6px}}
.hiw .bd{{font-size:12.5px;font-weight:600;text-anchor:middle;letter-spacing:.04em}}.hiw .dv{{font-family:'Source Serif 4',Georgia,serif;font-size:21px;font-weight:600}}</style>'''
df=f'<defs><marker id="hiw-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="{INK3}"/></marker><filter id="hiw-lift" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs>'
svg_out=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WID} {HT}" class="hiw" role="img" aria-label="{L["aria"][0]}">{st}{df}'+"".join(x for x in o if x)+'</svg>'
# House style: the name Ilya is always in italics, in visible text (not the aria-label).
svg_out=re.sub(r'>([^<]*)<',lambda m:'>'+m.group(1).replace('Ilya','<tspan font-style="italic">Ilya</tspan>')+'<',svg_out)
open(sys.argv[2],'w').write(svg_out)
