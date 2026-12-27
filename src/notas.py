"""Notas em português (coleção Aquifer, CC BY-SA 4.0): limpeza e organização por capítulo."""
import json,re,glob,html,collections
def carrega(D,r): return [x for f in sorted(glob.glob(f'{D}/aq/{r}/*content.json')) for x in json.load(open(f))]
def limpa(h):
    """HTML -> texto com marcas curtas: ## título, **forte**, *ênfase*, {{BBCCCVVV-BBCCCVVV|rótulo}}"""
    h=re.sub(r'<style.*?</style>','',h,flags=re.S)
    def ref(m):
        a,b,t=m[1],m[2],re.sub('<[^>]+>','',m[3])
        return '{{'+a+('-'+b if b!=a else '')+'|'+t+'}}'
    h=re.sub(r'<data class="bible-ref" data-start-ref="(\d+)" data-end-ref="(\d+)"[^>]*>(.*?)</data>',ref,h,flags=re.S)
    h=re.sub(r'<h\d[^>]*>(.*?)</h\d>',r'\n## \1\n',h,flags=re.S)
    h=re.sub(r'<strong[^>]*>\s*(.+?)\s*</strong>',r'**\1**',h,flags=re.S)
    h=re.sub(r'<em[^>]*>\s*(.+?)\s*</em>',r'*\1*',h,flags=re.S)
    h=re.sub(r'<li[^>]*>\s*(?:<p[^>]*>)?','\n• ',h); h=re.sub(r'</t[dh]>\s*<t[dh][^>]*>',': ',h)
    h=re.sub(r'</?(?:p|br|ul|ol|table|tr|tbody|blockquote)\b[^>]*>','\n',h); h=html.unescape(re.sub(r'<[^>]+>','',h))
    h=h.replace('\u2060','').replace('\u200b',''); h=re.sub(r'[ \t\xa0]+',' ',h); h=re.sub(r'\*{4}','',h)
    return re.sub(r'\s*\n\s*','\n',h).strip()
FORA=re.compile(r'idioma|NTLH|Sua língua|[Ss]e possível|[Pp]reserve|símile\.$|[Tt]radutor|[Uu]se um|nota de |[Tt]radução alternativa|[Tt]raduções alternativas|^Veja|sua língua|língua alvo|[Ss]e for útil|na sua tradução|leitores|sua cultura|[Vv]ocê (?:pode|poderia|deve)|[Tt]raduza|^Use |^Faça |[Rr]eformul|(?:mesma forma|como você|traduziu)|bsb|ULT|UST|versículo-ponte|[Cc]onsidere|[Oo] significado seria')
ORIG=re.compile(r'[\u0370-\u03ff\u1f00-\u1fff\u0590-\u05ff]')
def expressao(x):
    """nota de tradução -> (original, português, explicação), só com o que explica o texto"""
    t=limpa(x['content']); q=[]
    while True:
        m=re.match(r'\s*[-–&…]?\s*\*\*(.*?)\*\*[ .\n-]*',t,re.S)
        if not m or (q and '"' not in m[1]): break
        q.append(m[1]); t=t[m.end():]
    if not q: return None
    q=' '.join(q); c=re.sub(r'\.(?=Veja:)','. ',re.sub(r'\n(?:Veja|Ver):?.*','',t,flags=re.S)).replace('\n',' ')
    ps=[p for p in re.split(r'(?<=[.!?”"])\s+(?=[A-ZÀ-Ú“"])',c) if p.strip() and not FORA.search(p)]
    s=re.sub(r'(?<=[\wà-ú])(\*\*[^*]+?\*\*)',r' \1',' '.join(ps)).strip(' .')
    s=re.sub(r'(\*\*[^*]+?\*\*)(?=[\wà-ú(])',r'\1 ',s)
    if len(s)<45 or s.count('**')%2 or ('(1)' in s)!=('(2)' in s): return None
    o=' … '.join(w.strip(' "“”.') for w in q.split('&') if ORIG.search(w)); o=re.sub(r'["“].*','',o).strip(' …')
    pt=' … '.join(w for w in re.findall(r'["“]([^"”]+)["”]',q) if not ORIG.search(w)) or ('' if ORIG.search(q) else q.strip(' "“”.'))
    return o,pt.replace('... …','…').strip(' .'),s+('' if s[-1] in '?!' else '.')
def faixa(x):
    a,*b=x['index_reference'].split('-'); return int(a),int(b[0]) if b else int(a)
