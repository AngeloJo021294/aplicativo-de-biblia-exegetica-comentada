'use strict';
{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

// livros: id, nome, abreviaturas aceitas (a primeira é a exibida)
const LV=`GEN|Gênesis|Gn Ge Gen Genesis
EXO|Êxodo|Êx Ex Exo Exod Exodus
LEV|Levítico|Lv Le Lev
NUM|Números|Nm Nu Num
DEU|Deuteronômio|Dt De Deu Deut
JOS|Josué|Js Jos Josh
JDG|Juízes|Jz Jud Judg Jdg
RUT|Rute|Rt Ru Rut Ruth
1SA|1 Samuel|1Sm 1Sa 1Sam
2SA|2 Samuel|2Sm 2Sa 2Sam
1KI|1 Reis|1Rs 1Ki 1Kgs 1Kings
2KI|2 Reis|2Rs 2Ki 2Kgs 2Kings
1CH|1 Crônicas|1Cr 1Ch 1Chr 1Chron
2CH|2 Crônicas|2Cr 2Ch 2Chr 2Chron
EZR|Esdras|Ed Ezr Ezra
NEH|Neemias|Ne Neh
EST|Ester|Et Es Est Esth
JOB|Jó|Jó Job
PSA|Salmos|Sl Ps Psa Psalm Psalms Salmo
PRO|Provérbios|Pv Pr Pro Prov
ECC|Eclesiastes|Ec Ecc Eccl Eccles
SNG|Cânticos|Ct So Sol Song Cant
ISA|Isaías|Is Isa Isaiah
JER|Jeremias|Jr Jer
LAM|Lamentações|Lm La Lam
EZK|Ezequiel|Ez Eze Ezek
DAN|Daniel|Dn Da Dan
HOS|Oseias|Os Ho Hos
JOL|Joel|Jl Joe Joel
AMO|Amós|Am Amo Amos
OBA|Obadias|Ob Oba Obad
JON|Jonas|Jn Jon Jonah
MIC|Miqueias|Mq Mic
NAM|Naum|Na Nah
HAB|Habacuque|Hc Hab
ZEP|Sofonias|Sf Zep Zeph
HAG|Ageu|Ag Hag
ZEC|Zacarias|Zc Zec Zech
MAL|Malaquias|Ml Mal
MAT|Mateus|Mt Mat Matt
MRK|Marcos|Mc Mr Mar Mark
LUK|Lucas|Lc Lu Luk Luke
JHN|João|Jo Joh John
ACT|Atos|At Ac Act Acts
ROM|Romanos|Rm Ro Rom
1CO|1 Coríntios|1Co 1Cor
2CO|2 Coríntios|2Co 2Cor
GAL|Gálatas|Gl Ga Gal
EPH|Efésios|Ef Eph
PHP|Filipenses|Fp Php Phil
COL|Colossenses|Cl Col
1TH|1 Tessalonicenses|1Ts 1Th 1Thess
2TH|2 Tessalonicenses|2Ts 2Th 2Thess
1TI|1 Timóteo|1Tm 1Ti 1Tim
2TI|2 Timóteo|2Tm 2Ti 2Tim
TIT|Tito|Tt Tit Titus
PHM|Filemom|Fm Phm Philem
HEB|Hebreus|Hb Heb
JAS|Tiago|Tg Jas James
1PE|1 Pedro|1Pe 1Pet
2PE|2 Pedro|2Pe 2Pet
1JN|1 João|1Jo 1Jn 1Joh 1John
2JN|2 João|2Jo 2Jn 2Joh 2John
3JN|3 João|3Jo 3Jn 3Joh 3John
JUD|Judas|Jd Jude
REV|Apocalipse|Ap Re Rev`.split('\n').map(l=>l.split('|'));
const NOME={},EXA={},ABR={},AB={},ORD=LV.map(l=>l[0]);
for(const [i,n,a] of LV){NOME[i]=n;AB[i]=a.split(' ')[0];for(const x of [...a.split(' '),n.replace(' ','')])EXA[x.toLowerCase()]??=i}
// exato primeiro: "Jo" é João e "Jó" é Jó
for(const x in EXA)ABR[sem(x)]=EXA[sem(x)]??EXA[x];
const acha=x=>EXA[x.normalize('NFC').toLowerCase()]??ABR[sem(x)];
const ABAS=[['comentario','Comentário'],['mapas','Mapas e fotos'],['traducoes','Traduções'],['palavras','Palavras'],['contexto','Panorama'],['refs','Referências'],['nota','Minha nota']];

let IX,NV={},PT={},CP={},LI={},CU={},FO={t:[],f:{}},TT={t:[],c:{},u:{}},LG=null,cur={b:'GEN',c:1,v:1},aba='comentario',txt=[],tok=0,meus={};
const cache={};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const larga=()=>matchMedia('(min-width:820px)').matches;

async function arq(n){return cache[n]??=fetch('dados/'+n+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{delete cache[n];throw e})}
async function cap(tipo,k){const n=IX.blocos[tipo][k];if(!n)return null;const a=await arq(tipo+'-'+n);return a.find(x=>x[0]===k)?.[1]??null}
let tAv;const avisa=t=>{$('aviso').textContent=t;$('aviso').hidden=false;clearTimeout(tAv);tAv=setTimeout(()=>$('aviso').hidden=true,4500)};
const K=()=>cur.b+'.'+cur.c, id=(r=cur)=>`${r.b}.${r.c}.${r.v}`;
const rot=(r,curto)=>`${curto?AB[r.b]:NOME[r.b]==='Salmos'?'Salmo':NOME[r.b]} ${r.c}${r.v?'.'+r.v:''}${r.f?'-'+r.f:''}`;
const vale=r=>NV[r.b]&&r.c>=1&&r.c<=NV[r.b].length&&(!r.v||r.v<=NV[r.b][r.c-1]);

const cod=n=>({b:ORD[Math.floor(n/1e6)-1],c:Math.floor(n/1e3)%1e3,v:n%1e3});
// {{BBCCCVVV-BBCCCVVV|rótulo}} vira botão que mostra o texto
const marca=t=>esc(t).replace(/\{\{(\d{8})(?:-(\d{8}))?\|([^}]*)\}\}/g,(_,a,z,n)=>{const r=cod(+a),f=cod(+(z||a));r.v||=1;if(!vale(r))return n;const u=f.b===r.b&&f.c===r.c?f.v:NV[r.b][r.c-1];return`<button class="r" data-r="${r.b}.${r.c}.${r.v}${u>r.v?'-'+u:''}">${n}</button>`})
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(\S[^*]*?)\*/g,'<em>$1</em>');
const rico=t=>String(t).split('\n').filter(Boolean).map(x=>x.startsWith('## ')?`<h3>${marca(x.slice(3))}</h3>`:`<p>${marca(x)}</p>`).join('');
// referências viram botões; "Rm 3.27; 4.2" continua no mesmo livro
const RX=/(?:\b([1-3]) ?)?(\p{L}{2,12})\.? (\d{1,3})[.:](\d{1,3})(?:[-–](\d{1,3}))?|([;,] )(\d{1,3})[.:](\d{1,3})(?:[-–](\d{1,3}))?/gu;
function liga(t){
  let ult=null,o='',p=0;
  for(const m of t.matchAll(RX)){
    let b,c,v,f,pre='',s=m[0];
    if(m[2]){b=acha((m[1]||'')+m[2]);
      if(!b&&m[1]){b=acha(m[2]);if(b){pre=s.slice(0,s.indexOf(m[2]))}}
      c=m[3];v=m[4];f=m[5]}
    else{b=ult;c=m[7];v=m[8];f=m[9];pre=m[6]}
    const r={b,c:+c,v:+v,f:f?+f:0};
    if(!b||!vale(r)){if(m[2])ult=null;continue}
    ult=b;o+=esc(t.slice(p,m.index)+pre)+`<button class="r" data-r="${b}.${r.c}.${r.v}${r.f?'-'+r.f:''}">${esc(s.slice(pre.length))}</button>`;p=m.index+s.length;
  }
  return o+esc(t.slice(p));
}
const par=t=>String(t).split(/\n+/).filter(Boolean).map(x=>'<p>'+liga(x).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')+'</p>').join('');
const lerR=s=>{const [b,c,x]=s.split('.'),[v,f]=x.split('-');return{b,c:+c,v:+v,f:+f||0}};

/* ---------- traduções ---------- */
const TR=[['texto','Bíblia Livre','Almeida atualizada, literal'],['tnva','Nova Versão de Acesso Livre','Linguagem atual, perto do literal'],['tbpm','Bíblia Portuguesa Mundial','Linguagem atual'],['tblt','Bíblia Livre Para Todos','Só Novo Testamento, linguagem simples'],['ttft','Tradução para Tradutores','Só Novo Testamento, explica o sentido']];
let tr=TR.some(t=>t[0]===ls('be-tr'))?ls('be-tr'):'texto';const nomeTr=()=>TR.find(t=>t[0]===(IX.blocos[tr][K()]?tr:'texto'))[1];
const junto=t=>t==='↑'?'(junto com o versículo anterior)':t||'(este versículo não aparece nesta tradução)';
async function lerCap(k){const a=await cap('texto',k);if(tr==='texto')return a;const b=await cap(tr,k);return b?a.map((_,i)=>junto(b[i])):a}
function escolheTr(){dialogo('Escolha a tradução',TR.map(([k,n,d])=>`<button class="x" data-tr="${k}" ${k===tr?'aria-current="true"':''}><b>${n}${k===tr?' ✓':''}</b><span>${d}</span></button>`).join('')+'<p class="nt">Estas cinco têm licença livre e ficam no aplicativo.</p><h3>ARA, NVI, NVT e ARC</h3>'+fora(0))}

// Versões com direitos reservados: o texto não fica aqui, o botão abre o mesmo trecho no Bible.com, que tem a licença.
const FORA=[['ARA','Almeida Revista e Atualizada',1608],['NVI','Nova Versão Internacional',129],['NVT','Nova Versão Transformadora',1930],['ARC','Almeida Revista e Corrigida',212]];
const fora=v=>`<div class="fr">${FORA.map(([s,n,i])=>`<a href="https://www.bible.com/pt/bible/${i}/${cur.b}.${cur.c}${v?'.'+v:''}.${s}" target="_blank" rel="noopener"><b>${s}</b><span>${n}</span></a>`).join('')}</div><p class="nt">Abrem ${v?'este versículo':'este capítulo'} no Bible.com e precisam de internet. O texto delas pertence às editoras, por isso não fica dentro do aplicativo.</p>`;

/* ---------- fotos ---------- */
const figura=([i,t],g)=>`<button class="fig${g?' g':''}" data-f="${i}" aria-label="Ampliar foto: ${esc(t)}"><span data-img="${i}" data-alt="${esc(t)}"></span><small>${esc(t)}</small></button>`;
const chega=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){chega.unobserve(e.target);poe(e.target)}}),{rootMargin:'200px'});
async function poe(e){const i=e.dataset.img;try{const x=await cap('img',i);if(!x||!e.isConnected)return;const m=new Image(x[0],x[1]);m.alt=e.dataset.alt;m.src='data:image/webp;base64,'+x[2];e.replaceChildren(m)}catch{e.textContent='Foto não carregada'}}
const fotosEm=C=>C.querySelectorAll('[data-img]:empty').forEach(e=>chega.observe(e));
const quais=(i,l)=>[...new Map(l.filter(y=>y[0]===i).map(y=>[y[2]+'-'+y[3],y])).values()].slice(0,6);
async function amplia(i,t){const f=FO.f[i]||[0,0,0],l=quais(i,(await cap('fig',K()).catch(()=>0))||[]);dialogo(t,`<button class="amp" data-z="${i}" aria-label="Ver em tela cheia"><span data-img="${i}" data-alt="${esc(t)}"></span></button><p class="nt">Toque na foto para ver em tela cheia${!podeOff?'':Math.max(f[1],f[2])>=3800?', em 4K':Math.max(f[1],f[2])>=1900?', em Full HD':''}.</p><h3>Por que esta foto está aqui</h3><p class="pq">${liga(FO.t[f[0]]||'')}</p>${l.length?`<p class="nt">Neste capítulo: ${l.map(y=>`${cur.c}.${y[2]}${y[3]>y[2]?'–'+y[3]:''}`).join(', ')}.</p>`:''}<p class="nt">Foto ou ilustração: ${i[0]==='u'?'UBS Images, Sociedades Bíblicas Unidas':'FIA Images, © 2025 Word Collective'} (CC BY-SA 4.0 ou domínio público).</p>`);fotosEm($('dc'));}
// tela cheia: dois dedos ou toque duplo aproximam, um dedo arrasta
const Z={s:1,x:0,y:0,w:1,h:1};
const zp=()=>{const W=innerWidth,H=innerHeight,w=Z.w*Z.s,h=Z.h*Z.s;Z.x=w<=W?(W-w)/2:Math.min(0,Math.max(W-w,Z.x));Z.y=h<=H?(H-h)/2:Math.min(0,Math.max(H-h,Z.y));$('zimg').style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`};
const zn=(k,x,y)=>{const s=Math.min(8,Math.max(1,Z.s*k)),r=s/Z.s;Z.x=x-(x-Z.x)*r;Z.y=y-(y-Z.y)*r;Z.s=s;zp()};
let zvez=0;
async function telaCheia(i){const m=++zvez,f=FO.f[i],I=$('zimg');if(!f)return;const e=Math.min(innerWidth/f[1],innerHeight/f[2]);Object.assign(Z,{s:1,x:0,y:0,w:f[1]*e,h:f[2]*e});I.style.width=Z.w+'px';I.style.height=Z.h+'px';I.src='';I.alt=$('dtit').textContent;$('zst').textContent='Carregando em alta…';$('zoom').showModal();zp();
  try{const x=await cap('img',i);if(m===zvez&&x)I.src='data:image/webp;base64,'+x[2]}catch{}
  const g=new Image();g.src='fotos/'+i+'.webp';g.decode().then(()=>{if(m!==zvez)return;I.src=g.src;$('zst').textContent='Aproxime com dois dedos';setTimeout(()=>m===zvez&&($('zst').textContent=''),2500)}).catch(()=>{if(m===zvez)$('zst').textContent=podeOff?'A versão em alta precisa de internet na primeira vez.':'Tamanho médio. A versão em alta fica no endereço do GitHub.'})}
{const P=new Map();let d0=0,ta=0,mv=0;const E=$('zcx');
E.onpointerdown=e=>{E.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);d0=0;mv=0};
E.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY];mv+=Math.hypot(b[0]-a[0],b[1]-a[1]);P.set(e.pointerId,b);if(P.size===1){Z.x+=b[0]-a[0];Z.y+=b[1]-a[1];zp()}else{const[p,q]=[...P.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d0)zn(d/d0,(p[0]+q[0])/2,(p[1]+q[1])/2);d0=d}};
E.onpointerup=E.onpointercancel=e=>{P.delete(e.pointerId);d0=0;if(mv<8&&!P.size){if(Date.now()-ta<350){zn(Z.s>1.2?1/8:3,e.clientX,e.clientY);ta=0}else ta=Date.now()}};
E.onwheel=e=>{e.preventDefault();zn(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY)};$('zx').onclick=()=>$('zoom').close();$('zoom').addEventListener('close',()=>{zvez++;$('zimg').removeAttribute('src')})}

/* ---------- panorama do livro ---------- */
function panorama(b){const p=LI[b];if(!p)return'';const l=x=>`<ul>${x.split(/;\s+(?![^(]*\))/).map(y=>`<li>${liga(y[0].toUpperCase()+y.slice(1))}</li>`).join('')}</ul>`,s=(t,x)=>`<h3>${t}</h3><p>${liga(x)}</p>`,v=p.V.split('.');
  return`<div class="pan">${s('Autor',p.A)}${s('Destinatários',p.L)}${s('Data',p.Q)}${s('Contexto',p.C)}${s('Intenção do autor',p.P)}<h3>Principais doutrinas</h3>${l(p.D)}<h3>Esboço</h3>${l(p.E)}${s('Cristo neste livro',p.J)}<h3>Versículo-chave</h3><p><button class="r" data-r="${p.V}">${esc(AB[b]+' '+v[1]+'.'+v[2])}</button></p></div>
  <h3>O que o autor ensina em cada capítulo</h3>${NV[b].map((_,n)=>{const t=CP[b+'.'+(n+1)]||'',i=t.search(/[.!?](?=\s+[A-ZÀ-Ú"“])/),a=i<0?t:t.slice(0,i+1),r=i<0?'':t.slice(i+1).trim();return`<details class="cp"><summary><b>${n+1}</b><span>${esc(a)}</span></summary><div>${r?`<p>${liga(r)}</p>`:''}<button class="b" data-ir2="${b}.${n+1}.1">Abrir o capítulo</button></div></details>`}).join('')}<p class="nt">Panorama escrito pelo Claude em perspectiva reformada. Datas são aproximadas. Prove tudo pela Escritura (At 17.11).</p>`}
const verPan=b=>dialogo('Panorama de '+NOME[b],panorama(b));

/* ---------- mapa ---------- */
const lugares=async()=>{if(!LG){const[a,b]=await Promise.all([arq('lugares'),arq('mapa')]);LG={l:a.l,v:a.v,b,cap:{}};a.l.forEach((x,n)=>x[8].forEach(r=>{const c=LG.cap[Math.floor(r/1e3)]??=[];if(c.at(-1)!==n)c.push(n)}))}return LG};
const lugCap=()=>LG.cap[(ORD.indexOf(cur.b)+1)*1e3+cur.c]||[],CERTO=['Lugar incerto','Lugar provável',''];
let MP=null,viagem=null;
async function abreMapa(foco,vg){
  $('mp').showModal();$('mfi').hidden=true;$('mcar').textContent='Carregando o mapa…';
  try{await lugares()}catch{$('mcar').textContent='Não foi possível carregar o mapa. Confira a internet.';return}
  $('mcar').textContent='';MP??=Mapa($('tela'),LG.b,LG.l,ficha);MP.mede();
  if(vg!=null)return comeca(vg);
  viagem=null;MP.baixo(0);const l=lugCap();MP.foca(l);
  if(foco!=null){MP.enquadra([foco],60,1);ficha(foco)}else{MP.marca(-1);const m=[...l];MP.enquadra(m.length?perto(m):ini(),70,1);$('mcar').textContent=l.length?`Em destaque: lugares de ${rot({b:cur.b,c:cur.c})}. Toque em um nome.`:'Toque em um lugar para saber mais.'}
}
const ini=()=>LG.l.map((x,i)=>i).filter(i=>/^(Dã$|Berseba|Gaza|Damasco)/.test(LG.l[i][0]));
// tira os lugares muito distantes para o primeiro quadro não ficar longe demais
function perto(l){if(l.length<4)return l;const m=a=>a.sort((x,y)=>x-y)[a.length>>1],x=m(l.map(i=>LG.l[i][1])),y=m(l.map(i=>LG.l[i][2])),d=i=>Math.hypot(LG.l[i][1]-x,LG.l[i][2]-y),q=m(l.map(d))*3+.3;return l.filter(i=>d(i)<=q)}
function ficha(i){const x=LG.l[i],F=$('mfi');
  if(viagem){const n=LG.v[viagem.g][1].findIndex(p=>p[0]===i);if(n>=0)return parada(n)}
  MP.marca(i);MP.centro(i,undefined,F.offsetParent?0:70);F.hidden=false;$('mcar').textContent='';
  F.innerHTML=`<button class="ic2 fx" data-mx aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><h3>${esc(x[0])}</h3><p class="nt">${x[4]}${x[3]<2?' · '+CERTO[x[3]]:''} · ${x[8].length} ${x[8].length===1?'versículo':'versículos'}</p><p>${esc(x[6])}</p><div class="chs">${(x[7].length?x[7]:x[8].slice(0,8)).map(n=>{const r=cod(n);return vale(r)&&r.v?`<button class="ch" data-mr="${r.b}.${r.c}.${r.v}">${esc(rot(r,1))}</button>`:''}).join('')}</div>`;F.scrollTop=0}
const listaViagens=()=>LG.v.map(([t,p],g)=>`<button class="x" data-g="${g}"><b>${esc(t)}</b><span>${p.length} paradas</span></button>`).join('');
async function viagens(){await lugares();dialogo('Viagens da Bíblia',listaViagens())}
function comeca(g){viagem={g,n:0};MP.baixo(200);MP.enquadra([...new Set(LG.v[g][1].map(p=>p[0]))],70,1);parada(0,1)}
function parada(n,inicio){const[t,p]=LG.v[viagem.g],[i,r,x]=p[n],F=$('mfi'),z=lerR(r);viagem.n=n;MP.rota(p.map(q=>q[0]),n);
  if(!inicio)MP.enquadra([...new Set([p[Math.max(0,n-1)][0],i,p[Math.min(p.length-1,n+1)][0]])],90);
  F.hidden=false;$('mcar').textContent='';F.innerHTML=`<button class="ic2 fx" data-mx aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><p class="nt">${esc(t)} · parada ${n+1} de ${p.length}</p><h3>${esc(LG.l[i][0].replace(/ \(.*/,''))}</h3><p>${esc(x)} <button class="r" data-mr="${r}">${esc(rot(z,1))}</button></p><div class="row"><button class="b" data-pa="${n-1}" ${n?'':'disabled'}>Anterior</button><button class="b p" data-pa="${n+1}" ${n<p.length-1?'':'disabled'}>Próxima parada</button></div>`;F.scrollTop=0}

/* ---------- leitura ---------- */
async function abre(b,c,v,foco){
  const t=++tok,nova=b!==cur.b||c!==cur.c||!txt.length;cur={b,c,v:v||1};
  const h=`#${b}-${c}-${cur.v}`;if(location.hash!==h)history[nova?'pushState':'replaceState'](null,'',h);ls('be-pos',`${b}-${c}-${cur.v}`);
  $('livro').textContent=rot({b,c})+' ▾';
  if(nova){
    $('tit').textContent=rot({b,c});$('sub').textContent='Carregando o texto…';$('vs').innerHTML='';
    try{const x=await lerCap(K());if(t!==tok)return;txt=x}catch{if(t===tok){txt=[];$('sub').innerHTML='Não foi possível carregar o texto. <button class="r" id="denovo">Tentar de novo</button>';$('denovo').onclick=()=>abre(b,c,v)}return}
    texto();
    const p=ORD.indexOf(b);$('ant').disabled=!p&&c===1;$('prox').disabled=p===65&&c===22;
    const rs=CP[K()];$('res').hidden=!rs;$('rest').innerHTML=rs?liga(rs):'';$('sub').innerHTML=`<button class="r" id="btr">${nomeTr()} ▾</button><br>Toque em um versículo para ler o comentário.<br><button class="b" id="bpan" style="margin-top:12px">Panorama do livro</button>`;$('btr').onclick=escolheTr;$('bpan').onclick=()=>verPan(cur.b);
    $('ler').scrollTop=0;
  }
  pinta();
  if(foco||larga())mostra(true);
  painel();
  if(v&&(foco||nova))document.querySelector(`.v[data-v="${cur.v}"]`)?.scrollIntoView({block:v===1?'nearest':larga()?'center':'start',behavior:'instant'});
}
// texto com as curiosidades e os costumes logo depois do versículo
let mostraCu=ls('be-cu')!=='0';
function texto(){const cu=mostraCu?CU[K()]||[]:[],ja=new Set();
  $('vs').innerHTML=txt.map((x,i)=>{const n=i+1,u=mostraCu?(TT.u[K()+'.'+n]||[]).filter(t=>!ja.has(t)&&ja.add(t)):[];
    return`<button class="v" data-v="${n}"><i>${n}</i><span>${esc(x)}</span></button>`+cu.filter(c=>c[0]===n).map(c=>`<aside class="cur"><b>Curiosidade</b>${liga(c[1])}</aside>`).join('')+u.map(t=>`<button class="cur us" data-t="${t}"><b>Costume da época</b>${esc(TT.t[t][0])}. Toque para ler.</button>`).join('')}).join('')}
function pinta(){for(const e of document.querySelectorAll('.v')){const v=+e.dataset.v;e.classList.toggle('fav',!!meus[`${K()}.${v}`]?.fav);e.setAttribute('aria-pressed',v===cur.v)}}
const mostra=s=>{$('painel').classList.toggle('off',!s);$('m').classList.toggle('ab',s)};
function vai(d){let p=ORD.indexOf(cur.b),c=cur.c+d;if(c<1){if(!p)return;p--;c=NV[ORD[p]].length}else if(c>NV[cur.b].length){if(p===65)return;p++;c=1}abre(ORD[p],c,1).then(()=>{$('ler').scrollTop=0})}

/* ---------- painel ---------- */
const desenhaAbas=()=>$('abas').innerHTML=ABAS.map(([k,n])=>`<button role="tab" data-a="${k}" aria-selected="${k===aba}">${n}</button>`).join('');
let vez=0;
async function painel(manter){
  const m=++vez,i=id(),C=$('corpo'),ok=()=>m===vez;
  $('ref').textContent=rot(cur);$('marca').classList.toggle('on',!!meus[i]?.fav);$('marca').setAttribute('aria-pressed',!!meus[i]?.fav);desenhaAbas();
  $('va').disabled=cur.v<=1;$('vp').disabled=cur.v>=txt.length;
  if(!manter)C.scrollTop=0;
  const espera=()=>{if(!manter)C.innerHTML='<p class="nt">Carregando…</p>'};
  try{
    if(aba==='comentario'){
      espera();const ui=TT.u[i]||[],[e,p,x,fg,...us]=await Promise.all([cap('estudo',K()),cap('panorama',K()),cap('explica',K()),cap('fig',K()),...ui.map(n=>cap('dic',String(n)))]);if(!ok())return;
      const d=PT[i],n=notas(e),q=notas(p),cp=CP[K()],l=(x||[]).filter(y=>y[0]===cur.v);
      const ff=(fg||[]).filter(y=>y[2]<=cur.v&&y[3]>=cur.v&&y[3]-y[2]<=5).slice(0,3);
      C.innerHTML=`<p class="cita">${esc(txt[cur.v-1])}</p>`+(ff.length?`<div class="tira">${ff.map(y=>figura(y)).join('')}</div>`:'')+
        (d?`<section class="bl"><span class="sel">Exegese reformada</span>${[['exegese','Exegese'],['doutrina','Doutrina à luz de toda a Escritura'],['aplicacao','Aplicação']].filter(([k])=>d[k]).map(([k,n])=>`<h3>${n}</h3>${par(d[k])}`).join('')}<p class="nt">Escrita pelo Claude.</p></section>`:'')+
        n.map(x=>`<section class="bl"><span class="sel c">Nota de estudo · ${faixa(x)}</span>${rico(x[3])}</section>`).join('')+
        us.map((t,k)=>`<section class="bl"><span class="sel">Histórico-cultural</span><h3>${esc(TT.t[ui[k]][0])}</h3>${rico(t)}</section>`).join('')+
        (l.length?`<section class="bl"><span class="sel c">Expressões explicadas</span>${l.map(([,o,p,t])=>`${p||o?`<h3>${esc(p||o)}</h3>`:''}${p&&o?`<p class="or" dir="auto">${esc(o)}</p>`:''}${rico(t)}`).join('')}</section>`:'')+
        q.map(x=>`<section class="bl"><span class="sel c">Visão do trecho · ${faixa(x)}</span>${rico(x[3])}</section>`).join('')+
        (cp?`<section class="bl"><span class="sel">O capítulo em perspectiva reformada</span>${par(cp)}<p class="nt">Escrito pelo Claude. Prove tudo pela Escritura (At 17.11).</p></section>`:'');fotosEm(C);
    }
    if(aba==='mapas'){
      espera();const[fg]=await Promise.all([cap('fig',K()),lugares()]);if(!ok())return;const l=lugCap(),v=[];for(const y of fg||[])if(!v.some(z=>z[0]===y[0]))v.push(y);
      const ord=y=>y[2]<=cur.v&&y[3]>=cur.v?0:1;v.sort((a,b)=>ord(a)-ord(b));
      const vg=LG.v.map(([t,p],g)=>[t,g,p.filter(q=>{const z=lerR(q[1]);return z.b===cur.b&&z.c===cur.c}).length]).filter(x=>x[2]);
      C.innerHTML=`<h3>${l.length?'Lugares de '+esc(rot({b:cur.b,c:cur.c})):'Mapa bíblico'}</h3><button class="mini" data-m aria-label="Abrir o mapa"><canvas id="mini"></canvas><b>Abrir o mapa</b></button>${l.length?`<div class="chs">${l.map(i=>`<button class="ch" data-lu="${i}">${esc(LG.l[i][0].replace(/ \(.*/,''))}</button>`).join('')}</div>`:'<p class="nt">Nenhum lugar com posição conhecida neste capítulo.</p>'}`+
        `<h3>Viagens no mapa</h3>${vg.map(([t,g])=>`<button class="x" data-g="${g}"><b>${esc(t)}</b><span>Passa por este capítulo</span></button>`).join('')}<button class="x" data-gs><b>Todas as viagens</b><span>${LG.v.length} percursos, de Abraão ao Apocalipse</span></button>`+
        `<h3>Fotos e ilustrações</h3>${v.length?`<div class="gal">${v.map(y=>figura(y,1)).join('')}</div>`:'<p>Não há fotos para este capítulo.</p>'}`;
      fotosEm(C);const c=$('mini'),m=Mapa(c,LG.b,LG.l,()=>{});c.style.pointerEvents='none';m.foca(l,!l.length);m.enquadra(l.length?perto([...l]):ini(),45,1);
    }
    if(aba==='traducoes'){
      espera();const k=K(),a=await Promise.all(TR.map(([t])=>cap(t,k)));if(!ok())return;
      C.innerHTML='<h3>ARA, NVI, NVT e ARC</h3>'+fora(cur.v)+'<h3>Dentro do aplicativo</h3>'+TR.map(([t,n,d],j)=>a[j]?`<section class="tr"><b>${n}</b><p>${esc(junto(a[j][cur.v-1]))}</p>${t===tr?'<small>Você está lendo nesta tradução.</small>':`<button class="r" data-tr="${t}">Ler nesta tradução</button>`}</section>`:'').join('')+(ORD.indexOf(cur.b)<39?'<p class="nt">Outras duas traduções aparecem aqui no Novo Testamento.</p>':'');
    }
    if(aba==='nota'){C.innerHTML=`<h3><label for="nota">Minha nota sobre ${esc(rot(cur))}</label></h3><textarea id="nota" placeholder="Escreva sua meditação, dúvida ou esboço"></textarea><p class="nt" id="nst">A nota fica guardada neste aparelho.</p>`;$('nota').value=meus[i]?.nota||'';ligaNota(i)}
    if(aba==='palavras'){
      espera();const o=(await cap('original',K()))?.[cur.v-1];if(!ok())return;
      C.innerHTML=!o||!o[0].length?'<p>Este versículo não consta no texto original usado aqui.</p>':`<h3>${ORD.indexOf(cur.b)<39?'Hebraico, palavra por palavra':'Grego, palavra por palavra'}</h3><p class="nt">Leia na ordem do original.${ORD.indexOf(cur.b)<39?' Toque em uma palavra para abrir o dicionário.':''}</p><div class="ws">${o[0].map(([w,tr,g,s,mo])=>{const h=IX.blocos.lexico[s];return`<${h?`button data-x="${s}"`:'div'} class="w"><big lang="${s[0]==='G'?'grc':'he'}" dir="auto">${esc(w)}</big><em>${esc(tr)}</em>${g?`<strong>${esc(g)}</strong>`:''}<small>${esc(morfo(mo,s))}</small></${h?'button':'div'}>`}).join('')}</div>`;
    }
    if(aba==='contexto'){
      espera();const t=await cap('intro',cur.b);if(!ok())return;const te=TT.c[K()]||[];
      C.innerHTML=`<h2 style="margin:4px 0 0">Panorama de ${esc(NOME[cur.b])}</h2>`+panorama(cur.b)+(te.length?`<h3>Temas, pessoas e costumes deste capítulo</h3>${te.map(n=>`<button class="x" data-t="${n}"><b>${esc(TT.t[n][0])}</b><span>${TT.t[n][1]}</span></button>`).join('')}`:'')+`<h3>Para se aprofundar em ${esc(NOME[cur.b])}</h3>${rico(t||'')}`;
    }
    if(aba==='refs'){
      espera();const o=(await cap('original',K()))?.[cur.v-1]?.[1]||[],l=[];
      for(const s of o){const r=lerR(s),x=await lerCap(r.b+'.'+r.c);if(x&&x[r.v-1])l.push([s,r,x.slice(r.v-1,Math.min(r.f||r.v,r.v+3)).join(' ')])}
      if(!ok())return;
      C.innerHTML='<h3>A Escritura interpreta a Escritura</h3>'+(l.map(([s,r,x])=>`<button class="x" data-r="${s}"><b>${esc(rot(r))}</b><span>${esc(x)}</span></button>`).join('')||'<p>Não há referências cruzadas para este versículo na base.</p>');
    }
  }catch(e){if(ok()){C.innerHTML='<p>Não foi possível carregar esta parte. Confira a internet. <button class="r" id="rep">Tentar de novo</button></p>';$('rep').onclick=()=>painel()}}
}
const faixa=x=>x[2]?`${AB[cur.b]} ${x[2]}`:`${AB[cur.b]} ${cur.c}.${x[0]}${x[1]>x[0]?'–'+x[1]:''}`;
const notas=l=>(l||[]).filter(x=>x[0]<=cur.v&&x[1]>=cur.v).sort((a,b)=>(a[1]-a[0])-(b[1]-b[0]));
async function artigo(n){const [t,tp]=TT.t[n];dialogo(t,'<p class="nt">Carregando…</p>');try{$('dc').innerHTML=`<p class="nt">${tp}</p>`+rico(await cap('dic',String(n)))}catch{$('dc').innerHTML='<p>Não foi possível carregar este artigo.</p>'}}
async function palavra(s){dialogo('Dicionário hebraico','<p class="nt">Carregando…</p>');try{$('dc').innerHTML=(await cap('lexico',s)).map(([l,se])=>`<p class="or" dir="rtl" lang="he" style="font-size:30px;color:#000;text-align:left">${esc(l)}</p>`+se.map(([g,d])=>`<p>${g?`<strong>${esc(g)}</strong>`:''}${d?`${g?': ':''}${esc(d)}`:''}</p>`).join('')).join('')+'<p class="nt">Dicionário das Sociedades Bíblicas Unidas (CC BY-SA 4.0).</p>'}catch{$('dc').innerHTML='<p>Não foi possível carregar esta palavra.</p>'}}

/* ---------- morfologia ---------- */
const HV={q:'qal',N:'nifal',p:'piel',P:'pual',h:'hifil',H:'hofal',t:'hitpael',o:'polel',v:'hishtafel',D:'nitpael'},HT={p:'perfeito',q:'perfeito consecutivo',i:'imperfeito',w:'imperfeito consecutivo',h:'coortativo',j:'jussivo',v:'imperativo',r:'particípio ativo',s:'particípio passivo',a:'infinitivo absoluto',c:'infinitivo construto',u:'imperfeito conjuntivo'},GN={m:'masc.',f:'fem.',b:'comum',c:'comum'},NU={s:'sing.',p:'plural',d:'dual'},ES={a:'absoluto',c:'construto',d:'determinado'};
const GT={P:'presente',I:'imperfeito',F:'futuro',A:'aoristo',R:'perfeito',L:'mais-que-perfeito'},GZ={A:'ativo',M:'médio',P:'passivo',E:'médio/passivo',D:'depoente',O:'depoente',N:'depoente'},GM={I:'indicativo',S:'subjuntivo',O:'optativo',M:'imperativo',N:'infinitivo',P:'particípio'},CS={N:'nominativo',G:'genitivo',D:'dativo',A:'acusativo',V:'vocativo'},GG={M:'masc.',F:'fem.',N:'neutro'},GU={S:'sing.',P:'plural'};
const j=(...a)=>a.filter(Boolean).join(', ');
function morfo(m,s){
  if(!m)return'';
  if(s[0]==='G'||/^(V-|N-|T-|A-|P-|[A-Z]{3,}|[A-Z]-)/.test(m)){
    const p=m.split('-');
    if(p[0]==='V'){const t=p[1].replace(/^2/,''),x=p[2]||'';return j('verbo',GT[t[0]],GZ[t[1]],GM[t[2]],/^\d/.test(x)?`${x[0]}ª pessoa ${GU[x[1]]||''}`:j(CS[x[0]],GU[x[1]],GG[x[2]]))}
    const n={N:'substantivo',A:'adjetivo',T:'artigo',CONJ:'conjunção',PREP:'preposição',ADV:'advérbio',PRT:'partícula',INJ:'interjeição',COND:'condicional',HEB:'hebraico',ARAM:'aramaico'}[p[0]]||'pronome',x=(p[1]||'').replace(/^\d/,'');
    return j(n,CS[x[0]],GU[x[1]],GG[x[2]]);
  }
  const ps=m.replace(/^[HA]/,'').split('/'),q=ps.find(x=>x[0]==='V')||ps.find(x=>/^[NA]/.test(x))||ps.find(x=>x[0]!=='C'&&x[0]!=='S')||ps[0],suf=ps.some(x=>x[0]==='S')&&'com sufixo pronominal';
  if(q[0]==='V'){const r=q.slice(3),pt=/[rs]/.test(q[2]);return j('verbo',HV[q[1]],HT[q[2]],pt?j(GN[r[0]],NU[r[1]]):r?j(/\d/.test(r[0])&&r[0]+'ª pessoa',GN[r[1]],NU[r[2]]):'',suf)}
  if(q[0]==='N'&&q[1]==='p')return j('nome próprio',suf);
  if(q[0]==='N'||q[0]==='A')return j(q[0]==='N'?'substantivo':'adjetivo',GN[q[2]],NU[q[3]],ES[q[4]],suf);
  return j({P:'pronome',R:'preposição',C:'conjunção',T:'partícula',D:'advérbio',S:'sufixo'}[q[0]],suf);
}

/* ---------- marcações e notas, guardadas no aparelho ---------- */
try{const x=JSON.parse(ls('be-meus')||'{}');if(x&&typeof x==='object')meus=x}catch{}
let tNota,pend=null;
function gravaMeu(i,mud){
  const n={fav:false,nota:'',...meus[i],...mud};if(n.fav||n.nota)meus[i]=n;else delete meus[i];
  try{localStorage.setItem('be-meus',JSON.stringify(meus));return true}catch{avisa('Este navegador não permitiu guardar. A marcação fica só nesta visita.');return false}
}
const soltaNota=()=>{clearTimeout(tNota);if(!pend)return;const [i,n]=pend;pend=null;const ok=gravaMeu(i,{nota:n});if($('nst')&&id()===i)$('nst').textContent=ok?'Nota salva neste aparelho.':'A nota não foi salva.'};
function ligaNota(i){$('nota').oninput=e=>{pend=[i,e.target.value];$('nst').textContent='Salvando…';clearTimeout(tNota);tNota=setTimeout(soltaNota,700)}}

/* ---------- uso sem internet ---------- */
const podeOff='serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!window.claude&&!/claude/.test(location.hostname);
if(podeOff)navigator.serviceWorker.register('sw.js').catch(()=>{});else{$('off').parentNode.hidden=$('phd').hidden=true;$('semnet').hidden=true}
const LETRAS=['eb-garamond-greek-ext-wght-normal.woff2','eb-garamond-greek-wght-normal.woff2','eb-garamond-latin-ext-wght-normal.woff2','eb-garamond-latin-wght-italic.woff2','eb-garamond-latin-wght-normal.woff2','figtree-latin-ext-wght-normal.woff2','figtree-latin-wght-normal.woff2','literata-greek-ext-wght-normal.woff2','literata-greek-wght-normal.woff2','literata-latin-ext-wght-normal.woff2','literata-latin-wght-normal.woff2','noto-serif-hebrew-hebrew-500-normal.woff2'];
async function baixa(){
  const l=['indice','comentario','capitulos','titulos','livros','curiosidades','fotos','lugares','mapa',...Object.entries(IX.blocos).flatMap(([t,m])=>[...new Set(Object.values(m))].map(n=>t+'-'+n))].map(x=>'dados/'+x+'.json').concat(LETRAS.map(x=>'fontes/'+x));
  if(await guarda(l,[$('off'),$('baixar')],'Pronto: tudo abre sem internet')){ls('be-off','1');avisa('Pronto. O aplicativo inteiro já funciona sem internet.');setTimeout(()=>$('semnet').hidden=true,2500)}
}
async function baixaHd(){if(await guarda(Object.keys(FO.f).map(i=>'fotos/'+i+'.webp'),[$('offhd')],'Pronto: fotos em alta guardadas'))ls('be-offhd','1')}
async function guarda(l,bs,fim){
  const diz=t=>bs.forEach(b=>b.textContent=t);let n=0;bs.forEach(b=>b.disabled=true);diz('Baixando: 0%');
  try{await navigator.serviceWorker.ready;navigator.storage?.persist?.().catch(()=>{});
    // só começa quando o guardador de arquivos já cuida desta página
    if(!navigator.serviceWorker.controller)await new Promise(ok=>{navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true});setTimeout(ok,4000)});
    if(!navigator.serviceWorker.controller)throw 0;
    const f=[...l],um=async x=>{for(let t=0;;t++)try{const r=await fetch(x);if(!r.ok)throw 0;await r.blob();return}catch(e){if(t>2)throw e;await new Promise(ok=>setTimeout(ok,900*(t+1)))}};
    await Promise.all([1,2,3,4].map(async()=>{let x;while(x=f.pop()){await um(x);diz(`Baixando: ${Math.round(++n/l.length*100)}%`)}}));
    const g=await caches.keys().then(k=>Promise.all(k.map(async c=>(await caches.open(c)).keys()))).then(a=>new Set(a.flat().map(q=>q.url)));if(l.some(x=>!g.has(new URL(x,location.href).href)))throw 0;
    diz(fim);bs.forEach(b=>b.disabled=false);return true}
  catch{bs.forEach(b=>b.disabled=false);diz('O download parou. Continuar')}
}
function fontes(){dialogo('De onde vêm os textos',`<p><strong>Exegese reformada, resumo dos capítulos, notas histórico-culturais,</strong> panoramas, curiosidades e explicações das fotos: escritos pelo Claude para este aplicativo. Podem conter erro; prove tudo pela Escritura (${liga('At 17.11')}).</p><p><strong>Notas de estudo, introduções, temas e dicionário bíblico:</strong> Aquifer Open Study Notes e Aquifer Open Bible Dictionary, © 2026 Mission Mutual, adaptação de Tyndale Open Study Notes e Tyndale Open Bible Dictionary, © 2023 Tyndale House Publishers. CC BY-SA 4.0. São evangélicas, mas não especificamente reformadas.</p><p><strong>Visão do trecho:</strong> Biblica Study Notes, © 2023 Biblica Inc. CC BY-SA 4.0.</p><p><strong>Expressões explicadas:</strong> unfoldingWord Translation Notes, © 2022 unfoldingWord. CC BY-SA 4.0. As notas foram resumidas aqui.</p><p><strong>Dicionário hebraico:</strong> UBS Dictionary of Biblical Hebrew, © 2023 United Bible Societies. CC BY-SA 4.0.</p><p><strong>Traduções:</strong> Bíblia Livre, © 2018 Diego Santos, Mario Sérgio e Marco Teles (CC BY); Nova Versão de Acesso Livre (CC BY-SA 4.0); Bíblia Portuguesa Mundial (domínio público); Bíblia Livre Para Todos, © 2022 Free Bible Ministry (CC BY-SA 4.0); Tradução para Tradutores, © 2018 Ellis W. Deibler Jr. (CC BY-SA 4.0).</p><p><strong>Mapas:</strong> nomes e descrições de ACAI, © 2024 BiblioNexus (CC BY-SA 4.0); posições de OpenBible.info (CC BY 4.0); contornos de Natural Earth (domínio público). Muitos lugares têm posição apenas provável, e o mapa avisa. As linhas das viagens ligam as paradas e não mostram o caminho exato.</p><p><strong>Fotos:</strong> UBS Images, © United Bible Societies (domínio público e CC BY-SA 4.0), e FIA Images, © 2025 Word Collective (CC BY-SA 4.0); convertidas aqui. Algumas ilustrações são reconstituições. Imagens que retratam Jesus ou Deus foram deixadas de fora.</p><p><strong>Hebraico e grego:</strong> STEPBible, Tyndale House (CC BY 4.0). <strong>Referências:</strong> OpenBible.info (CC BY).</p><p>Licenças: creativecommons.org/licenses/by-sa/4.0 e creativecommons.org/licenses/by/4.0. As adaptações seguem as mesmas licenças.</p><p><strong>Para ler mais sobre costumes:</strong> Ralph Gower, Novo Manual dos Usos e Costumes dos Tempos Bíblicos (CPAD). O livro tem direitos reservados e não é reproduzido aqui.</p>`)}

/* ---------- diálogos ---------- */
function dialogo(t,h){$('dtit').textContent=t;$('dc').innerHTML=h;$('dc').scrollTop=0;if(!$('dl').open)$('dl').showModal()}
function livros(){const g=(t,l)=>`<h3>${t}</h3><div class="gr">${l.map(b=>`<button data-l="${b}" ${b===cur.b?'aria-current="true"':''}>${NOME[b]}</button>`).join('')}</div>`;dialogo('Escolha o livro',g('Antigo Testamento',ORD.slice(0,39))+g('Novo Testamento',ORD.slice(39)));$('dc').querySelector('[aria-current]')?.focus()}
function caps(b){dialogo(NOME[b],`<div class="row"><button class="b p" data-pan="${b}">Panorama do livro</button><button class="b" id="volta">Todos os livros</button></div><h3>Capítulo</h3><div class="gr n">${NV[b].map((_,n)=>`<button data-c="${b}.${n+1}" ${b===cur.b&&n+1===cur.c?'aria-current="true"':''}>${n+1}</button>`).join('')}</div>`);$('volta').onclick=livros}
async function previa(s){const r=lerR(s),f=Math.min(r.f||r.v,NV[r.b][r.c-1]);dialogo(rot(r),'<p class="nt">Carregando…</p>');
  try{const x=await lerCap(r.b+'.'+r.c);$('dc').innerHTML=x.slice(r.v-1,f).map((t,n)=>`<p class="cita" style="color:inherit"><b>${r.v+n}</b> ${esc(t)}</p>`).join('')+`<div class="row"><button class="b p" data-ir2="${r.b}.${r.c}.${r.v}">Estudar este texto</button></div>`}catch{$('dc').innerHTML='<p>Não foi possível carregar o texto.</p>'}}
function favoritos(){
  const l=Object.keys(meus).filter(i=>vale(lerR(i))).sort((a,b)=>{const x=lerR(a),y=lerR(b);return ORD.indexOf(x.b)-ORD.indexOf(y.b)||x.c-y.c||x.v-y.v});
  dialogo('Meus versículos',l.map(i=>`<button class="x" data-ir2="${i}"><b>${esc(rot(lerR(i)))}</b><span>${esc(meus[i].nota||'Marcado')}</span></button>`).join('')||'<p>Você ainda não marcou nem anotou versículos. Abra um versículo e toque no marcador.</p>')}
let ultB='';
function busca(){dialogo('Buscar na Bíblia',`<input type="search" id="q" aria-label="Palavra, frase ou referência" placeholder="graça, bom pastor ou Rm 8.28" value="${esc(ultB)}"><p class="nt" id="qs" style="margin:12px 4px" role="status">Digite uma palavra, uma frase ou uma referência.</p><div id="qr"></div>`);const q=$('q');q.focus();let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(procura,300)};q.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(t);procura(1)}};if(ultB)procura()}
let vb=0,todosT=null;
async function procura(enter,max=60){
  const m=++vb,q=$('q').value.trim();ultB=q;const R=$('qr'),S=$('qs');
  const dl=q.length<3?[]:TT.t.map((t,n)=>[sem(t[0]),n]).filter(x=>x[0].includes(sem(q))).sort((a,b)=>a[0].indexOf(sem(q))-b[0].indexOf(sem(q))||a[0].length-b[0].length).slice(0,4),f=q.match(/^([1-3]?) ?(\p{L}+)\.? ?(\d+)(?:[.:, ]+(\d+))?$/u),b=f&&acha(f[1]+f[2]);
  if(b){const r={b,c:+f[3],v:+f[4]||1};if(vale(r)){S.textContent='Referência encontrada';R.innerHTML=`<button class="x" data-ir2="${b}.${r.c}.${r.v}"><b>${rot(r)}</b><span>Abrir</span></button>`;if(enter===1)R.firstChild.click();return}}
  if(q.length<3){R.innerHTML='';S.textContent='Digite pelo menos três letras.';return}
  if(!todosT){S.textContent='Carregando a Bíblia inteira para a busca…';try{const z=Object.keys(IX.blocos[tr]).length>1e3?tr:'texto',n=[...new Set(Object.values(IX.blocos[z]))],a=await Promise.all(n.map(x=>arq(z+'-'+x)));todosT=a.flat().flatMap(([k,v])=>v.map((t,i)=>[k+'.'+(i+1),t,sem(t)]))}catch{S.textContent='Não foi possível carregar o texto para a busca.';return}}
  if(m!==vb||!$('q'))return;
  const a=sem(q),l=todosT.filter(x=>x[2].includes(a));
  S.textContent=l.length?`${l.length.toLocaleString('pt-BR')} ${l.length===1?'versículo':'versículos'}`:'Nenhum versículo encontrado. Tente uma palavra mais curta.';
  R.innerHTML=dl.map(([,n])=>`<button class="x" data-t="${n}"><b>${esc(TT.t[n][0])}</b><span>${TT.t[n][1]}</span></button>`).join('')+l.slice(0,max).map(([k,t,s])=>{const p=s.length===t.length?s.indexOf(a):-1;return`<button class="x" data-ir2="${k}"><b>${esc(rot(lerR(k)))}</b><span>${p<0?esc(t):esc(t.slice(0,p))+'<mark>'+esc(t.slice(p,p+a.length))+'</mark>'+esc(t.slice(p+a.length))}</span></button>`}).join('')+(l.length>max?'<button class="b" id="mais">Mostrar mais</button>':'');
  if($('mais'))$('mais').onclick=()=>procura(0,max+200);
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.v){soltaNota();abre(cur.b,cur.c,+d.v,false).then(()=>{if(!larga()){mostra(true);t.scrollIntoView({block:'start'})}})}
  else if(d.a){soltaNota();aba=d.a;ls('be-aba',aba);painel()}
  else if(d.z)telaCheia(d.z);
  else if(d.pan)verPan(d.pan);
  else if(d.tm){fs=+d.tm;ls('be-tm',fs);tam();letra()}
  else if(d.le){ls('be-le',d.le);tam();letra()}
  else if(d.cu){mostraCu=d.cu==='1';ls('be-cu',d.cu);const p=$('ler').scrollTop;texto();pinta();$('ler').scrollTop=p;letra()}
  else if(d.f)amplia(d.f,t.querySelector('small').textContent);
  else if(d.tr){tr=d.tr;ls('be-tr',tr);todosT=null;if($('dl').open)$('dl').close();soltaNota();const p=$('ler').scrollTop;txt=[];abre(cur.b,cur.c,cur.v).then(()=>{$('ler').scrollTop=p})}
  else if('m' in d)abreMapa();
  else if(d.lu)abreMapa(+d.lu);
  else if('gs' in d)viagens();
  else if(d.g){if($('dl').open)$('dl').close();abreMapa(null,+d.g)}
  else if('mx' in d){$('mfi').hidden=true;if(viagem){viagem=null;MP.baixo(0);MP.foca(lugCap())}MP.marca(-1)}
  else if(d.pa)parada(+d.pa);
  else if(d.mr)previa(d.mr);
  else if(d.t)artigo(+d.t);
  else if(d.x)palavra(d.x);
  else if(d.r)previa(d.r);
  else if(d.l)caps(d.l);
  else if(d.c){const[b,c]=d.c.split('.');$('dl').close();soltaNota();abre(b,+c,1)}
  else if(d.ir2){const r=lerR(d.ir2);$('dl').close();if($('mp').open)$('mp').close();soltaNota();abre(r.b,r.c,r.v,true)}
  else if(t.id==='off'||t.id==='baixar')baixa();
  else if(t.id==='offhd')baixaHd();
  else if(t.id==='fontes')fontes();
});
$('bmapa').onclick=()=>abreMapa();$('mfe').onclick=()=>$('mp').close();$('mvi').onclick=viagens;$('mais1').onclick=()=>MP?.zoom(1.7);$('menos').onclick=()=>MP?.zoom(1/1.7);
$('livro').onclick=livros;$('bbusca').onclick=busca;$('bfav').onclick=favoritos;$('dx').onclick=()=>$('dl').close();
$('dl').onclick=e=>{if(e.target===$('dl'))$('dl').close()};
$('ant').onclick=()=>vai(-1);$('prox').onclick=()=>vai(1);$('fecha').onclick=()=>{soltaNota();mostra(false)};
$('marca').onclick=()=>{const i=id(),f=!meus[i]?.fav;gravaMeu(i,{fav:f});pinta();$('marca').classList.toggle('on',!!meus[i]?.fav)};
$('copia').onclick=()=>navigator.clipboard.writeText(`“${txt[cur.v-1]}” (${rot(cur)}, ${nomeTr()})`).then(()=>avisa('Versículo copiado.')).catch(()=>avisa('O navegador não permitiu copiar.'));
const passa=d=>{const v=cur.v+d;if(v<1||v>txt.length)return;soltaNota();abre(cur.b,cur.c,v).then(()=>document.querySelector(`.v[data-v="${v}"]`)?.scrollIntoView({block:larga()?'nearest':'start'}))};
$('va').onclick=()=>passa(-1);$('vp').onclick=()=>passa(1);
const cheio=s=>$('painel').classList.toggle('cheio',s);
let y0=null;const al=$('alca');
al.onclick=()=>cheio();
// arrastar a alça ou o título: para cima expande, para baixo reduz ou fecha
for(const e of[al,$('ref')]){e.style.touchAction='none';e.onpointerdown=v=>{y0=v.clientY;e.setPointerCapture(v.pointerId)};e.onpointerup=v=>{const d=v.clientY-(y0??v.clientY);y0=null;if(larga()||Math.abs(d)<40)return;if(d<0)cheio(true);else if($('painel').classList.contains('cheio'))cheio(false);else{soltaNota();mostra(false)}al.onclick=null;setTimeout(()=>al.onclick=()=>cheio(),50)}}
// deslizar para os lados no comentário troca de versículo
let t0=null;$('corpo').addEventListener('touchstart',e=>{t0=e.touches.length===1&&e.target.tagName!=='TEXTAREA'?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
$('corpo').addEventListener('touchend',e=>{if(!t0)return;const x=e.changedTouches[0].clientX-t0[0],y=e.changedTouches[0].clientY-t0[1];t0=null;if(Math.abs(x)>70&&Math.abs(x)>2*Math.abs(y))passa(x<0?1:-1)},{passive:true});
// letra: a Garamond é mais miúda, por isso ganha alguns pontos
const TM=[17,19,22,26,31],LE=[['classica','Clássica','"EB Garamond"'],['livro','Livro','Literata'],['simples','Simples','Figtree']];let fs=ls('be-tm')===null?Math.max(1,TM.indexOf(+ls('be-fs'))):+ls('be-tm')||0;
const qualLe=()=>LE.some(x=>x[0]===ls('be-le'))?ls('be-le'):'classica',tam=()=>{const e=document.documentElement,l=qualLe();e.dataset.letra=l;e.style.setProperty('--fs',Math.round(TM[fs]*(l==='classica'?1.15:1))+'px')};tam();
const letra=()=>dialogo('Letra e leitura',`<h3>Tipo de letra</h3><div class="op">${LE.map(([k,n,f])=>`<button data-le="${k}" aria-pressed="${k===qualLe()}" style='font:500 21px ${f}'>${n}</button>`).join('')}</div><h3>Tamanho</h3><div class="op">${TM.map((n,i)=>`<button data-tm="${i}" aria-pressed="${i===fs}" aria-label="Tamanho ${i+1}" style="font-size:${n}px">A</button>`).join('')}</div><p class="cita" style="color:#000;font-size:var(--fs)!important;margin-top:16px">${esc(txt[cur.v-1]||'')}</p><h3>Curiosidades no meio do texto</h3><div class="op"><button data-cu="1" aria-pressed="${mostraCu}">Mostrar</button><button data-cu="0" aria-pressed="${!mostraCu}">Esconder</button></div>`);
$('bfs').onclick=letra;
document.addEventListener('keydown',e=>{if($('dl').open||$('mp').open||/INPUT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight')vai(1);if(e.key==='ArrowLeft')vai(-1);if(e.key==='/'){e.preventDefault();busca()}});
const doHash=s=>{const m=(s||'').match(/^#?(\w{3})-(\d+)(?:-(\d+))?$/);if(!m)return null;const r={b:m[1].toUpperCase(),c:+m[2],v:+m[3]||1};return vale(r)?r:null};
const pelaUrl=()=>{const r=doHash(location.hash);if(r&&id(r)!==id())abre(r.b,r.c,r.v,true)};
addEventListener('hashchange',pelaUrl);addEventListener('popstate',pelaUrl);
addEventListener('pagehide',soltaNota);

(async()=>{
  aba=ABAS.some(a=>a[0]===ls('be-aba'))?ls('be-aba'):'comentario';
  if(!larga())mostra(false);
  try{[IX,PT,CP,TT,LI,CU,FO]=await Promise.all(['indice','comentario','capitulos','titulos','livros','curiosidades','fotos'].map(arq))}catch{$('sub').textContent='Não foi possível carregar a Bíblia. Recarregue a página.';return}
  NV=Object.fromEntries(IX.n);
  await document.fonts?.ready;const h=doHash(location.hash),r=h||doHash(ls('be-pos'))||cur;
  cur={b:'GEN',c:0,v:1};await abre(r.b,r.c,r.v,!!h);
  if(podeOff)$('semnet').hidden=!!ls('be-off');if(ls('be-off')&&podeOff)$('off').textContent='Atualizar a cópia sem internet';$('offhd').textContent=ls('be-offhd')?'Fotos em alta guardadas neste aparelho':`Baixar também as fotos em alta (cerca de ${FO.mb} MB, só no Wi-Fi)`;
})();
}
