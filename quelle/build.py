"""Baut aus index.html (Claude-Fassung) die Web-Fassung im Hauptordner."""
import re,hashlib,json,pathlib
R=pathlib.Path(__file__).parent;s=(R/'index.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r('/*HELD*/',(R/'held.js').read_text()+(R/'werte.js').read_text()+(R/'liste.js').read_text());r('/*WAFFE*/',(R/'waffe.js').read_text()+(R/'karte.js').read_text()+(R/'sperre.js').read_text()+(R/'fertig.js').read_text()+(R/'wahl.js').read_text()+(R/'vorlage.js').read_text()+(R/'uebung.js').read_text());r('/*EIGEN*/',(R/'eigen.js').read_text());r('/*KAMPAGNE*/',(R/'kampagne.js').read_text()+(R/'regel.js').read_text()+(R/'paket.js').read_text());r('/*BILD*/',(R/'bild.js').read_text())
for f in('symbole','notiz','mini','neu','tour','platz','sicher','klang','glanz','tablett','wuerfel'):r(f'/*{f.upper()}*/',(R/f'{f}.js').read_text()+((R/'nennen.js').read_text()if f=='notiz'else''))
# Startseite: dasselbe Buch wie im App-Symbol, ohne roten Grund
r('<!--BUCH-->',re.sub(r'<rect[^>]*/>','',(R/'icon.svg').read_text().strip()).replace('viewBox="0 0 180 180"','viewBox="12 14 156 146" aria-hidden="true"'))
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
r('<link href="https://fonts.googleapis','''<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#6e1220">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Abenteuerbuch">
<link rel="apple-touch-icon" href="icon.png?2"><link rel="icon" href="icon.png?2"><link href="https://fonts.googleapis''')
r('<script>\n{','<script src="firebase-app-compat.js"></script><script src="firebase-auth-compat.js"></script><script src="firebase-firestore-compat.js"></script><script src="config.js"></script><script src="adapter.js"></script>\n<script>\n{')
r("e.code==='invalid_argument'?'Nicht gespeichert: Du darfst hier nur lesen. Die Spielleitung muss dich als Bearbeiter einladen.'","e.code==='permission-denied'?'Nicht gespeichert: Dein Link gilt nicht mehr. Frag die Spielleitung nach dem neuen.'")
r("Der gemeinsame Speicher ist hier nicht verfügbar. Melde dich bei Claude an und öffne den Link noch einmal.","Dieser Link ist unvollständig. Öffne noch einmal den Link, den dir die Spielleitung geschickt hat.")
r("Die Verbindung zum Speicher ist abgebrochen. Lade die Seite neu, um weiterzumachen.","Kein Zugriff. Prüfe, ob du den aktuellen Link der Spielleitung benutzt, und lade die Seite neu.")
# Protokoll erst laden, wenn man es ansieht, und nur die gewählte Session
r("if(c==='log')q=q.orderBy('at','desc').limit(1000);","if(c==='log')continue;")
r("got.size===5","got.size===4")
r("function logH(){const s=logS||S(),","""const logs=new Map;
const loadLog=s=>{if(logs.has(s))return;logs.set(s,0);db.session(s,q=>{for(const[i,x]of base.log)if(x.s===s)base.log.delete(i);q.docs.forEach(d=>base.log.set(d.id,d.data()));if(!q.metadata.fromCache)logs.set(s,1);draw()},()=>logs.delete(s))};
function logH(){const s=logS||S();loadLog(s);const """)
r("'<li>In dieser Session wurde noch nichts eingetragen.</li>'","(logs.get(s)?'<li>In dieser Session wurde noch nichts eingetragen.</li>':'<li>Wird geladen …</li>')")
# Persönliche Links verschicken
r("""<div class="mz">""","""<div class="mz">${GI.dm&&me!=='dm'&&!alsS?mzB('leit','Zur Spielleitung wechseln','M4 8l4 4 4-7 4 7 4-4-1.500 10h-13zM5.500 21h13'):''}${cs.length&&me==='dm'?mzB('links','Links für die Spieler','M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1'):''}""")
r("const A={\n","""/* SL = {streng,da:Set} aus der Datenbank, null: geht dort noch nicht. Die Schlüssel stehen danach in den Links */
let SL=null;const slHol=async()=>{let x=null;try{x=await db.schl?.(chars().map(c=>c[0]))}catch(e){console.warn(e.message)}const g=o=>o?o.streng+[...o.da].sort().join():'',gl=g(SL)===g(x);SL=x||null;if(!gl&&mode?.k==='links'&&dlg.open){const y=dc.scrollTop;linkD();dc.scrollTop=y}};
const slH=()=>{if(!SL)return'';const f=chars().filter(([i])=>!SL.da.has(i)).map(([,c])=>c.name);return`<hr><h3>Persönliche Schlüssel</h3>`+(SL.streng?'<p>Eingeschaltet. Jeder Link öffnet nur mit seinem eigenen Schlüssel, und wer gesperrt ist, kommt wirklich nicht mehr an die Daten.</p><button data-a="slaus">Ausschalten</button>'
  :`<p>Jetzt öffnen alle Links mit demselben Gruppencode. Mit persönlichen Schlüsseln lässt die Datenbank einen gesperrten Spieler wirklich nicht mehr herein. Niemand braucht dafür einen neuen Link.</p><p class="sub">${f.length?`Noch nicht bereit: ${esc(f.join(', '))}. Dafür muss jeder die App einmal öffnen.`:'Alle sind bereit.'}</p><button class="${f.length?'':'go'}" data-a="slan">Einschalten</button>`)};
const linkD=()=>show('Links für die Spieler',`<p>Jeder Link öffnet direkt die Tasche des Charakters. Wer einen Link hat, kann alles sehen und ändern, also nur in der Runde verschicken.</p>${dmOn()&&tipps()?'<p class="sub">„Sperren“ schließt die App auf den Geräten dieses Spielers, bis du ihn wieder freigibst. Es geht nichts verloren.</p>':''}<div class="pzl">${[...(GI.dm?[['dm',{name:'Spielleitung',player:'Geheim, nur für dich selbst'}]]:[]),...chars()].map(([i,c])=>`<div class="hit"><div>${esc(c.name)}${ZU[i]?'<small class="zug">Gesperrt</small>':c.player?`<small>${esc(c.player)}</small>`:''}</div>${ZU[i]?'':`<button data-a="send1" data-i="${esc(i)}">${navigator.share?'Senden':'Kopieren'}</button>`}${i!=='dm'&&dmOn()&&db?.zuSet?`<button data-a="lsp" data-i="${esc(i)}">${ZU[i]?'Wieder freigeben':'Sperren'}</button>`:''}</div>`).join('')}</div>${dmOn()?slH():''}`,{k:'links'});
const slSet=async an=>{dc.querySelectorAll('[data-a^=sl]').forEach(b=>b.disabled=true);let m=an?'Persönliche Schlüssel sind eingeschaltet':'Persönliche Schlüssel sind ausgeschaltet';try{await db.torSet(an)}catch(e){m=e.fehlt?`Öffne zuerst „${e.fehlt}“ mit dem Link der Spielleitung auf diesem Gerät.`:'Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'}SL=null;linkD();slHol();toast(m)};
const A={
 links:()=>{linkD();if(dmOn())slHol()},
 slan:()=>{const f=chars().filter(([i])=>!SL.da.has(i)).map(([,c])=>c.name);if(!f.length)return A.slja();show('Schon einschalten?',`<p>Noch nicht bereit: <b>${esc(f.join(', '))}</b>.</p><p>Wer fehlt, kommt danach erst wieder hinein, wenn du den Link noch einmal schickst.</p><button class="go" data-a="slja">Trotzdem einschalten</button><button data-a="links">Lieber warten</button>`,{k:'slan'})},
 slja:()=>slSet(true),slaus:()=>slSet(false),
 lsp:d=>{if(!dmOn())return;const an=!ZU[d.i],s=x=>{ZU={...ZU,[d.i]:x?1:0};db.zuSet(d.i,x).catch(()=>toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.'));if(mode?.k==='links'&&dlg.open){const y=dc.scrollTop;linkD();dc.scrollTop=y}};s(an);toast(`${nm(d.i)} ist ${an?'gesperrt':'wieder freigegeben'}`,()=>{s(!an);toast('Rückgängig gemacht')})},
 send1:async d=>{if(d.i!=='dm'&&dmOn()&&db?.schl&&!SL)await slHol();const url=GI.link(d.i),n=d.i==='dm'?'Spielleitung':nm(d.i);try{if(navigator.share)return void await navigator.share({title:'Abenteuerbuch',text:`Dein Abenteuerbuch: ${n}`,url})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(url);toast(`Link für ${n} kopiert`)}catch{toast(url)}},
""")
# Schriften liegen beim Projekt, das spart beim ersten Öffnen zwei fremde Server
# Schriften der anderen Designs: laden erst, wenn sie gebraucht werden. size-adjust gleicht die Breite an, damit alles in die Zeilen passt
SCHR=(('Almendra',700,92),('Alegreya',400,95),('Alegreya',700,95),('IM Fell DW Pica',400,94),('Fondamento',400,92),('Overlock',400,97),('Overlock',700,97),('Cinzel',600,74),('Cabin',400,91),('Cabin',700,91))
s,k=re.subn(r'<link href="https://fonts.googleapis[^>]*>',lambda m:'<link rel="preconnect" href="https://firestore.googleapis.com" crossorigin>'+''.join(f'<link rel="preload" href="schrift/{f}.woff2" as="font" type="font/woff2" crossorigin>' for f in('alegreya-sans-400','grenze-gotisch-600'))+'<style>'+''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(schrift/{n.lower().replace(" ","-")}-{w}.woff2) format("woff2")}}' for n,w in(('Alegreya Sans',400),('Alegreya Sans',500),('Alegreya Sans',700),('Grenze Gotisch',600)))+''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;size-adjust:{g}%;src:url(schrift/{n.lower().replace(" ","-")}-{w}.woff2) format("woff2")}}' for n,w,g in SCHR)+'</style><script>try{const c=localStorage.getItem("gi-opt");if(c){const e=document.createElement("style");e.id="opt";e.textContent=c;document.head.append(e)}}catch{}</script>',s);assert k==1
s=re.sub(r'<link[^>]*fonts\.gstatic[^>]*>','',s)
W=R.parent;ad=(R/'adapter.js').read_text();h=hashlib.sha256((s+ad+(W/'zauber.json').read_text()+(W/'zauber-2024.json').read_text()+(W/'regeln-2014.json').read_text()+(W/'regeln-2024.json').read_text()).encode()).hexdigest()[:12]
r('src="adapter.js"',f'src="adapter.js?v={h}"');r('<meta name="robots"',f'<meta name="fassung" content="{h}"><meta name="robots"')
# Datum und Uhrzeit gehören zur Fassung: gleiche Fassung, gleicher Stand
import datetime,zoneinfo
try:o=json.loads((W/'version.json').read_text())
except Exception:o={}
at=o['at'] if o.get('v')==h and o.get('at') else datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M')
nr=re.search(r"const NEU=\[\s*\['([\d.]+)'",s)[1]
r('<meta name="robots"',f'<meta name="stand" content="{at}"><meta name="robots"')
(W/'index.html').write_text(s);(W/'adapter.js').write_text(ad);(W/'version.json').write_text(json.dumps({'v':h,'nr':nr,'at':at}));print('gebaut',h)
