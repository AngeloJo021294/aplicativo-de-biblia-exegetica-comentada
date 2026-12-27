// uso: python3 -m http.server 8765 -d site &  SAIDA=/tmp node testes/celular.js
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),S=(process.env.SAIDA||'/tmp')+'/',U='http://localhost:8765/';
const x=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,colorScheme:'dark'});const m=await x.newPage();let er=0;const fora=new Set;
m.on('pageerror',e=>{er++;console.log('ERRO',e.message)});m.on('request',r=>{const h=new URL(r.url()).host;if(h!=='localhost:8765')fora.add(h)});m.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
const ok=(n,v)=>console.log(v?'ok  ':'FALHA',n),foto=n=>m.screenshot({path:S+n+'.png'}),P=t=>m.waitForTimeout(t),aba=async a=>{await m.tap(`#abas [data-a=${a}]`);await P(600)},corpo=()=>m.innerText('#corpo');
await m.goto(U+'#ROM-8-28');await m.waitForSelector('.v');await P(900);await foto('c1');
ok('comentário',/Nota de estudo[^]*perspectiva reformada/.test(await corpo()));ok('versículo escolhido à vista',await m.evaluate(()=>{const t=document.querySelector('.v[aria-pressed=true]').getBoundingClientRect().top;return t>40&&t<200}));
for(const a of['palavras','contexto','refs','nota']){await aba(a);await foto('c-'+a);ok(a,(await corpo()).length>60)}
await m.fill('#nota','Lembrar disto');await P(1000);await m.tap('#marca');await m.reload();await P(900);ok('nota guardada',await m.inputValue('#nota')==='Lembrar disto');
await aba('comentario');await m.tap('#fecha');await P(300);await m.tap('#bfav');await P(300);ok('favoritos',/Lembrar disto/.test(await m.innerText('#dc')));await m.tap('#dx');
await m.goto(U+'#JHN-13-5');await P(900);ok('costume',/Lavar os pés/.test(await corpo()));await m.evaluate(()=>{painel.classList.add('cheio');[...document.querySelectorAll('.sel')].find(e=>/Histórico/.test(e.textContent)).scrollIntoView()});await P(300);await foto('c-costume');await m.goto(U+'#GEN-1-1');await P(700);await aba('palavras');await m.tap('.w[data-x]');await P(600);await foto('c-lex');ok('dicionário hebraico',(await m.innerText('#dc')).length>40);await m.tap('#dx');
await aba('contexto');const t=await m.$('[data-t]');if(t){await t.tap();await P(500);ok('tema',(await m.innerText('#dc')).length>200);await m.tap('#dx')}
await m.tap('#fecha');await P(300);await foto('c-ler');await m.tap('#bbusca');await m.fill('#q','aliança');await P(2500);await foto('c-busca');ok('busca',/versículos/.test(await m.innerText('#qs')));await m.tap('#dx');
ok('largura',await m.evaluate(()=>document.documentElement.scrollWidth)<=390);
// cores: nada fora da escala de cinza
await m.goto(U+'#PSA-23-1');await P(800);const cor=await m.evaluate(()=>{const s=new Set;for(const e of document.querySelectorAll('*')){const c=getComputedStyle(e);for(const k of['color','backgroundColor','borderTopColor','stroke','fill']){const n=(c[k].match(/[\d.]+/g)||[]).map(Number);if(n.length>=3&&!(n[0]===n[1]&&n[1]===n[2]))s.add(e.id+k+c[k])}}return[...s]});ok('só preto, branco e cinza '+cor.slice(0,5),!cor.length);
ok('fundo branco no tema escuro',await m.evaluate(()=>getComputedStyle(document.body).backgroundColor)==='rgb(255, 255, 255)');
// todas as referências escritas à mão existem
const R=await m.evaluate(async()=>{const j=n=>fetch('dados/'+n+'.json').then(r=>r.json()),ix=await j('indice'),c=await j('comentario'),p=await j('capitulos'),ab='Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split(' ');let n=0,bad=[];
const T=[...Object.entries(c).flatMap(([k,d])=>Object.values(d).map(t=>[k,t])),...Object.entries(p)];for(const[k,t]of T)for(const r of t.matchAll(/([1-3]?[A-ZÊ][a-zóê]) (\d+)(?:\.(\d+))?/g)){const i=ab.indexOf(r[1]);if(i<0&&!r[3])continue;n++;if(i<0||!(+(r[3]||1)<=ix.n[i][1][r[2]-1]))bad.push(k+': '+r[0])}return{n,bad}});ok('referências '+R.n+' '+R.bad.join('; '),!R.bad.length);
// sem internet
await m.goto(U+'#JHN-3-16');await P(1500);await m.reload();await P(1200);await x.setOffline(true);await m.reload();await P(1200);ok('abre sem internet',/Deus amou/.test(await m.innerText('#vs')));await x.setOffline(false);
console.log('erros',er,'sites de fora',[...fora]);
const d=await b.newPage({viewport:{width:1280,height:800}});await d.goto(U+'#EPH-2-8');await P(1200);await d.screenshot({path:S+'c-pc.png'});await b.close()})()
