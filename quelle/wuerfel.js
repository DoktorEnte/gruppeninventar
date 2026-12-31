/* Würfler: runder Knopf über der Leiste, das Fenster kommt von unten. Alles bleibt auf diesem Gerät, gespeichert wird nichts.
   wP = gewählte Würfel {Seiten:Anzahl}, wB = Bonus, wV = 1 Vorteil, -1 Nachteil, wK = Schaden nach einem kritischen Treffer (Würfel zählen doppelt),
   wNeu = der nächste Würfel fängt eine neue Auswahl an, wE = letztes Ergebnis, wL = letzte Würfe */
const WUF={4:'M20 5L36 33H4z',6:'M7 7h26v26H7z',8:'M20 3l15 17-15 17L5 20z',10:'M20 3l17 14-4 9-13 11L7 26l-4-9z',12:'M20 3l17 12.500-6.500 20h-21L3 15.500z',20:'M20 3l15 8.500v17L20 37 5 28.500v-17z',100:'M20 3a17 17 0 1 0 0 34a17 17 0 0 0 0-34z'};
let wAn=true,wP={20:1},wB=0,wV=0,wK=false,wNeu=true,wE=null,wL=[],wT=0;try{wAn=localStorage.getItem('gi-wu')!=='0'}catch{}
const wW=n=>{const g=Math.floor(4294967296/n)*n,a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=g);return a[0]%n+1};
const wEin=P=>P[20]===1,wVf=()=>wEin(wP)&&!wK,wO=P=>Object.entries(P).reverse(),wF=(P,k)=>wO(P).map(([s,n])=>`${n*(k?2:1)}W${s}`).join(' + '),wBo=b=>b?` ${b<0?'−':'+'} ${Math.abs(b)}`:'';
const wTxt=w=>wF(w.P,w.k)+wBo(w.b)+(w.v?w.v>0?', Vorteil':', Nachteil':w.k?', kritisch':'');
function wWurf(P,b,v,k){const l=[];for(const[s,n]of wO(P)){if(+s===20&&v){const a=[wW(20),wW(20)],i=(a[0]>=a[1])===(v>0)?0:1;l.push({s:20,x:a[0],weg:i===1},{s:20,x:a[1],weg:i===0})}else for(let i=0;i<n*(k?2:1);i++)l.push({s:+s,x:wW(+s)})}
 const g=l.filter(d=>!d.weg),z=wEin(P)&&!k?g.find(d=>d.s===20).x:0;return{P:{...P},b,v,k,l,sum:g.reduce((n,d)=>n+d.x,0)+b,z}}
const wuD=document.createElement('dialog');wuD.id='wud';wuD.setAttribute('aria-label','Würfel');document.body.append(wuD);
const wuB=document.createElement('button');wuB.id='wub';wuB.hidden=true;wuB.setAttribute('aria-label','Würfeln');wuB.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${WUF[20]}"/><path d="M20 11l9 15.500H11zM20 3v8M35 11.500L29 26.500l6 2M5 11.500l6 15-6 2M11 26.500L20 37l9-10.500"/></svg>`;document.body.append(wuB);
/* Erst da, wenn die App geladen ist */
const wuZ=()=>{wuB.hidden=!wAn;document.body.classList.toggle('wan',wAn)};
wuD.innerHTML=`<div class="wkopf"><h2>Würfeln</h2><div class="wart" role="group" aria-label="Aussehen">${[...Object.entries(TAB.ST).map(([k,o])=>[k,o.n]),["zahl","Nur Zahlen"]].map(([k,n])=>`<button data-w="art" data-i="${k}" aria-label="${n}" title="${n}"><i class="wa-${k}">${k==="zahl"?"123":""}</i></button>`).join("")}</div><button data-w="ton" class="wton" aria-label="Geräusche"></button><button class="x" data-w="zu" aria-label="Schließen">×</button></div><div class="wli"></div><div class="wtab" data-w="los_"><canvas aria-hidden="true"></canvas><p></p></div><div id="wer" class="wzahl"><b></b><p></p><div class="wch"></div></div><div aria-live="polite" class="nurv" id="wsag"></div><div class="sort" role="group" aria-label="Vorteil oder Nachteil">${[[0,'Normal'],[1,'Vorteil'],[-1,'Nachteil']].map(([v,n])=>`<button data-w="v" data-i="${v}">${n}</button>`).join('')}</div><div class="wwl" role="group" aria-label="Würfel">${Object.entries(WUF).map(([s,p])=>`<button data-w="w" data-i="${s}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${p}"/></svg><span>W${s}</span><i></i></button>`).join('')}</div><div class="wbo"><span>Bonus</span><button data-w="b" data-i="-1" aria-label="Bonus kleiner">−</button><b></b><button data-w="b" data-i="1" aria-label="Bonus größer">+</button><button data-w="neu" class="wre">Zurücksetzen</button></div><button class="go" data-w="los"></button>`;
/* Aussehen (Strahds Salon, Schattenleder oder nur Zahlen) und Ton: merkt sich das Gerät. Ab elf Würfeln gibt es immer nur Zahlen */
let wOp='salon',wTo=true,wRo=false;try{wOp=localStorage.getItem('gi-wa')||wOp;if(wOp!=='zahl'&&!TAB.ST[wOp])wOp='salon';wTo=localStorage.getItem('gi-wt')!=='0'}catch{}
const wAz=(P,k,v)=>Object.entries(P).reduce((s,[n,z])=>s+(+n===100?2:1)*z*(k?2:1),v&&wEin(P)?1:0),wTab=()=>wOp!=='zahl'&&TAB.kann()&&(wE?wAz(wE.P,wE.k,wE.v):wAz(wP,wK,wV))<=10,wCa=()=>wuD.querySelector('canvas');
const wKor=e=>e.l.flatMap(d=>{const x={s:d.s,x:d.x,weg:d.weg,licht:d.s===20&&!d.weg&&e.z===20?1:d.s===20&&!d.weg&&e.z===1?-1:0};return d.s===100?[{...x,s:10,x:Math.floor(d.x/10)%10,zehn:1},{...x,s:10,x:d.x%10,eins:1}]:[x]});
const wIc={ton:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',aus:'<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'};
function wuR(){const q=s=>wuD.querySelector(s),n=Object.keys(wP).length,e=wE,E=q('#wer'),r=wRo,tab=wTab();
 wuD.classList.toggle('tabl',tab);q('.wtab p').textContent=e?'':wK?'Wähl die Schadenswürfel, sie zählen doppelt.':'Tippe auf „Würfeln“.';
 const bt=q('[data-w=ton]');bt.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${wTo?wIc.ton:wIc.aus}</svg>`;bt.setAttribute('aria-pressed',wTo);for(const b of wuD.querySelectorAll('[data-w=art]'))b.setAttribute('aria-pressed',b.dataset.i===wOp);q('.wart').hidden=!TAB.kann();
 E.className='wzahl'+(!e?' leer':r?' roll':e.z===20?' gold':e.z===1?' rot':'');if(!r||tab)q('#wer>b').textContent=!e?'–':r?'…':e.sum;
 q('#wer>p').textContent=wK&&!e?'Kritischer Treffer: Wähl die Schadenswürfel, sie zählen doppelt.':e?(r?'':e.z===20?'Natürliche 20! ':e.z===1?'Natürliche 1. ':'')+wTxt(e):tab?'Noch nicht gewürfelt':'Wähl deine Würfel und tippe auf „Würfeln“.';
 q('.wch').innerHTML=!e||r?'':(e.l.length>1||e.b?e.l.map(d=>`<span class="${d.weg?'weg':d.x===d.s?'max':''}">${d.x}</span>`).join('')+(e.b?`<em>${wBo(e.b).trim()}</em>`:''):'')+(e.z===20?'<button data-w="krit">Schaden würfeln, doppelte Würfel</button>':'');
 for(const b of wuD.querySelectorAll('[data-w=v]')){b.disabled=!wVf();b.setAttribute('aria-pressed',+b.dataset.i===(wVf()?wV:0))}
 for(const b of wuD.querySelectorAll('[data-w=w]')){const z=wP[b.dataset.i]||0;b.setAttribute('aria-pressed',!!z);b.lastChild.textContent=z>1?z+'×':'';b.setAttribute('aria-label',`W${b.dataset.i}${z?`, ${z} gewählt`:''}`)}
 q('.wbo b').textContent=wB?wBo(wB).trim().replace(' ',''):'0';const L=q('[data-w=los]');L.disabled=!n;L.textContent=n?`${wF(wP,wK)}${wBo(wB)} würfeln`:'Würfel wählen';
 q('.wli').innerHTML=wL.length>1||wL.length&&!e?wL.slice(e?1:0,e?4:3).map((w,i)=>`<button data-w="alt" data-i="${i+(e?1:0)}" aria-label="${wTxt(w)} noch einmal, zuletzt ${w.sum}"><span>${wTxt(w)}</span><b>${w.sum}</b></button>`).reverse().join(''):''}
const wRu=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Ergebnis zeigen. Läuft noch etwas, springt es ans Ende */
function wuDa(still){if(!wRo)return;wRo=false;clearTimeout(wT);KLANG.stumm();TAB.ende(wCa());wuR();const E=$('wer');E.classList.add('plopp');if(!still&&wTo&&(!wTab()||wE.z===1||wE.z===20))KLANG.ende(wE.z);$('wsag').textContent=`${wE.sum}, ${wTxt(wE)}`;if(wE.z===20)E.scrollIntoView({block:'nearest'})}
function wuLos(){if(wRo)return wuDa();if(!Object.keys(wP).length)return;wE=wWurf(wP,wB,wVf()?wV:0,wK);wL=[wE,...wL].slice(0,6);wNeu=true;wRo=true;$('wsag').textContent='';wuR();const tab=wTab();(tab?wuD.querySelector('.wtab'):$('wer')).scrollIntoView({block:'nearest'});
 if(tab)return TAB.wurf(wCa(),wKor(wE),()=>wuDa(),wTo?l=>KLANG.wurf(l):null,wRu());if(wRu())return wuDa();
 /* Nur Zahlen: Das Ergebnis steht schon fest. Die Zahlen laufen erst schnell, dann immer zögerlicher */
 const b=wuD.querySelector('#wer>b'),e=wE,mi=Object.values(e.P).reduce((s,n)=>s+n*(e.k?2:1),0),mx=Object.entries(e.P).reduce((s,[k,n])=>s+k*n*(e.k?2:1),0);let i=0,alt=null;const N=20;
 const f=()=>{if(i>=N)return wuDa();const k=i/(N-1);let x;do x=mi-1+wW(mx-mi+1)+e.b;while(mx>mi+1&&(x===alt||i===N-1&&x===e.sum));alt=x;b.textContent=x;if(wTo)KLANG.tick(k);i++;wT=setTimeout(f,32+270*k**3)};f()}
const wBon=d=>{wB=Math.max(-99,Math.min(99,wB+d));wuR()};
const WUA={zu:()=>wuD.close(),los:wuLos,los_:()=>{if(wRo)wuDa()},
 art:i=>{wOp=i.i||i;TAB.stil(wOp);try{localStorage.setItem('gi-wa',wOp)}catch{}wuR();if(!wTab())return;if(wE&&!TAB.liegt())TAB.wurf(wCa(),wKor(wE),()=>{},null,true);else TAB.neu(wCa())},
 ton:()=>{wTo=!wTo;try{localStorage.setItem('gi-wt',wTo?'1':'0')}catch{}wuR();if(wTo)KLANG.ende(0);else KLANG.stumm()},neu:()=>{clearTimeout(wT);TAB.leer(wCa());wP={20:1};wB=wV=0;wK=false;wNeu=true;wE=null;wuR()},
 v:i=>{wV=+i;wuR()},b:i=>wBon(+i),
 w:i=>{if(wNeu){if(wK&&wE)wK=false;wP={};wNeu=false}wP[i]=Math.min(40,(wP[i]||0)+1);wuR()},
 krit:()=>{wK=true;wP={};wB=0;wE=null;wNeu=false;wuR();TAB.leer(wCa())},
 alt:i=>{const w=wL[i];if(!w)return;wP={...w.P};wB=w.b;wV=w.v;wK=w.k;wuLos()}};
/* Gedrückt halten zählt beim Bonus weiter */
let wH=0,wHn=0;const wHs=()=>{clearTimeout(wH);wH=0};
wuD.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-w=b]');wHn=0;if(!b)return;const f=()=>{wHn++;wBon(+b.dataset.i);wH=setTimeout(f,90)};wH=setTimeout(f,420)});
for(const x of['pointerup','pointercancel','pointerleave'])wuD.addEventListener(x,wHs);
wuD.addEventListener('contextmenu',e=>e.preventDefault());
wuD.addEventListener('click',e=>{if(e.target===wuD)return wuD.close();const b=e.target.closest('[data-w]');if(!b||b.disabled)return;if(wHn&&b.dataset.w==='b'){wHn=0;return}if(wTo)KLANG.bereit();/* Wer schon weitertippt, will nicht mehr zusehen */if(wRo&&!['los','los_','ton','zu'].includes(b.dataset.w))wuDa(true);WUA[b.dataset.w](b.dataset.i)});
wuD.addEventListener('close',()=>{wHs();clearTimeout(wT);wRo=false;KLANG.stumm();TAB.leer(wCa())});
/* Das Tablett füllt den freien Platz. Ändert er sich, etwa beim Drehen, wird neu gemalt */
const wuO=new ResizeObserver(()=>{if(wuD.open&&wTab())TAB.neu(wCa())});wuO.observe(wuD.querySelector('.wtab'));
wuB.onclick=()=>{WUA.neu();$('wsag').textContent='';if(wTo)KLANG.bereit();wuD.showModal();const K=wuD.querySelector('.wkopf');TAB.kopf(K.offsetTop+K.offsetHeight);TAB.stil(wOp);wuR();TAB.leer(wCa());TAB.bereit();/* Mit Tastatur würfelt Enter sofort. Am Handy bliebe davon nur ein störender Rand */wuD.tabIndex=-1;(matchMedia('(hover:hover) and (pointer:fine)').matches?wuD.querySelector('[data-w=los]'):wuD).focus({preventScroll:true})};
Object.assign(A,{wuan:()=>{wAn=!wAn;try{localStorage.setItem('gi-wu',wAn?'1':'0')}catch{}render();toast(wAn?'Der Würfel ist wieder da':'Würfel ausgeblendet')}});
