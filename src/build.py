"""Gera site/dados/*.json a partir das fontes. uso: python3 -I src/build.py <pasta das fontes>"""
import json,re,sys,glob,os,collections
D=sys.argv[1]; S=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,S)
from notas import carrega,limpa,expressao,faixa
O=S+'/../site/dados'; os.makedirs(O,exist_ok=True)
for f in glob.glob(O+'/*.json'): os.remove(f)
IDS="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
bl=json.load(open(D+'/blivre.json'))['books']; assert len(bl)==66
N={}; text={}
for i,b in zip(IDS,bl):
    for c in b['chapters']:
        k=(i,c['chapter']); vs=c['verses']; assert [v['verse'] for v in vs]==list(range(1,len(vs)+1)),k
        text[k]=[re.sub(r'\s+',' ',v['text']).strip() for v in vs]
ch=list(text); index=collections.defaultdict(dict)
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
sm=dict(zip(sb,IDS)); W=collections.defaultdict(list); W2=collections.defaultdict(list); unk=0; heb={}
for f in sorted(glob.glob(D+'/step/Trans*/TA*.txt')):
    H='TAHOT' in f
    for l in open(f,encoding='utf-8-sig'):
        m=re.match(r'^(\w{3})\.(\d+)\.(\d+)[^#\t]*#\d+=(\S+)',l)
        if not m: continue
        p=l.rstrip('\n').split('\t'); k=(sm.get(m[1]),int(m[2]),max(1,int(m[3])))
        if k[0] is None: unk+=1; continue
        if H and (q:=re.match(r'^\w+\.\d+\.\d+\((\d+)\.(\d+)\)',l)): heb[(IDS.index(k[0])+1)*10**6+int(q[1])*1000+int(q[2])]=(IDS.index(k[0])+1)*10**6+k[1]*1000+k[2]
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
# dicionário hebraico (UBS): sentido de cada palavra naquele versículo
lex={}; aqui=collections.defaultdict(dict); prim={}
for x in carrega(D,'UBSHebrewDictionary'):
    c=x['content'].split('</style>')[-1]
    st=re.findall(r'class="lex-strong">\s*([HA]\d+(?:[^<]*[HA]\d+)*)',c); st={n for t in st for n in re.findall(r'[HA](\d+)',t)}
    se=[]
    for m in re.split(r'<div class="lex-meaning"',c)[1:]:
        gl=[limpa(g) for g in re.findall(r'class="lex-gloss">(.*?)</span>',m)]; d=re.search(r'class="lex-def">(.*?)</span>',m,re.S)
        d=re.sub(r'^=\s*','',limpa(d[1])) if d else ''; d=re.sub(r'\s*[►◄≈]\s*','; ',d).replace('{L:','').strip('; ')
        d=re.sub(r'\{\{[^|}]*\|([^}]*)\}\}',r'\1',d)
        if not gl and not d: continue
        se.append([', '.join(gl[:4]),d[:400]])
        if gl:
            for r in re.findall(r'data-start-ref="(\d+)"',m):
                for n in st: aqui['H'+str(int(n))].setdefault(int(r),', '.join(gl[:3]))
    for n in st:
        n='H'+str(int(n)); lex.setdefault(n,[]).append([x['title'],se])
        g=next((a for a,_ in se if a),None)
        if g: prim.setdefault(n,', '.join(g.split(', ')[:3]))
glo={}
for t in (open(S+'/glossario.txt').read()+';'+open(S+'/glossario-grego.txt').read()).replace('\n',';').split(';'):
    t=t.strip()
    if ' ' in t: a,b=t.split(' ',1); glo.setdefault(a[0]+str(int(a[1:])) if a[0] in 'GH' else 'G'+a,b)
BN={b:n+1 for n,b in enumerate(IDS)}; cont=collections.Counter(); falta=collections.Counter()
SUF={9030:'mim',9031:'ti',9032:'ti',9033:'ele',9034:'ela',9035:'nós',9036:'vós',9037:'vós',9038:'eles',9039:'elas'}
def sufixo(s,en):
    """preposição hebraica com pronome: "to him" -> "a ele" """
    p=SUF.get(int(s[1:] or 0)) if s[:1]=='H' else None
    if not p: return ''
    q={'to':'a','for':'para','in':'em','of':'de','from':'de','with':'com','by':'por','on':'sobre','at':'em','like':'como'}.get(en.split(' ')[0].lower())
    if q=='com': return {'mim':'comigo','ti':'contigo','nós':'conosco','vós':'convosco'}.get(p,'com '+p)
    return f'{q} {p}'.replace('de el','del').replace('em el','nel') if q else p
recs=[];miss=[]
for k in ch:
    o=[]
    for v in range(1,len(text[k])+1):
        w=W.get((*k,v),[]); cod=BN[k[0]]*10**6+k[1]*1000+v; pal=[]
        if not w: miss.append((*k,v))
        for f,tr,en,s,mo in w:
            a=aqui.get(s,{}).get(cod); g=a or sufixo(s,en) or glo.get(s) or prim.get(s) or ''
            cont['neste verso' if a else 'geral' if g else 'sem']+=1
            if not g: falta[s,en]+=1
            pal.append([f,tr,g,s,mo]+([1] if a else []))
        o.append([pal,[r for _,r in sorted(xr.get((*k,v),[]),key=lambda t:-t[0])[:10]]])
    recs.append((K(k),o))
print('sem original',len(miss),miss[:40]); print('sentido das palavras',cont); print('sem sentido em português',[(a,n) for a,n in falta.most_common(430)])
print('original',write('original',recs,900_000))
hx=sorted(lex.items(),key=lambda t:int(t[0][1:])); print('lexico',len(hx),write('lexico',hx,700_000))
# notas de estudo por capítulo: [verso_ini, verso_fim, rótulo, texto]; menor trecho primeiro
def notas(r):
    c=collections.defaultdict(list)
    for x in carrega(D,r):
        a,z=faixa(x); b=a//10**6; t=limpa(x['content']); t=re.sub(r'^## .*\n','',t)
        if not 1<=b<=66 or not t: continue
        rot=re.sub(r'^.*?(?=\d+(?:[.:–]|$))','',x['title']) if (a//1000)!=(z//1000) else ''
        for n in range(max(1,a//1000%1000),min(z//1000%1000,len(N_CAP[b]))+1):
            L=N_CAP[b][n-1]; i=a%1000 if n==a//1000%1000 else 1; f=z%1000 if n==z//1000%1000 else L
            i=max(1,i); f=min(L,f)
            if i<=f: c[IDS[b-1],n].append([i,f,rot,t])
    return c
N_CAP={BN[b]:[len(text[(b,c)]) for c in range(1,len(x['chapters'])+1)] for b,x in zip(IDS,bl)}
total=sum(map(len,text.values()))
def cobre(c): return sum(len({v for i,f,*_ in e for v in range(i,f+1)}) for e in c.values())
est=notas('AquiferOpenStudyNotes'); pan=notas('BiblicaStudyNotes'); jun={k:est.get(k,[])+pan.get(k,[]) for k in ch}
print('notas de estudo cobrem',cobre(est),'panorama',cobre(pan),'juntas',cobre(jun),'de',total)
for nome,c in (('estudo',est),('panorama',pan)):
    print(nome,write(nome,[(K(k),sorted(c[k],key=lambda e:(e[0],e[1]-e[0]))) for k in ch if c.get(k)],900_000))
exp=collections.defaultdict(list); ne=0
for x in carrega(D,'UWTranslationNotes'):
    e=expressao(x)
    if not e: continue
    a,z=faixa(x); k=(IDS[a//10**6-1],a//1000%1000); v=a%1000
    if k in text and 1<=v<=len(text[k]): exp[k].append([v,*e]); ne+=1
print('explicações do original',ne,'versos',sum(len({e[0] for e in c}) for c in exp.values()),write('explica',[(K(k),exp[k]) for k in ch if k in exp],900_000))
# livros, temas, pessoas e dicionário bíblico
it=[]
for x in carrega(D,'AquiferOpenStudyNotesBookIntros'):
    b=int(x['index_reference'][:2]); it.append((IDS[b-1],limpa(x['content'])))
print('introdução',len(it),write('intro',it,700_000))
dic=[]
for r,tp in (('AquiferOpenStudyNotesThemes','Tema'),('AquiferOpenStudyNotesProfiles','Pessoa'),('AquiferOpenBibleDictionary','Dicionário')):
    for x in carrega(D,r):
        t=re.sub(r'^## .*\n','',limpa(x['content']))
        if len(t)>60: dic.append((x['title'].strip(),tp,t,[int(p['start_ref']) for p in x['associations']['passage']]))
for l in open(S+'/costumes.txt').read().split('\n'):
    if not l or l[0]=='#': continue
    t,rs,c=(x.strip() for x in l.split('|')); ps=[]
    for r in rs.split(','):
        b,n,v=r.split('.'); v0,_,v1=v.partition('-'); assert 1<=int(v0)<=int(v1 or v0)<=len(text[(b,int(n))]),(t,r)
        for x in range(int(v0),int(v1 or v0)+1): ps.append(BN[b]*10**6+int(n)*1000+x)
    dic.append((t,'Histórico-cultural',c,ps))
usos=collections.defaultdict(list)
titulos=[]; tema=collections.defaultdict(list); reg=[]
for n,(t,tp,c,ps) in enumerate(dic):
    reg.append((str(n),c)); titulos.append([t,tp])
    if tp=='Histórico-cultural':
        for p in ps: usos[f'{IDS[p//10**6-1]}.{p//1000%1000}.{p%1000}'].append(n)
    if tp!='Dicionário':
        for p in sorted({p//1000 for p in ps if 1<=p//10**6<=66 and p//1000%1000}): tema[f'{IDS[p//1000-1]}.{p%1000}'].append(n)
print('costumes em',len(usos),'versículos'); print('dicionário',len(dic),write('dic',reg,900_000))
json.dump({'t':titulos,'c':tema,'u':usos},open(O+'/titulos.json','w'),ensure_ascii=False,separators=(',',':'))
# mapas, fotos e outras traduções
import midia
G=D+'/geo'; vale=lambda b,c,v:(b,c) in text and 1<=v<=len(text[(b,c)])
for sg,g in midia.traducoes(G,text,IDS).items():
    print('tradução',sg,sum(bool(v) for x in g.values() for v in x),'versículos',write('t'+sg,[(K(k),g[k]) for k in ch if k in g],900_000))
lug=midia.lugares(G); via=midia.viagens(lug,vale,None); print('lugares',len(lug),'viagens',len(via))
json.dump({'l':[x[1:] for x in lug],'v':via},open(O+'/lugares.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(midia.base(G),open(O+'/mapa.json','w'),separators=(',',':'))
ft=midia.fotos(G,heb); fc=collections.defaultdict(list); usada=set()
for i,t,_,rs in ft:
    vis=set()
    for a,z in rs:
        b=a//10**6
        for n in range(a//1000%1000,min(z//1000%1000,a//1000%1000+2)+1):
            k=(IDS[b-1],n) if 1<=b<=66 else None
            if k not in text: continue
            v0=max(1,a%1000) if n==a//1000%1000 else 1; v1=min(len(text[k]),z%1000) if n==z//1000%1000 else len(text[k])
            if v0<=v1 and (k,v0,v1) not in vis: vis.add((k,v0,v1)); fc[k].append([len(rs),i,t,v0,v1])
for k,l in fc.items():
    l.sort(); c=collections.Counter(); m=[]
    for n,i,t,a,z in l:
        c[t]+=(t,i) not in {(x[1],x[0]) for x in m}
        if c[t]<=2 and (len({x[0] for x in m})<36 or i in {x[0] for x in m}): m.append([i,t,a,z]); usada.add(i)
    fc[k]=m
ft=[x for x in ft if x[0] in usada]
ft.sort(key=lambda x:(min(a for a,_ in x[3]),x[1])); hd=midia.alta(ft,G,S+'/../site/fotos'); mot=midia.motivos(); mt=sorted({mot[x[1]] for x in ft}); mi={t:n for n,t in enumerate(mt)}
json.dump({'t':mt,'f':{x[0]:[mi[mot[x[1]]],*h[:2]] for x,h in zip(ft,hd)},'mb':round(sum(h[2] for h in hd)/1e6)},open(O+'/fotos.json','w'),ensure_ascii=False,separators=(',',':'))
print('em alta: 4K',sum(max(h[:2])>=3800 for h in hd),'Full HD ou mais',sum(max(h[:2])>=1900 for h in hd),'MB',round(sum(h[2] for h in hd)/1e6)); print('fotos',len(ft),'capítulos com foto',len(fc),write('fig',[(K(k),fc[k]) for k in ch if k in fc],500_000),write('img',list(zip([x[0] for x in ft],midia.comprime(ft))),320_000))
# panorama de cada livro e curiosidades da leitura
liv={}
for b in open(S+'/livros.txt').read().split('\n# ')[1:]:
    ls=b.strip().split('\n'); assert ls[0] in IDS; liv[ls[0]]={l[0]:l[2:].strip() for l in ls[1:]}; assert len(liv[ls[0]])==9,ls[0]
assert len(liv)==66; json.dump(liv,open(O+'/livros.json','w'),ensure_ascii=False,indent=0)
cur=collections.defaultdict(list)
for l in open(S+'/curiosidades.txt').read().split('\n'):
    if l and l[0]!='#': r,t=l.split('|',1); b,c,v=r.split('.'); assert vale(b,int(c),int(v)),r; cur[f'{b}.{c}'].append([int(v),t])
json.dump(cur,open(O+'/curiosidades.json','w'),ensure_ascii=False,indent=0); print('curiosidades',sum(map(len,cur.values())),'em',len(cur),'capítulos')
idx={'n':[[i,[len(text[(i,c)]) for c in range(1,len(b['chapters'])+1)]] for i,b in zip(IDS,bl)],'blocos':index}
# visão do capítulo, escrita para este aplicativo: src/capitulos/GEN.txt com linhas "1 texto"
cap={}
for f in sorted(glob.glob(S+'/capitulos/*.txt')):
    b=None
    for l in open(f).read().split('\n'):
        l=l.strip()
        if l.startswith('# '): b=l[2:]; assert b in IDS,l
        elif l: n,t=l.split(' ',1); assert (b,int(n)) in text,(b,n); assert f'{b}.{n}' not in cap,(b,n); cap[f'{b}.{n}']=t
json.dump(cap,open(O+'/capitulos.json','w'),ensure_ascii=False,indent=0); print('capítulos comentados',len(cap),'de',len(ch),'faltam',[K(k) for k in ch if K(k) not in cap][:20])
# comentário em português escrito versículo a versículo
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
import hashlib
h=hashlib.sha256()
for f in sorted(glob.glob(O+'/*.json')): h.update(open(f,'rb').read())
open(O+'/versao.js','w').write(f"const VERSAO='{h.hexdigest()[:12]}';\n")
