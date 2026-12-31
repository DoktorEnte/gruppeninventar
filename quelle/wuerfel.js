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
wuD.innerHTML=`<div class="wkopf"><h2>Würfeln</h2><button class="x" data-w="zu" aria-label="Schließen">×</button></div><div class="wli"></div><div id="wer" class="wer"><b></b><p></p><div class="wch"></div></div><div aria-live="polite" class="nurv" id="wsag"></div><div class="sort" role="group" aria-label="Vorteil oder Nachteil">${[[0,'Normal'],[1,'Vorteil'],[-1,'Nachteil']].map(([v,n])=>`<button data-w="v" data-i="${v}">${n}</button>`).join('')}</div><div class="wwl" role="group" aria-label="Würfel">${Object.entries(WUF).map(([s,p])=>`<button data-w="w" data-i="${s}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${p}"/></svg><span>W${s}</span><i></i></button>`).join('')}</div><div class="wbo"><span>Bonus</span><button data-w="b" data-i="-1" aria-label="Bonus kleiner">−</button><b></b><button data-w="b" data-i="1" aria-label="Bonus größer">+</button><button data-w="neu" class="wre">Zurücksetzen</button></div><button class="go" data-w="los"></button>`;
function wuR(){const q=s=>wuD.querySelector(s),n=Object.keys(wP).length,e=wE,E=q('#wer');
 E.className='wer'+(e?e.z===20?' gold':e.z===1?' rot':'':' leer');q('#wer>b').textContent=e?e.sum:'–';
 q('#wer>p').textContent=wK&&!e?'Kritischer Treffer: Wähl die Schadenswürfel, sie zählen doppelt.':e?(e.z===20?'Natürliche 20! ':e.z===1?'Natürliche 1. ':'')+wTxt(e):'Wähl deine Würfel und tippe auf „Würfeln“.';
 q('.wch').innerHTML=!e?'':(e.l.length>1||e.b?e.l.map(d=>`<span class="${d.weg?'weg':d.x===d.s?'max':''}">${d.x}</span>`).join('')+(e.b?`<em>${wBo(e.b).trim()}</em>`:''):'')+(e.z===20?'<button data-w="krit">Schaden würfeln, doppelte Würfel</button>':'');
 for(const b of wuD.querySelectorAll('[data-w=v]')){b.disabled=!wVf();b.setAttribute('aria-pressed',+b.dataset.i===(wVf()?wV:0))}
 for(const b of wuD.querySelectorAll('[data-w=w]')){const z=wP[b.dataset.i]||0;b.setAttribute('aria-pressed',!!z);b.lastChild.textContent=z>1?z+'×':'';b.setAttribute('aria-label',`W${b.dataset.i}${z?`, ${z} gewählt`:''}`)}
 q('.wbo b').textContent=wB?wBo(wB).trim().replace(' ',''):'0';const L=q('[data-w=los]');L.disabled=!n;L.textContent=n?`${wF(wP,wK)}${wBo(wB)} würfeln`:'Würfel wählen';
 q('.wli').innerHTML=wL.length>1||wL.length&&!e?wL.slice(e?1:0,e?4:3).map((w,i)=>`<button data-w="alt" data-i="${i+(e?1:0)}" aria-label="${wTxt(w)} noch einmal, zuletzt ${w.sum}"><span>${wTxt(w)}</span><b>${w.sum}</b></button>`).reverse().join(''):''}
function wuLos(){if(!Object.keys(wP).length)return;clearInterval(wT);wE=wWurf(wP,wB,wVf()?wV:0,wK);wL=[wE,...wL].slice(0,6);wNeu=true;wuR();$('wer').scrollIntoView({block:'nearest'});const e=wE,sag=()=>$('wsag').textContent=`${e.sum}, ${wTxt(e)}`;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return sag();
 /* Das Ergebnis steht schon fest, die Zahl rollt nur kurz */
 const b=wuD.querySelector('#wer>b'),mx=Object.entries(e.P).reduce((s,[k,n])=>s+k*n*(e.k?2:1),0),t=Date.now();$('wer').classList.add('roll');wT=setInterval(()=>{if(Date.now()-t<420)return b.textContent=Math.max(1,wW(mx)+e.b);clearInterval(wT);$('wer').classList.remove('roll');b.textContent=e.sum;sag()},55)}
const wBon=d=>{wB=Math.max(-99,Math.min(99,wB+d));wuR()};
const WUA={zu:()=>wuD.close(),los:wuLos,neu:()=>{clearInterval(wT);wP={20:1};wB=wV=0;wK=false;wNeu=true;wE=null;wuR()},
 v:i=>{wV=+i;wuR()},b:i=>wBon(+i),
 w:i=>{if(wNeu){if(wK&&wE)wK=false;wP={};wNeu=false}wP[i]=Math.min(40,(wP[i]||0)+1);wuR()},
 krit:()=>{wK=true;wP={};wB=0;wE=null;wNeu=false;wuR()},
 alt:i=>{const w=wL[i];if(!w)return;wP={...w.P};wB=w.b;wV=w.v;wK=w.k;wuLos()}};
/* Gedrückt halten zählt beim Bonus weiter */
let wH=0,wHn=0;const wHs=()=>{clearTimeout(wH);wH=0};
wuD.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-w=b]');wHn=0;if(!b)return;const f=()=>{wHn++;wBon(+b.dataset.i);wH=setTimeout(f,90)};wH=setTimeout(f,420)});
for(const x of['pointerup','pointercancel','pointerleave'])wuD.addEventListener(x,wHs);
wuD.addEventListener('contextmenu',e=>e.preventDefault());
wuD.addEventListener('click',e=>{if(e.target===wuD)return wuD.close();const b=e.target.closest('[data-w]');if(!b||b.disabled)return;if(wHn&&b.dataset.w==='b'){wHn=0;return}WUA[b.dataset.w](b.dataset.i)});
wuD.addEventListener('close',()=>{wHs();clearInterval(wT)});
wuB.onclick=()=>{WUA.neu();$('wsag').textContent='';wuD.showModal();wuD.querySelector('[data-w=los]').focus({preventScroll:true})};
Object.assign(A,{wuan:()=>{wAn=!wAn;try{localStorage.setItem('gi-wu',wAn?'1':'0')}catch{}render();toast(wAn?'Der Würfel ist wieder da':'Würfel ausgeblendet')}});
