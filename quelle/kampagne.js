/* Kampagnen: jede hat eigene Charaktere, Gegenstände, Taschen, Regeln, Bögen und einen eigenen Schlüssel der Spielleitung.
   Die Liste steht in meta/kampagnen {l:{<Kennung>:{n:Name,at,weg}}}, "haupt" ist die erste Kampagne. */
let KL=null,kAlt=false;
const kId=()=>window.GI?.kamp||'haupt',kN=i=>KL?.[i]?.n||(i==='haupt'?'Erste Kampagne':'Kampagne');
const kList=()=>[['haupt',{at:0,...KL?.haupt}],...Object.entries(KL||{}).filter(([i,k])=>i!=='haupt'&&(!k.weg||i===kId())).sort((a,b)=>a[1].at-b[1].at)];
const kKopf=()=>{const b=$('kam');b.hidden=!db?.kamps||!KL;b.disabled=me!=='dm'&&kList().length<2;if(!b.hidden)b.firstChild.textContent=kN(kId())};
const kLad=()=>{if(!db?.kamps||kAlt)return;kAlt=true;db.kamps((l,c)=>{if(!l&&c)return;KL=l||{};kKopf();standMerk();platzE();if(mode?.k==='kamp'&&dlg.open)kampD()},()=>{})};
const kampD=()=>show('Kampagnen',`<p>Jede Kampagne hat eigene Charaktere, Gegenstände, Zauberauswahl und Regeln.</p><div class="wer">${kList().map(([i,k])=>`<div class="kz"><button data-a="kgeh" data-i="${i}" aria-pressed="${i===kId()}"><b>${esc(kN(i))}</b>${i===kId()?'<small>gerade offen</small>':''}</button>${me==='dm'?`<button class="stift" data-a="kname" data-i="${i}" aria-label="${esc(kN(i))} umbenennen">${PEN}</button>`:''}</div>`).join('')}</div>${me!=='dm'?'':kVoll()?`<p class="sub">Mehr als ${KMAX} Kampagnen gehen nicht. Nimm erst eine aus der Liste.</p>`:'<button class="addl" data-a="kneu">Neue Kampagne</button>'}`,{k:'kamp'});
Object.assign(A,{
 kamps:()=>kampD(),
 kgeh:d=>{if(d.i===kId())return dlg.close();GI.wechsel(d.i==='haupt'?'':d.i)},
 kneu:()=>{show('Neue Kampagne','<label class="f">Name der Kampagne<input id="kn" maxlength="50" placeholder="Zum Beispiel Die verlorene Mine"></label><p class="sub">Sie startet leer. Wer sie anlegt, ist dort die Spielleitung. An der jetzigen Kampagne ändert sich nichts.</p><button class="go" data-a="kneus">Kampagne anlegen</button>',{k:'kneu'});$('kn').focus()},
 kneus:async d=>{if(kVoll())return toast(`Mehr als ${KMAX} Kampagnen gehen nicht.`);const n=$('kn').value.trim();if(!n)return toast('Gib der Kampagne einen Namen.');const b=dc.querySelector('[data-a=kneus]');b.disabled=true;
  try{const i=GI.kid();await db.kampSet(i,{n,at:Date.now()});GI.wechsel(i,true)}catch{b.disabled=false;toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.')}},
 kname:d=>show('Kampagne umbenennen',`<label class="f">Name der Kampagne<input id="kn" maxlength="50" value="${esc(kN(d.i))}"></label><button class="go" data-a="knames">Speichern</button>${d.i==='haupt'||d.i===kId()?'':'<button class="bad" data-a="kweg">Aus der Liste nehmen</button>'}`,{k:'kname',i:d.i}),
 knames:()=>{const n=$('kn').value.trim(),{i}=mode;if(!n)return toast('Gib der Kampagne einen Namen.');dlg.close();db.kampSet(i,{n}).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'))},
 kweg:()=>{const{i}=mode,n=kN(i);dlg.close();db.kampSet(i,{weg:1}).catch(()=>{});toast(`${n} ist aus der Liste`,()=>{db.kampSet(i,{weg:0}).catch(()=>{});toast('Rückgängig gemacht')})},
 rege:()=>show('Hausregeln bearbeiten',`<p class="sub">Eine Zeile mit <b># </b> am Anfang ist eine neue Regel. <b>## </b> macht eine Zwischenüberschrift, <b>- </b> einen Punkt in einer Liste und <b>**Wort**</b> fette Schrift.</p><label class="f"><textarea id="rt" class="gross" maxlength="200000" aria-label="Hausregeln" placeholder="# Name der Regel&#10;Was gilt bei euch?"></textarea></label><button class="go" data-a="reges">Speichern</button>`,{k:'rege',alt:RG||''})||($('rt').value=RG||''),
 reges:()=>{let t=$('rt').value.trim();const alt=mode.alt;if((RG||'')!==alt)return toast('Die Regeln wurden gerade woanders geändert. Kopiere deinen Text und öffne sie neu.');if(t&&!t.startsWith('# '))t='# Allgemein\n'+t;dlg.close();rSet(t);toast('Hausregeln gespeichert',()=>{rSet(alt);toast('Rückgängig gemacht')})},
 regk:async()=>{try{const t=await db.regelnHaupt();if(!t)return toast('Dort stehen keine Hausregeln.');rSet(t);toast('Hausregeln übernommen',()=>{rSet('');toast('Rückgängig gemacht')})}catch{toast('Das hat nicht geklappt. Prüfe die Verbindung.')}}
});
const rSet=t=>{RG=t;draw();db.regelnSet(t).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'))};
