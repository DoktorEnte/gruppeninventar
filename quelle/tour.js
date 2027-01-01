/* Führung: erscheint beim allerersten Öffnen auf einem Gerät, später über „Menü“. Jeder Schritt zeigt auf ein echtes Stück der App.
   Schritt: Bereich, Ziel (CSS), Titel, Text, nur für (Spielleitung/Spieler) */
const TOUR=[
 ['inv','','Willkommen im Abenteuerbuch','Das Buch gehört eurer ganzen Gruppe. Was jemand einträgt, sehen alle anderen sofort.'],
 ['inv','.bag .addl','Etwas gefunden?','Tippe auf „Hinzufügen“ und such den Gegenstand. Gibt es ihn noch nicht, legst du ihn dort neu an.'],
 ['inv','.bag .it','Ansehen und weitergeben','Antippen zeigt, was der Gegenstand kann. Gedrückt halten und ziehen gibt ihn an andere weiter.'],
 ['inv','#ber [data-h=kom]','Alle Gegenstände','Hier steht alles, was es in eurer Welt gibt. Im Ordner „Geheim“ bereitest du Dinge vor, die noch niemand sehen soll.','dm'],
 ['held','#fuss [data-i=held]','Charakter','Oben stehen die Werte für den Kampf, darunter dein Stand: Trefferpunkte, Zustände, Zauberplätze. Tippst du auf einen Punkt, ist er verbraucht oder wieder da. Der Stand bleibt bis zur nächsten Session gespeichert. „Lange Rast“ füllt alles auf. Oben kannst du dir auch die Bögen der anderen ansehen.','sp'],
 ['held','#fuss [data-i=held]','Charakter','Oben wählst du, wessen Bogen du siehst. Hier stehen Kampfwerte, Trefferpunkte und Zauberplätze. Zum Ändern tippst du erst auf „Bearbeiten“.','dm'],
 ['zaub','#fuss [data-i=zaub]','Zauber','Unter „Alle“ sammelst du deine Zauber mit dem Plus. Wer Zauber vorbereitet, hakt sie danach in der eigenen Liste an. „Wirken“ zieht den Zauberplatz gleich ab.'],
 ['not','#fuss [data-i=not]','Notizen','Haltet fest, was passiert ist und wen ihr getroffen habt. Unter „Privat“ liest nur du mit.'],
 ['reg','#fuss [data-i=reg]','Regeln','Eure Hausregeln zum Nachlesen.'],
 ['inv','#gbtn','Menü','Unter „Charaktere und Truhen“ änderst du Name und Bild deines Charakters. Auch diese Führung findest du hier wieder.','sp'],
 ['inv','#gbtn','Menü','Unter „Charaktere und Truhen“ legst du neue Charaktere an, und hier verschickst die Links an deine Spieler. Auch diese Führung findest du hier wieder.','dm']];
/* Allererster Schritt im Handy-Browser: das Buch als Symbol ablegen. Auf dem iPhone hat das Symbol einen eigenen Speicher,
   dort beginnt die Führung also von vorn, dann ohne diesen Schritt. */
const tIos=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,tAnd=/Android/.test(navigator.userAgent),
 tApp=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,tSv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`,
 tDrei=tSv(tIos?'M5 12h.01M12 12h.01M19 12h.01':'M12 5v.01M12 12v.01M12 19v.01'),tPlus=tSv('M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 8v8M8 12h8'),
 tHome=()=>tApp()||!(tIos||tAnd)||!window.GI?.code?[]:[['inv','','Hol dir das Buch als App',tIos?
 `<ol><li>${tSv('M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2')}<span>Tippe im Browser auf <b>Teilen</b>. Siehst du das Zeichen nicht, tippe zuerst auf die drei Punkte.</span></li><li>${tPlus}<span>Wähle weiter unten <b>Zum Home-Bildschirm</b> und dann <b>Hinzufügen</b>.</span></li></ol><p>Öffne das Buch ab jetzt immer über das neue Symbol. Dort geht die Führung weiter.</p>`:
 `<ol><li>${tDrei}<span>Tippe im Browser auf die <b>drei Punkte</b>.</span></li><li>${tPlus}<span>Wähle <b>Zum Startbildschirm hinzufügen</b>.</span></li></ol><p>Danach öffnest du das Buch einfach über das neue Symbol.</p>`,'home']];
/* Damit das Symbol gleich die richtige Tasche öffnet, gehört der Charakter in die Adresse */
const tAdr=()=>{if(!me||/^#[^.]+\../.test(location.hash))return;const u=GI.link(me);try{history.replaceState(null,'',u)}catch{}};
let tN=0,tL=[],tAlt=null,tWill=false;const tourE=$('tour');
const tourZ=()=>{if(!tourE.open)return;const[,q]=tL[tN],e=q&&document.querySelector(q),l=$('tl'),k=$('tk_'),H=innerHeight,h=k.offsetHeight;let y=(H-h)/2;
 if(e){const r=e.getBoundingClientRect(),p=5;l.style.cssText=`left:${Math.max(2,r.left-p)}px;top:${Math.max(2,r.top-p)}px;width:${Math.min(innerWidth-4,r.width+2*p)}px;height:${r.height+2*p}px`;y=H-r.bottom>h+34?r.bottom+18:r.top>h+34?r.top-h-18:H-h-12}else l.style.cssText=`left:50%;top:${y+h/2}px;width:0;height:0`;
 k.style.top=y+'px';requestAnimationFrame(tourZ)};
const tourS=n=>{tN=n;const[a,q,t,x]=tL[n];if(area!==a){area=a;render()}$('tt_').textContent=t;$('tx').innerHTML=x;$('tn').textContent=`${n+1} von ${tL.length}`;$('tz').textContent=n?'Zurück':'Überspringen';$('tz').hidden=tL[n][4]==='home';$('tw').textContent=n<tL.length-1?'Weiter':'Los geht’s';
 const e=q&&document.querySelector(q);if(!e||e.closest('#fuss,#gbtn'))scrollTo(0,0);else e.scrollIntoView({block:'center',inline:'center'})};
const tourA=()=>{tWill=false;grp_(false);if(dlg.open)dlg.close();tAlt=[area,sel];if(me&&me!=='dm'&&holders().includes(me))sel=me;else sel='all';render();const w=me==='dm'?'dm':'sp';tL=[...tHome(),...TOUR.filter(([,q,,,f])=>(!f||f===w)&&(!q||q[0]!=='.'||document.querySelector('#main '+q)))];if(tL[0][4]==='home')tAdr();tourE.showModal();tourS(0);tourZ();$('tw').focus({preventScroll:true})};
tourE.addEventListener('close',()=>{try{localStorage.setItem('gi-tour','1')}catch{}if(tAlt){[area,sel]=tAlt;tAlt=null}render();scrollTo(0,0)});
$('tw').onclick=()=>tN<tL.length-1?tourS(tN+1):tourE.close();$('tz').onclick=()=>tN?tourS(tN-1):tourE.close();$('tb').onclick=()=>tourE.close();
/* Beim ersten Mal kommt zuerst die Frage, wer man ist, danach die Führung */
const tourNeu=()=>{try{if(!window.GI?.code||GI.neu&&!GI.dm||localStorage.getItem('gi-tour'))return;if(localStorage.getItem('gi-stand'))return localStorage.setItem('gi-tour','1')}catch{return}if(dlg.open)tWill=true;else tourA()};
dlg.addEventListener('close',()=>{if(tWill)setTimeout(()=>{if(tWill&&!dlg.open)tourA()},150)});
Object.assign(A,{tour:()=>tourA()});
