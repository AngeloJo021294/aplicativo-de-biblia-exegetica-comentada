const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch(),S=''+(process.env.SAIDA||'/tmp')+'/';
const x=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const m=await x.newPage();m.on('pageerror',e=>console.log('ERR',e.message));
await m.goto('http://localhost:8765/index.html');await m.waitForSelector('.v');await m.waitForTimeout(500);await m.screenshot({path:S+'m1.png'});
await m.tap('.v[data-v="26"]');await m.waitForTimeout(700);await m.screenshot({path:S+'m2.png'});
await m.tap('#vp');await m.waitForTimeout(600);console.log(await m.innerText('#ref'));await m.tap('#alca');await m.waitForTimeout(400);console.log('cheio',await m.evaluate(()=>painel.offsetHeight),await m.evaluate(()=>innerHeight));
await m.tap('[data-a=original]');await m.waitForTimeout(700);await m.screenshot({path:S+'m3.png'});await m.tap('[data-a=refs]');await m.waitForTimeout(700);await m.screenshot({path:S+'m4.png'});await m.tap('#fecha');await m.waitForTimeout(300);
await m.goto('http://localhost:8765/index.html#MAL-1-2');await m.waitForTimeout(800);await m.tap('[data-a=exegese]');console.log(await m.innerText('#corpo'));await m.tap('#fecha');await m.waitForTimeout(300);await m.tap('#livro');await m.waitForTimeout(300);await m.screenshot({path:S+'m5.png'});
console.log('w',await m.evaluate(()=>document.documentElement.scrollWidth));
await m.goto('about:blank');
// todas as referências do comentário redigido
await m.goto('http://localhost:8765/index.html#JHN-1-1');await m.waitForTimeout(800);
const c=await m.evaluate(()=>fetch('dados/comentario.json').then(r=>r.json()));const ix=await m.evaluate(()=>fetch('dados/indice.json').then(r=>r.json()));
const N=Object.fromEntries(ix.n);let ab='Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split(' '),n=0,bad=[];
for(const k in c)for(const t of Object.values(c[k]))for(const r of t.matchAll(/([1-3]?[A-ZÊ][a-zóê]) (\d+)\.(\d+)/g)){n++;const i=ab.indexOf(r[1]);if(i<0||!(+r[3]<=ix.n[i][1][r[2]-1]))bad.push(k+': '+r[0])}
console.log('refs',n,'ruins',bad);await b.close()})()
