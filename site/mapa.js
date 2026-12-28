'use strict';
// mapa colorido, desenhado no aparelho: arrastar, aproximar com dois dedos, tocar em um lugar
function Mapa(tela,B,L,aoTocar){
  const MAR='#a8d5ea',TERRA='#f3e8cb',COSTA='#8a774f',RIO='#3d8fc4',PONTO='#9c3a1c',VIVO='#c8280f',X=tela.getContext('2d'),R=Math.PI/180,mx=lo=>lo*R,my=la=>-Math.log(Math.tan(Math.PI/4+la*R/2));
  const linha=(p,fecha)=>{const c=new Path2D;for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](mx(p[i]/1e3),my(p[i+1]/1e3));if(fecha)c.closePath();return c};
  const soma=(l,f)=>{const c=new Path2D;l.forEach(p=>c.addPath(linha(p,f)));return c};
  const terra=soma(B.terra,1),lago=soma(B.lago,1),rio=soma(B.rio),P=L.map(x=>[mx(x[1]),my(x[2])]);
  let W=1,H=1,D=1,k=900,cx=mx(35.3),cy=my(32),foco=[],todos=true,rota=null,ativo=-1,cai=[],baixo=0,fila=0,anima=0;
  const T=(x,y)=>[(x-cx)*k+W/2,(y-cy)*k+H/2],lim=()=>{k=Math.max(330,Math.min(260000,k));cx=Math.max(mx(-9),Math.min(mx(61),cx));cy=Math.max(my(47),Math.min(my(11),cy))};
  const pede=()=>{fila||=requestAnimationFrame(()=>{fila=0;desenha()})};
  function mede(){const r=tela.getBoundingClientRect();if(!r.width)return;D=Math.min(3,devicePixelRatio||1);W=r.width;H=r.height;tela.width=W*D;tela.height=H*D;pede()}
  function rotulo(t,x,y,n,area,forte){
    X.font=`${area?`italic ${forte?800:600}`:forte?'800':'600'} ${n}px Figtree,sans-serif`;const w=X.measureText(t).width;
    for(const [a,b] of area?[[x-w/2,y]]:[[x+8,y],[x-w-8,y],[x-w/2,y-13],[x-w/2,y+14]]){const c=[a-2,b-n/2-1,a+w+2,b+n/2+1];if(cai.some(q=>c[0]<q[2]&&c[2]>q[0]&&c[1]<q[3]&&c[3]>q[1]))continue;cai.push(c);X.lineWidth=4;X.strokeStyle='#fffbeed9';X.strokeText(t,a,b);X.fillStyle=area&&!forte?'#6d5a30':'#1a1a1a';X.fillText(t,a,b);return true}
    return false}
  function desenha(){
    X.setTransform(D,0,0,D,0,0);X.fillStyle=MAR;X.fillRect(0,0,W,H);
    X.setTransform(D*k,0,0,D*k,D*(W/2-cx*k),D*(H/2-cy*k));X.lineJoin='round';
    X.fillStyle=TERRA;X.fill(terra);X.strokeStyle=COSTA;X.lineWidth=1/k;X.stroke(terra);
    X.strokeStyle=RIO;X.lineWidth=1.4/k;X.stroke(rio);X.fillStyle=MAR;X.fill(lago);X.strokeStyle=RIO;X.lineWidth=1/k;X.stroke(lago);
    X.setTransform(D,0,0,D,0,0);X.textBaseline='middle';cai=[];
    const vis=i=>{const[x,y]=T(...P[i]);return x>-20&&x<W+20&&y>-20&&y<H+20};
    if(rota){X.strokeStyle=VIVO;const at=rota.n;
      rota.l.forEach((i,n)=>{if(!n)return;const[a,b]=T(...P[rota.l[n-1]]),[c,d]=T(...P[i]),dx=c-a,dy=d-b;X.lineWidth=n<=at?3:1.5;X.setLineDash(n<=at?[]:[4,5]);X.beginPath();X.moveTo(a,b);X.quadraticCurveTo((a+c)/2-dy*.12,(b+d)/2+dx*.12,c,d);X.stroke()});X.setLineDash([]);
      const num={};rota.l.forEach((i,n)=>(num[i]??=[]).push(n+1));
      for(const i in num){const[x,y]=T(...P[i]),on=+i===rota.l[at],t=num[i].join(',');X.font='700 11px Figtree,sans-serif';const r=Math.max(10,X.measureText(t).width/2+5);X.beginPath();X.roundRect(x-r,y-10,2*r,20,10);X.fillStyle=on?VIVO:'#fff';X.fill();X.lineWidth=1.8;X.strokeStyle=VIVO;X.stroke();X.fillStyle=on?'#fff':VIVO;X.textAlign='center';X.fillText(t,x,y+.5);X.textAlign='left';cai.push([x-r,y-10,x+r,y+10])}
      const o=[...new Set([rota.l[at],...rota.l])];for(const i of o)if(vis(i)){const[x,y]=T(...P[i]);rotulo(L[i][0].replace(/ \(.*/,''),x+4,y,14,0,i===rota.l[at])}
      return}
    const f=new Set(foco);for(const i of foco)if(!L[i][5]){const[x,y]=T(...P[i]);cai.push([x-6,y-6,x+6,y+6])}
    const ord=[...foco,...(todos?ORDEM:[]).filter(i=>!f.has(i))];let m=0;
    for(const i of ord){if(!vis(i))continue;const l=L[i],area=l[5],sel=f.has(i)||i===ativo;
      if(!sel&&++m>(k>9000?220:90))break;
      const[x,y]=T(...P[i]),nm=l[0].replace(/ \(.*/,'');
      if(area&&i!==ativo){rotulo(nm,x,y,sel?15:13,1,sel);continue}
      const c=[x-4,y-4,x+4,y+4];if(!sel&&cai.some(q=>c[0]<q[2]&&c[2]>q[0]&&c[1]<q[3]&&c[3]>q[1]))continue;
      if(sel||rotulo(nm,x,y,12,0)){X.beginPath();X.arc(x,y,sel?6:3.2,0,7);X.fillStyle=l[3]?(sel?VIVO:PONTO):'#fff';X.fill();X.lineWidth=1.8;X.strokeStyle=sel?VIVO:PONTO;X.stroke();cai.push(c)}
      if(sel)rotulo(nm,x+1,y,14,0,1);
      if(i===ativo){X.beginPath();X.arc(x,y,12,0,7);X.lineWidth=2.5;X.strokeStyle=VIVO;X.stroke()}}
  }
  const ORDEM=L.map((_,i)=>i).sort((a,b)=>L[b][8].length-L[a][8].length);
  function enquadra(l,margem=60,rapido){if(!l.length)return;const xs=l.map(i=>P[i][0]),ys=l.map(i=>P[i][1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
    const q=Math.min((W-2*margem)/Math.max(b-a,.006),(H-baixo-2*margem)/Math.max(d-c,.006),26000);voa((a+b)/2,(c+d)/2+baixo/2/q,q,rapido)}
  function voa(x,y,q,rapido){cancelAnimationFrame(anima);if(rapido||matchMedia('(prefers-reduced-motion:reduce)').matches){cx=x;cy=y;k=q;lim();pede();return}
    const o=[cx,cy,Math.log(k)],t0=performance.now();const f=t=>{const s=Math.min(1,Math.max(0,(t-t0)/600)),e=s<.5?2*s*s:1-2*(1-s)**2;cx=o[0]+(x-o[0])*e;cy=o[1]+(y-o[1])*e;k=Math.exp(o[2]+(Math.log(q)-o[2])*e);lim();desenha();if(s<1)anima=requestAnimationFrame(f)};anima=requestAnimationFrame(f)}
  const zoom=(f,x=W/2,y=H/2)=>{cancelAnimationFrame(anima);const a=cx+(x-W/2)/k,b=cy+(y-H/2)/k;k*=f;lim();cx=a-(x-W/2)/k;cy=b-(y-H/2)/k;lim();pede()};
  const D2=new Map;let andou=0;
  tela.addEventListener('pointerdown',e=>{tela.setPointerCapture(e.pointerId);D2.set(e.pointerId,[e.offsetX,e.offsetY]);if(D2.size===1)andou=0;cancelAnimationFrame(anima)});
  tela.addEventListener('pointermove',e=>{const p=D2.get(e.pointerId);if(!p)return;const n=[e.offsetX,e.offsetY],a=[...D2.values()];
    if(a.length===1){cx-=(n[0]-p[0])/k;cy-=(n[1]-p[1])/k;andou+=Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1])}
    else{const o=a.find(q=>q!==p),d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(n[0]-o[0],n[1]-o[1]);andou=99;cx-=(n[0]-p[0])/2/k;cy-=(n[1]-p[1])/2/k;if(d0>9)zoom(d1/d0,(n[0]+o[0])/2,(n[1]+o[1])/2)}
    D2.set(e.pointerId,n);lim();pede()});
  const solta=e=>{const p=D2.get(e.pointerId);D2.delete(e.pointerId);if(!p||andou>9||D2.size||e.type!=='pointerup')return;
    let m=-1,md=26;const c=rota?[...new Set(rota.l)]:[...foco,...(todos?ORDEM.filter(vista):[])];for(const i of c){const[x,y]=T(...P[i]),d=Math.hypot(x-p[0],y-p[1]);if(d<md){md=d;m=i}}
    if(m>=0)aoTocar(m)};
  const vista=(i,n)=>n<(k>9000?600:160);
  tela.addEventListener('pointerup',solta);tela.addEventListener('pointercancel',solta);
  tela.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY/400),e.offsetX,e.offsetY)},{passive:false});
  const ro=new ResizeObserver(mede);ro.observe(tela);mede();
  return{mede,baixo(n){baixo=n},enquadra,zoom,centro(i,q=Math.max(k,9000),dy=0){voa(P[i][0],P[i][1]+dy/q,q)},foca(l,t=true){foco=l;todos=t;rota=null;pede()},marca(i){ativo=i;pede()},rota(l,n){rota=l?{l,n}:null;ativo=-1;pede()},fim(){ro.disconnect()}};
}
