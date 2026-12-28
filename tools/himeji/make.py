"""公式の議案一覧・賛否・議案書から取り出した作業用データを、data/ の形にまとめる。
使い方: python make.py 作業フォルダ
作業フォルダの gian/list.json・gian/votes.json・gtxt/ を読む(手元の work/ にある。氏名は伏せ字。git には入れない)。"""
import json,re,sys,os,collections
sys.stdout.reconfigure(encoding='utf-8')
W=sys.argv[1]; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
L=json.load(open(W+'/gian/list.json',encoding='utf-8')); V=json.load(open(W+'/gian/votes.json',encoding='utf-8'))
C='https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/'
K={'議案':'g','諮問':'q','議員提出議案':'m'}
# 会期ごとの、提出日と番号の範囲、PDF(市長が出した議案書のページの区分による)
G8='0000032/32787/'; G7='0000030/30105/'
PDF={'r8-4t':[(140,143,'2026-11-27',G8+'R8-4_hoseiyosan_gian140-143.pdf'),(144,188,'2026-11-27',G8+'R8-4_gian144-188_hokoku30-42.pdf'),(189,189,'2026-12-04',G8+'R8-4_hoseiyosan_gian189.pdf'),(190,191,'2026-12-18',G8+'R8-4_gian190-191_shimon1-12.pdf')],
'r8-3t':[(104,111,'2026-09-02',G8+'R8-3_R7sainyusaishutsukessansho.pdf'),(112,113,'2026-09-02',G8+'R8-3_R7koueikigyoukaikeikessansho.pdf'),(114,114,'2026-09-02',G8+'R8-3_hoseiyosan_gian114.pdf'),(115,137,'2026-09-02',G8+'R8-3_gian115-137.pdf'),(138,138,'2026-09-02',G8+'R8-3_gian138.pdf'),(139,139,'2026-10-05',G8+'R8-3_gian139.pdf')],
'r8-2t':[(51,51,'2026-06-03',G8+'R8-2_hoseiyosan_gian51.pdf'),(52,78,'2026-06-03',G8+'R8-2_gian52-78_hokoku3-11.pdf'),(79,80,'2026-06-11',G8+'R8-2_gian79-80.pdf'),(81,81,'2026-06-26',G8+'R8-2_hoseiyosan_gian81.pdf'),(82,103,'2026-06-26',G8+'R8-2_gian82-103.pdf')],
'r8-1t':[(1,1,'2026-02-17',G8+'R8-1_gian1_R8ippankaikeiyosan.pdf'),(2,8,'2026-02-17',G8+'R8-1_gian2-8_R8tokubetsukaikeiyosan.pdf'),(9,10,'2026-02-17',G8+'R8-1_gian9-10_R8koueikigyoukaikeiyosan.pdf'),(11,16,'2026-02-17',G8+'R8-1_hoseiyosan_gian11-16.pdf'),(17,48,'2026-02-17',G8+'R8-1_gian17-48_hokoku1-2.pdf'),(49,49,'2026-03-02',G8+'R8-1_gian49.pdf'),(50,50,'2026-03-25',G8+'R8-1_gian50.pdf')],
'r7-4t':[(135,136,'2025-11-26',G7+'R7-4_hoseiyosan_gian135-136.pdf'),(137,163,'2025-11-26',G7+'R7-4_gian137-163_hokoku25-28.pdf'),(164,166,'2025-12-19',G7+'R7-4_hoseiyosan_gian164-166.pdf'),(167,173,'2025-12-19',G7+'R7-4_gian167-173_shimon1-12.pdf')],
'r7-3t':[(90,99,'2025-09-03',None),(100,102,'2025-09-03',G7+'R7-3_hoseiyosan_gian100-102.pdf'),(103,133,'2025-09-03',G7+'R7-3_gian103-133.pdf'),(134,134,'2025-10-03',G7+'R7-3_gian134.pdf')],
'r7-2t':[(65,65,'2025-06-04',G7+'R7-2_hoseiyosan_gian65.pdf'),(66,80,'2025-06-04',G7+'R7-2_gian66-80_houkoku6-10.pdf'),(81,84,'2025-06-12',G7+'R7-2_gian81-84.pdf'),(85,85,'2025-06-30',G7+'R7-2_hoseiyosan_gian85.pdf'),(86,89,'2025-06-30',G7+'R7-2_gian86-89.pdf')]}
MEM={'r8-4t|4':'0000034/34754/giinnteisyutugian4.pdf','r8-2t|3':'0000033/33469/03giin.pdf','r8-1t|1':'0000032/32725/01giinteisyutugiann.pdf','r8-1t|2':'0000032/32725/02giinnteisyutugiann.pdf','r7-4t|7':'0000032/32187/giinteisyutugiann.pdf','r7-2t|3':'0000030/30906/03giinteisyutugiann.pdf','r7-2t|4':'0000030/30906/04giinteisyutugiann.pdf','r7-2t|5':'0000030/30906/05giinteisyutugiann.pdf','r7-2t|6':'0000030/30906/06giinteisyutugiann.pdf'}
SHI={'r8-4t':G8+'R8-4_gian190-191_shimon1-12.pdf','r7-4t':G7+'R7-4_gian167-173_shimon1-12.pdf'}
END={'r8-4t':'2026-12-18','r8-3t':'2026-10-05','r8-2t':'2026-06-26','r8-1t':'2026-03-25','r7-4t':'2025-12-19','r7-3t':'2025-10-03','r7-2t':'2025-06-30'}
PAGE={'r8-4t':34754,'r8-3t':34176,'r8-2t':33469,'r8-1t':32725,'r7-4t':32187,'r7-3t':31613,'r7-2t':30906}
def mask(t):
    if '（氏名）' in t: return t  # work/ の一覧は伏せ字にしてあるので、二重にかけない
    t=re.sub(r'適任と認める[^、\[\]]*?氏','適任と認める（氏名）氏',t); t=re.sub(r'推薦のあった.*?氏を適任','推薦のあった7人を適任',t)
    t=re.sub(r'公認会計士[^\[と]*?氏','公認会計士（氏名）',t); t=re.sub(r'監査委員として[^\[]*?氏','監査委員として（氏名）氏',t)
    t=re.sub(r'(^|[\[［、])[^\[［、]{2,7}委員の任期満了',r'\1（氏名）委員の任期満了',t); return t.replace('適任と認める同氏','適任と認める同氏')
Z=str.maketrans('0123456789，','０１２３４５６７８９,'); HZ=str.maketrans('０１２３４５６７８９，','0123456789,')
TXT={f:open(W+'/gtxt/'+f,encoding='utf-8').read() for f in os.listdir(W+'/gtxt')}
def body(pdf,n):
    t=TXT.get((pdf or '').split('/')[-1].replace('.pdf','.txt'),''); ps=re.split(r'=== p\d+\n',t)
    st=[i for i,p in enumerate(ps) if re.search(r'^議 ?案 ?第 ?'+str(n).translate(Z)+'号',p.strip()) and '目 次' not in p[:30]]
    return '\n'.join(ps[st[0]:st[0]+2]).translate(HZ) if st else ''
def yen(n):
    n=int(n); o,m=divmod(n,10**8)
    if o: 
        r=(n+5*10**6)//10**7/10; return f'約{r:.1f}億円' if o<100 else f'約{round(n/10**8):,}億円'
    return f'約{round(n/10**4):,}万円'
def full(n):
    n=int(n); o,r=divmod(n,10**8); m,e=divmod(r,10**4)
    return (f'{o}億' if o else '')+(f'{m:,}万' if m else '')+(f'{e:,}' if e else '')+'円'
def wareki(t):
    m=re.match(r'令和(\d+)年(\d+)月(\d+)日',t); return f'{2018+int(m[1])}年{m[2]}月{m[3]}日'
TAG=[('美化センター','waste'),('ポンプ自動車|消防|救急車|防火装備|はしご','disaster'),('トイレトレーラー','disaster'),('小学校|中学校|スクールバス','education'),('道の駅','tourism,road'),('書写山','tourism,heritage'),('住宅','housing'),('地下駐車場|駐車場|駐輪場','road'),('漁港','agri'),('井堰','agri,disaster'),('橋梁|外周園路','road'),('新駅|仁豊野','transit'),('市民センター|市民広場','community'),('公民館','learning'),('急病センター','health'),('児童館|児童センター','childcare'),('キャスパホール|文化コンベンション','culture,tourism'),('好古園','tourism,heritage'),('スポーツ|プール|B&G','sports'),('温室植物園|平和公園','housing'),('福祉センター','welfare'),('図書館','learning'),('あいめっせ','rights'),('日出車庫|勤労市民会館','office'),('卸売市場','agri')]
def tag(t):
    for k,v in TAG:
        if re.search(k,t): return v
    raise SystemExit('テーマなし: '+t)
ST={'国民健康保険':('health','money'),'介護保険':('elderly','money'),'後期高齢者':('elderly','health','money'),'水道':('water','money'),'卸売':('agri','money'),'母子父子':('childcare','money'),'奨学':('education','money'),'一般会計':('money',),'財政健全化':('money',)}
SETTLE={'令和7年度一般会計':('歳入は2,639億1,469万7千円、歳出は2,550億4,557万3千円でした。;翌年度に回すお金を除いた実質の黒字は、55億4,316万4千円です。'),'令和6年度一般会計':('歳入は2,544億3,837万1千円、歳出は2,454億7,636万3千円でした。;翌年度に回すお金を除いた実質の黒字は、57億9,768万6千円です。'),
'令和7年度卸売':'歳入は39億8,133万4千円、歳出は34億2,028万3千円でした。','令和7年度母子父子':'歳入は1億1,695万4千円、歳出は9,441万9千円でした。','令和7年度国民健康保険':'事業勘定は、歳入505億6,301万2千円、歳出494億7,529万9千円でした。;診療所の会計は、歳入1億2,720万3千円、歳出1億2,201万6千円でした。','令和7年度介護保険':'歳入は497億2,398万8千円、歳出は493億5,961万2千円でした。','令和7年度後期高齢者':'歳入は102億1,832万9千円、歳出は98億9,833万9千円でした。','令和7年度奨学':'歳入も歳出も、4,711万1千円でした。','令和7年度財政健全化':'歳入も歳出も、6億9,751万5千円でした。'}
def auto(b,k,n,pdf):
    t,note=b['title'],mask(b['note']).strip('[]［］'); s=b['s']
    m=re.match(r'(契約|委託協定)の締結について[（(](.+?)(の締結)?[）)]?$',t)
    am=re.search(r'([\d,，０-９]{7,})円',note)
    if t.startswith('契約の締結'):
        w=t.split('について',1)[1].strip(); w=w[1:-1] if w[-1] in '）)' and (w.count('（')+w.count('('))==(w.count('）')+w.count(')')) else w[1:]; w=re.sub(r'の締結$','',w); w=re.sub(r'(工事)?請負契約(の締結)?$',lambda x:'工事' if x[1] else '',w); w=re.sub(r'建設工事$','建設工事',w)
        v=am[1].translate(HZ).replace(',',''); x=body(pdf,n); k1=re.search(r'工 ?期 (令和\d+年\d+月\d+日)',x); ho=re.search(r'契約の方法 (\S+)',x)
        nn=[f'{w}の契約を結びます。',f'契約金額は{full(v)}です。']
        if k1: nn.append(f'工事の期限は{wareki(k1[1])}です。')
        return tag(w),f'{w}を契約({yen(v)})',f'{w}の契約を、{full(v)}で結ぶことに同意を求める議案です。',nn,[f'契約の方法は、{ho[1]}です。'] if ho else []
    if t.startswith('動産の購入'):
        w=re.sub(r'の購入$','',t.split('について',1)[1].strip()[1:-1]); v=am[1].translate(HZ).replace(',',''); x=body(pdf,n); k1=re.search(r'納 ?入 ?期 ?限 (令和\d+年\d+月\d+日)',x)
        return tag(w),f'{w}を購入({yen(v)})',f'{w}を、{full(v)}で購入する議案です。',[f'{w}を購入します。',f'金額は{full(v)}です。']+([f'納入の期限は{wareki(k1[1])}です。'] if k1 else []),[]
    if t.startswith('議決更正'):
        w=re.sub(r'(請負)?契約に係る議決更正$','',t.split('について',1)[1].strip()[1:-1]); x=body(pdf,n)
        q=re.search(r'「([\d,]+)円」を「([\d,]+) ?円」',x.replace('\n','')); a=re.findall(r'契 ?約 ?金 ?額 ([\d,]+) ?円',x); p=re.findall(r'工 ?期 (令和\d+年\d+月\d+日)',x)
        if q: o,nw=q[1],q[2]
        elif len(a)>=2: o,nw=a[0],a[1]
        else: raise SystemExit('更正の額なし '+t)
        o,nw=int(o.replace(',','')),int(nw.replace(',','')); d=nw-o; up='増やし' if d>0 else '減らし'
        nn=[f'契約金額を、{full(o)}から{full(nw)}に変えます({full(abs(d))}の{"増" if d>0 else "減"})。']
        if len(p)>=2 and p[0]!=p[1]: nn.append(f'工事の期限を、{wareki(p[0])}から{wareki(p[1])}に延ばします。')
        note2=['公式の一覧には「契約金額を増額しようとするもの」とありますが、議案書の金額は減っています。このサイトは議案書の金額で書いています。'] if d<0 and '増額' in b['note'] else []
        return tag(w),f'{w}の契約金額を{full(abs(d)) if abs(d)<10**4 else yen(abs(d))}{up[:-1]}す変更' if d>0 else f'{w}の契約金額を{yen(abs(d))}減らす変更',f'前に議決した契約の金額を、{full(o)}から{full(nw)}に変える議案です。',nn,note2
    if '指定管理者の指定' in t:
        w=t.split('に係る指定')[0]; g=re.sub(r'\s+',' ',note.split('団体')[1].strip()) if '団体' in note else note; x=body(pdf,n); p=re.search(r'(令和\d+年\d+月\d+日)から(令和\d+年\d+月\d+日)',x.replace('\n',''))
        g=re.sub(r'^[　 ]+','',note.split('となる団体')[1]).strip()
        return tag(w),f'{w}を運営する団体を決定',f'{w}の管理を、{g}に任せる議案です。',[f'施設の管理と運営をする「指定管理者」に、{g}を選びます。']+([f'期間は、{wareki(p[1])}から{wareki(p[2])}までです。'] if p else []),[]
    if '決算認定' in t:
        y=re.match(r'令和\d年度',t)[0]; w=re.sub(r'^令和\d年度姫路市|決算認定について$','',t); key=[x for x in ST if x in w]; key='下水道' if w.startswith('下水道') else key[0]
        tg=ST['水道' if key=='下水道' else key]; e=SETTLE.get(y+key); yy=2018+int(y[2])
        base=[f'{yy}年度の{w}の決算を、市議会が認定しました。']+(e.split(';') if e else [])
        return ','.join(tg),f'{yy}年度の{w.replace("事業特別会計","").replace("特別会計","").replace("事業会計","事業")}の決算',f'{yy}年度(4月から翌年3月まで)に入ったお金と使ったお金を、市議会が確かめて認定する議案です。',base,[]
    if '人権擁護委員' in t:
        new='新たに' in b['note']; return 'rights,office','人権擁護委員の候補者を推薦('+('新任' if new else '再任')+')','人権の相談を受ける人権擁護委員の候補者を、国に推薦するために、市議会の意見を聞くものです。',['任期が終わる委員の後任として、新しい候補者を推薦します。' if new else '任期が終わる委員を、もう一度候補者として推薦します。'],['氏名は載せていません。公式の議案をご覧ください。']
    m=re.match(r'(固定資産評価審査委員会委員|農業委員会委員|監査委員|教育委員会委員|公平委員会委員)の(選任|任命)',t)
    if m:
        w=m[1]; what={'固定資産評価審査委員会委員':'固定資産税の評価への不服を審査する','農業委員会委員':'農地の売買や転用などを審査する','監査委員':'市のお金の使い方などを調べる','教育委員会委員':'学校や教育の方針を決める','公平委員会委員':'市の職員の勤務条件などの訴えを審査する'}[w]
        re_='再任' in b['note']; gi='議員のうち' in b['note']; kind='再任' if re_ else '議員から選任' if gi else '新任'
        tg={'農業委員会委員':'agri,office','教育委員会委員':'education,office'}.get(w,'office')
        return tg,f'{w}を選ぶ({kind})',f'{what}{w}を選ぶことに、市議会の同意を求める議案です。',['任期が終わる委員を、もう一度選びます。' if re_ else '議員の中から、監査委員を選びます。' if gi else f'新しい{w}を選びます。'],['氏名は載せていません。公式の議案をご覧ください。']
    return None
hand={}
for ln in open(os.path.join(R,'tools/himeji/hand.txt'),encoding='utf-8'):
    if re.match(r'r\d',ln):
        p=ln.rstrip('\n').split('|'); assert len(p)==7,ln
        assert p[0] not in hand,ln; hand[p[0]]=p[1:]
src=[]; votes={}; reasons={}; arts=collections.OrderedDict(); used=set(); FEAT={'r8-4t-g151','r8-2t-g66','r8-2t-g79'}
ORDER=['公明党','市民クラブ','自由民主党','新生ひめじ','日本維新の会','姫路無所属の会','改革無所属の会','志政会','日本共産党議員団','刷新の会','無所属']
for b in L:
    k,n=re.match(r'(.+?)第(\d+)号',b['no']).groups(); n=int(n); s=b['s']; id=f'{s}-{K[k]}{n}'
    if k=='議案': _,_,sub,pdf=[x for x in PDF[s] if x[0]<=n<=x[1]][0]
    elif k=='諮問': sub,pdf=END[s],SHI[s]
    else: sub,pdf=END[s],MEM[f'{s}|{n}']
    t=re.sub(r'\s+',' ',b['title']).strip(); note=b['note']
    if '[' in t and not note: t,note=t.split('[',1); note='['+note
    if '辞職勧告決議' in t: t='（氏名）議員に対する辞職勧告決議について'
    b=dict(b,title=t,note=note)
    dec=END[s] if id!='r8-1t-g12' else None
    src.append(dict(session=s,no=b['no'],title=t,submitted=sub,decided=dec,result=b['result'],pdf=C+pdf if pdf else f'https://www.city.himeji.lg.jp/shisei/{PAGE[s]:010d}.html'))
    g=V[f"{s}|{b['no']}"]; assert [x[0] for x in g]==ORDER,(id,g)
    votes[id]=[dict(party=p,**{q:c.get(q,0) for q in('for','against','absent','left','excluded','chair')}) for p,c in g]
    r=mask(note).strip().strip('[]［］').strip()
    if r: reasons[id]=re.sub(r'\s*\n\s*','。' if '円' not in r else ' ',r)
    if id in hand: tg,star,T,S,N,H=hand[id]; N=N.split(';'); H=[x for x in H.split(';') if x]; used.add(id)
    else:
        a=auto(b,k,n,pdf)
        if not a: raise SystemExit('説明がない: '+id+' '+t)
        tg,T,S,N,H=a; star='★' if id in FEAT else ''
    if id not in hand: T,S=[re.sub(r'(^|(?<=」))姫路市(?=姫路|市|立|営|[^、。]{3})',lambda m:m[1]+('市' if x[m.end():m.end()+1] in '立営' else ''),x) for x in (T,S)]
    o=f"@{K[k]}{n} | {tg}"+(' | ★' if star else '')+f"\nT: {T}\nS: {S}\nN:\n## 何が決まった？\n" if b['result']!='否決' else f"@{K[k]}{n} | {tg}\nT: {T}\nS: {S}\nN:\n## どんな案だった？\n"
    o+=''.join(f'- {x}\n' for x in N)+(('H:\n## くわしく\n'+''.join(f'- {x}\n' for x in H)) if H else '')
    arts.setdefault(s,[]).append(o)
assert not set(hand)-used,set(hand)-used
J=lambda f,d:open(os.path.join(R,'data',f),'w',encoding='utf-8',newline='\n').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
J('source/bills.json',src); J('source/votes.json',votes); J('source/reasons.json',reasons)
for s,a in arts.items(): open(os.path.join(R,'data/articles',s+'.txt'),'w',encoding='utf-8',newline='\n').write(f'# {s} の解説。tools/himeji/make.py が作る。直すときは tools/himeji/hand.txt を直す\n\n'+'\n'.join(a))
print(len(src),'手書き',len(used),'型どおり',len(src)-len(used))
