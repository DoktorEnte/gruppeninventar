/* Verbindet die App mit Firestore. Der Link enthält hinter # den Gruppencode und optional den Charakter: #CODE.charId.
   Der Link der Spielleitung trägt zusätzlich einen Schlüssel (#CODE.dm.SCHLÜSSEL). Nur damit lassen sich geheime Gegenstände lesen. */
{
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v)}catch{return''}};
const [c,who='',k0='']=decodeURIComponent(location.hash.slice(1)).split('.');
const code=c||store('gi-code');
if(/^[\w-]{22}$/.test(k0))store('gi-dm',k0);
const dmk=/^[\w-]{22}$/.test(store('gi-dm'))?store('gi-dm'):'';
if(c){store('gi-code',c);
  /* Der Charakter aus dem Link gilt beim ersten Öffnen; wer danach oben umstellt, behält seine Wahl */
  if(who&&store('gi-link')!==location.hash){store('gi-link',location.hash);store('gi-me',who)}}
addEventListener('hashchange',()=>location.reload());
const link=id=>location.origin+location.pathname+'#'+code+(id?'.'+id:'');
let db=null;const H=new Map;
if(/^[A-Za-z0-9]{20,}$/.test(code)&&window.GI_CONFIG?.projectId){
  firebase.initializeApp(GI_CONFIG);const fs=firebase.firestore();
  if(GI_CONFIG.emulator)fs.useEmulator('127.0.0.1',GI_CONFIG.emulator);
  const root=fs.collection('runden').doc(code);
  const listen=(q,next,err)=>q.onSnapshot({includeMetadataChanges:true},next,err);
  /* Geheime Gegenstände liegen verschlüsselt (AES-GCM) samt großem Bild in meta/g-<zufällig> = {g:1,v}.
     Für die App sind es normale Einträge in items mit dem Merkmal geh. Sie entscheidet über geh, geschrieben wird hier:
     mit geh nur verschlüsselt, ohne geh offen, und die jeweils andere Fassung verschwindet im selben Schritt. */
  const items=root.collection('items'),meta=root.collection('meta'),b64=b=>{let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(t)},un=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0));
  const key=dmk?crypto.subtle.importKey('raw',un(dmk.replace(/-/g,'+').replace(/_/g,'/')+'=='),'AES-GCM',false,['encrypt','decrypt']):null;
  const enc=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key,new TextEncoder().encode(JSON.stringify(o)))),a=new Uint8Array(12+c.length);a.set(iv);a.set(c,12);return b64(a)};
  const dec=async v=>{const a=un(v);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12)},await key,a.subarray(12))))};
  const bare=({geh,...d})=>d;
  const itemDoc=id=>({
    set:async d=>{const b=fs.batch(),h=H.get(id);
      if(d.geh){if(!key)throw{code:'permission-denied'};
        const big=h?.big||(d.img?(await meta.doc('bild-'+d.img).get()).data()?.d:'')||'',ref=h?.ref||meta.doc('g-'+items.doc().id);
        /* Alte Protokolleinträge mit diesem Namen wandern mit in den geheimen Teil, außer ein sichtbarer Gegenstand heißt genauso */
        const log=[...(h?.log||[])];if(!h)for(const n of new Set([d.name,...(d.old||[])])){if((await items.where('name','==',n).get()).docs.some(x=>x.id!==id))continue;
          (await root.collection('log').where('item','==',n).get()).docs.slice(0,200).forEach(x=>{log.push([x.id,x.data()]);b.delete(x.ref)})}
        const o={id,d:bare(d),big,log};
        b.set(ref,{g:1,v:await enc(o)});b.delete(items.doc(id));
        /* Das offene Bild muss mit weg, außer ein sichtbarer Gegenstand zeigt dasselbe */
        if(d.img&&!(await items.where('img','==',d.img).get()).docs.some(x=>x.id!==id))b.delete(meta.doc('bild-'+d.img));
        await b.commit();H.set(id,{...o,ref})}
      else{b.set(items.doc(id),bare(d));if(h){b.delete(h.ref);if(h.big&&d.img)b.set(meta.doc('bild-'+d.img),{d:h.big});(h.log||[]).forEach(([i,x])=>b.set(root.collection('log').doc(i),x))}
        await b.commit();H.delete(id)}},
    delete:async()=>{const b=fs.batch(),h=H.get(id);b.delete(items.doc(id));if(h)b.delete(h.ref);await b.commit();H.delete(id)}});
  const listenItems=(n,e)=>{let P=null,G=null,run=0;const seen=new Map;
    const emit=()=>{if(!P||!G)return;const ids=new Set(P.docs.map(d=>d.id));
      n({docs:[...P.docs.map(d=>({id:d.id,data:()=>bare(d.data())})),...G.filter(o=>!ids.has(o.id)).map(o=>({id:o.id,data:()=>({...o.d,geh:true})}))],metadata:{fromCache:P.metadata.fromCache||G.cache}})};
    listen(items,s=>{P=s;emit()},e);
    if(!key){G=[];return}
    listen(meta.where('g','==',1),async s=>{const me=++run,l=[];let bad=0;
      for(const d of s.docs){const v=d.data().v;try{if(!seen.has(v))seen.set(v,await dec(v));l.push({...seen.get(v),ref:d.ref})}catch{bad++}}
      if(me!==run)return;if(bad)console.warn(bad+' geheime Einträge passen nicht zum Schlüssel');
      H.clear();l.forEach(o=>H.set(o.id,o));G=l;G.cache=s.metadata.fromCache;emit()},e)};
  db={doc:p=>{const[k,i]=p.split('/');return k==='items'?itemDoc(i):root.collection(k).doc(i)},
    /* In meta liegen auch die großen Bilder, die werden erst beim Aufklappen geholt */
    collection:k=>({onSnapshot:(n,e)=>k==='items'?listenItems(n,e):k==='meta'?listen(root.collection(k).doc('runde'),d=>n({docs:d.exists?[d]:[],metadata:d.metadata}),e):listen(root.collection(k),n,e)}),
    bild:async k=>[...H.values()].find(h=>h.big&&h.d.img===k)?.big||(await meta.doc('bild-'+k).get()).data()?.d,
    regeln:(n,e)=>listen(meta.doc('regeln'),d=>n(d.data()?.t||'',d.metadata.fromCache),e),
    session:(s,n,e)=>listen(root.collection('log').where('s','==',s),n,e)};
}
window.GI={code,link:id=>link(id)+(id==='dm'&&dmk?'.'+dmk:''),dm:!!dmk,bild:k=>db?db.bild(k):Promise.reject()};
window.claude={use:async()=>db};
/* Neue Fassung der App holen, sobald sie wieder in den Vordergrund kommt */
let ver=null;const check=async()=>{try{const v=(await(await fetch('version.json',{cache:'no-store'})).json()).v;if(ver&&v!==ver&&!document.querySelector('dialog[open]'))location.reload();ver=ver||v}catch{}};
check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
}
