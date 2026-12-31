/* Plätze für andere Spielleiter. Jeder Platz ist ein eigener, leerer Bereich mit eigenem Code. Freigeben und sperren kann sie nur,
   wer den Link der Spielleitung der ersten Gruppe hat, das prüfen die Firestore-Regeln. Der Schlüssel der neuen Spielleitung entsteht erst
   auf deren Gerät, geheime Gegenstände dort kann also auch der Verwalter nicht lesen. */
let PL=null,plOn=false;
const plLad=()=>{if(plOn||!db?.platze)return;plOn=true;db.platze(l=>{PL=l;draw();if(mode?.k==='platz'&&dlg.open)plD()},()=>{PL=null})};
const plB=()=>{plLad();return PL?mzB('platz','Andere Spielleiter','M4 21V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2.500a1 1 0 0 0 1 .5h14M11.500 7v7M8 10.500h7'):''};
const plD=()=>show('Andere Spielleiter',`<p>Jeder Platz ist ein eigenes, leeres Abenteuerbuch mit bis zu ${KMAX} Kampagnen. Niemand dort sieht etwas von euch, und Zauber und Klassen sind schon drin.</p>${PL.map(([c,x])=>`<div class="hit"><div>${esc(x.n)}<small>${x.an?'freigegeben':'gesperrt'}</small></div><button data-a="plan" data-i="${esc(c)}">${x.an?'Sperren':'Freigeben'}</button>${x.an?`<button data-a="pllink" data-i="${esc(c)}">Einladung</button>`:''}</div>`).join('')}<button class="addl" data-a="plneu">Platz freigeben</button>`,{k:'platz'});
const teil=async(url,text,ok)=>{try{if(navigator.share){await navigator.share({title:'Abenteuerbuch',text,url});return true}}catch(e){if(e.name==='AbortError')return false}try{await navigator.clipboard.writeText(url);toast(ok);return true}catch{toast(url);return false}};
/* Weitere Kampagnen: in vergebenen Plätzen (haupt.g) höchstens KMAX */
const KMAX=3,kVoll=()=>!!KL?.haupt?.g&&kList().filter(([,k])=>!k.weg).length>=KMAX;
/* Einrichten: Wer die Einladung zuerst öffnet, wird dort die Spielleitung */
let peOn=false;
function platzE(){if(!window.GI?.neu||GI.dm||peOn)return;peOn=true;if(KL?.haupt)return show('Schon eingerichtet','<p>Diese Einladung wurde bereits benutzt. Öffne den Link, den du beim Einrichten gesichert hast. Spieler brauchen den Link ihrer Spielleitung.</p>',{k:'schon'});
 show('Dein Abenteuerbuch',`<p>Hier entsteht das Buch für deine Gruppe. Du bist die Spielleitung.</p><label class="f">Name deiner Kampagne<input id="kn" maxlength="50" placeholder="Zum Beispiel Die verlorene Mine"></label><button class="go" data-a="pein">Einrichten</button>`,{k:'pein'})}
Object.assign(A,{
 platz:()=>plD(),
 plneu:()=>{show('Platz freigeben','<label class="f">Für wen?<input id="pn" maxlength="50" placeholder="Name der Spielleitung"></label><label class="ck"><input id="pr" type="checkbox"> Eure Hausregeln als Vorlage mitgeben</label><button class="go" data-a="plneus">Freigeben</button>',{k:'plneu'});$('pn').focus()},
 plneus:async()=>{const n=$('pn').value.trim(),r=$('pr').checked,b=dc.querySelector('[data-a=plneus]');if(!n)return toast('Trag einen Namen ein.');b.disabled=true;try{await db.platzNeu(n,r?await db.regelnHaupt():'');plD();toast(`Platz für ${n} ist frei. Schick jetzt die Einladung.`)}catch{b.disabled=false;toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.')}},
 plan:d=>{const x=PL.find(([c])=>c===d.i)?.[1];if(!x)return;const s=an=>db.platzSet(d.i,{an}).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'));if(!x.an){s(true);return toast(`${x.n} hat wieder Zugang`)}
  show('Platz sperren',`<p>Alle Links von <b>${esc(x.n)}</b> und den Spielern dort funktionieren dann nicht mehr. Die Daten bleiben erhalten, du kannst den Platz jederzeit wieder freigeben.</p><div class="yn"><button class="go" data-a="plzu">Ja, sperren</button><button data-a="platz">Nein</button></div>`,{k:'plzu',s,n:x.n})},
 plzu:()=>{const{s,n}=mode;s(false);plD();toast(`${n} ist gesperrt`)},
 pllink:d=>{const x=PL.find(([c])=>c===d.i)?.[1];teil(db.platzLink(d.i),`Dein eigenes Abenteuerbuch, ${x.n}. Der Link richtet es ein und ist nur für dich:`,'Einladung kopiert')},
 pein:async()=>{const n=$('kn').value.trim(),b=dc.querySelector('[data-a=pein]');if(!n)return toast('Gib der Kampagne einen Namen.');b.disabled=true;
  try{if(await db.belegt()){peOn=false;return platzE()}const v=await db.vorlage().catch(()=>'');await db.kampSet('haupt',{n,g:1,...(v?{v:1}:{})});const url=GI.gruenden();show('Sichere deinen Link',`<p>Das ist dein Schlüssel als Spielleitung. Schick ihn dir selbst oder speichere ihn als Lesezeichen. Ohne ihn kommst du auf einem neuen Gerät nicht mehr an deine geheimen Gegenstände.</p><p class="sub">Gib ihn niemandem. Links für deine Spieler findest du später unter „Menü“.</p><button class="go" data-a="psich">Link sichern</button><button data-a="plos">Weiter zum Abenteuerbuch</button>`,{k:'plos',url})}
  catch{b.disabled=false;toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.')}},
 psich:()=>teil(mode.url,'Mein Link als Spielleitung:','Link kopiert'),
 plos:()=>GI.ein(mode.url.split('#')[1]),
 regv:async()=>{try{const t=await db.vorlage();if(!t)return toast('Die Vorlage ist leer.');rSet(t);toast('Hausregeln übernommen',()=>{rSet('');toast('Rückgängig gemacht')})}catch{toast('Das hat nicht geklappt. Prüfe die Verbindung.')}}
});
/* Die Spielleitung öffnet die App so, wie ein Spieler sie sieht. Gilt nur bis „Beenden“ oder bis zum Neuladen, auf dem Gerät wird nichts umgestellt.
   Änderungen sind echt. Private Notizen des Spielers bleiben zu, ausgeblendete Charaktere erscheinen wie bei ihm */
let alsS=null;
function alsZ(){const h=alsS?.h;let b=$('als');dcm.classList.toggle('als',!!h);if(!h)return b?.remove();if(!b){b=document.createElement('div');b.id='als';b.setAttribute('role','status');document.querySelector('.top').before(b)}
 b.innerHTML=`<span>Du siehst die App wie <b>${esc(nm(h))}</b></span><button data-a="alsx">Beenden</button>`}
const dcm=document.body,alsG=(m,a,s)=>{BL={};me=m;held='';hEd='';open.clear();if(such)such=false;area=a;sel=s;grp_(false);render();alsZ();scrollTo(0,0)};
Object.assign(A,{
 als:()=>show('Als Spieler ansehen',`<p>Du siehst die App dann genau wie dieser Spieler, mit denselben Knöpfen.</p><div class="wer">${chars().map(([i,c])=>`<button data-a="alsj" data-i="${esc(i)}">${crest(i,c)}<span><b>${esc(c.name)}</b>${c.player?`<small style="display:block">${esc(c.player)}</small>`:''}</span></button>`).join('')}</div><p class="sub">Achtung: Was du dort änderst, gilt wirklich, auch für den Spieler. Seine privaten Notizen bleiben für dich zu.</p>`,{k:'als'}),
 alsj:d=>{if(!dmOn()||!get('chars/'+d.i))return;dlg.close();undo=null;alsS={h:d.i,area,sel,hid:[...hid]};hid.clear();alsG(d.i,'inv',d.i)},
 alsx:()=>{if(!alsS)return;const a=alsS;alsS=null;if(dlg.open)dlg.close();undo=null;hid.clear();a.hid.forEach(h=>hid.add(h));alsG('dm',a.area,a.sel)}});
