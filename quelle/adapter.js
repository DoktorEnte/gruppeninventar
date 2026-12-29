/* Verbindet die App mit Firestore. Der Link enthält hinter # den Gruppencode und optional den Charakter: #CODE.charId */
{
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v)}catch{return''}};
const [c,who='']=decodeURIComponent(location.hash.slice(1)).split('.');
const code=c||store('gi-code');
if(c){store('gi-code',c);
  /* Der Charakter aus dem Link gilt beim ersten Öffnen; wer danach oben umstellt, behält seine Wahl */
  if(who&&store('gi-link')!==location.hash){store('gi-link',location.hash);store('gi-me',who)}}
addEventListener('hashchange',()=>location.reload());
const link=id=>location.origin+location.pathname+'#'+code+(id?'.'+id:'');
let db=null;
if(/^[A-Za-z0-9]{20,}$/.test(code)&&window.GI_CONFIG?.projectId){
  firebase.initializeApp(GI_CONFIG);const fs=firebase.firestore();
  if(GI_CONFIG.emulator)fs.useEmulator('127.0.0.1',GI_CONFIG.emulator);
  const root=fs.collection('runden').doc(code);
  const listen=(q,next,err)=>q.onSnapshot({includeMetadataChanges:true},next,err);
  db={doc:p=>{const[k,i]=p.split('/');return root.collection(k).doc(i)},
    /* In meta liegen auch die großen Bilder, die werden erst beim Aufklappen geholt */
    collection:k=>({onSnapshot:(n,e)=>k==='meta'?listen(root.collection(k).doc('runde'),d=>n({docs:d.exists?[d]:[],metadata:d.metadata}),e):listen(root.collection(k),n,e)}),
    bild:k=>root.collection('meta').doc('bild-'+k).get().then(d=>d.data()?.d),
    session:(s,n,e)=>listen(root.collection('log').where('s','==',s),n,e)};
}
window.GI={code,link,bild:k=>db?db.bild(k):Promise.reject()};
window.claude={use:async()=>db};
/* Neue Fassung der App holen, sobald sie wieder in den Vordergrund kommt */
let ver=null;const check=async()=>{try{const v=(await(await fetch('version.json',{cache:'no-store'})).json()).v;if(ver&&v!==ver&&!document.querySelector('dialog[open]'))location.reload();ver=ver||v}catch{}};
check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
}
