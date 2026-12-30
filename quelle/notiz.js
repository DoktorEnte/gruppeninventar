/* Notizbuch der Gruppe: meta/n-<id> {nb:1,a:Art,t:Titel,x:Text,o:Ort,z:erledigt,img,th,s:Session,at,by}. Alle in der Runde lesen und schreiben.
   Private Notizen: meta/p-<id> {pn:Kennung des Schlüssels,v:verschlüsselt}. Der Schlüssel liegt nur auf dem Gerät, das sie geschrieben hat. */
const NA={s:['Sessions','Neuer Eintrag','Was ist an dem Abend passiert?'],p:['NPCs','Neuer NPC','Wer ist das, und was wisst ihr über die Person?'],q:['Quests','Neue Quest','Worum geht es, und wer hat euch beauftragt?'],m:['Privat','Neue private Notiz','Nur für dich']};
let nv='s',NO=null,noOn=false;const NP=new Map,npOn=new Set;
P.person='M12 3a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM3 21c.5-5 4-7.500 9-7.500s8.500 2.500 9 7.500z';
try{const a=localStorage.getItem('gi-nv');if(NA[a])nv=a}catch{}
const nF=()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.');
const noLad=()=>{if(noOn||!db?.notiz)return;noOn=true;db.notiz((m,c)=>{if(m.size||!c){NO=m;draw()}},()=>{noOn=false;toast('Die Notizen lassen sich gerade nicht laden.')})};
const npLad=()=>{if(npOn.has(me)||!db?.privat)return;const w=me;npOn.add(w);db.privat(w,m=>{NP.set(w,m);draw()},()=>npOn.delete(w))};
const nGet=(a,i)=>a==='m'?NP.get(me)?.get(i):NO?.get(i);
/* Namen von NPCs, Quests und Gegenständen werden im Text antippbar */
let nlK=[],nlR=null;
const nlNeu=()=>{const m=new Map;for(const[i,x]of all('items'))if(!x.geh&&x.name.length>3)m.set(esc(x.name),['i',i]);for(const[i,x]of NO||[])if(x.a!=='s'&&x.t.length>2)m.set(esc(x.t),['n',i]);
 nlK=m;const l=[...m.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));nlR=l.length?new RegExp(`(^|[^\\p{L}\\p{N}&;])(${l.join('|')})(?![\\p{L}\\p{N}])`,'gu'):null};
const nTxt=(x,ich)=>blks(x||'').split(/(<[^>]+>)/).map(s=>s[0]==='<'||!nlR?s:s.replace(nlR,(g,v,n)=>{const[a,i]=nlK.get(n);return i===ich?g:`${v}<button class="nl" data-a="nlk" data-x="${a}" data-i="${esc(i)}">${n}</button>`})).join('');
const nFuss=x=>`<p class="zul">${x.by?esc(x.by)+', ':''}${wann(x.at)}</p>`;
const nLeib=(i,x,priv)=>`<div class="rt">${x.img&&!priv?big({...x,name:x.t}):''}${x.x?nTxt(x.x,i):'<p class="sub">Hier steht noch nichts.</p>'}${nFuss(x)}</div>`;
function nKart(i,x){const priv=nv==='m',k='n:'+i,o=open.has(k),v=x.x?.split('\n').find(z=>z.trim())?.replace(/^(#+|--?|\|) ?/,'').replace(/\*\*/g,'')||'';
 return`<section class="bag nk_${x.z?' zu':''}"><h3><button data-a="open" data-i="${esc(k)}" aria-expanded="${o}">${x.a==='p'?pic({...x,type:'person'}):''}<span>${esc(x.t)}${x.a==='p'&&x.o?`<small>${esc(x.o)}</small>`:!o&&v?`<small class="one1">${esc(v)}</small>`:''}</span>${STI}</button></h3>${o?nLeib(i,x,priv)+`<div class="kx">${x.a==='q'&&!priv?`<button data-a="nz" data-i="${esc(i)}">${x.z?'Wieder offen':'Erledigt'}</button>`:''}<button data-a="ned" data-i="${esc(i)}">Bearbeiten</button>${priv?`<button class="go" data-a="nteil" data-i="${esc(i)}">Mit der Gruppe teilen</button>`:''}</div>`:''}</section>`}
function notH(){noLad();nlNeu();const kopf=`<div class="sort nt" role="group" aria-label="Notizen">${Object.entries(NA).map(([k,[n]])=>`<button data-a="nv" data-i="${k}" aria-pressed="${nv===k}">${n}</button>`).join('')}</div>`,priv=nv==='m',ende=h=>`<div class="one reg notz">${kopf}${h}</div>`;
 if(!db?.notiz)return ende('<p class="empty">Notizen gibt es nur in der Web-Fassung.</p>');
 if(priv){if(!me||me!=='dm'&&!get('chars/'+me))return ende('<p class="empty">Sag der App zuerst, wer du bist.</p><button class="go" data-a="werd">Charakter wählen</button>');
  if(me==='dm'&&!GI.dm)return ende('<p class="empty">Private Notizen der Spielleitung gibt es nur mit dem Link der Spielleitung.</p>');npLad()}
 const M=priv?NP.get(me):NO;if(!M)return ende('<p class="empty">Notizen werden geladen …</p>');
 const l=[...M].filter(([,x])=>priv||x.a===nv).sort(nv==='p'?(a,b)=>a[1].t.localeCompare(b[1].t,'de'):nv==='s'?(a,b)=>(b[1].s||0)-(a[1].s||0)||(b[1].c||0)-(a[1].c||0):(a,b)=>!!a[1].z-!!b[1].z||(b[1].c||0)-(a[1].c||0));
 const zu=l.findIndex(x=>x[1].z),leer={s:'Noch kein Eintrag. Haltet hier fest, was an euren Abenden passiert.',p:'Noch niemand eingetragen. Sammelt hier, wen ihr trefft.',q:'Noch keine Quest eingetragen.',m:'Noch keine private Notiz.'}[nv];
 return ende(`<p class="sub ntp">${priv?`Nur du kannst das lesen, ${me==='dm'?'auch die Spieler nicht.':'auch die Spielleitung nicht. Die Notizen lassen sich nur auf diesem Gerät öffnen. <button class="nl" data-a="ngeraet">Weiteres Gerät einrichten</button>'}`:'Das sehen und bearbeiten alle in der Gruppe.'}</p><button class="addl" data-a="ned" data-i=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${NA[nv][1]}</button>${l.map(([i,x],n)=>(nv==='q'&&n===zu?'<h4 class="erl">Erledigt</h4>':'')+nKart(i,x)).join('')||`<p class="empty">${leer}</p>`}`)}
/* Entwurf: Getipptes bleibt auf dem Gerät, bis gespeichert ist */
const nEk=()=>LS('gi-ne')+':'+(mode.a==='m'?me:'')+mode.a+(mode.i||''),nFeld=()=>({t:$('nt')?.value,x:$('nx').value,o:$('no')?.value});
dc.addEventListener('input',()=>{if(mode?.k==='note')try{localStorage.setItem(nEk(),JSON.stringify({...nFeld(),at:mode.at}))}catch{}});
const nWeg=k=>{try{localStorage.removeItem(k)}catch{}};
function nEdit(i){const a=nv,alt=i?nGet(a,i):null;if(i&&!alt)return;const m={k:'note',a,i,at:alt?.at||0};let x=alt||{t:a==='s'?SN(S()):''},e=null;mode=m;try{e=JSON.parse(localStorage.getItem(nEk())||'null')}catch{}if(e&&e.at===m.at)x={...x,...e};else e=null;
 show(i?'Bearbeiten':NA[a][1],`${a==='p'?bildF({...x,type:'person'}):''}<label class="f">${a==='p'?'Name':'Titel'}<input id="nt" maxlength="100" value="${esc(x.t)}"></label>${a==='p'?`<label class="f">Ort oder Rolle<input id="no" maxlength="100" placeholder="Zum Beispiel Händler in Vallaki" value="${esc(x.o)}"></label>`:''}<label class="f">Text<textarea id="nx" class="gross" maxlength="30000" placeholder="${NA[a][2]}">${esc(x.x)}</textarea></label><button class="go" data-a="nsave">Speichern</button>${i?'<button class="bad" data-a="ndel">Löschen</button>':''}`,m);if(e)toast('Dein angefangener Text ist noch da.')}
const nSet=(a,i,d)=>(a==='m'?db.privatSet(me,i,d):db.notizSet(i,d)).catch(nF);
Object.assign(A,{
 nv:d=>{nv=d.i;try{localStorage.setItem('gi-nv',nv)}catch{}render();scrollTo(0,0)},
 ned:d=>nEdit(d.i),
 nsave:()=>{const{a,i,at}=mode,f=nFeld(),t=f.t.trim(),alt=i?nGet(a,i):null;if(!t)return toast(a==='p'?'Trag einen Namen ein.':'Gib der Notiz einen Titel.');if(i&&alt&&alt.at!==at)return toast('Jemand hat das gerade geändert. Kopiere deinen Text und öffne die Notiz neu.');
  const k=nEk(),n=i||uid(),d={c:Date.now(),s:S(),...alt,a,t,x:f.x.trim(),...(a==='p'?{o:f.o.trim(),...bildP()}:{}),at:Date.now(),by:by()};nWeg(k);dlg.close();open.add('n:'+n);nSet(a,n,d);
  toast('Gespeichert',()=>{nSet(a,n,alt);toast('Rückgängig gemacht')})},
 ndel:()=>{const{a,i}=mode,alt=nGet(a,i);nWeg(nEk());dlg.close();if(!alt)return;nSet(a,i,null);toast(`„${alt.t}“ gelöscht`,()=>{nSet(a,i,alt);toast('Rückgängig gemacht')})},
 nz:d=>{const x=NO.get(d.i);if(!x)return;nSet('q',d.i,{...x,z:x.z?0:1,at:Date.now(),by:by()});toast(x.z?`„${x.t}“ ist wieder offen`:`„${x.t}“ ist erledigt`,()=>{nSet('q',d.i,x);toast('Rückgängig gemacht')})},
 nteil:d=>show('Mit der Gruppe teilen',`<p>Danach können alle die Notiz lesen und bearbeiten, auch die Spielleitung. Wo soll sie stehen?</p><div class="wsl">${['s','p','q'].map(k=>`<button data-a="nteils" data-x="${k}">${NA[k][0]}</button>`).join('')}</div>`,{k:'nteil',i:d.i}),
 nteils:d=>{const{i}=mode,x=NP.get(me)?.get(i),w=me;dlg.close();if(!x)return;const n=uid(),y={...x,a:d.x,s:S(),at:Date.now(),by:by()};db.privatTeil(w,i,n,y).catch(nF);nv=d.x;open.add('n:'+n);render();toast(`Geteilt unter „${NA[d.x][0]}“`,()=>{Promise.all([db.privatSet(w,i,x),db.notizSet(n,null)]).catch(nF);toast('Wieder nur für dich')})},
 nlk:d=>{if(d.x==='i'){const x=get('items/'+d.i);if(x)show(x.name,`<div class="det">${big(x)}<div class="dt"><p>${esc(x.desc||'Hier steht noch keine Beschreibung.')}</p></div></div>`,{k:'nlk'});return}const x=NO?.get(d.i);if(x)show(x.t,`${x.o?`<p class="sub">${esc(x.o)}</p>`:''}${nLeib(d.i,x)}`,{k:'nlk'})},
 ngeraet:()=>show('Weiteres Gerät einrichten',`<p>Schick dir den Link selbst und öffne ihn auf dem anderen Gerät. Gib ihn niemandem: Wer ihn hat, kann deine privaten Notizen lesen.</p><button class="go" data-a="nlink">${navigator.share?'Link senden':'Link kopieren'}</button><hr><label class="f">Oder hier den Link vom anderen Gerät einfügen<input id="nkey" autocomplete="off" autocapitalize="off" maxlength="300"></label><button data-a="nkeys">Übernehmen</button>`,{k:'ngeraet'}),
 nlink:async()=>{const url=GI.nlink(me);try{if(navigator.share)return void await navigator.share({title:'Meine Notizen',url})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);toast('Link kopiert')}catch{toast(url)}},
 nkeys:()=>{if(!GI.nkNeu(me,$('nkey').value.trim()))return toast('Das ist nicht der Link für deine Notizen.');location.reload()}
});
