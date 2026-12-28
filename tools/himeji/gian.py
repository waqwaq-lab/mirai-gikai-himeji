import re,html,json,sys,os,collections
sys.stdout.reconfigure(encoding='utf-8')
S={'0000034754':'r8-4t','0000034176':'r8-3t','0000033469':'r8-2t','0000032725':'r8-1t','0000032187':'r7-4t','0000031613':'r7-3t','0000030906':'r7-2t'}
out=[]; pdfs={}
for i,s in S.items():
    f=[x for x in os.listdir('ses') if i in x][0]; t=open('ses/'+f,encoding='utf-8').read()
    m=t[t.find('<h1'):]; pdfs[s]=re.findall(r'href="([^"]+\.pdf)"[^>]*>(.*?)</a>',m,re.S)
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>',m,re.S):
        c=[re.sub(r'\n\s*','\n',html.unescape(re.sub(r'<[^>]+>','',re.sub(r'<br[^>]*>|</p>','\n',x)))).strip() for x in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',tr,re.S)]
        if len(c)==3 and re.search(r'\d+号',c[0]):
            n=c[1].split('\n'); out.append(dict(s=s,no=re.sub(r'^議案(\d)',r'議案第\1',re.sub(r'\s','',c[0])),title=n[0].strip(),note='\n'.join(n[1:]),result=c[2].strip()))
        elif c and '議案番号' not in c[0]: print('?',s,c)
json.dump(out,open('gian/list.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(collections.Counter((b['s'],re.sub(r'第.*','',b['no'])) for b in out)); print(collections.Counter(b['result'] for b in out))
for s,p in pdfs.items(): print(s,[(u.split('/')[-1],re.sub('<[^>]+>','',n)[:30],u) for u,n in p if 'cms' in u])
