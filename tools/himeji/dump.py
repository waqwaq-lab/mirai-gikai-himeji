import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pymupdf; from lines import lines
f=sys.argv[1]; d=pymupdf.open(f); o=open('gtxt/'+os.path.basename(f)[:-4]+'.txt','w',encoding='utf-8')
for i in range(len(d)):
    if len(d)>150 and i>=150: break
    o.write(f'=== p{i+1}\n'); rot=0
    for y,s in lines(d[i]): o.write(' '.join(x[2] for x in s)+'\n')
