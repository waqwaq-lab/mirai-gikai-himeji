"""議員別の賛否の表から、会派ごとの人数だけを取り出す(氏名は保存しない)"""
import pymupdf,json,re,sys,collections
sys.stdout.reconfigure(encoding='utf-8')
F={'v84':'r8-4t','v83':'r8-3t','v82':'r8-2t','v81':'r8-1t','v74':'r7-4t','v73':'r7-3t','v72':'r7-2t'}
MARK='〇○×✕欠退除徐－―ー−-—'
out={}
for f,s in F.items():
    d=pymupdf.open(f'gian/{f}.pdf'); groups=None
    for pn,p in enumerate(d):
        ch=[c for b in p.get_text('rawdict')['blocks'] if b['type']==0 for l in b['lines'] for sp in l['spans'] for c in sp['chars'] if c['c'].strip()]
        ws=[(( c['bbox'][0]+c['bbox'][2])/2,(c['bbox'][1]+c['bbox'][3])/2,c['c']) for c in ch]
        # 縦線: (x, 太さ, 上, 下)
        v=[]
        for g in p.get_drawings():
            r=g['rect']
            if r.width<3 and r.height>8: v.append((r.x0+r.width/2,r.width if r.width>0.1 else (g.get('width') or 0),r.y0,r.y1))
        t=p.search_for('会派')or p.search_for('会　派')
        kyo=[w for w in ws if w[2] in '公' ]
        hy=min(w[1] for w in ws if w[2]=='公')
        # 会派名の行の高さを通る縦線 = 会派の区切り
        xs=sorted({round(x,0) for x,w,a,b in v if a<=hy<=b and b-a>5}); X=[]
        for x in xs:
            if not X or x-X[-1]>4: X.append(x)
        names=[]
        res=max(w[0] for w in ws if w[2]=='果' and w[1]<hy+60 and w[0]<p.rect.width*.6)
        X=[x for x in X if x>res]
        nmy=[w for w in ws if hy-25<w[1]<hy+25]
        for a,b in zip(X,X[1:]):
            q=sorted([w for w in nmy if a<w[0]<b],key=lambda w:(round(w[1]/6),w[0]))
            names.append('志政会' if sorted(w[2] for w in q)==sorted('志政会') else ''.join(w[2] for w in q))
        body=[w for w in ws if w[1]>hy+80]
        marks=[w for w in body if w[0]>X[0] and w[2] in MARK]; other=[w for w in body if X[0]<w[0]<X[-1] and w[2] not in MARK]
        rows=[]
        for w in sorted(marks,key=lambda w:w[1]):
            if rows and abs(rows[-1][0]-w[1])<6: rows[-1][1].append(w)
            else: rows.append([w[1],[w]])
        lab=sorted([w for w in body if w[0]<X[0]-50],key=lambda w:w[1])
        if pn==0: print(s,len(d),list(zip(names)),[len([m for m in rows[0][1] if a<m[0]<b]) for a,b in zip(X,X[1:])],'ほか',[o[2] for o in other][:9])
        for y,ms in rows:
            tx=''.join(w[2] for w in sorted([w for w in lab if abs(w[1]-y)<14 and w[0]<185],key=lambda w:(round(w[1]/5),w[0])))
            m=re.search(r'(議員提出議案|議案|諮問)第?(\d+)号',tx.translate(str.maketrans('０１２３４５６７８９','0123456789')))
            if not m:
                m=re.search(r'(議員提出議案)第?.*?(\d+)号',tx.translate(str.maketrans('０１２３４５６７８９','0123456789')))
            if not m: print('番号なし',s,pn,round(y),tx[:30],len(ms)); continue
            g=[]
            for n,a,b in zip(names,X,X[1:]):
                c=collections.Counter({'〇':'for','○':'for','×':'against','✕':'against','欠':'absent','退':'left','除':'excluded','徐':'excluded'}.get(q[2],'chair') for q in ms if a<q[0]<b); g.append([n,dict(c)])
            out[f'{s}|{m[1]}第{m[2]}号']=g
L=json.load(open('gian/list.json',encoding='utf-8')); k=[f"{b['s']}|{b['no']}" for b in L]
print(len(out),'表にない',[x for x in k if x not in out],'一覧にない',[x for x in out if x not in k])
print(collections.Counter(sum(sum(c.values()) for n,c in g) for g in out.values()))
for x,g in out.items():
    a=[(n,c) for n,c in g if set(c)-{'for','chair'}]
    if a: print(x,[ (n,c.get('for',0),{q:v for q,v in c.items() if q!='for'}) for n,c in a])
json.dump(out,open('gian/votes.json','w',encoding='utf-8'),ensure_ascii=False)
