/* Privater Bereich: Gegenstände, die nur der Charakter selbst und die Spielleitung sehen. Sie liegen verschlüsselt in meta/pp-<Charakter>
   und stehen nie in items, inv oder log. So fehlen sie bei allen anderen auch in „Gegenstände“, in der Suche und im Protokoll. */
let PR=new Map,privW=null,privAb=null;
const privSieht=h=>!isT(h)&&(me===h||dmOn());
function privStart(){const w=dmOn()?'dm':me&&me!=='dm'?me:'';if(!db?.privAn||w===privW)return;privAb?.();privAb=null;privW=w;PR=new Map;if(!w)return;
 privAb=db.privAn(w,m=>{if(privW!==w)return;PR=m;draw()},()=>{})}
const privL=h=>privSieht(h)?(PR.get(h)||[]):[];
const privKg=h=>privL(h).reduce((n,[,d])=>n+d.qty*kgOf(d),0),privTu=h=>privL(h).filter(([,d])=>d.tuned&&d.att).length;
const privF=()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.');
/* Unauffällig ganz unten in der Tasche. In der Übersicht der Spielleitung nur, wo auch etwas liegt */
function privH(h){if(!privSieht(h)||!db?.privAn)return'';privStart();const l=[...privL(h)].sort((a,b)=>a[1].name.localeCompare(b[1].name,'de'));if(me!==h&&sel==='all'&&!l.length)return'';
 const k='priv-'+h,o=open.has(k);
 return`<div class="pri"><button class="prb" data-a="open" data-i="${esc(k)}" aria-expanded="${o}">${LOCK}<span>Privat${l.length?` (${l.length})`:''}</span><i class="cv"></i></button>${o?`${tipps()?`<p class="sub">${me===h?'Das sehen nur du und die Spielleitung.':`Das sehen nur ${esc(nm(h))} und du.`}</p>`:''}${l.map(([id,d])=>privZ(h,id,d)).join('')}<button class="addl" data-a="prn" data-h="${esc(h)}">Privat hinzufügen</button>`:''}</div>`}
const privZ=(h,id,d)=>{const k='pr-'+id,o=open.has(k),b=(a,t,l,x='')=>`<button data-a="${a}" data-h="${esc(h)}" data-i="${esc(id)}" aria-label="${l||t}"${x}>${t}</button>`;
 return`<div class="prz"><button class="prn" data-a="open" data-i="${esc(k)}" aria-expanded="${o}">${pic(d)}<span>${esc(d.name)}${d.note?`<small>${esc(d.note)}</small>`:''}</span>${multi(d)||d.qty>1?`<b>${esc(d.qty)}×</b>`:''}<i class="cv"></i></button>${o?det('',d,`<div class="kx">${multi(d)||d.qty>1?b('prq','−','Eins weniger',` data-d="-1"${d.qty<2?' disabled':''}`)+`<span class="q">${esc(d.qty)}</span>`+b('prq','+','Eins mehr',' data-d="1"'):''}${d.att?b('prt',d.tuned?'Eingestimmt ✓':'Einstimmen','',` aria-pressed="${!!d.tuned}"`):''}${b('pre','Bearbeiten')}${b('prz','Allen zeigen')}</div>`,'',{h,v:d,id,p:1}):''}</div>`};
const privD=(h,id)=>(PR.get(h)||[]).find(x=>x[0]===id)?.[1];
const privSet=(h,id,d,msg,alt)=>{db.privSet(h,id,d,alt).catch(privF);toast(msg,alt&&(()=>{db.privSet(h,id,alt,d).catch(privF);toast('Rückgängig gemacht')}))};
function privE(h,id,i={}){show(id?'Privaten Gegenstand ändern':'Neuer privater Gegenstand',(id?'':voB(i))+itemF(i)+`<label class="f" id="qf"${multi({type:i.type||'sonst'})?'':' hidden'}>Anzahl<input id="iqty" type="number" inputmode="numeric" min="1" value="${esc(i.qty||1)}"></label><label class="f">Notiz<input id="prno" maxlength="200" value="${esc(i.note)}" placeholder="Zum Beispiel wo du ihn versteckst"></label><p class="sub">${me===h?'Das sehen nur du und die Spielleitung.':`Das sehen nur ${esc(nm(h))} und du.`}</p><div class="row"><button class="go" data-a="prs">Speichern</button>${id?'<button class="bad" data-a="prw">Löschen</button>':''}</div>`,{k:'priv',h,id});if(!id&&!i.vo)$('iname').focus()}
/* Aus der Tasche oder, für die Spielleitung, aus dem Ordner „Geheim“ */
const privQ=h=>[...bag(h).filter(x=>x[1].h===h&&!isBag(x[1])).map(([id,v])=>['inv/'+id,cat(v.item,v),v.qty,'']),...(dmOn()?all('items').filter(x=>x[1].geh).map(([id,i])=>['items/'+id,i,1,'Ordner „Geheim“']):[])].sort((a,b)=>a[1].name.localeCompare(b[1].name,'de'));
const doppelN=(i,id)=>all('items').some(([k,y])=>k!==id&&y.name===i.name);
async function privRein(h,p){const[c,id]=p.split('/'),v=c==='inv'?get(p):null,it=v?v.item:id,o=get('items/'+it);if(c==='inv'?!v||v.h!==h:!o?.geh)return toast('Der Gegenstand liegt dort nicht mehr.');
 if(!ready||!navigator.onLine)return toast('Dafür brauchst du eine Verbindung.');const i=o||cat(it,v),m=multi(i),{geh,...r}=i,ops=[...(v?[[p,null]]:[]),...(!o||m&&v?[]:[['items/'+it,null]])],
  d={...r,qty:v?.qty||1,note:v?.note||'',tuned:!!v?.tuned,gu:v?.gu||0,item:it};dlg.close();undo=null;open.add('priv-'+h);
 try{await db.privTausch({h,id:m?uid():it,d,ops,rein:true,namen:m?[]:[i.name,...(i.old||[])]});toast(`${i.name} ist jetzt privat`)}catch{privF()}}
async function privRaus(h,id){const x=privD(h,id);if(!x)return toast('Der Gegenstand liegt dort nicht mehr.');if(!ready||!navigator.onLine)return toast('Dafür brauchst du eine Verbindung.');
 const{qty,note,tuned,item,log,gu,...i}=x,m=multi(i),da=m&&all('items').find(([,y])=>!y.geh&&multi(y)&&slug(y.name)===slug(i.name)),it=da?da[0]:item&&!roh('items/'+item)?item:uid(),b=packs(h),s=same(h,it,note,b),
  ops=[...(da?[]:[['items/'+it,i]]),s?['inv/'+s[0],{...s[1],qty:s[1].qty+qty,at:Date.now(),s:S()}]:[invId({...i,id:it}),{h,item:it,name:i.name,type:i.type,qty,note:note||'',tuned:!!tuned,gu:gu||0,at:Date.now(),s:S(),b}],...(log?.length?[]:[L(i.name,qty,'',h)])];
 dlg.close();undo=null;try{await db.privTausch({h,id,d:x,ops,rein:false});toast(`${i.name} sehen jetzt alle`)}catch{privF()}}
Object.assign(A,{
 prn:d=>{const l=privQ(d.h);show('Privat hinzufügen',`<button class="go" data-a="prneu">Neu anlegen</button>${l.length?`<h3>${d.h===me?'Oder aus deiner Tasche':'Oder von hier'}</h3>${l.map(([p,i,q,w])=>`<div class="hit">${pic(i)}<div>${esc(i.name)}${q>1?` (${esc(q)})`:''}<small>${esc(w||TY[i.type])}</small></div><button class="at" data-a="prh" data-i="${esc(p)}" aria-label="${esc(i.name)} privat ablegen">Hierher</button></div>`).join('')}`:''}`,{k:'prn',h:d.h})},
 prneu:()=>privE(mode.h),
 prh:d=>{const h=mode.h,x=privQ(h).find(y=>y[0]===d.i);if(!x)return;if(!d.i.startsWith('inv/'))return privRein(h,d.i);show('Privat ablegen?',`<p><b>${esc(x[1].name)}</b> verschwindet für alle anderen aus der Tasche${multi(x[1])?'.':doppelN(x[1],get(d.i)?.item)?' und aus „Gegenstände“.':', aus „Gegenstände“ und aus dem Protokoll.'}</p>${!multi(x[1])&&doppelN(x[1],get(d.i)?.item)?'<p class="sub">Andere besitzen auch so etwas. Darum bleiben die alten Zeilen im Protokoll stehen.</p>':''}${multi(x[1])?'<p class="sub">Unter „Gegenstände“ bleibt die Sorte stehen, nur deine Stücke zählen dort nicht mehr mit.</p>':''}<div class="yn"><button class="go" data-a="prhja">Ja, privat ablegen</button><button data-a="close">Nein</button></div>`,{k:'prh',h,p:d.i})},
 prhja:()=>privRein(mode.h,mode.p),
 pre:d=>{const x=privD(d.h,d.i);if(x)privE(d.h,d.i,x)},
 prs:()=>{const{h,id}=mode,name=$('iname').value.trim(),alt=id&&privD(h,id);if(!name)return toast('Gib dem Gegenstand einen Namen.');const kg=kgIn();if(Number.isNaN(kg))return toast('Das Gewicht muss eine Zahl sein, zum Beispiel 1,5.');if(id&&!alt)return dlg.close();
  const type=$('itype').value,d={by:by(),at:Date.now(),...alt,kg,magic:$('imag').checked,att:$('iatt').checked,name,type,desc:$('idesc').value.trim(),...bildP(),...symP(),qty:multi({type})?num('iqty',999)||1:1,note:$('prno').value.trim()};
  dlg.close();open.add('priv-'+h);privSet(h,id||uid(),d,id?`${name} gespeichert`:`${name} privat angelegt`,alt)},
 prq:d=>{const x=privD(d.h,d.i),q=Math.max(1,Math.min(999,x?.qty+ +d.d));if(x&&q!==x.qty)privSet(d.h,d.i,{...x,qty:q},`${x.name}: jetzt ${q}`,x)},
 prt:d=>{const x=privD(d.h,d.i);if(x)privSet(d.h,d.i,{...x,tuned:!x.tuned},x.tuned?`Nicht mehr auf ${x.name} eingestimmt`:`Auf ${x.name} eingestimmt`,x)},
 prw:()=>{const{h,id}=mode,x=privD(h,id);if(!x)return dlg.close();show('Privaten Gegenstand löschen?',`<p><b>${esc(x.name)}</b> ist danach weg.</p><div class="yn"><button class="bad" data-a="prwja">Ja, löschen</button><button data-a="close">Nein</button></div>`,{k:'prw',h,id})},
 prwja:()=>{const{h,id}=mode,x=privD(h,id);dlg.close();if(x){db.privSet(h,id,null,x).catch(privF);toast(`${x.name} gelöscht`)}},
 prz:d=>{const x=privD(d.h,d.i);if(x)show('Allen zeigen?',`<p><b>${esc(x.name)}</b> kommt in die normale Tasche. Dann sehen ihn alle, auch unter „Gegenstände“${x.log?.length?' und wieder im Protokoll':''}.</p>${x.note?`<p class="sub">Auch deine Notiz wird sichtbar: ${esc(x.note)}</p>`:''}<div class="yn"><button class="go" data-a="przja">Ja, allen zeigen</button><button data-a="close">Nein</button></div>`,{k:'prz',h:d.h,id:d.i})},
 przja:()=>privRaus(mode.h,mode.id)
});
