/* Kampagnen: jede hat eigene Charaktere, Gegenstände, Taschen, Regeln, Bögen und einen eigenen Schlüssel der Spielleitung.
   Die Liste steht in meta/kampagnen {l:{<Kennung>:{n:Name,at,weg}}}, "haupt" ist die erste Kampagne. */
let KL=null,kAlt=false;
const kId=()=>window.GI?.kamp||'haupt',kN=i=>KL?.[i]?.n||(i==='haupt'?'Erste Kampagne':'Kampagne');
const kList=()=>[['haupt',{at:0,...KL?.haupt}],...Object.entries(KL||{}).filter(([i,k])=>i!=='haupt'&&(!k.weg||i===kId())).sort((a,b)=>a[1].at-b[1].at)];
/* „Meine Kampagnen“: jede Kampagne, die dieses Gerät schon offen hatte, auch bei anderen Spielleitungen. Nur auf diesem Gerät gespeichert:
   gi-hub {<Code>:{at,k:{<Kampagne>:{n:Name,w:Charakter oder dm,c:{name,bild,ring,farb,color}}}}} */
let HB={};try{HB=JSON.parse(localStorage.getItem('gi-hub')||'{}')||{}}catch{}
const hMerk=()=>{const co=window.GI?.code;if(!co||alsS||GI.neu&&!GI.dm||!ready&&!KL)return;const g=HB[co]||{at:Date.now(),k:{}},alt=JSON.stringify(HB[co]);
 for(const i of Object.keys(g.k))if(KL&&i!=='haupt'&&i!==kId()&&(!KL[i]||KL[i].weg))delete g.k[i];
 if(KL)for(const[i]of kList())g.k[i]={...g.k[i],n:kN(i)};
 const c=me&&me!=='dm'&&get('chars/'+me),e=g.k[kId()]={n:kN(kId()),...g.k[kId()]};if(ready||c){if(me==='dm'){e.w='dm';delete e.c}else if(c){e.w=me;e.c={name:c.name};for(const f of['bild','ring','farb','color'])if(c[f]!=null)e.c[f]=c[f]}}
 HB[co]=g;if(JSON.stringify(g)!==alt)hSp()};
/* Der Wechsel geht auch, wenn die offene Gruppe nicht erreichbar ist */
const HUBA=new Set(['kamps','kgeh','hneu','hneus','hweg','hwegs','close']);
const hSp=()=>{try{localStorage.setItem('gi-hub',JSON.stringify(HB))}catch{}};
const hAnd=()=>Object.entries(HB).filter(([c])=>c!==window.GI?.code).sort((a,b)=>a[1].at-b[1].at);
const kKopf=()=>{const b=$('kam');b.hidden=!(db?.kamps&&KL||hAnd().length);b.disabled=false;if(!b.hidden)b.firstChild.textContent=KL?kN(kId()):'Meine Kampagnen'};
const hKarte=(co,i,k,auf)=>`<button class="hub" data-a="kgeh" data-c="${esc(co)}" data-i="${esc(i)}" aria-pressed="${auf}">${k.c?crest('hub',k.c):`<i class="crest hbl" aria-hidden="true">${k.w==='dm'?DMI:'?'}</i>`}<span><b>${esc(k.n)}</b><small>${esc(k.w==='dm'?'Spielleitung':k.c?.name||'Noch kein Charakter gewählt')}</small></span>${auf?'<em>offen</em>':''}</button>`;
const DMI='<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 2l8.700 5v10L12 22l-8.700-5V7zM12 7l5 8.500H7zM12 2v5M20.700 7L17 15.500M3.300 7L7 15.500M12 22l5-6.500M12 22l-5-6.500"/></svg>';
const kLad=()=>{if(!db?.kamps||kAlt)return;kAlt=true;db.kamps((l,c)=>{if(!l&&c)return;KL=l||{};regN();hMerk();kKopf();standMerk();platzE();if(mode?.k==='kamp'&&dlg.open)kampD()},()=>{})};
const kampD=()=>{hMerk();const co=window.GI?.code||'',an=hAnd(),g=HB[co]||{at:0,k:{}},
 /* Neben jeder Karte ist gleich viel Platz, auch wo es nichts zu tippen gibt */
 hier=(KL?kList():[]).map(([i])=>`<div class="kz">${hKarte(co,i,{...g.k[i],n:kN(i)},i===kId())}${me==='dm'?`<button class="stift" data-a="kname" data-i="${i}" aria-label="${esc(kN(i))} umbenennen">${PEN}</button>`:an.length?'<i class="hlz"></i>':''}</div>`).join(''),
 dort=([c,x])=>Object.entries(x.k).map(([i,k])=>`<div class="kz">${hKarte(c,i,k,false)}<button class="stift hx" data-a="hweg" data-c="${esc(c)}" data-i="${esc(i)}" aria-label="${esc(k.n)} aus der Liste nehmen">×</button></div>`).join('');
 show('Meine Kampagnen',`<div class="wer">${[[g.at,hier],...an.map(x=>[x[1].at,dort(x)])].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}</div>${me!=='dm'||!KL?'':kVoll()?`<p class="sub">Mehr als ${KMAX} eigene Kampagnen gehen nicht. Nimm erst eine aus der Liste.</p>`:'<button class="addl" data-a="kneu">Neue Kampagne leiten</button>'}<button class="addl" data-a="hneu">Kampagne mit Link hinzufügen</button>${tipps()?'<p class="sub">Spielst du auch bei einer anderen Spielleitung? Füge deren Link einmal hier ein, dann reicht dir diese eine App. Möchtest du selbst leiten? Dann füge hier die Einladung ein, die du dafür bekommst. Die Liste gilt nur für dieses Gerät.</p>':''}`,{k:'kamp'})};
const hLink=t=>{let x=t.trim();try{x=decodeURIComponent(x)}catch{}return x.match(/#([A-Za-z0-9]{20,}(?:~[a-z0-9]{6,20})?(?:\.[\w-]+){0,2})/)?.[1]||''};
Object.assign(A,{
 kamps:()=>kampD(),
 kgeh:d=>{const k=d.i==='haupt'?'':d.i;if(d.c&&d.c!==window.GI?.code)return GI.geh(d.c,k);if(d.i===kId())return dlg.close();GI.wechsel(k)},
 hneu:()=>{show('Kampagne hinzufügen','<p>Kopiere den Link, den du bekommen hast, und füge ihn hier ein. Das geht auch mit einer Einladung, selbst Spielleitung zu werden.</p><label class="f">Link<input id="hl" type="url" autocomplete="off" autocapitalize="off" placeholder="https://…"></label><button class="go" data-a="hneus">Hinzufügen und öffnen</button>',{k:'hneu'});$('hl').focus()},
 hneus:()=>{const h=hLink($('hl').value);if(!h)return toast('Das ist kein Link zu einem Abenteuerbuch. Kopiere ihn am besten noch einmal ganz.');if(!window.GI?.ein)return toast('Das geht nur in der echten App.');dc.querySelector('[data-a=hneus]').disabled=true;GI.ein(h)},
 hweg:d=>{const x=HB[d.c]?.k[d.i];if(!x)return;show('Aus der Liste nehmen',`<p><b>${esc(x.n)}</b> verschwindet nur aus deiner Liste auf diesem Gerät. In der Kampagne selbst ändert sich nichts. Mit dem Link kannst du sie jederzeit wieder hinzufügen.</p>${x.w==='dm'?'<p>Du bist dort die Spielleitung. Bewahre deinen eigenen Link gut auf.</p>':''}<div class="yn"><button class="go" data-a="hwegs">Ja, herausnehmen</button><button data-a="kamps">Nein</button></div>`,{k:'hweg',c:d.c,i:d.i})},
 hwegs:()=>{const{c,i}=mode;delete HB[c]?.k[i];if(!Object.keys(HB[c]?.k||{}).length)delete HB[c];hSp();kKopf();kampD()},
 kneu:()=>{show('Neue Kampagne','<label class="f">Name der Kampagne<input id="kn" maxlength="50" placeholder="Zum Beispiel Die verlorene Mine"></label><label class="f">Regeln<select id="kr"><option value="">D&amp;D 5e (2014)</option><option value="24">D&amp;D 5.5e (2024)</option></select></label><p class="sub">Sie startet leer. Wer sie anlegt, ist dort die Spielleitung. An der jetzigen Kampagne ändert sich nichts.</p><button class="go" data-a="kneus">Kampagne anlegen</button>',{k:'kneu'});$('kn').focus()},
 kneus:async d=>{if(kVoll())return toast(`Mehr als ${KMAX} Kampagnen gehen nicht.`);const n=$('kn').value.trim();if(!n)return toast('Gib der Kampagne einen Namen.');const b=dc.querySelector('[data-a=kneus]');b.disabled=true;
  try{const i=GI.kid();await db.kampSet(i,{n,at:Date.now(),...($('kr').value?{r:$('kr').value}:{})});GI.wechsel(i,true)}catch{b.disabled=false;toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.')}},
 kname:d=>show('Kampagne umbenennen',`<label class="f">Name der Kampagne<input id="kn" maxlength="50" value="${esc(kN(d.i))}"></label><button class="go" data-a="knames">Speichern</button>${d.i==='haupt'||d.i===kId()?'':'<button class="bad" data-a="kweg">Aus der Liste nehmen</button>'}`,{k:'kname',i:d.i}),
 knames:()=>{const n=$('kn').value.trim(),{i}=mode;if(!n)return toast('Gib der Kampagne einen Namen.');dlg.close();db.kampSet(i,{n}).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'))},
 kweg:()=>{const{i}=mode,n=kN(i);dlg.close();db.kampSet(i,{weg:1}).catch(()=>{});toast(`${n} ist aus der Liste`,()=>{db.kampSet(i,{weg:0}).catch(()=>{});toast('Rückgängig gemacht')})},
 rege:()=>show('Hausregeln bearbeiten',`<p class="sub">Eine Zeile mit <b># </b> am Anfang ist eine neue Regel. <b>## </b> macht eine Zwischenüberschrift, <b>- </b> einen Punkt in einer Liste und <b>**Wort**</b> fette Schrift.</p><label class="f"><textarea id="rt" class="gross" maxlength="200000" aria-label="Hausregeln" placeholder="# Name der Regel&#10;Was gilt bei euch?"></textarea></label><button class="go" data-a="reges">Speichern</button>`,{k:'rege',alt:RG||''})||($('rt').value=RG||''),
 reges:()=>{let t=$('rt').value.trim();const alt=mode.alt;if((RG||'')!==alt)return toast('Die Regeln wurden gerade woanders geändert. Kopiere deinen Text und öffne sie neu.');if(t&&!t.startsWith('# '))t='# Allgemein\n'+t;dlg.close();rSet(t);toast('Hausregeln gespeichert',()=>{rSet(alt);toast('Rückgängig gemacht')})},
 regk:async()=>{try{const t=await db.regelnHaupt();if(!t)return toast('Dort stehen keine Hausregeln.');rSet(t);toast('Hausregeln übernommen',()=>{rSet('');toast('Rückgängig gemacht')})}catch{toast('Das hat nicht geklappt. Prüfe die Verbindung.')}}
});
const rSet=t=>{RG=t;draw();db.regelnSet(t).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'))};
