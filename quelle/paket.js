/* Zusatzpakete: Inhalte aus eigenen Büchern, die nur in der Datenbank der Gruppe liegen und nie in diesem Verzeichnis.
   meta/pak-<Kürzel> = {pak:1,n:Name,r:''|'24',t:JSON}, JSON = {u:{<Klasse>:{<Unterklasse>:{m:[{n,s,t,p}],z,x,r,zw}}},z:[Zauber wie in zauber.json, dazu p],
     g:[[Regelkapitel,Platz (null = vorhandenes Kapitel),[[Titel,Seite,nach welchem Eintrag,Text],…]],…]],
     h:[Hintergründe {n,t,p,k:[andere Namen]}], t:[Talente {n,t,p}],
     v:[{v:Volk,n,k:[Erkennung],x:[ersetzte Merkmale],ab:Attributsboni,bew,m:[{n,t,p}]}]}
     p Seite, z immer vorbereitete Zauber je Stufe, x erweiterte Zauberliste, zw Zauberliste einer Klasse mit einem Drittel Zauberstufe,
     r Anwendungen: [Schlüssel, Name, ab Stufe, Anzahl ('wei' = Modifikator, [[Stufe,Anzahl],…]), auch nach kurzer Rast]
   Der Schalter steht je Kampagne in meta/kampagnen unter pk:{<Kürzel>:1|0}. Fehlt er, wird nichts geladen. Steht er auf 0, bleibt das Paket geladen,
   damit nichts von den Bögen verschwindet, aber niemand kann etwas daraus neu wählen. */
const PAK={};let PKL=null,pkJ='';
const pkF=()=>{if(KL)return KL[kId()]?.pk||{};try{return JSON.parse(localStorage.getItem(LS('gi-pk'))||'{}')||{}}catch{return{}}},pkO=k=>!!pkF()[k],pkN=k=>PAK[k]?.d?.n||'';
const pakL=()=>{if(!db?.pak)return;for(const i of Object.keys(pkF()))if(!PAK[i]){const P=PAK[i]={d:null};P.w=new Promise(f=>db.pak(i,(d,c)=>{if(!d&&c)return;const alt=P.d;P.d=d;f();if(alt?.t!==d?.t&&area==='reg'&&rgM)draw();if(!DAT||alt?.t===d?.t)return;if(alt){DAT=null;datLad()}else if(pakM())draw()},()=>{delete PAK[i];f()}))}};
/* Kurz warten, damit Merkmale und Zauber nicht erst nachträglich auftauchen */
const pakW=()=>{pakL();return Promise.race([Promise.all(Object.values(PAK).map(P=>P.w)),new Promise(f=>setTimeout(f,1500))])};
const pakM=()=>{let neu=false;if(DAT)for(const[i,{d}]of Object.entries(PAK)){if(!d||DAT['pk_'+i]||(d.r||'')!==(R24()?'24':''))continue;let T;try{T=JSON.parse(d.t)}catch{continue}
  const q=x=>({...x,t:`${x.t}\n\nMehr dazu: ${d.n}, Seite ${x.p}`});neu=DAT['pk_'+i]=true;
  for(const[k,U]of Object.entries(T.u||{}))for(const[n,x]of Object.entries(U))if(DAT.m[k]&&!DAT.m[k].u[n])DAT.m[k].u[n]={...x,m:x.m.map(q),pk:i};
  for(const x of T.v||[]){const b=DAT.v.find(y=>y.n===x.v);if(b&&!b.u?.some(y=>y.n===x.n))(b.u||=[]).push({...x,m:x.m.map(q),pk:i})}
  for(const[a,l]of[['h',T.h],['t',T.t]])for(const x of l||[])if(!(DAT[a]||=[]).some(y=>y.n===x.n))DAT[a].push({...q(x),pk:i});
  DAT.z.push(...(T.z||[]).filter(z=>!DAT.z.some(y=>y.id===z.id)).map(z=>({...z,pk:i})))}return neu};
/* Offizielle Regeln um die Regeln der eingeschalteten Pakete ergänzen */
let pkRK=null,pkRj='';
const pakO=K=>{if(!K)return K;const an=Object.entries(PAK).filter(([i,{d}])=>d&&pkO(i)&&(d.r||'')===(R24()?'24':'')),j=R24()+an.map(([i,{d}])=>i+d.t.length+d.t.slice(-40)).join();if(pkRK&&pkRj===j&&pkRK.v===K)return pkRK;
  const L=K.map(k=>[k[0],k[1],[...k[2]]]);for(const[,{d}]of an){let G;try{G=JSON.parse(d.t).g||[]}catch{continue}
    for(const[k,pos,l]of G){let c=L.find(x=>x[0]===k);if(!c)L.splice(pos??L.length,0,c=[k,0,[]]);for(const[n,p,nach,t]of l){const x=ofX([n,d.n,`${t}\nMehr dazu: ${d.n}, Seite ${p}`]),i=nach===''?0:nach?c[2].findLastIndex(y=>y[0]===nach)+1:0;c[2].splice(nach===''?0:i||c[2].length,0,x)}}}
  L.v=K;L.n=an.map(([,{d}])=>d.n);pkRj=j;return pkRK=L};
/* Nach jeder Änderung der Kampagnenliste: hat sich ein Schalter bewegt? */
const pakE=()=>{const j=JSON.stringify(pkF());if(j===pkJ)return false;pkJ=j;try{localStorage.setItem(LS('gi-pk'),j)}catch{}pakL();pakM();return true};
/* Selbst eingetragene Namen wie „Licht“ gehören zur „Domäne des Lichts“, wenn es nur eine solche gibt */
const pakG=(u,n)=>{const w=slug(n).split('-').pop();if(w.length<4)return n;const l=Object.keys(u).filter(k=>u[k].pk&&new RegExp(`(^|-)${w}(e?s|e?n)?$`).test(slug(k)));return l.length===1?l[0]:n};
/* Ausgeschaltet: nur noch, was dieser Charakter schon benutzt */
const pakZ=z=>!z.pk||pkO(z.pk)||(d=>!!(d.zb?.[z.id]||d.zi?.[z.id]||domR(d).has(z.id)))(bog());
/* Anwendungen der Unterklasse: Schlüssel, Name, Anzahl, kurze Rast */
const pakR=d=>{const s=d.st||1,n=M=>M==='2s+int'?2*s+ma(d,'int'):typeof M==='string'?Math.max(1,ma(d,M)):Array.isArray(M)?M.filter(x=>x[0]<=s).pop()?.[1]||0:M;return(uk(d)?.r||[]).filter(r=>s>=r[2]&&!(d.res||[]).some(x=>slug(x.n).includes(slug(r[1])))).map(([k,na,,M,kurz])=>['u-'+k,na,n(M),kurz])};
/* Zauberplätze für Klassen mit einem Drittel Zauberstufe, Stufe 1 bis 20 */
const DRI=s=>s<3?[]:[[2],[3],[3],[3],[4,2],[4,2],[4,2],[4,3],[4,3],[4,3],[4,3,2],[4,3,2],[4,3,2],[4,3,3],[4,3,3],[4,3,3],[4,3,3,1],[4,3,3,1]][s-3];
const plT=(d,s=d.st||1)=>uk(d)?.zw?DRI(s):DAT?.k[d.kl]?.[s-1]?.p||[];
const zaA=d=>kla(d)[3]||d.zat||(uk(d)?.zw&&(d.st||1)>2?'int':'');
const UKX={'Der Unhold':['brennende-haende','befehl','blindheit-taubheit','sengender-strahl','feuerball','stinkende-wolke','feuerschild','feuerwand','flammenschlag','weihen']},ukX=d=>uk(d)?.x||UKX[ukG(d.kl,d.ukl)]||[];
/* Fenster „Aussehen und Regeln“: nur, wenn die Gruppe Pakete hat */
const pakB=()=>PKL?.length?`<h3>Bücher</h3><p class="sub">Inhalte aus deinen eigenen Büchern. Nur deine Gruppe sieht sie.</p>${PKL.map(p=>{const an=pkO(p.i),geht=(p.r||'')===(R24()?'24':'');return`<label class="ck buch"><input type="checkbox" data-a="pak" data-i="${esc(p.i)}"${an?' checked':''}${geht?'':' disabled'}><span>${esc(p.n)}<small>${geht?esc(p.x):`Gilt nur mit den Regeln von ${p.r?2024:2014}`}</small></span></label>`}).join('')}<p class="sub">Ausgeschaltet kann niemand mehr etwas daraus neu wählen. Was Charaktere schon benutzen, bleibt auf ihren Bögen.</p>`:'';
const pakA=async()=>{if(PKL||!db?.paks)return;try{PKL=(await db.paks()).map(([i,d])=>{let T={};try{T=JSON.parse(d.t)}catch{}const u=Object.values(T.u||{}).reduce((n,x)=>n+Object.keys(x).length,0),z=(T.z||[]).length,v=(T.v||[]).length,h=(T.h||[]).length,ta=(T.t||[]).length,g=(T.g||[]).reduce((n,x)=>n+x[2].length,0);return{i,n:d.n,r:d.r,x:[u&&`${u} Unterklassen`,v&&`${v} Völker`,h&&`${h} Hintergründe`,ta&&`${ta} Talente`,z&&`${z} Zauber`,g&&`${g} Regeln`].filter(Boolean).join(', ')}})}catch{return}if(PKL.length&&mode?.k==='einst'&&dlg.open)einD()};
A.pak=d=>{const p=PKL?.find(x=>x.i===d.i);if(p){const an=!pkO(p.i);einS({pk:{...pkF(),[p.i]:an?1:0}},`${p.n} ist ${an?'eingeschaltet':'ausgeschaltet'}`)}};
