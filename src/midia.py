"""Mapas, fotos e outras traduções. Usado por build.py."""
import json,glob,os,re,io,base64,collections,shutil
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
S=os.path.dirname(os.path.abspath(__file__))
TIPO={'town':'Cidade','city':'Cidade','settlement':'Povoado','region':'Região','nation':'Nação','seaport':'Porto','campsite':'Acampamento','mountain':'Monte','province':'Província','valley':'Vale','river':'Rio','gate':'Porta','village':'Aldeia','hill':'Colina','spring':'Fonte','island':'Ilha','natural area':'Região','structure':'Construção','wilderness':'Deserto','well':'Poço','sea':'Mar','pool':'Tanque','fortification':'Fortaleza','tower':'Torre','road':'Estrada','mountain pass':'Passagem','plain':'Planície','garden':'Jardim','tree':'Árvore','lake':'Lago','body of water':'Mar'}
AREA={'region','nation','province','sea','wilderness','natural area','plain','lake','body of water'}

# posições que a base junta com outro lugar vizinho
CORRIGE={'Golgotha':(35.22975,31.778444,426),'Gethsemane':(35.24,31.7793,650)}
def lugares(G):
    """lista de [id, nome, lon, lat, certeza 0-2, tipo, área?, descrição, refs principais, refs]"""
    # OpenBible: nome sem número -> [(certeza, lon, lat)] de cada identificação proposta
    por=collections.defaultdict(list); todos=[]
    tok=lambda n:tuple(sorted(w.lower() for w in re.findall(r'[A-Z]?[a-z]+|\d+',re.sub(r'[ .]\d+$','',n)) if w.lower() not in('the','of')))
    for l in open(G+'/ancient.jsonl'):
        d=json.loads(l)
        for i in d['identifications']:
            for r in i.get('resolutions',[])[:1]:
                if r.get('lonlat'): lo,la=map(float,r['lonlat'].split(',')); x=(i['score']['time_total'],lo,la); por[tok(d['friendly_id'])].append(x); todos.append(x)
    out=[]
    for f in sorted(glob.glob(G+'/ac/places/json/*.json')):
        p=json.load(open(f)); i=p['id'][6:]
        if p['id']!=p['primary_id'] or not p.get('mentioned_in_bible'): continue
        g=(p.get('geocoordinates') or {}).get('obi')
        c=por.get(tok(i),[]); s=400
        if g:
            lo,la=float(g['lon']),float(g['lat']); d2=lambda x:abs(x[1]-lo)+abs(x[2]-la)
            perto=[x for x in c if d2(x)<.4] or [x for x in todos if d2(x)<.02]
            if perto: s,lo,la=max(perto,key=lambda x:(x[0]>=300,-d2(x)))
        elif '.' not in i and c: s,lo,la=max(c)
        else: continue
        if i in CORRIGE: lo,la,s=CORRIGE[i]
        rs=sorted({int(r[:8]) for r in p.get('references',[])+p.get('key_references',[]) if int(r[:2])<=66})
        if not rs or not(-10<lo<62 and 10<la<48): continue
        L=p['localizations']['por']; d=(L.get('descriptions') or [{}])[0].get('description','')
        ty=((p.get('place_types') or {}).get('acai') or ['other'])[0]
        out.append([i,L['preferred_label'][0].upper()+L['preferred_label'][1:],round(lo,4),round(la,4),2 if s>=600 else 1 if s>=300 else 0,TIPO.get(ty,'Lugar'),int(ty in AREA),d,[int(r[:8]) for r in p.get('key_references',[]) if int(r[:2])<=66][:10],rs])
    return out

def viagens(L,vale,cod):
    ix={x[0]:n for n,x in enumerate(L)}; o=[]; ruim=[]
    for l in open(S+'/viagens.txt').read().split('\n')[1:]:
        if l.startswith('# '): o.append([l[2:],[]])
        elif l:
            i,r,t=(x.strip() for x in l.split('|')); b,c,v=r.split('.'); v0,_,v1=v.partition('-')
            assert vale(b,int(c),int(v1 or v0)),l
            if i in ix: o[-1][1].append([ix[i],r,t])
            else: ruim.append(i)
    assert not ruim,('lugares desconhecidos',sorted(set(ruim)))
    return o

def _simplifica(p,e):
    if len(p)<3: return p
    fica={0,len(p)-1}; pilha=[(0,len(p)-1)]
    while pilha:
        a,b=pilha.pop(); (x1,y1),(x2,y2)=p[a],p[b]; dx,dy=x2-x1,y2-y1; q=dx*dx+dy*dy; m=0;k=0
        for i in range(a+1,b):
            x,y=p[i]; t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/q)) if q else 0; d=(x-x1-t*dx)**2+(y-y1-t*dy)**2
            if d>m: m=d;k=i
        if m>e*e: fica.add(k); pilha+=[(a,k),(k,b)]
    return [p[i] for i in sorted(fica)]
X0,Y0,X1,Y1=-11,9,63,49
def _corta(p):
    """recorta o polígono na área do mapa"""
    for ax,lim,maior in ((0,X0,1),(0,X1,0),(1,Y0,1),(1,Y1,0)):
        o=[]; dentro=lambda q:q[ax]>=lim if maior else q[ax]<=lim
        for a,b in zip(p,p[1:]+p[:1]):
            if dentro(a): o.append(a)
            if dentro(a)!=dentro(b): t=(lim-a[ax])/(b[ax]-a[ax]); o.append([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
        p=o
        if not p: return []
    return p
def _pontos(p,anel=False):
    perto=any(33<x<37 and 29<y<34.5 for x,y,*_ in p); p=[[x,y] for x,y,*_ in p]
    if anel and len(p)>3: m=len(p)//2; q=_simplifica(p[:m+1],.004 if perto else .015)+_simplifica(p[m:],.004 if perto else .015)[1:]
    else: q=_simplifica(p,.004 if perto else .015)
    return [round(c*1000) for a in q for c in a]
RIOS={'Jordan','Nile','Rosetta Branch','Damietta Branch','Tigris','Dicle','Euphrates','Firat','Al Furat','Shatt al Arab','Murat'}
LAGOS={'Sea of Galilee','Dead Sea','Lake Van','Lake Urmia','Lake Tuz','Lake Sevan'}
def base(G):
    g=lambda f:json.load(open(f'{G}/ne_10m_{f}.json'))['features']; o={'terra':[],'lago':[],'rio':[]}
    for x in g('land'):
        q=x['geometry']; 
        for pol in (q['coordinates'] if q['type']=='MultiPolygon' else [q['coordinates']]):
            c=_corta([p[:2] for p in pol[0]])
            if len(c)>3 and (max(p[0] for p in c)-min(p[0] for p in c)>.03): o['terra'].append(_pontos(c+[c[0]],True))
    for x in g('lakes'):
        if x['properties'].get('name') in LAGOS:
            q=x['geometry']
            for pol in (q['coordinates'] if q['type']=='MultiPolygon' else [q['coordinates']]): o['lago'].append(_pontos(pol[0],True))
    for x in g('rivers_lake_centerlines'):
        if x['properties'].get('name') in RIOS:
            q=x['geometry']
            for ln in (q['coordinates'] if q['type']=='MultiLineString' else [q['coordinates']]):
                if X0<ln[0][0]<X1 and Y0<ln[0][1]<Y1: o['rio'].append(_pontos(ln))
    return o

# fora: retratos de Cristo, do Espírito Santo e do trono de Deus (segundo mandamento), nudez, mapas em inglês e repetidas
FORA=set('u429 u430 u472 u477 u506 u517 u521 u531 u442 u580 u581 u615 u616 u617 u632 u634 u818 u819 u005 u876 u1042 u869 a1156 a1613 a275 a1962 a1963 a1961 u451 u512 a703 a1735 a1442 a1443'.split())
def motivos():
    """título -> por que a foto está aqui (src/fotos.txt)"""
    o={}
    for l in open(S+'/fotos.txt').read().split('\n'):
        if l and l[0]!='#':
            a,b=l.split(' | ',1)
            for t in a.split(' / '): o[t]=b
    return o
def fotos(G,heb={}):
    """[id, título, arquivo, [(início, fim)]] sem repetidas. heb: versículo na contagem hebraica -> na nossa"""
    from PIL import Image
    Image.MAX_IMAGE_PIXELS=None; mot=motivos()
    def certo(i,x):
        # na coleção UBS, a partir da foto 890 os livros do Novo Testamento estão um número atrás; 68 em diante são apócrifos
        b=x//10**6
        if i[0]=='u' and int(i[1:])>=890:
            if b>=66: return 0
            if b>=40: x+=10**6
        return heb.get(x,x) if i[0]=='u' else x
    L=[]; vistos=set()
    for f in sorted(glob.glob(G+'/ui/*.content.json')):
        n=os.path.basename(f)[:-13]; p=sorted(glob.glob(f'{G}/px/{n}-*'),key=os.path.getsize)
        if p: a=json.load(open(f))[0]; L.append(('u'+n,a,p[-1]))
    for f in sorted(glob.glob(G+'/fi/por*.json')):
        for a in json.load(open(f)):
            p=G+'/orig/'+a['content_id']
            if not os.path.exists(p): p=G+'/img/'+a['content_id']
            if a['content_id'] not in vistos and os.path.exists(p): vistos.add(a['content_id']); L.append((a['content_id'],a,p))
    o=[]; marca={}; tit=collections.Counter()
    for i,a,p in L:
        if i in FORA or a['title'].strip() not in mot: continue
        r=[(certo(i,int(q['start_ref'])),certo(i,int(q['end_ref']))) for q in a['associations']['passage']]; r=[x for x in r if x[0] and x[1]>=x[0]]
        q=Image.open(p); q.draft('L',(200,200)); q=q.convert('L').resize((9,8)).tobytes(); h=sum((q[y*9+x]>q[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
        if h in marca: marca[h][3]+=r; continue
        t=a['title'].strip()
        if i[0]=='a':
            tit[t]+=1
            if tit[t]>2: continue
        if r: marca[h]=[i,t,p,r]; o.append(marca[h])
    return o
def webp(p):
    from PIL import Image
    im=Image.open(p); im.draft('RGB',(1440,1440)); im=im.convert('RGBA'); b=Image.new('RGBA',im.size,'white'); b.alpha_composite(im); im=b.convert('RGB'); im.thumbnail((800,800),Image.LANCZOS); o=io.BytesIO(); im.save(o,'WEBP',quality=64,method=4); return [*im.size,base64.b64encode(o.getvalue()).decode()]
def comprime(l):
    with ThreadPoolExecutor(6) as e: return list(e.map(lambda x:webp(x[2]),l))
def _alta(x):
    """a foto no maior tamanho disponível, até 4K (3840 pontos)"""
    from PIL import Image
    Image.MAX_IMAGE_PIXELS=None; p,o=x
    if not os.path.exists(o):
        im=Image.open(p); im.draft('RGB',(3840,3840)); im=im.convert('RGBA'); b=Image.new('RGBA',im.size,'white'); b.alpha_composite(im); im=b.convert('RGB')
        im.thumbnail((3840,3840),Image.LANCZOS); im.save(o+'.t','WEBP',quality=74 if max(im.size)>1600 else 82,method=3); os.rename(o+'.t',o)
    with Image.open(o) as im: return [*im.size,os.path.getsize(o)]
def alta(l,G,site):
    """grava site/fotos/<id>.webp e devolve [largura, altura, bytes] de cada uma"""
    os.makedirs(G+'/hd',exist_ok=True); os.makedirs(site,exist_ok=True); quer={x[0]+'.webp' for x in l}
    with ProcessPoolExecutor(os.cpu_count()) as e: r=list(e.map(_alta,[(x[2],f'{G}/hd/{x[0]}.webp') for x in l],chunksize=8))
    for f in os.listdir(site):
        if f not in quer: os.remove(f'{site}/{f}')
    for f in quer:
        a,b=f'{G}/hd/{f}',f'{site}/{f}'
        if not os.path.exists(b) or os.path.getsize(a)!=os.path.getsize(b): shutil.copyfile(a,b)
    return r

def traducoes(G,text,IDS):
    """sigla -> {(livro, capítulo): [versículos]}"""
    o={}
    def grade(): return {k:['']*len(v) for k,v in text.items()}
    d=json.load(open(G+'/tr/PorNVA.json'))['books']; g=grade()
    for i,b in zip(IDS,d):
        for c in b['chapters']:
            for v in c['verses']:
                k=(i,c['chapter'])
                if k in g and v['verse']<=len(g[k]): g[k][v['verse']-1]=re.sub(r'\s+',' ',v['text']).strip()
    o['nva']=g; ref=open(G+'/tr/vref.txt').read().split('\n')
    al={'JOL':'JOL','NAM':'NAM','EZK':'EZK'}
    for s,f in (('bpm','porbrbsl'),('blt','porblt'),('tft','portft')):
        g=grade()
        for r,t in zip(ref,open(f'{G}/tr/{f}.txt').read().split('\n')):
            if not r or not t.strip(): continue
            b,cv=r.split(' '); c,v=map(int,cv.split(':')); k=(b,c)
            if k in g and v<=len(g[k]): g[k][v-1]='↑' if t.strip()=='<range>' else re.sub(r'\s+',' ',t).strip()
        o[s]=g
    return {s:{k:v for k,v in g.items() if any(v)} for s,g in o.items()}
