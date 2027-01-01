/* Notizbuch der Gruppe: meta/n-<id> {nb:1,a:Art,t:Titel,x:Text,o:Ort,ks:kennengelernt in Session (Text, die erste Zahl zählt),h:Haltung 1 Freund 2 neutral 3 Feind,w:wichtig,z:Quest 1 erfüllt oder 2 gescheitert,k:Ausgang der Quest,img,th,s:Session,at,by}. Alle in der Runde lesen und schreiben.
   Private Notizen: meta/p-<id> {pn:Kennung des Schlüssels,v:verschlüsselt}. Den Schlüssel eines Charakters bekommt jedes Gerät, das die App
   als dieser Charakter öffnet, der Schlüssel der Spielleitung steht in ihrem Link. */
const NA={s:['Sessions','Neuer Eintrag','Was ist an dem Abend passiert?'],p:['NPCs','Neuer NPC','Wer ist das, und was wisst ihr über die Person?'],q:['Quests','Neue Quest','Worum geht es, und wer hat euch beauftragt?'],m:['Privat','Neue private Notiz','Nur für dich']};
let nv='s',NO=null,noOn=false;const NP=new Map,npOn=new Set;
P.person='M12 3a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM3 21c.5-5 4-7.500 9-7.500s8.500 2.500 9 7.500z';
try{const a=localStorage.getItem('gi-nv');if(NA[a])nv=a}catch{}
const nF=()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.');
const noLad=()=>{if(noOn||!db?.notiz)return;noOn=true;db.notiz((m,c)=>{if(m.size||!c){NO=m;draw()}},()=>{noOn=false;toast('Die Notizen lassen sich gerade nicht laden.')})};
const npLad=()=>{if(alsS||npOn.has(me)||!db?.privat)return;const w=me;npOn.add(w);db.privat(w,m=>{NP.set(w,m);draw()},()=>npOn.delete(w))};
const nGet=(a,i)=>a==='m'?NP.get(me)?.get(i):NO?.get(i);
/* Namen von NPCs, Quests und Gegenständen werden im Text antippbar */
let nlK=new Map,nlR=null,nlA=new Map,nlB=null;
const nlX=m=>[...m.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
/* Hinter dem Namen darf ein Genitiv stehen: „Stefans Schwert“, „Hans’ Hut“ */
const NLG="((?:['’]|&#39;)s?|s)?(?![\\p{L}\\p{N}])";
const nlNeu=()=>{const m=new Map,Z=nnZ();for(const[i,x]of NO||[])if(x.a!=='s'&&x.t.length>2)m.set(esc(x.t),['n',i]);
 for(const x of Z){const k=esc(x.n);if(x.n.length>(x.z[0]==='i'?3:2)&&!m.has(k))m.set(k,x.z)}
 nlK=m;nlA=nnK(Z);nlR=m.size?new RegExp(`(^|[^\\p{L}\\p{N}&;@])(${nlX(m)})${NLG}`,'gu'):null;nlB=nlA.size?new RegExp(`(^|[^\\p{L}\\p{N}])@(${nlX(nlA)})${NLG}`,'giu'):null};
const nTxt=(x,ich)=>{const k=(v,z,n,g='')=>z[1]===ich?v+n+g:`${v}<button class="nl" data-a="nlk" data-x="${z[0]}" data-i="${esc(z[1])}">${n}${g}</button>`,
  je=(h,f)=>h.split(/(<button class="nl".*?<\/button>|<[^>]+>)/).map(s=>s[0]==='<'?s:f(s)).join('');let h=blks(x||'');
 if(nlB)h=je(h,s=>s.replace(nlB,(_,v,n,g)=>k(v,nlA.get(n.toLowerCase()),n,g)));if(nlR)h=je(h,s=>s.replace(nlR,(_,v,n,g)=>k(v,nlK.get(n),n,g)));return h};
/* Suche über Titel, Ort, Text und Ausgang. Sie gilt für alle Bereiche und bleibt beim Wechseln stehen */
let nsOn=false;const nqL=()=>nsOn?slug($('nq').value).split('-').filter(Boolean):[],nTreff=(x,w)=>{const t=slug([x.t,x.o,x.x,x.k].filter(Boolean).join(' '));return w.every(z=>t.includes(z))};
const nZl=z=>z?.replace(/^(#+|--?|\|) ?/,'').replace(/\*\*/g,'').replace(/(^|[^\p{L}\p{N}])@(?=\p{L})/gu,'$1')||'';
/* Zeile unter dem Titel: sonst die erste, beim Suchen die mit dem Treffer */
const nVor=(x,q)=>{const w=nqL(),l=(q&&qz(x)&&x.k?[x.k,x.x]:q?[x.x,x.k]:[x.x]).filter(Boolean).join('\n').split('\n').filter(z=>z.trim());if(!w.length)return nZl(l[0]);if(w.every(z=>slug([x.t,x.o].filter(Boolean).join(' ')).includes(z)))return nZl(l[0]);
 const z=nZl(l.find(z=>w.every(y=>slug(z).includes(y)))||l.find(z=>w.some(y=>slug(z).includes(y)))||l[0]),i=z.toLowerCase().indexOf($('nq').value.trim().toLowerCase().split(/\s+/)[0]);return i>24?'… '+z.slice(z.lastIndexOf(' ',i-10)+1):z};
const nFuss=x=>`<p class="zul">${x.by?esc(x.by)+', ':''}${wann(x.at)}</p>`;
const nLeib=(i,x,priv)=>`<div class="rt">${!priv&&x.a==='p'&&nBil(x).some(p=>p?.img)?porH(x,1):''}${x.x?nTxt(x.x,i):'<p class="sub">Hier steht noch nichts.</p>'}${x.a==='p'&&x.ks?`<p class="zul">Session ${esc(x.ks)}, zuletzt ${x.by?esc(x.by)+', ':''}${wann(x.at)}</p>`:nFuss(x)}</div>`;
/* Stand einer Quest: Name, Farbklasse, Symbol, Überschrift */
const QS=[['Laufend','ql','<circle cx="12" cy="12" r="3" fill="currentColor"/>'],['Erfüllt','qe','<path d="M5 12.500l4.500 4.500L19 7.500"/>'],['Gescheitert','qg','<path d="M6 6l12 12M18 6L6 18"/>']];
const qz=x=>QS[x.z]?+x.z||0:0,qS=n=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${QS[n][2]}</svg>`;
function qKart(i,x){const k='n:'+i,o=open.has(k),n=qz(x),v=nVor(x,1);
 return`<section class="bag nk_ qk ${QS[n][1]}"${n||nqL().length?'':` data-n="${esc(i)}"`}><div class="qz"><button class="qb" data-a="qd" data-i="${esc(i)}" aria-label="${esc(x.t)}: ${QS[n][0]}, Stand ändern"><i>${qS(n)}</i></button><h3><button data-a="open" data-i="${esc(k)}" aria-expanded="${o}"><span>${esc(x.t)}${!o&&v?`<small class="one1">${esc(v)}</small>`:''}</span>${STI}</button></h3></div>${o?`${x.k?`<div class="qa"><b>${n?QS[n][0]:'Bisher'}</b><div>${nTxt(x.k,i)}</div></div>`:''}${nLeib(i,x)}<div class="kx"><button data-a="qd" data-i="${esc(i)}">${n?'Ausgang ändern':'Abschließen'}</button><button data-a="ned" data-i="${esc(i)}">Bearbeiten</button></div>`:''}</section>`}
/* NPCs: nach Session oder Alphabet. Die Wahl merkt sich das Gerät */
const NPS=[['s','Session'],['a','A–Z']],NHA=['','Freund','Neutral','Feind'];
let nps='s',npAuf=false,npZ=false,npW=false;try{const a=(localStorage.getItem('gi-np')||'').split(',');if(NPS.some(x=>x[0]===a[0]))nps=a[0];npAuf=a[1]==='1';npZ=a[2]==='1'}catch{}
const npMerk=()=>{try{localStorage.setItem('gi-np',nps+','+(npAuf?1:0)+','+(npZ?1:0))}catch{}};
const ksN=x=>+((x.ks||(x.s?SN(x.s):'')).match(/\d+/)||[0])[0],ksS=()=>(SN(S()).match(/\d+/)||[''])[0];
const STERN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z"/></svg>';
const TOTK='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2C6.800 2 3 5.600 3 10.300c0 2.900 1.400 5.200 3.600 6.600V20a1.500 1.500 0 0 0 1.500 1.500h1.300V19h1.600v2.500h2V19h1.600v2.500h1.300a1.500 1.500 0 0 0 1.500-1.500v-3.100c2.200-1.400 3.600-3.700 3.600-6.600C21 5.600 17.200 2 12 2zM8.400 9a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zm7.200 0a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM12 13.600l1.300 2.600h-2.600z"/></svg>';
const nHalt=(i,x)=>`${open.has('nh:'+i)?`<div class="nhz"><div role="group" aria-label="Haltung zur Gruppe">${[1,2,3].map(n=>`<button class="nh${n}" data-a="nha" data-i="${esc(i)}" data-x="${n}" aria-pressed="${x.h===n}">${NHA[n]}</button>`).join('')}</div></div>`:''}${open.has('nt:'+i)&&nPers(x.t).length>1?`<div class="nhz ntz"><p>Wer ist verstorben?</p><div role="group" aria-label="Wer ist verstorben?">${nPers(x.t).map((n,j)=>`<button data-a="ntp" data-i="${esc(i)}" data-x="${j}" aria-pressed="${nTot(x)[j]}">${TOTK}<span>${esc(n)}</span></button>`).join('')}</div></div>`:''}<div class="kx nkx"><button class="nhk nh${x.h||0}" data-a="nhz" data-i="${esc(i)}" aria-expanded="${open.has('nh:'+i)}"${x.h?` aria-label="Haltung: ${NHA[x.h]}"`:''}><i></i>${NHA[x.h]||'Haltung'}</button><button class="nwb ntb" data-a="ntot" data-i="${esc(i)}" aria-pressed="${nTot(x).some(Boolean)}"${nPers(x.t).length>1?` aria-expanded="${open.has('nt:'+i)}"`:''} aria-label="Verstorben" title="Verstorben">${TOTK}</button><button class="nwb" data-a="nwi" data-i="${esc(i)}" aria-pressed="${!!x.w}" aria-label="Wichtig" title="Wichtig">${STERN}</button><button class="stift" data-a="ned" data-i="${esc(i)}" aria-label="Bearbeiten" title="Bearbeiten">${PEN}</button></div>`;
/* Porträts: Jede Person im Namen bekommt einen runden Platz im gleichen Rahmen, ohne Bild mit Platzhalter.
   x.b: [{img,th}] in der Reihenfolge der Namen, x.b1: ein Bild für alle. Ältere Einträge haben img und th direkt */
const nPers=t=>{const l=(t||'').split(/\s*,\s*|\s+(?:und|mit|&)\s+/).filter(n=>n.trim()&&!/^(der|die|das|dem|den|des)\b/.test(n)).slice(0,5);return l.length?l:['']};
const nBil=x=>Array.isArray(x.b)?x.b:x.img?[{img:x.img,th:x.th}]:[],nPl=x=>x.b1?[x.t]:nPers(x.t);
/* Verstorben: x.tot ist 1 (alle im Eintrag) oder eine Liste von Namen. nTot gibt je Person wahr oder falsch, nTotW macht daraus wieder den kurzen Wert */
const nTot=x=>{const l=nPers(x.t),a=Array.isArray(x.tot)?x.tot.map(slug):null;return l.map(n=>a?a.includes(slug(n)):!!x.tot)},nTotW=(t,d)=>d.every(Boolean)?1:d.some(Boolean)?nPers(t).filter((n,i)=>d[i]):0;
/* Nach dem Umbenennen: gleich viele Personen behalten ihren Platz, sonst zählt der Name */
const nTotN=(x,t)=>{if(!x?.tot)return 0;const a=nPers(x.t),b=nPers(t),d=nTot(x);return nTotW(t,b.map((n,i)=>a.length===b.length?d[i]:a.some((m,j)=>d[j]&&slug(m)===slug(n))))};
const TK=()=>`<i class="ntk" role="img" aria-label="Verstorben:" title="Verstorben">${TOTK}</i>`;
const nTit=x=>{const d=x.a==='p'?nTot(x):[];if(!d.some(Boolean))return esc(x.t);if(d.every(Boolean))return TK()+esc(x.t);let r=x.t,h='';nPers(x.t).forEach((n,i)=>{const p=r.indexOf(n);if(!d[i]||p<0)return;h+=esc(r.slice(0,p))+`<span class="ntn">${TK()}${esc(n)}</span>`;r=r.slice(p+n.length)});return h+esc(r)};
const porE=(p,g,n,tot)=>{const k=p?.img?thumb(p):'';if(k&&g)big({...p,name:n});return`<i class="po${tot?' ptt':''}"><i class="pb${k?` th-${k}${g?' big-'+k:''}`:' poh'}"${g&&k?` role="img" aria-label="Bild: ${esc(n)}"`:''}>${k?'':ico('person')}</i></i>`};
const porH=(x,g)=>{const b=nBil(x),l=nPl(x),d=nTot(x);return`<i class="pgr p${l.length}${g?' pgg':''}"${g?'':' aria-hidden="true"'}>${l.map((n,i)=>porE(b[i],g,n||x.t,x.b1?d.every(Boolean):d[i])).join('')}</i>`};
/* Porträts im Fenster: je Name ein Platz, passt sich beim Tippen des Namens an */
const npbH=()=>{const t=$('nt')?.value??mode.t0,alle=nPers(t),l=mode.b1?[t]:alle;return`<div class="npl">${l.map((n,i)=>{const p=mode.pb[i];return`<div><i class="pgr p1">${porE(p,0,n)}</i><span><b class="one1">${esc(n||'Porträt')}</b><span class="npk"><label class="btn">${p?.img?'Anderes Bild':'Bild wählen'}<input type="file" accept="image/*" data-npb="${i}"></label>${p?.img?`<button data-a="npx" data-i="${i}" aria-label="Bild entfernen${n?': '+esc(n):''}">Entfernen</button>`:''}</span></span></div>`}).join('')}</div>${alle.length>1?`<label class="np1"><input type="checkbox" id="nb1"${mode.b1?' checked':''}> Ein gemeinsames Bild für alle</label>`:''}`};
const npbN=()=>{const e=$('npb');if(e)e.innerHTML=npbH()};
const npbP=t=>{const n=mode.b1?1:nPers(t).length,l=mode.pb.slice(0,n);for(const p of l)if(p?.big)window.GI?.bildNeu?.(p.img,p.big);return{b:l.some(p=>p?.img)?Array.from(l,p=>p?.img?{img:p.img,th:p.th}:{}):[],b1:mode.b1?1:0,img:'',th:''}};
/* Gruppen: [Schlüssel, Überschrift, Einträge]. Innerhalb stehen Wichtige oben, dann die Reihenfolge des Kennenlernens */
function npG(l){const m=new Map;for(const e of l){const k=ksN(e[1]);m.has(k)||m.set(k,[]);m.get(k).push(e)}
 const K=[...m.keys()].sort((a,b)=>!a-!b||(npAuf?a-b:b-a));for(const x of m.values())x.sort((a,b)=>!!b[1].w-!!a[1].w||(a[1].c||0)-(b[1].c||0));
 return K.map(k=>[k,k?'Session '+k:'Ohne Session',m.get(k)])}
/* Die erste Gruppe ist offen, die übrigen zu. „Offen“ merkt sich hier also die Abweichung davon */
const npO=(k,n)=>open.has('ng:'+nps+k)!==(n===0);
function npL(l,su){if(npW)l=l.filter(([,x])=>x.w);if(nps==='a')l.sort((a,b)=>(npZ?-1:1)*a[1].t.localeCompare(b[1].t,'de'));if(nps==='a')return l.map(([i,x])=>nKart(i,x)).join('');
 return npG(l).map(([k,t,L],n)=>{const o=su||npO(k,n);return`<section class="ng"><h4>${su?`<span>${t} <small>${L.length}</small></span>`:`<button data-a="open" data-i="ng:${nps}${k}" aria-expanded="${o}"><span>${t} <small>${L.length}</small></span>${STI}</button>`}</h4>${o?L.map(([i,x])=>nKart(i,x)).join(''):''}</section>`}).join('')}
function nKart(i,x){if(nv==='q')return qKart(i,x);const priv=nv==='m',k='n:'+i,o=open.has(k),v=nVor(x),su=nqL().length;
 return`<section class="bag nk_${x.a==='p'?` np nh${x.h||0}${x.a==='p'&&nTot(x).every(Boolean)?' tot':''}`:''}"${su||x.a==='p'?'':` data-n="${esc(i)}"`}><h3><button data-a="open" data-i="${esc(k)}" aria-expanded="${o}">${x.a==='p'?porH(x):''}<span>${nTit(x)}${x.a==='p'&&x.o?`<small>${esc(x.o)}</small>`:''}${(x.a!=='p'||!x.o||su&&!nTreff({t:x.t,o:x.o},nqL()))&&!o&&v?`<small class="one1">${esc(v)}</small>`:''}</span>${x.a==='p'&&x.w?`<i class="nws" title="Wichtig">${STERN}</i>`:''}${STI}</button></h3>${o?nLeib(i,x,priv)+(x.a==='p'&&!priv?nHalt(i,x):`<div class="kx"><button data-a="ned" data-i="${esc(i)}">Bearbeiten</button>${priv?`<button class="go" data-a="nteil" data-i="${esc(i)}">Mit der Gruppe teilen</button>`:''}</div>`):''}</section>`}
/* Die Reiter stehen über der Suche, damit sie beim Öffnen nicht verrutschen */
const notR=()=>`<div class="one"><div class="sort nt" role="group" aria-label="Notizen">${Object.entries(NA).map(([k,[n]])=>`<button data-a="nv" data-i="${k}" aria-pressed="${nv===k}">${n}</button>`).join('')}</div></div>`;
/* NPCs ordnen und filtern, Blatt von unten wie im Inventar */
const DREH='<svg class="dreh" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/></svg>';
function npAns(){const z=(a,n,l,an)=>`<p class="sub" id="an-${a}">${n}</p><div class="sort" role="group" aria-labelledby="an-${a}">${l.map(([k,t])=>`<button data-a="${a}" data-i="${k}" aria-pressed="${an===k}">${t}</button>`).join('')}</div>`;show('Ansicht',`<div class="ans">${z('nps','Ordnen',[['s',(npAuf?'Älteste':'Neueste')+' zuerst'+(nps==='s'?DREH:'')],['a',(npZ?'Z–A':'A–Z')+(nps==='a'?DREH:'')]],nps)}<p class="sub">Noch einmal tippen dreht die Reihenfolge um.</p>${[...NO||[]].some(([,x])=>x.a==='p'&&x.w)?z('nwf','Zeigen',[['','Alle'],['1','Nur wichtige']],npW?'1':''):''}</div>`,{k:'nans'})}
function notH(){noLad();nlNeu();const priv=nv==='m',ende=h=>`<div class="one reg notz">${h}</div>`;
 if(!db?.notiz)return ende('<p class="empty">Notizen gibt es nur in der Web-Fassung.</p>');
 if(priv){if(!me||me!=='dm'&&!get('chars/'+me))return ende('<p class="empty">Sag der App zuerst, wer du bist.</p><button class="go" data-a="werd">Charakter wählen</button>');
  if(me==='dm'&&!GI.dm)return ende('<p class="empty">Private Notizen der Spielleitung gibt es nur mit dem Link der Spielleitung.</p>');if(alsS)return ende(`<p class="empty">Hier stehen die privaten Notizen von ${esc(nm(me))}. Die kann nur der Spieler selbst lesen.</p>`);npLad()}
 const M=priv?NP.get(me):NO;if(!M)return ende('<p class="empty">Notizen werden geladen …</p>');
 const eigN=me&&!alsS&&(me!=='dm'||GI.dm)&&(me==='dm'||get('chars/'+me)),alle=(NO?.size||0)+(eigN&&NP.get(me)?.size||0);if(!alle)nsOn=false;const w=nqL();if(w.length&&eigN)npLad();
 const auch=!w.length?[]:Object.keys(NA).filter(k=>k!==nv&&(k!=='m'||eigN)).map(k=>[k,[...(k==='m'?NP.get(me)||[]:NO||[])].filter(([,x])=>(k==='m'||x.a===k)&&nTreff(x,w)).length]).filter(x=>x[1]);
 const l=[...M].filter(([,x])=>(priv||x.a===nv)&&nTreff(x,w)),np=nv==='p';nSort(l);if(np&&npW&&!l.some(([,x])=>x.w)&&!w.length)npW=false;const zieh=!w.length&&!np&&l.filter(([,x])=>nv!=='q'||!qz(x)).length>1;
 const leer={s:'Noch kein Eintrag. Haltet hier fest, was an euren Abenden passiert.',p:'Noch niemand eingetragen. Sammelt hier, wen ihr trefft.',q:'Noch keine Quest eingetragen.',m:'Noch keine private Notiz.'}[nv];
 const hin=[priv?me==='dm'?'Nur du kannst das lesen, auch die Spieler nicht.':`Das sieht nur, wer die App mit dem Link von ${esc(nm(me))} öffnet, auf jedem Gerät.`:'',zieh&&tipps()?`${nv==='q'?'Laufende Quests':'Einträge'} gedrückt halten und ziehen, um sie zu sortieren.`:''].filter(Boolean).join(' ');
 return ende(`${hin?`<p class="sub ntp">${hin}</p>`:''}<div class="nzl"${w.length?' hidden':''}><button class="addl" data-a="ned" data-i="">${PLUS}${NA[nv][1]}</button>${alle?`<button class="ikb" data-a="nsu" aria-pressed="${nsOn}" aria-label="Notizen durchsuchen" title="Notizen durchsuchen">${LUPE}</button>`:''}${np&&l.length?`<button class="ikb${npW?' gef':''}" data-a="nans" aria-label="Ansicht ändern" title="Ansicht">${REGL}</button>`:''}</div>${np?npL(l,w.length)||(l.length?'<p class="empty">Kein wichtiger NPC dabei.</p>':`<p class="empty">${w.length?'In „NPCs“ nichts gefunden.':leer}</p>`):l.map(([i,x],n)=>(nv==='q'&&(!n||qz(l[n-1][1])!==qz(x))?`<h4 class="qh ${QS[qz(x)][1]}">${QS[qz(x)][0]} (${l.filter(y=>qz(y[1])===qz(x)).length})</h4>`:'')+nKart(i,x)).join('')||`<p class="empty">${w.length?`In „${NA[nv][0]}“ nichts gefunden.`:leer}</p>`}${auch.length?`<div class="nauch"><h4>Auch gefunden in</h4><div>${auch.map(([k,n])=>`<button data-a="nv" data-i="${k}">${NA[k][0]} (${n})</button>`).join('')}</div></div>`:''}`)}
$('nq').addEventListener('input',()=>render());$('nq').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
/* Eigene Reihenfolge: r am Eintrag, größer steht weiter oben. Ohne r zählt, wann er entstand, Neues kommt also nach oben.
   NPCs stehen nach dem Alphabet, bis jemand zum ersten Mal sortiert */
const nR=x=>x.r??x.c??0,nSort=l=>{const eig=l.some(([,x])=>x.r!=null);l.sort(nv==='p'?(a,b)=>a[1].t.localeCompare(b[1].t,'de'):(a,b)=>(nv==='q'?qz(a[1])-qz(b[1]):nv==='s'&&!eig?(b[1].s||0)-(a[1].s||0):0)||nR(b[1])-nR(a[1])||(b[1].c||0)-(a[1].c||0))};
const nOrd=(a,w,l)=>{const M=a==='m'?NP.get(w):NO;l=l.filter(([i])=>M?.has(i));for(const[i,r]of l){const x={...M.get(i)};if(r==null)delete x.r;else x.r=r;M.set(i,x)}render();(a==='m'?Promise.all(l.map(([i])=>db.privatSet(w,i,M.get(i)))):db.notizOrd(l)).catch(nF)};
/* ids: neue Reihenfolge, i: der bewegte Eintrag. Meist reicht es, nur ihn zu ändern, sonst wird einmal alles durchnummeriert */
function nLeg(ids,i){const a=nv,w=me,M=a==='m'?NP.get(w):NO;ids=ids.filter(j=>M.has(j));const n=ids.indexOf(i),R=ids.map(j=>nR(M.get(j)));if(n<0)return render();
 const fest=[...M].some(([,x])=>(a==='m'||x.a===a)&&x.r!=null),o=R[n-1],u=R[n+1],r=o==null?u+1000:u==null?o-1000:(o+u)/2,rest=R.filter((_,j)=>j!==n);
 const ok=(fest||a==='q'||a==='m')&&rest.every((x,j)=>!j||rest[j-1]>x)&&(o==null||r<o)&&(u==null||r>u),t=Date.now(),l=ok?[[i,r]]:ids.map((j,k)=>[j,t-k*1000]),alt=l.map(([j])=>[j,M.get(j).r]);
 nOrd(a,w,l);toast('Verschoben',()=>{nOrd(a,w,alt);toast('Rückgängig gemacht')})}
/* Ziehen: gedrückt halten hebt die Karte an, die anderen rücken zur Seite. Die berührte Karte bleibt bis zum Loslassen an ihrem Platz in der Seite, sonst verliert iOS die Berührung */
let nz=null;
/* s = Karte, k = Griff, ohne = hier nicht, wenn = gerade erlaubt, leg = neue Reihenfolge übernehmen */
const NZ=[{s:'.nk_[data-n]',k:'.nk_[data-n] h3',ohne:'.qb',wenn:()=>area==='not',leg:nLeg},{s:'.gr[data-n]',k:'.gr[data-n]',ohne:'.eye',wenn:()=>!alsS,leg:chLeg}];
const nzAn=(e,x,y,o)=>{const t=e.target;if(!ready||dlg.open||!t.closest)return null;const z=NZ.find(z=>t.closest(z.k));if(!z||t.closest(z.ohne)||!z.wenn()||document.querySelectorAll(z.s).length<2)return null;return{z,el:t.closest(z.s),x,y,cx:x,cy:y,...o}};
function nzHeb(){const d=nz;clearTimeout(d.t0);d.el.classList.remove('press');const v=d.el.getBoundingClientRect();d.griff=d.y-v.top;d.gx=d.x-v.left;document.body.classList.add('nzz');rBy(0,d.el.getBoundingClientRect().top-v.top);d.on=1;
 d.l=[...document.querySelectorAll(d.z.s)];d.von=d.zu=d.l.indexOf(d.el);d.m=d.l.map(e=>{const r=e.getBoundingClientRect();return[r.top+rY(),r.height,r.left,r.width]});d.netz=d.m.some(m=>m[2]!==d.m[0][2]);d.h=d.m[1][0]-d.m[0][0]-d.m[0][1]+d.m[d.von][1];d.el.classList.add('hebt');$('toast').hidden=true;nzZieh();d.raf=requestAnimationFrame(nzAuto)}
function nzZieh(){const d=nz,[t,h,li]=d.m[d.von],e=d.m.length-1,ob=Math.max(d.m[0][0]-20,Math.min(d.m[e][0]+d.m[e][1]-h+20,d.cy-d.griff+rY())),x=d.netz?d.cx-d.gx-li:0;d.el.style.transform=`translate(${x}px,${ob-t}px)`;
 let z=d.von;if(d.netz){let b=1e9;d.m.forEach((m,j)=>{const w=Math.hypot(m[0]-ob,m[2]-li-x);if(w<b){b=w;z=j}})}else d.m.forEach(([a,b],j)=>{const m=a+b/2;if(j>d.von&&ob+h>m)z=Math.max(z,j);if(j<d.von&&ob<m)z=Math.min(z,j)});if(z===d.zu)return;d.zu=z;
 d.l.forEach((x,j)=>{if(j===d.von)return;const r=j>d.von&&j<=z?-1:j<d.von&&j>=z?1:0;x.style.transform=!r?'':d.netz?`translate(${d.m[j+r][2]-d.m[j][2]}px,${d.m[j+r][0]-d.m[j][0]}px)`:`translateY(${r*d.h}px)`})}
function nzAuto(n){const d=nz;if(!d?.on)return;const dt=Math.min(50,n-(d.tl||n)),u=$('fuss').getBoundingClientRect().top,o=70,y=d.cy;d.tl=n;const s=y<o?-(o-y)/o:y>u-o?Math.min(1,(y-u+o)/o):0;
 if(s){d.sy=(d.sy||0)+s*600*dt/1000;const k=Math.trunc(d.sy);if(k){d.sy-=k;rBy(0,k);nzZieh()}}d.raf=requestAnimationFrame(nzAuto)}
function nzEnde(ab){const d=nz;nz=null;if(!d)return;clearTimeout(d.t0);cancelAnimationFrame(d.raf);d.el.classList.remove('press');if(!d.on)return;quiet=0;noClick=true;setTimeout(()=>noClick=false,80);
 const y=d.el.getBoundingClientRect().top;document.body.classList.remove('nzz');d.el.classList.remove('hebt');for(const e of d.l)e.style.transform='';const i=d.el.dataset.n;
 if(ab||d.von===d.zu)render();else{const ids=d.l.map(e=>e.dataset.n);ids.splice(d.zu,0,ids.splice(d.von,1)[0]);d.z.leg(ids,i)}
 const e=document.querySelector(`${d.z.s.slice(0,-1)}="${CSS.escape(i)}"]`);if(e)rBy(0,e.getBoundingClientRect().top-y)}
document.addEventListener('touchstart',e=>{if(e.touches.length>1)return nzEnde(true);nzEnde(true);const t=e.touches[0],d=nzAn(e,t.clientX,t.clientY,{touch:1});if(!d)return;nz=d;d.el.classList.add('press');d.t0=setTimeout(()=>{if(nz===d)nzHeb()},HOLD)},{passive:true});
document.addEventListener('touchmove',e=>{if(!nz?.touch)return;const t=e.touches[0];if(!nz.on){if(Math.hypot(t.clientX-nz.x,t.clientY-nz.y)>9)nzEnde(true);return}if(e.cancelable)e.preventDefault();nz.cx=t.clientX;nz.cy=t.clientY;nzZieh()},{passive:false});
document.addEventListener('touchend',e=>{if(!nz?.touch)return;if(nz.on&&e.cancelable)e.preventDefault();nzEnde()},{passive:false});
document.addEventListener('touchcancel',()=>{if(nz?.touch)nzEnde(true)});
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&!e.button)nz=nzAn(e,e.clientX,e.clientY,{p:e.pointerId})});
document.addEventListener('pointermove',e=>{if(!nz||nz.touch||e.pointerId!==nz.p)return;nz.cx=e.clientX;nz.cy=e.clientY;if(nz.on)nzZieh();else if(Math.hypot(e.clientX-nz.x,e.clientY-nz.y)>=7)nzHeb()});
for(const x of['pointerup','pointercancel'])document.addEventListener(x,e=>{if(nz&&!nz.touch&&e.pointerId===nz.p)nzEnde(x!=='pointerup')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')nzEnde(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)nzEnde(true)});
/* Entwurf: Getipptes bleibt auf dem Gerät, falls die App mittendrin neu startet. Wer das Fenster schließt, bricht ab und verwirft es */
const nEk=()=>LS('gi-ne')+':'+(mode.a==='m'?me:'')+mode.a+(mode.i||''),nFeld=()=>({t:$('nt')?.value,x:$('nx').value,o:$('no')?.value,ks:$('nk')?.value});
dc.addEventListener('input',()=>{if(mode?.k==='note')try{localStorage.setItem(nEk(),JSON.stringify({...nFeld(),at:mode.at}))}catch{}});
const nWeg=k=>{try{localStorage.removeItem(k)}catch{}};
dlg.addEventListener('close',()=>{if(dlg.open||mode?.k!=='note'||mode.fertig)return;const m=mode,k=nEk(),f=nFeld(),o=m.start,neu=m.pbn||Object.keys(f).some(x=>(f[x]??'')!==(o[x]??''));nWeg(k);if(!neu)return;
 setTimeout(()=>toast('Nicht gespeichert',()=>{nv=m.a;try{localStorage.setItem(k,JSON.stringify({...f,at:m.at}))}catch{}nEdit(m.i);if(m.pb&&mode?.k==='note'){mode.pb=m.pb;mode.b1=m.b1;mode.pbn=m.pbn;npbN()}if(mode?.k==='note')A.nsave()},'Doch speichern'),50)},true);
function nEdit(i){const a=nv,alt=i?nGet(a,i):null;if(i&&!alt)return;const m={k:'note',a,i,at:alt?.at||0};let x=alt||{t:a==='s'?SN(S()):'',ks:a==='p'?ksS():''},e=null;mode=m;try{e=JSON.parse(localStorage.getItem(nEk())||'null')}catch{}if(e&&e.at===m.at)x={...x,...e};else e=null;
 if(a==='p'){m.pb=nBil(x).map(p=>({...p}));m.b1=!!x.b1;m.t0=x.t}
 show(i?'Bearbeiten':NA[a][1],`${a==='p'?`<div id="npb"></div>`:''}<label class="f">${a==='p'?'Name':'Titel'}<input id="nt" maxlength="100" value="${esc(x.t)}"></label>${a==='p'?`<label class="f">Ort oder Rolle<input id="no" maxlength="100" placeholder="Zum Beispiel Händler in Vallaki" value="${esc(x.o)}"></label><label class="f">Kennengelernt in Session<input id="nk" maxlength="40" autocomplete="off" placeholder="Zum Beispiel 12" value="${esc(x.ks??(ksN(x)||''))}"></label>`:''}<div class="f">${nnZl('nx','Text')}<textarea id="nx" class="gross" maxlength="30000" placeholder="${NA[a][2]}">${esc(x.x)}</textarea></div><button class="go" data-a="nsave">Speichern</button>${i?'<button class="bad" data-a="ndel">Löschen</button>':''}`,m);const r=alt||{t:a==='s'?SN(S()):'',ks:a==='p'?ksS():''};m.start={t:r.t,x:r.x,o:a==='p'?r.o:undefined,ks:a==='p'?r.ks??String(ksN(r)||''):undefined};if(e)toast('Dein angefangener Text ist noch da.');npbN()}
/* Haltung und Stern ändern nur ihr Feld und nicht den Zeitstempel, damit niemand beim Schreiben gestört wird */
const nMark=(i,p)=>{NO.set(i,{...NO.get(i),...p});render();db.notizMark(i,p).catch(nF)};
const nSet=(a,i,d)=>(a==='m'?db.privatSet(me,i,d):db.notizSet(i,d)).catch(nF);
Object.assign(A,{
 nv:d=>{nv=d.i;try{localStorage.setItem('gi-nv',nv)}catch{}render();rTo(0,0)},
 nsu:()=>{nsOn=!nsOn;$('nq').value='';render();if(nsOn)$('nq').focus()},
 nans:()=>npAns(),
 nps:d=>{if(d.i!==nps)nps=d.i;else if(nps==='s')npAuf=!npAuf;else npZ=!npZ;npMerk();render();npAns()},
 nha:d=>{const x=NO?.get(d.i);if(!x)return;const h=x.h===+d.x?0:+d.x;open.delete('nh:'+d.i);nMark(d.i,{h})},
 nhz:d=>{const k='nh:'+d.i;open.has(k)?open.delete(k):open.add(k);render()},
 ntot:d=>{const x=NO?.get(d.i),k='nt:'+d.i;if(!x)return;if(nPers(x.t).length<2)return nMark(d.i,{tot:x.tot?0:1});open.has(k)?open.delete(k):open.add(k);render()},
 ntp:d=>{const x=NO?.get(d.i);if(!x)return;const l=nTot(x);if(+d.x>=l.length)return;l[+d.x]=!l[+d.x];nMark(d.i,{tot:nTotW(x.t,l)})},
 nwi:d=>{const x=NO?.get(d.i);if(x)nMark(d.i,{w:x.w?0:1})},
 nwf:d=>{npW=!!d.i;render();npAns()},
 ned:d=>nEdit(d.i),
 nsave:()=>{const{a,i,at}=mode,f=nFeld(),t=f.t.trim(),alt=i?nGet(a,i):null;if(!t)return toast(a==='p'?'Trag einen Namen ein.':'Gib der Notiz einen Titel.');if(i&&alt&&alt.at!==at)return toast('Jemand hat das gerade geändert. Kopiere deinen Text und öffne die Notiz neu.');
  const k=nEk(),n=i||uid(),akt=a==='p'&&NO?.get(i),d={c:Date.now(),s:S(),...alt,...(akt?.h!=null?{h:akt.h}:{}),...(akt?.w!=null?{w:akt.w}:{}),...(akt?.tot!=null?{tot:nTotN(akt,t)}:{}),a,t,x:f.x.trim(),...(a==='p'?{o:f.o.trim(),ks:f.ks.trim(),...npbP(t)}:{}),at:Date.now(),by:by()};mode.fertig=1;nWeg(k);dlg.close();open.add('n:'+n);nSet(a,n,d);
  toast('Gespeichert',()=>{nSet(a,n,alt);toast('Rückgängig gemacht')})},
 ndel:()=>{const{a,i}=mode,alt=nGet(a,i);mode.fertig=1;nWeg(nEk());dlg.close();if(!alt)return;nSet(a,i,null);toast(`„${alt.t}“ gelöscht`,()=>{nSet(a,i,alt);toast('Rückgängig gemacht')})},
 qd:d=>{const x=NO?.get(d.i);if(!x)return;show(x.t,`<div class="qw" role="group" aria-label="Stand der Quest">${[0,1,2].map(n=>`<button data-a="qw" data-i="${n}" class="${QS[n][1]}" aria-pressed="${n===qz(x)}"><i>${qS(n)}</i>${QS[n][0]}</button>`).join('')}</div><div class="f">${nnZl('qk','Wie ist es gelaufen?')}<textarea id="qk" maxlength="3000" placeholder="Zum Beispiel, warum es geklappt hat oder nicht">${esc(x.k)}</textarea></div><button class="go" data-a="qs">Speichern</button>`,{k:'quest',i:d.i,z:qz(x),at:x.at})},
 qw:d=>{mode.z=+d.i;for(const b of dc.querySelectorAll('.qw button'))b.setAttribute('aria-pressed',b.dataset.i===d.i)},
 qs:()=>{const{i,z,at}=mode,x=NO.get(i),k=$('qk').value.trim();if(!x)return dlg.close();if(x.at!==at)return toast('Jemand hat das gerade geändert. Kopiere deinen Text und öffne die Quest neu.');
  dlg.close();if(z===qz(x)&&k===(x.k||''))return;nSet('q',i,{...x,z,k,at:Date.now(),by:by()});toast(z===qz(x)?'Gespeichert':`„${x.t}“: ${QS[z][0]}`,()=>{nSet('q',i,x);toast('Rückgängig gemacht')})},
 nteil:d=>show('Mit der Gruppe teilen',`<p>Danach können alle die Notiz lesen und bearbeiten, auch die Spielleitung. Wo soll sie stehen?</p><div class="wsl">${['s','p','q'].map(k=>`<button data-a="nteils" data-x="${k}">${NA[k][0]}</button>`).join('')}</div>`,{k:'nteil',i:d.i}),
 nteils:d=>{const{i}=mode,x=NP.get(me)?.get(i),w=me;dlg.close();if(!x)return;const n=uid(),y={...x,a:d.x,s:S(),at:Date.now(),by:by()};db.privatTeil(w,i,n,y).catch(nF);nv=d.x;open.add('n:'+n);render();toast(`Geteilt unter „${NA[d.x][0]}“`,()=>{Promise.all([db.privatSet(w,i,x),db.notizSet(n,null)]).catch(nF);toast('Wieder nur für dich')})},
 npx:d=>{mode.pbn=1;mode.pb[+d.i]={};npbN()},
 nlk:d=>{if(d.x==='i'){const x=get('items/'+d.i);if(x)show(x.name,`<div class="det">${big(x)}${x.desc?`<div class="dt"><div class="bkt">${kaH(x.desc)}</div></div>`:`<p class="sub">${TY[x.type]}, noch ohne Beschreibung</p>`}</div>`,{k:'nlk'});return}const x=NO?.get(d.i);if(x)show(x.t,`${x.o?`<p class="sub">${esc(x.o)}</p>`:''}${x.a==='q'?`<div class="qa ${QS[qz(x)][1]}"><b>${QS[qz(x)][0]}</b>${x.k?`<div>${nTxt(x.k,d.i)}</div>`:''}</div>`:''}${nLeib(d.i,x)}`,{k:'nlk'})}
});
dc.addEventListener('input',e=>{if(e.target.id==='nt'&&mode?.pb)npbN()});
dc.addEventListener('change',async e=>{if(e.target.id==='nb1'&&mode?.pb){mode.pbn=1;mode.b1=e.target.checked;return npbN()}const i=e.target.dataset?.npb;if(i==null)return;const f=e.target.files[0],m=mode;if(!f)return;let k;try{k=await ladB(f)}catch{return toast('Dieses Bild lässt sich nicht öffnen.')}finally{e.target.value=''}
 const g=await zus(k,2);if(!g||mode!==m)return;m.pbn=1;m.pb[+i]={img:'b-'+uid(),th:packB(g(96),5000),big:packB(g(300),47000)};npbN()});
