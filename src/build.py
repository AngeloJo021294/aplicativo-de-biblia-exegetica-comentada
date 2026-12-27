"""Gera site/dados/*.json a partir das fontes. uso: python3 -I build.py <pasta dl>"""
import json,re,sys,glob,os,collections
D=sys.argv[1]; S=os.path.dirname(os.path.abspath(__file__)); O=S+'/../site/dados'; os.makedirs(O,exist_ok=True)
for f in glob.glob(O+'/*.json'): os.remove(f)
IDS="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
bl=json.load(open(D+'/blivre.json'))['books']; assert len(bl)==66
N={}; text={}
for i,b in zip(IDS,bl):
    for c in b['chapters']:
        k=(i,c['chapter']); vs=c['verses']; assert [v['verse'] for v in vs]==list(range(1,len(vs)+1)),k
        text[k]=[re.sub(r'\s+',' ',v['text']).strip() for v in vs]
ch=list(text); index={'texto':{},'original':{},'gill':{},'jfb':{},'calvino':{}}
def write(name,recs,limit):
    """recs: lista (chave, valor); grupos por tamanho, um registro por linha"""
    n=0;buf=[];sz=0
    def flush():
        nonlocal n,buf,sz
        if buf:
            n+=1; fn=f'{name}-{n}.json'; open(f'{O}/{fn}','w').write('[\n'+',\n'.join(b for _,b in buf)+'\n]')
            for k,_ in buf: index[name][k]=n
        buf=[];sz=0
    for k,v in recs:
        l=json.dumps([k,v],ensure_ascii=False,separators=(',',':')); b=len(l.encode())
        if sz+b>limit: flush()
        buf.append((k,l)); sz+=b
    flush(); return n
K=lambda k:f'{k[0]}.{k[1]}'
print('texto',write('texto',[(K(k),v) for k,v in text.items()],900_000))
# referências cruzadas
bk="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
xm=dict(zip(bk,IDS)); xr=collections.defaultdict(list)
for l in open(D+'/xr.txt',encoding='utf-8').read().split('\n')[1:]:
    p=l.split('\t')
    if len(p)<3: continue
    a=p[0].split('.'); t=p[1].split('-'); b=t[0].split('.')
    r=f'{xm[b[0]]}.{b[1]}.{b[2]}'
    if len(t)>1:
        e=t[1].split('.')
        if e[:2]==b[:2]: r+='-'+e[2]
    xr[(xm[a[0]],int(a[1]),int(a[2]))].append((int(p[2]),r))
# original
sb="Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev".split()
sm=dict(zip(sb,IDS)); W=collections.defaultdict(list); W2=collections.defaultdict(list); unk=0
for f in sorted(glob.glob(D+'/step/Trans*/TA*.txt')):
    H='TAHOT' in f
    for l in open(f,encoding='utf-8-sig'):
        m=re.match(r'^(\w{3})\.(\d+)\.(\d+)[^#\t]*#\d+=(\S+)',l)
        if not m: continue
        p=l.rstrip('\n').split('\t'); k=(sm.get(m[1]),int(m[2]),max(1,int(m[3])))
        if k[0] is None: unk+=1; continue
        if H:
            s=re.search(r'\{(H\d+)',p[4]) or re.search(r'(H\d+)',p[4])
            w=[re.sub(r'\\.*','',p[1]).replace('/',''),re.sub(r'[./]','',p[2]).lower(),re.sub(r'\s*/\s*',' ',p[3]).strip(),'H'+str(int(s[1][1:])) if s else '',p[5]]
        else:
            g=re.match(r'(.*?)\s*\((.*)\)',p[1]); s=re.match(r'(G\d+)\w*=(\S+)',p[3])
            w=[g[1] if g else p[1],g[2].lower() if g else '',p[2].strip(),'G'+str(int(s[1][1:])) if s else '',s[2] if s else '']
        (W if H or 'n' in m[4].lower() else W2)[k].append(w)
for k in W2:
    if k not in W: W[k]=W2[k]
print('livros desconhecidos',unk,'versos com original',len(W))
recs=[];miss=[]
for k in ch:
    o=[]
    for v in range(1,len(text[k])+1):
        w=W.get((*k,v),[]); 
        if not w: miss.append((*k,v))
        x=[r for _,r in sorted(xr.get((*k,v),[]),key=lambda t:-t[0])[:8]]
        o.append([w,x])
    recs.append((K(k),o))
print('sem original',len(miss),miss[:40]); over=[k for k in W if (k[0],k[1]) not in text or k[2]>len(text[(k[0],k[1])])]; print('original além do texto',over)
print('original',write('original',recs,1_000_000))
# comentários: lista [verso_ini, verso_fim, texto]
def cl(t): return re.sub(r'[ \t]+',' ',t).strip()
g=[]
for k in ch:
    j=json.load(open(f'{D}/gill/{k[0]}-{k[1]}.json')); e=[]
    for x in j['entries']:
        t=[]
        for q in x['content_parts']: t.append(q if isinstance(q,str) else q.get('text','') if isinstance(q,dict) else '')
        t=cl(' '.join(t))
        if t and x['start_verse']: e.append([x['start_verse'],x['end_verse'] or x['start_verse'],t])
    if e: g.append((K(k),e))
cob={}
def cov(name,r):
    c=0
    for kk,e in r:
        b,n=kk.split('.'); L=len(text[(b,int(n))]); s=set()
        for a,z,_ in e: s|=set(range(a,z+1))
        c+=len([v for v in s if v<=L]); cob.setdefault((b,int(n)),set()).update(s)
    print(name,'capítulos',len(r),'versos cobertos',c,'arquivos',write(name,r,1_000_000))
cov('gill',g)
slug="genesis exodus leviticus numbers deuteronomy joshua judges ruth 1-samuel 2-samuel 1-kings 2-kings 1-chronicles 2-chronicles ezra nehemiah esther job psalms proverbs ecclesiastes song-of-solomon isaiah jeremiah lamentations ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah haggai zechariah malachi matthew mark luke john acts romans 1-corinthians 2-corinthians galatians ephesians philippians colossians 1-thessalonians 2-thessalonians 1-timothy 2-timothy titus philemon hebrews james 1-peter 2-peter 1-john 2-john 3-john jude revelation".split()
sl=dict(zip(IDS,slug)); r=[]
for k in ch:
    p=glob.glob(f'{D}/jf/*/{sl[k[0]]}/chapter-{k[1]}.md') 
    if not p and k[0]=='PSA': p=glob.glob(f'{D}/jf/*/psalms/psalm-{k[1]}.md')
    if not p: print('jfb falta',k); continue
    t=re.sub(r'^---.*?---\s*','',open(p[0]).read(),count=1,flags=re.S); t=re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',t); e=[]; L=len(text[k])
    for q in re.split(r'\n\s*\n',t):
        q=cl(q.replace('\n',' '))
        if not q or q.startswith('#'): continue
        m=re.match(r'^\*\*(\d+)(?:\s*[-–,]\s*(\d+))?(?:\s*[-–,]\s*(\d+))*\s*[.,]',q)
        if m and 1<=int(m[1])<=L and (not e or int(m[1])>=e[-1][0]):
            a=int(m[1]); nums=[int(x) for x in re.findall(r'\d+',m[0])]; e.append([a,min(L,max(nums)),q])
        elif e: e[-1][2]+='\n'+q
    if e: r.append((K(k),e))
cov('jfb',r)
r=[]
for k in ch:
    p=f'{D}/pillar/c/calvin/{k[0]}/{k[1]}.json'
    if not os.path.exists(p): continue
    e=[]
    for x in json.load(open(p))['chapter']['content']:
        if x.get('type')=='verse':
            t=cl(' '.join(q if isinstance(q,str) else q.get('text','') for q in x['content']))
            if t: e.append([x['number'],x['number'],t])
    L=len(text[k])
    for a,b in zip(e,e[1:]+[[L+1]]): a[1]=max(a[0],b[0]-1)
    if e: r.append((K(k),e))
cov('calvino',r)
glo={}
fal=[f'{k[0]}.{k[1]}.{v}' for k in ch for v in range(1,len(text[k])+1) if v not in cob.get(k,())]; print('sem nenhum comentário clássico',len(fal),fal[:60])
for t in open(S+'/glossario.txt').read().replace('\n',';').split(';'):
    t=t.strip()
    if ' ' in t: a,b=t.split(' ',1); glo.setdefault(a[0]+str(int(a[1:])),b)
tot=sum(len(w) for w in W.values()); print('glossário',len(glo),'cobre',sum(1 for w in W.values() for x in w if x[3] in glo)/tot)
idx={'n':[[i,[len(text[(i,c)]) for c in range(1,len(b['chapters'])+1)]] for i,b in zip(IDS,bl)],'blocos':index,'glossario':glo}
# comentário em português já redigido
com={}
for f in sorted(glob.glob(S+'/comentario/*.txt')):
    key=os.path.basename(f)[:-4]
    for b in re.split(r'\n(?=\d+\n)',open(f).read().strip()):
        ls=b.strip().split('\n'); d={}
        for l in ls[1:]:
            d[{'E':'exegese','D':'doutrina','A':'aplicacao'}[l[0]]]=l[2:].strip()
        com[f'{key}.{ls[0]}']=d
json.dump(com,open(O+'/comentario.json','w'),ensure_ascii=False,indent=0); print('comentário pt',len(com))
json.dump(idx,open(O+'/indice.json','w'),ensure_ascii=False,separators=(',',':'))
