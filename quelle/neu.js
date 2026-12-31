/* Versionen, neueste zuerst: Nummer, Neuerungen. build.py liest die oberste Nummer aus und setzt Datum und Uhrzeit dazu.
   Zählweise: große Umbauten 2.0.0, neue Funktionen 1.3.0, kleine Korrekturen 1.2.1 */
const NEU=[
 ['1.10.0',['Quests haben jetzt einen Stand: laufend, erfüllt oder gescheitert, jeweils mit eigener Farbe. Tippe auf den Kreis, um ihn zu ändern, und schreib dazu, wie es gelaufen ist']],
 ['1.9.0',['Traglast: An jeder Tasche siehst du, wie viel dein Charakter trägt und wie viel er tragen kann. Die Stärke kommt vom Charakterbogen','Mehrere Truhen: Jeder kann im Menü weitere anlegen, zum Beispiel für das Gasthaus oder ein Versteck im Wald','Truhen blendest du jetzt wie Charaktere mit dem Auge ein und aus','Truhen haben ein neues Bild, passend zu den Charakteren','Die Suche über alle Taschen steckt jetzt hinter der Lupe']],
 ['1.8.0',['Charakterbogen neu geordnet: oben die Werte für den Kampf, direkt darunter dein Stand bis zur nächsten Session','Suche über alle Taschen: Wer hat das Seil?','Taschen und Gegenstände liegen nebeneinander, das Protokoll steht im Menü','Miniaturansicht: Symbole nach Art getrennt','Gegenstände: „Nur freie“ blendet aus, was schon jemand hat','Zauber filtern nach Grad, Konzentration und Ritual','Kampagnen und Sessions verwaltet nur noch die Spielleitung','Ausgeblendete Charaktere fehlen auch bei den Bögen und Zaubern, weitergeben kannst du ihnen trotzdem','Nach dem Spielabend hakst du „Alles auf dem neuesten Stand“ ab, im Inventar oder auf dem Bogen','31 Symbole für Gegenstände ohne Bild, erkannt am Namen. Rot heißt: Hier fehlt noch die Karte','Gegenstand antippen: Dort gibt es nur noch die Notiz. Weitergeben und Austragen geht durch Gedrückthalten und Ziehen','Charaktere legt nur noch die Spielleitung an. Entfernen fragt vorher nach und lässt sich rückgängig machen, auch später','Wer die App schon kennt, blendet die Hinweise im Menü aus']],
 ['1.7.0',['Die App lädt sparsamer, damit das Tageslimit des Speichers auch für mehrere Gruppen reicht','Neues App-Symbol: aufgeschlagenes Buch mit Würfel','Private Notizen gehören jetzt zum Charakter: Wer die App mit deinem Link öffnet, sieht sie, auf jedem Gerät','Zauber vorbereiten: In deiner Zauberliste hakst du an, was du heute dabeihast','Viele Kleinigkeiten: Der gewählte Charakter bleibt oben in der Zeile sichtbar, und jeder Bereich merkt sich, wo du warst']],
 ['1.6.2',['Wer den Schlüssel der Spielleitung hat, kann im Menü jederzeit zur Spielleitung wechseln']],
 ['1.6.1',['„Links für die Spieler“ sieht nur noch die Spielleitung']],
 ['1.6.0',['Die Spielleitung ändert Bögen und Zauber erst nach einem Tipp auf „Bearbeiten“']],
 ['1.5.2',['„Vereinfacht“ ist jetzt ein Symbol mit Zeilen, direkt neben den Kästchen']],
 ['1.5.1',['Die Führung zeigt zuerst, wie du das Buch als App auf den Home-Bildschirm bekommst']],
 ['1.5.0',['Unter „Charakter“ kannst du dir auch die Bögen der anderen ansehen','Die Auswahl „Du bist“ ist weg, dein Link sagt der App, wer du bist','Menü übersichtlicher: „Neuer Charakter“ steht direkt unter den Spielern']],
 ['1.4.0',['Der Knopf „Gruppe“ heißt jetzt „Menü“','Andere Spielleiter können einen eigenen, getrennten Bereich bekommen']],
 ['1.3.0',['Kurze Führung durch die App beim ersten Öffnen, später unter „Menü“']],
 ['1.2.0',['Neuer Bereich „Notizen“ mit Sessions, NPCs, Quests und privaten Notizen','Miniaturansicht im Inventar zum Ausprobieren: das Kästchen-Symbol neben „Vereinfacht“','Unter jeder Tasche steht, wann sie zuletzt geändert wurde','Versionsnummer ganz unten auf jeder Seite']],
 ['1.1.0',['Zauber wirken und Zauberplätze mit − und +','Eigene Bilder für Gegenstände und Charaktere','Die App zeigt beim Öffnen sofort den letzten Stand']],
 ['1.0.0',['Inventar, Charakterbogen, Zauber, Hausregeln und Kampagnen']]];
const verZ=document.querySelector('meta[name=stand]')?.content||'';
if(verZ){$('ver').textContent=`Version ${NEU[0][0]} vom ${verZ} Uhr`;$('ver').hidden=false;
 try{const a=localStorage.getItem('gi-ver');if(a?a!==NEU[0][0]:localStorage.getItem('gi-stand'))setTimeout(()=>{if(!dlg.open&&$('toast').hidden)toast(`Neue Version ${NEU[0][0]}. Was neu ist, steht ganz unten auf der Seite.`)},1200);localStorage.setItem('gi-ver',NEU[0][0])}catch{}}
Object.assign(A,{neues:()=>show('Was ist neu?',NEU.map(([n,l],i)=>`<div><h3>Version ${n}</h3>${i?'':`<p class="sub">vom ${esc(verZ)} Uhr</p>`}<ul class="neul">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join(''),{k:'vers'})});

/* Zuletzt geändert, je Tasche: meta/stand {l:{<Tasche>:{at,by}}}. Ältere Taschen ohne Eintrag zeigen den jüngsten Gegenstand. */
let ST=null,stOn=false;
const stLad=()=>{if(stOn||!db?.stand)return;stOn=true;db.stand(l=>{ST=l||{};draw()},()=>{stOn=false})};
const stMark=u=>{if(!db?.standSet)return;const H={},e={at:Date.now(),by:by()};for(const[p,a,b]of u){const[c,i]=p.split('/');if(c==='inv')for(const h of[a?.h,b?.h])if(h)H[h]=e;if(c==='chars'&&a&&b&&JSON.stringify(a.coins||{})!==JSON.stringify(b.coins||{}))H[i]=e}if(Object.keys(H).length)db.standSet(H).catch(()=>{})};
const wann=t=>{const d=new Date(t),h=new Date,g=new Date(h);g.setDate(h.getDate()-1);const z=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr',s=d.toDateString();return(s===h.toDateString()?'heute':s===g.toDateString()?'gestern':d.toLocaleDateString('de-DE',{day:'numeric',month:'numeric',year:d.getFullYear()===h.getFullYear()?undefined:'numeric'}))+', '+z};
const standH=h=>{stLad();const a=Math.max(0,...bag(h).map(x=>x[1].at||0)),s=ST?.[h],n=s&&s.at>=a?s:{at:a};return n.at?`<p class="zul">Zuletzt geändert ${wann(n.at)}${n.by?', '+esc(n.by):''}</p>`:''};
