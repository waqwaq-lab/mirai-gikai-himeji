import sys; sys.stdout.reconfigure(encoding='utf-8')
import pymupdf,functools,re
from fontTools.ttLib import TTCollection
@functools.lru_cache(None)
def gmap(k=0,file='msmincho'):
    f=TTCollection('C:\\Windows\\Fonts\\'+file+'.ttc').fonts[k]; o=f.getReverseGlyphMap(); m={}
    for u,n in f.getBestCmap().items(): m.setdefault(o[n],chr(u))
    return m
def words(pg):
    """表示どおりの向きで (x0,y0,x1,y1,文字列) を返す"""
    g=gmap(); out=[]
    for s in pg.get_texttrace():
        run=[]
        for u,gid,org,bb in s['chars']:
            r=pymupdf.Rect(bb)*pg.rotation_matrix
            r.normalize()
            c=chr(u) if u!=65533 else (g.get(gid,'〓') if 'Mincho' in s['font'] else '')
            if 'RKSJ' in s['font']:
                k=1 if '-P' in s['font'] else 0; c=gmap(k,'msgothic' if 'Gothic' in s['font'] else 'msmincho').get(gid,'〓')
            if re.fullmatch(r'T\d+',s['font']): c=g.get(u,'') if u!=65533 else ''
            if c.strip(): run.append((r.x0,r.y0,r.x1,r.y1,c))
        out+=run
    return out
def lines(pg,gap=6,tol=3):
    ch=sorted(words(pg),key=lambda c:((c[1]+c[3])/2,c[0])); rows=[]
    for c in ch:
        m=(c[1]+c[3])/2
        if rows and abs(rows[-1][0]-m)<tol: rows[-1][1].append(c)
        else: rows.append([m,[c]])
    res=[]
    for m,cs in rows:
        cs.sort(); segs=[]
        for c in cs:
            if segs and c[0]-segs[-1][1]<gap: segs[-1][1]=c[2]; segs[-1][2]+=c[4]
            else: segs.append([c[0],c[2],c[4]])
        res.append((m,segs))
    return res
if __name__=='__main__':
    d=pymupdf.open(sys.argv[1])
    for p in map(int,sys.argv[2:]):
        print('=== p',p+1,d[p].rotation,d[p].rect)
        for y,s in lines(d[p]): print(round(y),' | '.join(f'{round(a)}:{t}' for a,b,t in s))
