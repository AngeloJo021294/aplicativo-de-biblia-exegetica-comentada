// uso: python3 -m http.server 8765 -d site &  SAIDA=/tmp node testes/mapas.js
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),S=(process.env.SAIDA||'/tmp')+'/',U='http://localhost:8765/';
const x=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block'}),m=await x.newPage();let er=0;m.on('pageerror',e=>{er++;console.log('ERRO',e.message)});
const ok=(n,v)=>{if(!v)process.exitCode=1;console.log(v?'ok  ':'FALHA',n)},foto=n=>m.screenshot({path:S+n+'.png'}),P=t=>m.waitForTimeout(t),aba=async a=>{await m.tap(`#abas [data-a=${a}]`);await P(900)};
await m.goto(U+'#JHN-4-5');await m.waitForSelector('.v');await P(700);await aba('mapas');await foto('m-aba');
ok('lugares do capítulo',(await m.innerText('#corpo')).includes('Sicar'));
const carrega=async()=>ok('fotos carregam',await m.evaluate(()=>{const i=document.querySelectorAll('.fig img');return i.length>2&&[...i].every(e=>e.naturalWidth>50)}));
await m.evaluate(()=>{painel.classList.add('cheio');document.querySelector('.gal')?.scrollIntoView()});await P(900);await foto('m-gal');await carrega();await m.tap('.fig');await P(600);await foto('m-foto');ok('foto ampliada',await m.evaluate(()=>document.querySelector('.amp img')?.naturalWidth>50));await m.tap('#dx');
await m.evaluate(()=>document.querySelector('[data-m]').click());await P(900);await foto('m-mapa');ok('mapa abre',await m.isVisible('#tela'));
// toque num lugar do capítulo
const cores=await m.evaluate(()=>{const c=tela.getContext('2d').getImageData(0,0,tela.width,tela.height).data;let n=0;for(let i=0;i<c.length;i+=4)if(Math.abs(c[i]-c[i+2])>20)n++;return n/(c.length/4)});ok('mapa colorido',cores>.5);ok('fotos coloridas',await m.evaluate(()=>getComputedStyle(document.querySelector('.fig img')).filter)==='none');
await m.tap('#mfe');await m.evaluate(()=>[...document.querySelectorAll('[data-lu]')].find(e=>/Sicar/.test(e.textContent)).click());await P(1100);await foto('m-lugar');ok('ficha do lugar',/Sicar/.test(await m.innerText('#mfi')));
await m.tap('#mfi [data-mx]');await m.tap('#mais1');await m.tap('#menos');await m.mouse.move(200,300);await m.mouse.down();await m.mouse.move(120,420,{steps:4});await m.mouse.up();await P(300);
await m.tap('#mvi');await P(400);await m.evaluate(()=>[...document.querySelectorAll('[data-g]')].filter(e=>/segunda viagem/.test(e.textContent)).pop().click());await P(1100);await foto('m-v1');
for(let i=0;i<4;i++){await m.tap('#mfi .p[data-pa]');await P(750)}await foto('m-v2');ok('viagem passo a passo',/parada 5 de/.test(await m.innerText('#mfi')));
await m.tap('#mfi [data-mr]');await P(500);await m.tap('[data-ir2]');await P(900);ok('viagem leva ao texto',/^#ACT-17-1/.test(new URL(m.url()).hash));
await aba('traducoes');await foto('m-trad');ok('ARA, NVI, NVT e ARC abrem no Bible.com',await m.evaluate(()=>{const l=[...document.querySelectorAll('.fr a')].map(x=>x.href);return l.length===4&&l.every(u=>/^https:\/\/www\.bible\.com\/pt\/bible\/(1608|129|1930|212)\/[1-3A-Z]{3}\.\d+\.\d+\.(ARA|NVI|NVT|ARC)$/.test(u))}));ok('cinco traduções',await m.locator('.tr').count()===5);await m.evaluate(()=>document.querySelector('[data-tr=tnva]').click());await P(900);ok('troca de tradução',/Nova Versão/.test(await m.innerText('#btr')));
await m.goto(U+'#PSA-23-1');await P(900);await aba('comentario');await foto('m-sl23');ok('tradução guardada',/Nova Versão/.test(await m.textContent('#btr')));await m.tap('#fecha');await P(400);await foto('m-ler');ok('largura',await m.evaluate(()=>document.documentElement.scrollWidth)<=390);
await m.tap('#bmapa');await P(900);await foto('m-geral');
await m.goto(U+'#1CH-1-1');await P(700);console.log('erros',er);
// todos os capítulos com foto e lugar apontam para dados existentes
const r=await m.evaluate(async()=>{const j=n=>fetch('dados/'+n+'.json').then(r=>r.json()),ix=await j('indice');let n=0,bad=0;for(const k of new Set(Object.values(ix.blocos.fig)))for(const[,l]of await j('fig-'+k))for(const f of l){n++;if(!ix.blocos.img[f[0]])bad++}return[n,bad]});ok('fotos ligadas '+r[0],!r[1]);
const d=await b.newPage({viewport:{width:1280,height:800}});await d.goto(U+'#ACT-27-1');await P(900);await d.click('#bmapa');await P(900);await d.screenshot({path:S+'m-pc.png'});await b.close()})().catch(e=>{console.log('FALHA',e.message);process.exit(1)})
