/* Verbindet die App mit Firestore. Der Link enthält hinter # den Gruppencode und optional den Charakter: #CODE.charId.
   Der Link der Spielleitung trägt zusätzlich einen Schlüssel (#CODE.dm.SCHLÜSSEL). Nur damit lassen sich geheime Gegenstände lesen. */
{
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v)}catch{return''}};
/* #CODE~KAMPAGNE.… öffnet eine weitere Kampagne, ohne ~ gilt die erste */
/* „Meine Kampagnen“: Ein eingefügter Link liegt in gi-ein und gilt genau einmal. gi-code ist die Gruppe, die zuletzt offen war: Der immer gleiche
   Startlink vom Home-Bildschirm öffnet sie wieder, ein neuer Link (anders als gi-link) hat Vorrang. */
const ein=store('gi-ein');if(ein)store('gi-ein','');
const [ck,who='',k0='']=(ein||decodeURIComponent(location.hash.slice(1))).split('.'),[c,kl='']=ck.split('~');
const frisch=!!(ein||c&&(store('gi-link')!==location.hash||!store('gi-code'))),code=frisch?c:store('gi-code')||c;
/* Ein Gerät kann in mehreren Gruppen sein. Die erste behält ihre Namen im Speicher, jede weitere bekommt einen Zusatz */
if(!store('gi-erst'))store('gi-erst',store('gi-code')||c);
const gz=code&&code!==store('gi-erst')?'@'+code.slice(0,8):'';
if(frisch)store('gi-kamp'+gz,/^[a-z0-9]{6,20}$/.test(kl)?kl:'');
const kamp=store('gi-kamp'+gz),sfx=gz+(kamp?'~'+kamp:''),je=k=>k+sfx;
const nkR=/^[\w-]{22}$/,nks=w=>w==='dm'?(dmk?[dmk]:[]):store(je('gi-nk-'+w)).split(' ').filter(k=>nkR.test(k)),nkDazu=(w,k)=>store(je('gi-nk-'+w),[k,...nks(w).filter(x=>x!==k)].join(' '));
/* Der dritte Teil des Links ist bei der Spielleitung ihr Schlüssel, bei einem Charakter der für die privaten Notizen */
if(nkR.test(k0)&&c===code&&(frisch||kl===kamp)){if(who==='dm')store(je('gi-dm'),k0);else if(who&&frisch)nkDazu(who,k0)}
const dmk=/^[\w-]{22}$/.test(store(je('gi-dm')))?store(je('gi-dm')):'';
/* Persönlicher Schlüssel eines Spielers: vierter Teil im Link, als z<22 Zeichen>. Gemerkt als „Charakter Schlüssel“ */
if(who&&who!=='dm'&&/^z[\w-]{22}$/.test(k0)&&c===code&&frisch)store(je('gi-zs'),who+' '+k0.slice(1));
/* Im Browser zeigt die Adresse immer die offene Gruppe. Die App vom Home-Bildschirm behält ihren Startlink */
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,adr=h=>{if(!app)try{history.replaceState(null,'','#'+h)}catch{}store('gi-link',location.hash)};
/* Der Charakter aus dem Link gilt beim ersten Öffnen; wer danach oben umstellt, behält seine Wahl */
if(frisch){store('gi-code',c);if(ein)adr(ein);else store('gi-link',location.hash);if(who&&who!=='neu')store(je('gi-me'),who)}
addEventListener('hashchange',()=>location.reload());
const link=id=>location.origin+location.pathname+'#'+code+(kamp?'~'+kamp:'')+(id?'.'+id:'');
let db=null,fs0=null,da=false,nkMit=()=>{},aktA=()=>{},torW=null,torVor=null,nochm=null,KS=new Map;const H=new Map,N=new Map;
if(/^[A-Za-z0-9]{20,}$/.test(code)&&window.GI_CONFIG?.projectId){
  firebase.initializeApp(GI_CONFIG);const fs=fs0=firebase.firestore();
  /* Hing die Verbindung zuletzt, nimmt die App einen Tag lang den einfacheren Übertragungsweg */
  if(Date.now()-store('gi-lp')<864e5)try{fs.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true})}catch(e){console.warn(e.message)}
  if(GI_CONFIG.emulator)fs.useEmulator('127.0.0.1',GI_CONFIG.emulator);
  const root=fs.collection('runden').doc(code);
  /* Persönliche Schlüssel (siehe firestore.rules.vorlage). tor/regel.streng: Der Gruppencode allein öffnet nichts mehr. Jedes Gerät meldet sich unsichtbar
     an (Firebase, ohne Konto) und trägt in zutritt/<Gerät> ein, mit welchem Schlüssel es kommt; schluessel/<k> = {w:<Charakter>,an,d:<Spielleitung>}.
     Solange die neuen Regeln fehlen, ist tor nicht lesbar und alles bleibt wie vorher. gi-tor: '' unbekannt, 0 offen, 1 streng */
  const TK='gi-tor'+gz,S_=root.collection('schluessel'),Z_=root.collection('zutritt'),T_=root.collection('tor').doc('regel');
  let streng=store(TK)==='1',sch=null,torOk=false,zuK=null;
  const dmS=k=>crypto.subtle.digest('SHA-256',new TextEncoder().encode('zutritt:'+k)).then(h=>btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g,'-').replace(/\//g,'_').slice(0,22));
  let NU=null;const nutzer=()=>NU||(NU=(async()=>{const au=firebase.auth();if(GI_CONFIG.emuAuth&&!au.emulatorConfig)au.useEmulator('http://127.0.0.1:'+GI_CONFIG.emuAuth,{disableWarnings:true});
    const u=await new Promise((ok,no)=>{const w=au.onAuthStateChanged(x=>{w();ok(x)},no)});if(u)return u;
    /* Mit der Anmeldung beginnt eine neue Warteschlange: erst alles Offene abschicken */
    await fs.waitForPendingWrites();return(await au.signInAnonymously()).user})().catch(e=>{NU=null;throw e}));
  const kzV=kamp?'~'+kamp+'~':'';
  const meinS=async()=>{if(dmk)return['dm',await dmS(dmk)];const[w,k]=store(je('gi-zs')).split(' '),m=store(je('gi-me'));if(k&&(streng||w===m))return[w,k];if(streng||!m||m==='dm')return null;
    const d=(await S_.where('d','==',false).where('w','==',kzV+m).limit(1).get()).docs[0];if(!d)return null;store(je('gi-zs'),m+' '+d.id);return[m,d.id]};
  const zutr=async()=>{sch=await meinS();if(!sch)return false;zAdr();const u=await nutzer(),m=u.uid+' '+sch[1];if(store('gi-zt'+gz)===m)return true;
    if(dmk&&!(await S_.doc(sch[1]).get()).exists)await S_.doc(sch[1]).set({w:kzV+'dm',an:true,d:true});
    await Z_.doc(u.uid).set({k:sch[1]});store('gi-zt'+gz,m);return true};
  /* Auch die Adresse bekommt den Schlüssel: Ein Symbol auf dem Home-Bildschirm startet mit ihr und hat einen eigenen Speicher */
  const zAdr=()=>{if(!dmk&&sch&&sch[0]===who&&!k0&&c===code&&kl===kamp)adr(ck+'.'+who+'.z'+sch[1])};
  /* Streng bekannt: erst anmelden, dann lesen. Noch nie gefragt: einmal kurz nachsehen */
  torVor=(async()=>{if(!firebase.auth)return;if(!store(TK)){const d=await Promise.race([T_.get({source:'server'}).catch(()=>null),new Promise(r=>setTimeout(r,3000))]);if(d){streng=d.data()?.streng===true;store(TK,streng?'1':'0')}}
    if(streng){const o=await Promise.race([zutr().catch(e=>{console.warn(e.code||e.message);store('gi-zt'+gz,'');return sch?'?':false}),new Promise(r=>setTimeout(()=>r('?'),8000))]);if(!o)window.GI.zu=1}})();
  /* Ein Gerät, das vom Einschalten noch nichts weiß, liest zuerst ohne Schlüssel und wird abgelehnt. Bevor die App das als falschen Link meldet,
     sieht sie nach, ob jetzt streng gilt, trägt den Schlüssel ein und lädt neu, sobald alles lesbar ist (höchstens einmal in der Minute) */
  let nmP=null;nochm=()=>nmP||(nmP=(async()=>{const zeit=(p,ms)=>Promise.race([p.catch(()=>false),new Promise(r=>setTimeout(()=>r(false),ms))]);
    if(!firebase.auth||Date.now()-ses('gi-noch')<6e4||!await zeit(T_.get({source:'server'}).then(d=>d.data()?.streng===true),3000)||!await zeit(zutr(),6000))return false;
    for(const ms of[100,1000,2000]){await new Promise(r=>setTimeout(r,ms));if(await zeit(root.collection('meta').doc('kampagnen').get({source:'server'}).then(()=>true),2500)){ses('gi-noch',Date.now());store(TK,'1');location.reload();return true}}return false})());
  /* Umschalten während die App offen ist */
  torW=()=>{if(!firebase.auth)return;let erst=true;T_.onSnapshot({includeMetadataChanges:true},async d=>{if(d.metadata.fromCache)return;const n=d.data()?.streng===true,vor=streng;torOk=true;
      if(n!==vor||erst){const drin=!vor&&await zutr().catch(()=>false);zuK?.();streng=n;store(TK,n?'1':'0');if(n!==vor&&(n?!drin:window.GI.zu)&&Date.now()-ses('gi-torr')>2e4){ses('gi-torr',Date.now());location.reload();return}}
      erst=false;if(n&&dmk)zahlS()},()=>{})};
  /* Zahlen für die Übersicht des Anbieters: er liest sonst nichts aus einer strengen Gruppe */
  const zahlS=()=>{const k='gi-zl'+gz;if(store(k)===TG())return;platzZahl(code).then(o=>root.collection('zahl').doc('haupt').set({t:JSON.stringify(o)})).then(()=>store(k,TG())).catch(()=>{})};
  /* Verbrauch grob mitzählen (gelesene und geschriebene Dokumente). Steht mit dem letzten Tag je Charakter in meta/akt = {l:{<Charakter>:Tag},v:{<Tag>:{r,w}}},
     geschrieben höchstens einmal je Öffnen und danach alle 15 Minuten. Nur die Übersicht des Anbieters liest es */
  const FV=firebase.firestore.FieldValue,TG=(n=0)=>{const d=new Date(Date.now()-n*864e5);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},VB={r:0,w:0};
  for(const[n,l]of[['DocumentReference',['set','update','delete']],['WriteBatch',['set','update','delete']],['DocumentReference',['get']],['Query',['get']]]){const P=firebase.firestore[n]?.prototype;
    if(P)for(const k of l){const f=P[k];P[k]=function(...a){const e=f.apply(this,a);if(k==='get')e.then(s=>{VB.r+=Math.max(1,s.docs?.length||0)}).catch(()=>{});else VB.w++;return e}}}
  const vbN=()=>{const o={r:VB.r,w:VB.w};VB.r=VB.w=0;return o},vbK=je('gi-vb'),vbM=()=>{const n=vbN();if(!n.r&&!n.w)return;let a;try{a=JSON.parse(store(vbK)||'null')}catch{}store(vbK,JSON.stringify({d:TG(),r:n.r+(a?.d===TG()?a.r:0),w:n.w+(a?.d===TG()?a.w:0)}))};
  const vbS=()=>{const w=store(je('gi-me'));if(!w||!FV.increment||document.hidden||!navigator.onLine)return;vbM();let a;try{a=JSON.parse(store(vbK)||'null')}catch{}if(!a)return;store(vbK,'');
    const v={};for(let i=8;i<36;i++)v[TG(i)]=FV.delete();if(a.d>=TG(7))v[a.d]={r:FV.increment(a.r),w:FV.increment(a.w+1)};meta.doc('akt').set({l:{[w]:TG()},v},{merge:true}).catch(()=>{});VB.w=0};
  const platzZahl=async c=>{const R=fs.collection('runden').doc(c).collection('meta'),k=(await R.doc('kampagnen').get()).data()?.l||{};if(c!==code&&!k.haupt)return{leer:1};const V={},ab=TG(6);
    const K=await Promise.all(['haupt',...Object.keys(k).filter(i=>i!=='haupt'&&!k[i].weg)].map(async i=>{const z=i==='haupt'?'':`~${i}~`,[ch,ak]=await Promise.all(['pk-chars-0','akt'].map(async n=>(await R.doc(z+n).get()).data()||{})),l=ak.l||{};
      for(const[t,x]of Object.entries(ak.v||{}))if(t>=ab){const y=V[t]||(V[t]={r:0,w:0});y.r+=x.r||0;y.w+=x.w||0}
      const s=Object.entries(ch.l||{}).filter(([h,j])=>h!=='truhe'&&!h.startsWith('truhe-')&&!JSON.parse(j).weg).map(x=>x[0]);return{n:s.length,a:s.filter(h=>l[h]>=ab).length,dm:l.dm>=ab}}));return{K,V,tag:TG()}};
  aktA=()=>{setTimeout(vbS,2e4);setInterval(vbS,9e5);document.addEventListener('visibilitychange',()=>{if(document.hidden)vbM()})};
  /* Weitere Kampagnen liegen in denselben Sammlungen, ihre Kennungen beginnen mit ~kampagne~. Jede Abfrage bleibt in ihrem Bereich,
     nach außen sind die Kennungen immer ohne diesen Vorsatz. */
  const kz=kamp?'~'+kamp+'~':'',NAME=firebase.firestore.FieldPath.documentId();
  const rng=q=>kz?q.where(NAME,'>=',kz).where(NAME,'<',kz+'\uf8ff'):q.where(NAME,'<','~');
  const ohne=s=>({metadata:s.metadata,neu:s.docChanges?.().length||0,docs:s.docs.map(d=>({id:d.id.slice(kz.length),ref:d.ref,data:()=>d.data()}))});
  const Q=q=>({where:(...a)=>Q(q.where(...a)),get:async()=>ohne(await rng(q).get()),onSnapshot:(o,n,e)=>rng(q).onSnapshot(o,s=>n(ohne(s)),e)});
  const samm=n=>{const c=root.collection(n);return{...Q(c),neu:()=>c.doc().id,doc:i=>c.doc(kz+i)}};
  const listen=(q,next,err)=>{let erst=true;return q.onSnapshot({includeMetadataChanges:true},s=>{if(!s.metadata.fromCache){VB.r+=erst?Math.max(1,s.docs?.length||0):s.docs?s.neu??(s.docChanges?.().length||0):1;erst=false}next(s)},err)};
  /* Geheime Gegenstände liegen verschlüsselt (AES-GCM) samt großem Bild in meta/g-<zufällig> = {g:1,v}.
     Für die App sind es normale Einträge in items mit dem Merkmal geh. Sie entscheidet über geh, geschrieben wird hier:
     mit geh nur verschlüsselt, ohne geh offen, und die jeweils andere Fassung verschwindet im selben Schritt. */
  const items=samm('items'),meta=samm('meta'),log_=samm('log'),b64=b=>{let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(t)},un=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0));
  const key=dmk?crypto.subtle.importKey('raw',un(dmk.replace(/-/g,'+').replace(/_/g,'/')+'=='),'AES-GCM',false,['encrypt','decrypt']):null;
  const roh=k=>un(k.replace(/-/g,'+').replace(/_/g,'/')+'==');
  /* Private Notizen: Schlüssel k und seine Kennung i, aus der sich der Schlüssel nicht zurückrechnen lässt */
  const NK=new Map,nkA=k=>{if(!NK.has(k))NK.set(k,(async()=>({k:await crypto.subtle.importKey('raw',roh(k),'AES-GCM',false,['encrypt','decrypt']),i:b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('notiz:'+k)))).slice(0,22)}))());return NK.get(k)};
  const PV=new Map,pLies=async(w,k)=>{const V=PV.get(w);if(!V||V.k.has(k))return;V.k.set(k,null);const a=await nkA(k);let run=0;
    listen(meta.where('pn','==',a.i),async s=>{const r=++run,l=[];for(const d of s.docs)try{l.push([d.id.slice(2),await dec(d.data().v,a.k)])}catch{}if(r!==run)return;V.k.set(k,l);if([...V.k.values()].every(Boolean))V.n(new Map([...V.k.values()].flat()))},V.e)};
  const nkOben=(w,l)=>meta.doc('nk-'+w).set({nk:Object.fromEntries(l.map(k=>[k,1]))},{merge:true});
  /* Schlüssel aus der Zeit, als sie nur auf dem Gerät lagen, einmal beim Öffnen ablegen */
  nkMit=()=>{const w=store(je('gi-me')),l=w&&w!=='dm'?nks(w):[],m='gi-nko-'+w;if(l.length&&store(je(m))!==l.join(' '))nkOben(w,l).then(()=>store(je(m),l.join(' '))).catch(()=>{})};
  const enc=async(o,s=key)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await s,new TextEncoder().encode(JSON.stringify(o)))),a=new Uint8Array(12+c.length);a.set(iv);a.set(c,12);return b64(a)};
  const dec=async(v,s=key)=>{const a=un(v);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12)},await s,a.subarray(12))))};
  const bare=({geh,...d})=>d;
  /* Pakete: Firestore zählt jedes gelesene Dokument. Darum liegen Charaktere, Gegenstände und Taschen gebündelt in meta/pk-<Art>-<Nr>
     = {pk:1,c:Art,l:{<Kennung>:<JSON>}} und das Protokoll je Session in meta/pl-<Session> = {pl:1,l:{…}}. Geschrieben wird immer nur der eine
     Eintrag, zwei Geräte überschreiben sich also nicht. meta/pk-da zeigt an, dass der Umzug aus den alten Sammlungen erledigt ist. */
  const PZ={chars:1,items:8,inv:2},WEG=firebase.firestore.FieldValue.delete(),PK={},PS={},LGS=new Map;
  const pkN=(c,id)=>{let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return`pk-${c}-${h%PZ[c]}`};
  const pkW=(c,id,d)=>[meta.doc(pkN(c,id)),{pk:1,c,l:{[id]:d?JSON.stringify(d):WEG}},{merge:true}],plW=(s,id,d)=>[meta.doc('pl-'+(s||0)),{pl:1,l:{[id]:d?JSON.stringify(d):WEG}},{merge:true}];
  const lies=l=>Object.entries(l||{}).map(([id,j])=>({id,data:()=>JSON.parse(j)}));
  const pkDoc=(c,id)=>({set:d=>{const[r,...x]=pkW(c,id,d);return r.set(...x)},delete:()=>{const[r,...x]=pkW(c,id);return r.set(...x)}});
  const plDoc=id=>({set:d=>{LGS.set(id,d.s||0);const[r,...x]=plW(d.s,id,d);return r.set(...x)},delete:async()=>{if(LGS.has(id)){const[r,...x]=plW(LGS.get(id),id);await r.set(...x)}}});
  let zieht=false;const umzug=async()=>{if(zieht)return;zieht=true;try{
    const[C,I,V,L]=await Promise.all(['chars','items','inv','log'].map(k=>samm(k).get()));if([C,I,V,L].some(s=>s.metadata.fromCache))throw{code:'unavailable'};
    const D=new Map,zu=(n,f,id,d)=>{if(!D.has(n))D.set(n,{...f,l:{}});D.get(n).l[id]=JSON.stringify(d)};
    for(const[c,s]of[['chars',C],['items',I],['inv',V]])for(const d of s.docs)zu(pkN(c,d.id),{pk:1,c},d.id,d.data());
    for(const d of L.docs){const x=d.data();zu('pl-'+(x.s||0),{pl:1},d.id,x)}
    await fs.runTransaction(async t=>{if((await t.get(meta.doc('pk-da'))).exists)return;for(const[n,d]of D)t.set(meta.doc(n),d);t.set(meta.doc('pk-da'),{pk:1,at:Date.now()})})}
    catch(e){if(e?.code==='permission-denied')Object.values(PS).forEach(x=>x.e(e));else setTimeout(()=>{zieht=false;umzug()},5000)}};
  const pkAn=(c,n,e)=>{const erst=!Object.keys(PS).length;PS[c]={n,e};if(PK[c])n(PK[c]);if(!erst)return;
    listen(meta.where('pk','==',1),s=>{if(!s.docs.some(d=>d.id==='pk-da')){if(!s.metadata.fromCache)umzug();return}
      const X={chars:[],items:[],inv:[]};for(const d of s.docs){const x=d.data();X[x.c]?.push(...lies(x.l))}
      for(const c in X){PK[c]={docs:X[c],metadata:s.metadata};PS[c]?.n(PK[c])}},e=>Object.values(PS).forEach(x=>x.e(e)))};
  /* Privater Bereich je Charakter: meta/pp-<Charakter> = {pp:1,l:{<Kennung>:<verschlüsselt>}}, große Bilder in meta/pb-<Bild> = {v}.
     Der Schlüssel leitet sich aus Gruppencode und Charakter ab: Die App zeigt es nur dem Charakter und der Spielleitung, und im Speicher steht kein Klartext */
  const PPK=new Map,PPB=new Map,ppGes=new Map,ppK=h=>{if(!PPK.has(h))PPK.set(h,crypto.subtle.digest('SHA-256',new TextEncoder().encode('privat:'+code+':'+kz+h)).then(b=>crypto.subtle.importKey('raw',b,'AES-GCM',false,['encrypt','decrypt'])));return PPK.get(h)};
  const ppLies=async(h,l)=>{const r=[];for(const[id,v]of Object.entries(l||{}))try{if(!ppGes.has(v))ppGes.set(v,await dec(v,ppK(h)));const d=ppGes.get(v);if(d.img)PPB.set(d.img,h);r.push([id,d])}catch{}return r};
  const ppW=async(h,id,d)=>[meta.doc('pp-'+h),{pp:1,l:{[id]:d?await enc(d,ppK(h)):WEG}},{merge:true}];
  const ppBild=async k=>{const h=PPB.get(k),x=h&&(await meta.doc('pb-'+k).get()).data();return x?dec(x.v,ppK(h)):''};
  const offenMit=f=>(PK.items?.docs||[]).some(d=>f(d.id,d.data()));
  /* Neu gewählte Bilder warten hier, bis der Gegenstand gespeichert wird: offen in ihrem eigenen Dokument, bei geheimen nur verschlüsselt */
  const itemDoc=id=>({
    set:async d=>{const b=fs.batch(),h=H.get(id);
      if(d.geh){if(!key)throw{code:'permission-denied'};
        const big=N.get(d.img)||(h&&h.d.img===d.img&&h.big)||(d.img?(await meta.doc('bild-'+d.img).get()).data()?.d:'')||'',ref=h?.ref||meta.doc('g-'+items.neu());
        /* Alte Protokolleinträge mit diesem Namen wandern mit in den geheimen Teil, außer ein sichtbarer Gegenstand heißt genauso */
        const log=[...(h?.log||[])];if(!h){const N_=new Set([d.name,...(d.old||[])].filter(n=>!offenMit((i,x)=>i!==id&&x.name===n)));
          if(N_.size)for(const p of(await meta.where('pl','==',1).get()).docs)for(const x of lies(p.data().l)){const y=x.data();if(N_.has(y.item)&&log.length<200){log.push([x.id,y]);b.set(...plW(y.s,x.id));b.delete(log_.doc(x.id))}}}
        const o={id,d:bare(d),big,log};
        b.set(ref,{g:1,v:await enc(o)});b.set(...pkW('items',id));/* auch die Sicherung von vor dem Umzug */b.delete(items.doc(id));
        /* Das offene Bild muss mit weg, außer ein sichtbarer Gegenstand zeigt dasselbe */
        if(d.img&&!offenMit((i,x)=>i!==id&&x.img===d.img))b.delete(meta.doc('bild-'+d.img));
        await b.commit();H.set(id,{...o,ref})}
      else{const nb=N.get(d.img);if(nb&&!h)b.set(meta.doc('bild-'+d.img),{d:nb});b.set(...pkW('items',id,bare(d)));if(h){b.delete(h.ref);const hb=nb||(h.d.img===d.img&&h.big);if(hb&&d.img)b.set(meta.doc('bild-'+d.img),{d:hb});(h.log||[]).forEach(([i,x])=>{LGS.set(i,x.s||0);b.set(...plW(x.s,i,x))})}
        await b.commit();H.delete(id)}},
    delete:async()=>{const b=fs.batch(),h=H.get(id);b.set(...pkW('items',id));if(h)b.delete(h.ref);await b.commit();H.delete(id)}});
  const listenItems=(n,e)=>{let P=null,G=null,run=0;const seen=new Map;
    const emit=()=>{if(!P||!G)return;const ids=new Set(P.docs.map(d=>d.id));
      n({docs:[...P.docs.map(d=>({id:d.id,data:()=>bare(d.data())})),...G.filter(o=>!ids.has(o.id)).map(o=>({id:o.id,data:()=>({...o.d,geh:true})}))],metadata:{fromCache:P.metadata.fromCache||G.cache}})};
    pkAn('items',s=>{P=s;emit()},e);
    if(!key){G=[];return}
    listen(meta.where('g','==',1),async s=>{const me=++run,l=[];let bad=0;
      for(const d of s.docs){const v=d.data().v;try{if(!seen.has(v))seen.set(v,await dec(v));l.push({...seen.get(v),ref:d.ref})}catch{bad++}}
      if(me!==run)return;if(bad)console.warn(bad+' geheime Einträge passen nicht zum Schlüssel');
      H.clear();l.forEach(o=>H.set(o.id,o));G=l;G.cache=s.metadata.fromCache;emit()},e)};
  db={doc:p=>{const[k,i]=p.split('/');return k==='items'?itemDoc(i):k==='log'?plDoc(i):PZ[k]?pkDoc(k,i):samm(k).doc(i)},
    /* In meta liegen auch die großen Bilder, die werden erst beim Aufklappen geholt */
    collection:k=>({onSnapshot:(n,e)=>k==='items'?listenItems(n,e):k==='meta'?listen(meta.doc('runde'),d=>n({docs:d.exists?[{id:'runde',data:()=>d.data()}]:[],metadata:d.metadata}),e):pkAn(k,n,e)}),
    bild:async k=>N.get(k)||[...H.values()].find(h=>h.big&&h.d.img===k)?.big||await ppBild(k)||(await meta.doc('bild-'+k).get()).data()?.d,
    privAn:(w,n,e)=>{let run=0;const auf=async L=>{const r=++run,m=new Map;for(const[h,l]of L)m.set(h,await ppLies(h,l));if(r===run)n(m)};
      return w==='dm'?listen(meta.where('pp','==',1),s=>auf(s.docs.map(d=>[d.id.slice(3),d.data().l])),e):listen(meta.doc('pp-'+w),d=>auf([[w,d.data()?.l]]),e)},
    privSet:async(h,id,d,alt)=>{const b=fs.batch(),nb=d?.img&&N.get(d.img);if(nb)b.set(meta.doc('pb-'+d.img),{v:await enc(nb,ppK(h))});if(alt?.img&&alt.img!==d?.img){if(d&&!N.has(alt.img)){const x=await ppBild(alt.img);if(x)N.set(alt.img,x)}b.delete(meta.doc('pb-'+alt.img))}b.set(...await ppW(h,id,d));await b.commit()},
    /* Zwischen Tasche und privatem Bereich wechseln, alles in einem Schritt: Eintrag, Gegenstand, Bild und die Zeilen im Protokoll */
    privTausch:async({h,id,d,ops,rein,namen=[]})=>{const b=fs.batch(),G=[];
      const weg=ops.filter(([p,x])=>!x&&p.startsWith('items/')).map(([p])=>p.slice(6));
      if(rein){const g=weg.map(i=>H.get(i)).find(Boolean),log=[...(g?.log||[])];d={...d};
        if(d.img){const big=await db.bild(d.img).catch(()=>'');if(big){N.set(d.img,big);b.set(meta.doc('pb-'+d.img),{v:await enc(big,ppK(h))})}}
        /* Heißt ein sichtbarer Gegenstand genauso, bleibt das Protokoll, wie es ist */
        const NA_=new Set(g?[]:namen.filter(n=>!offenMit((i,x)=>!weg.includes(i)&&x.name===n)));
        if(NA_.size)for(const p of(await meta.where('pl','==',1).get()).docs)for(const x of lies(p.data().l)){const y=x.data();if(NA_.has(y.item)&&log.length<200){log.push([x.id,y]);b.set(...plW(y.s,x.id));b.delete(log_.doc(x.id))}}
        if(log.length)d.log=log;b.set(...await ppW(h,id,d));
        if(d.img&&weg.length&&!offenMit((i,x)=>!weg.includes(i)&&x.img===d.img))b.delete(meta.doc('bild-'+d.img))}
      else{if(d.img){const big=await db.bild(d.img).catch(()=>'');if(big){N.set(d.img,big);b.set(meta.doc('bild-'+d.img),{d:big})}b.delete(meta.doc('pb-'+d.img))}
        (d.log||[]).forEach(([i,x])=>{LGS.set(i,x.s||0);b.set(...plW(x.s,i,x))});b.set(...await ppW(h,id))}
      for(const[p,x]of ops){const[c,i]=p.split('/');if(c==='log'){LGS.set(i,x.s||0);b.set(...plW(x.s,i,x));continue}b.set(...pkW(c,i,x));if(!x){if(H.has(i))b.delete(H.get(i).ref);/* auch die Sicherung von vor dem Umzug */b.delete((c==='items'?items:samm(c)).doc(i))}}
      await b.commit();weg.forEach(i=>H.delete(i));if(!rein&&d.img)PPB.delete(d.img)},
    bogen:(id,n,e)=>listen(meta.doc('bogen-'+id),d=>n(d.data(),d.metadata.fromCache),e),
    bogenSet:(id,d,ganz)=>meta.doc('bogen-'+id).set(d,ganz?{}:{merge:true}),
    /* Endgültig: Charakter, Bogen und seine privaten Notizen, alles oder nichts */
    charWeg:async id=>{const nk=await meta.doc('nk-'+id).get(),b=fs.batch(),K=[...new Set([...Object.keys(nk.data()?.nk||{}).filter(k=>nkR.test(k)),...nks(id)])];
      for(const k of K)for(const d of(await meta.where('pn','==',(await nkA(k)).i).get()).docs)b.delete(d.ref);
      for(const[,x]of await ppLies(id,(await meta.doc('pp-'+id).get()).data()?.l))if(x.img)b.delete(meta.doc('pb-'+x.img));b.delete(meta.doc('pp-'+id));
      b.delete(meta.doc('bogen-'+id));b.delete(meta.doc('nk-'+id));b.set(meta.doc('akt'),{l:{[id]:WEG}},{merge:true});b.set(...pkW('chars',id));await b.commit()},
    zauber:(n,e)=>listen(meta.where('z','==',1),s=>n(new Map(s.docs.map(d=>[d.id.slice(2),d.data()]))),e),
    zauberSet:(id,d)=>d?meta.doc('z-'+id).set(d):meta.doc('z-'+id).delete(),
    regeln:(n,e)=>listen(meta.doc('regeln'),d=>n(d.data()?.t||'',d.metadata.fromCache),e),
    session:(s,n,e)=>listen(meta.doc('pl-'+(s||0)),d=>{const l=lies(d.data()?.l);l.forEach(x=>LGS.set(x.id,s||0));n({docs:l,metadata:d.metadata})},e),
    regelnSet:t=>meta.doc('regeln').set({t}),regelnHaupt:async()=>(await root.collection('meta').doc('regeln').get()).data()?.t||'',
    notiz:(n,e)=>listen(meta.where('nb','==',1),s=>n(new Map(s.docs.map(d=>[d.id.slice(2),d.data()])),s.metadata.fromCache),e),
    notizSet:(id,d)=>{const b=fs.batch();if(d){for(const p of[d,...(d.b||[])])if(N.get(p.img))b.set(meta.doc('bild-'+p.img),{d:N.get(p.img)});b.set(meta.doc('n-'+id),{...d,nb:1})}else b.delete(meta.doc('n-'+id));return b.commit()},
    privat:(w,n,e)=>{const V={k:new Map,n,e};PV.set(w,V);if(w==='dm'){if(!nks(w).length)return n(new Map);return void nks(w).forEach(k=>pLies(w,k))}
      /* Die Schlüssel eines Charakters liegen in meta/nk-<Charakter>, so öffnet jedes Gerät mit seinem Link dieselben Notizen */
      listen(meta.doc('nk-'+w),d=>{const r=Object.keys(d.data()?.nk||{}).filter(k=>nkR.test(k));if(d.metadata.fromCache&&!r.length)return;r.filter(k=>!nks(w).includes(k)).forEach(k=>nkDazu(w,k));
        const fehlt=nks(w).filter(k=>!r.includes(k));if(fehlt.length&&!d.metadata.fromCache)nkOben(w,fehlt).catch(()=>{});if(nks(w).length)nks(w).forEach(k=>pLies(w,k));else n(new Map)},e)},
    /* Nur die Reihenfolge, damit ein gleichzeitig geänderter Text stehen bleibt. l: [[Kennung, r]] */
    notizMark:(i,p)=>meta.doc('n-'+i).update(p),
    notizOrd:l=>{const b=fs.batch();for(const[i,r]of l)b.update(meta.doc('n-'+i),{r:r??WEG});return b.commit()},
    privatSet:async(w,id,d)=>{if(!d)return meta.doc('p-'+id).delete();if(!nks(w).length){const k=nkGen();nkDazu(w,k);if(w!=='dm')await nkOben(w,[k])}const k=nks(w)[0],a=await nkA(k);pLies(w,k);return meta.doc('p-'+id).set({pn:a.i,v:await enc(d,a.k)})},
    privatTeil:(w,id,nid,d)=>{const b=fs.batch();b.delete(meta.doc('p-'+id));b.set(meta.doc('n-'+nid),{...d,nb:1});return b.commit()},
    /* Gesperrte Spieler: meta/zu = {l:{<Charakter>:1}}. Die App schließt sich auf deren Geräten, der Gruppencode selbst bleibt gültig */
    /* Plötzlich abgelehnt: einmal frisch öffnen, dann steht fest, ob gesperrt ist. Der Abstand verhindert ein Hin und Her */
    neuAuf:()=>{if(dmk||!streng||!torOk||Date.now()-ses('gi-nauf')<1e4)return;ses('gi-nauf',Date.now());setTimeout(()=>location.reload(),300)},
    /* Mit persönlichem Schlüssel sagt der selbst, ob er gerade gilt: Ein gesperrtes Gerät darf sonst nichts mehr lesen */
    zu:(n,e)=>{let a={},b={};const go=c=>n({...a,...b},c);if(dmk||!streng)listen(meta.doc('zu'),d=>{a=d.data()?.l||{};go(d.metadata.fromCache)},()=>{});
      /* Den Schlüssel bekommt ein Gerät manchmal erst, während die App offen ist */
      let an=false;zuK=()=>{if(dmk||!sch||an)return;an=true;listen(S_.doc(sch[1]),d=>{b=d.data()?.an===false?{[store(je('gi-me'))]:1,[store(je('gi-zu'))||sch[0]]:1}:{};go(d.metadata.fromCache)},e)};zuK()},zuSet:async(id,an)=>{const b=fs.batch();b.set(meta.doc('zu'),{l:{[id]:an?1:WEG}},{merge:true});if(torOk)for(const d of(await S_.where('d','==',false).where('w','==',kz+id).get()).docs)b.update(d.ref,{an:!an});await b.commit()},
    /* Alle Schlüssel dieser Kampagne; fehlende entstehen hier. da: wer sich schon gemeldet hat. null: Die Datenbank kann es noch nicht */
    schl:async ids=>{if(!dmk||!torOk||!await zutr())return null;const[s,z,zd]=await Promise.all([S_.get(),Z_.get(),meta.doc('zu').get()]),W=new Map,G=new Set(z.docs.map(d=>d.data().k)),l=zd.data()?.l||{},da=new Set;
      for(const d of s.docs){const x=d.data();if(!x.d&&!W.has(x.w))W.set(x.w,d.id)}
      for(const i of ids)if(!W.has(kz+i)){const k=nkGen();await S_.doc(k).set({w:kz+i,an:!l[i],d:false});W.set(kz+i,k)}
      KS=new Map(ids.map(i=>[i,W.get(kz+i)]));for(const[i,k]of KS)if(G.has(k))da.add(i);return{streng,da}},
    /* Für alle Kampagnen der Gruppe zugleich. Vorher bekommt jede ihre Schlüssel, danach verschwinden alle, die hier niemand angelegt hat */
    torSet:async an=>{if(!dmk||!torOk||!await zutr())throw new Error('Zugang');const neuS=()=>{streng=an;store(TK,an?'1':'0')};if(!an){await T_.set({streng:false});return neuS()}
      const M=root.collection('meta'),k=(await M.doc('kampagnen').get()).data()?.l||{},s=(await S_.get()).docs,gut=new Set,neu=[];
      for(const i of['haupt',...Object.keys(k).filter(i=>i!=='haupt'&&!k[i].weg)]){const z=i==='haupt'?'':`~${i}~`,dk=store('gi-dm'+gz+(z?'~'+i:''));if(!nkR.test(dk))throw Object.assign(new Error('Kampagne'),{fehlt:k[i]?.n||'die erste Kampagne'});
        const ds=await dmS(dk);gut.add(ds);if(!s.some(d=>d.id===ds))neu.push([ds,{w:z+'dm',an:true,d:true}]);
        const[ch,zu]=await Promise.all(['pk-chars-0','zu'].map(async n=>(await M.doc(z+n).get()).data()?.l||{}));
        for(const h of Object.keys(ch))if(h!=='truhe'&&!h.startsWith('truhe-')){const d=s.find(d=>!d.data().d&&d.data().w===z+h);if(!d)neu.push([nkGen(),{w:z+h,an:!zu[h],d:false}]);else{gut.add(d.id);if(d.data().an!==!zu[h])await S_.doc(d.id).update({an:!zu[h]})}}}
      const b=fs.batch();for(const[i,x]of neu)b.set(S_.doc(i),x);for(const d of s)if(!gut.has(d.id))b.delete(d.ref);b.set(T_,{streng:true});await b.commit();neuS();store('gi-zl'+gz,'');zahlS()},
    torKamp:async k=>{if(streng)await S_.doc(await dmS(k[1])).set({w:`~${k[0]}~dm`,an:true,d:true})},
    stand:(n,e)=>listen(meta.doc('stand'),d=>n(d.data()?.l),e),standSet:l=>meta.doc('stand').set({l},{merge:true}),
    kamps:(n,e)=>listen(root.collection('meta').doc('kampagnen'),d=>n(d.data()?.l,d.metadata.fromCache),e),
    belegt:async()=>!!(await root.collection('meta').doc('kampagnen').get({source:'server'})).data()?.l?.haupt,
    /* Zusatzpakete der Gruppe (siehe paket.js) gelten für alle ihre Kampagnen */
    pak:(i,n,e)=>listen(root.collection('meta').doc('pak-'+i),d=>n(d.data()||null,d.metadata.fromCache),e),
    paks:async()=>(await root.collection('meta').where('pak','==',1).get()).docs.map(d=>[d.id.slice(4),d.data()]),
    vorlage:async()=>(await root.collection('meta').doc('vorlage').get()).data()?.t||'',
    kampSet:(i,d)=>root.collection('meta').doc('kampagnen').set({l:{[i]:d}},{merge:true})};
  /* Sicherung der offenen Kampagne: alle Dokumente aus meta (auch die Pakete). Die Schlüssel der privaten Notizen (nk-…) kommen nur mit dem
     Schlüssel der Spielleitung verschlüsselt in die Datei. g erkennt die Kampagne, ohne den Gruppencode zu verraten */
  if(dmk){const kg=async()=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sicherung:'+code+':'+kz)))).slice(0,22),
    alles=async()=>{const s=await rng(root.collection('meta')).get({source:'server'});return Object.fromEntries(s.docs.map(d=>[d.id.slice(kz.length),d.data()]).filter(([i])=>i!=='akt'&&i!=='zu'&&!i.startsWith('pak-')))},
    /* Firestore ordnet Felder um, für den Vergleich zählt die Reihenfolge nicht */
    fest=x=>Array.isArray(x)?'['+x.map(fest).join()+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+fest(x[k])).join()+'}':JSON.stringify(x),
    fehler=t=>Object.assign(new Error(t),{sicher:t});
    Object.assign(db,{
      sichern:async()=>{const D=await alles();for(const i in D)if(i.startsWith('nk-'))D[i]={vs:await enc(D[i])};return{abenteuerbuch:1,g:await kg(),at:Date.now(),d:D}},
      /* Was müsste sich ändern? ops: [[Kennung, Dokument oder null]], alt macht genau das rückgängig */
      sicherPlan:async o=>{const gut=x=>x&&typeof x==='object'&&!Array.isArray(x);
        if(o?.abenteuerbuch!==1||!gut(o.d)||!o.d['pk-da']||!Object.entries(o.d).every(([i,x])=>/^[^/~][^/]*$/.test(i)&&!/^\.\.?$|^__.*__$/.test(i)&&gut(x)))throw fehler('Diese Datei ist keine vollständige Sicherung aus dem Abenteuerbuch.');
        if(o.g!==await kg())throw fehler('Diese Sicherung gehört zu einer anderen Kampagne. Öffne zuerst die richtige.');
        const D={};for(const[i,x]of Object.entries(o.d))if(i.startsWith('nk-')){try{D[i]=await dec(x.vs)}catch{throw fehler('Die Sicherung passt nicht zu deinem Schlüssel als Spielleitung.')}}else D[i]=x;
        const jetzt=await alles(),ops=[],nurNeu=i=>/^(p-|nk-)/.test(i)||i==='kampagnen';
        for(const[i,x]of Object.entries(D))if(!(i in jetzt)||!nurNeu(i)&&fest(x)!==fest(jetzt[i]))ops.push([i,x]);
        for(const i in jetzt)if(!(i in D)&&!nurNeu(i))ops.push([i,null]);
        return{ops,jetzt,alt:ops.map(([i])=>[i,jetzt[i]||null])}},
      /* In Häppchen, Bilder zuerst und Löschen zuletzt: Bricht es ab, fehlt nichts, und ein zweiter Versuch setzt es fort */
      sicherSchreib:async(ops,f)=>{const r=([i,x])=>x?/^(bild|pb)-/.test(i)?0:1:2,l=[...ops].sort((a,b)=>r(a)-r(b));let b=fs.batch(),n=0,g=0,t=0;
        const ab=async()=>{if(!n)return;await Promise.race([b.commit(),new Promise((_,x)=>setTimeout(()=>x(new Error('Zeit')),6e4))]);t+=n;f(t,l.length);b=fs.batch();n=g=0};
        for(const[i,x]of l){const s=x?JSON.stringify(x).length:0;if(n>=400||g+s>4e6)await ab();x?b.set(meta.doc(i),x):b.delete(meta.doc(i));n++;g+=s}await ab()}})}
  /* Verwaltung der Plätze: Der Ort leitet sich aus dem Schlüssel der Spielleitung ab, nur der richtige ist in den Regeln freigegeben */
  if(dmk&&!kamp){const ort=crypto.subtle.digest('SHA-256',new TextEncoder().encode('verwaltung:'+dmk)).then(h=>fs.collection('verwaltung').doc([...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')).collection('plaetze'));
    Object.assign(db,{platze:(n,e)=>ort.then(o=>listen(o,s=>n(s.docs.map(d=>[d.id,d.data()]).sort((a,b)=>a[1].at-b[1].at)),e)),
      platzNeu:async(n,t)=>{const c=zuf(28,'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789');await(await ort).doc(c).set({n,an:true,at:Date.now()});if(t)await fs.collection('runden').doc(c).collection('meta').doc('vorlage').set({t})},
      platzSet:async(c,d)=>(await ort).doc(c).update(d),
      /* Nur Zahlen für die Übersicht: je Kampagne Spieler und wie viele davon in den letzten 7 Tagen da waren, dazu der Verbrauch je Tag */
      platzZahl:async c=>{if(!c)return platzZahl(code);try{return await platzZahl(c)}catch(e){if(e.code!=='permission-denied')throw e;const d=(await fs.collection('runden').doc(c).collection('zahl').doc('haupt').get()).data();if(!d)throw e;
        /* Zahlen vom Tag, an dem die Gruppe zuletzt offen war */const o=JSON.parse(d.t),ab=TG(6);if(o.tag<ab)for(const x of o.K)x.a=x.dm=0;for(const t in o.V)if(t<ab)delete o.V[t];return o}},platzLink:c=>location.origin+location.pathname+'#'+c+'.neu'})}
}
const zuf=(n,z)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>z[b%z.length]).join('');
const nkGen=()=>zuf(22,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_').slice(0,21)+'A';
/* Neue Gruppe: Schlüssel der Spielleitung hier erzeugen, der Link damit ersetzt die Einladung */
const warte=()=>da?Promise.race([fs0.waitForPendingWrites(),new Promise(r=>setTimeout(r,3000))]):null;
window.GI={code,kamp,sfx,neu:who==='neu'&&c===code,
  /* Andere Gruppe öffnen: bekannte (Code, Kampagne) oder mit eingefügtem Link */
  geh:async(co,k)=>{const z=co!==store('gi-erst')?'@'+co.slice(0,8):'';store('gi-kamp'+z,k);store('gi-code',co);const m=store('gi-me'+z+(k?'~'+k:''));adr(co+(k?'~'+k:'')+(m?'.'+m:''));await warte();location.reload()},
  ein:async h=>{store('gi-ein',h);await warte();location.reload()},gruenden:()=>{const k=nkGen();store(je('gi-dm'),k);store(je('gi-me'),'dm');return link('dm')+'.'+k},kid:()=>zuf(10,'abcdefghijkmnpqrstuvwxyz23456789'),
  /* Beim Anlegen entsteht der Schlüssel der Spielleitung für die neue Kampagne, er steht nur auf diesem Gerät und in deren Link */
  wechsel:async(i,neu)=>{if(neu){const k=nkGen();await db.torKamp(i&&[i,k]);store('gi-dm'+gz+'~'+i,k);store('gi-me'+gz+'~'+i,'dm');store('gi-ar','inv')}store('gi-kamp'+gz,i);await warte();location.reload()},link:id=>{const[w,k]=store(je('gi-zs')).split(' '),z=KS.get(id)||(!dmk&&w===id?k:'');return link(id)+(id==='dm'?dmk&&'.'+dmk:z&&'.z'+z)},dm:!!dmk,bildNeu:(k,d)=>{N.set(k,d)},bild:k=>db?db.bild(k):Promise.reject()};
window.GI.nochmal=()=>nochm?nochm():Promise.resolve(false);
window.claude={use:async()=>{await torVor?.catch(()=>{});torW?.();return db}};
/* Verbindung: iPhones trennen sie im Hintergrund, ohne dass die App es merkt. Darum nach einer Pause frisch verbinden,
   und wenn beim Start nichts kommt, erst neu verbinden, dann einmal neu laden. */
let busy=null;const neu=()=>fs0?busy||(busy=fs0.disableNetwork().then(()=>fs0.enableNetwork()).catch(()=>{}).finally(()=>{busy=null})):null;
const ses=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k)||'':sessionStorage.setItem(k,v)}catch{return v===undefined?String(Date.now()):''}};
let w1,w2;const wach=()=>{if(!fs0||da)return;clearTimeout(w1);clearTimeout(w2);w1=setTimeout(()=>{if(!da&&!document.hidden)neu()},5000);
  w2=setTimeout(()=>{if(da||document.hidden||!navigator.onLine||Date.now()-ses('gi-neu')<60000)return;ses('gi-neu',Date.now());store('gi-lp',Date.now());location.reload()},12000)};
window.GI.da=zu=>{if(!da&&!zu)aktA();da=true;if(!zu)nkMit();clearTimeout(w1);clearTimeout(w2)};wach();
/* Neue Fassung holen: Der Stand steht in der Seite selbst, so fällt auch eine veraltete Kopie im Zwischenspeicher auf */
let ver=document.querySelector('meta[name=fassung]')?.content||null;
const check=async()=>{try{const v=(await(await fetch('version.json',{cache:'no-store'})).json()).v;if(!ver){ver=v;return}
  if(v===ver||document.querySelector('dialog[open]')||ses('gi-v')===v+ver)return;
  if(da)await fs0.waitForPendingWrites();
  await Promise.all(['./','adapter.js?v='+v].map(u=>fetch(u,{cache:'reload'})));ses('gi-v',v+ver);location.reload()}catch{}};
check();let weg=0;
const zur=()=>{check();if(da){if(weg&&Date.now()-weg>15000)neu()}else{neu();wach()}weg=0};
document.addEventListener('visibilitychange',()=>{if(document.hidden)weg=Date.now();else zur()});
addEventListener('pageshow',e=>{if(e.persisted)zur()});addEventListener('online',()=>{neu();wach()});
}
