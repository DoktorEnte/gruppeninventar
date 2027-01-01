/* Sicherung: Die Spielleitung lädt die offene Kampagne als Datei und kann sie daraus wiederherstellen. Lesen und Schreiben erledigt adapter.js (db.sichern …).
   Geheimes bleibt in der Datei verschlüsselt, der Gruppencode steht nicht darin */
let siF=null,siP=null,siZ=null;
const siB=()=>me==='dm'&&dmOn()&&!alsS&&db?.sichern?mzB('si','<span>Sicherung<small>Alles als Datei speichern</small></span>','M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4 16v4h16v-4'):'';
const siT=at=>new Date(at).toLocaleString('de-DE',{dateStyle:'long',timeStyle:'short'}),siK=()=>'gi-si'+(window.GI?.sfx||'');
const siMB=n=>n<1e6?`${Math.max(1,Math.round(n/1e3))} KB`:`${(n/1e6).toFixed(1).replace('.',',')} MB`;
/* Was steckt in einem Stand? D: {<Kennung>:<Dokument>} */
const siZahl=D=>{const z={Charaktere:0,Gegenstände:0,Notizen:0,Bilder:0};for(const[i,x]of Object.entries(D)){if(i.startsWith('pk-chars-'))z.Charaktere+=Object.entries(x.l||{}).filter(([h,j])=>{try{return!isT(h)&&!JSON.parse(j).weg}catch{return false}}).length;else if(i.startsWith('pk-items-'))z.Gegenstände+=Object.keys(x.l||{}).length;else if(x.g===1)z.Gegenstände++;else if(/^[np]-/.test(i))z.Notizen++;else if(/^(bild|pb)-/.test(i))z.Bilder++}return z};
async function siLad(b){b.disabled=true;b.textContent='Wird geladen …';const o=await db.sichern();o.n=kN(kId());const t=JSON.stringify(o),d=new Date(o.at),z=n=>String(n).padStart(2,'0');
 return new File([t],`abenteuerbuch-${slug(o.n)||'kampagne'}-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.json`,{type:'application/json'})}
/* Auf Handys öffnet sich „Teilen“ mit „In Dateien sichern“, sonst lädt der Browser die Datei herunter */
async function siSp(f){if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
 const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return true}
const siW=()=>toast('Das hat nicht geklappt. Prüfe die Verbindung und versuch es noch einmal.');
function siD(){siF=null;let l=0;try{l=+localStorage.getItem(siK())}catch{}
 show('Sicherung',`<p>Speichert alles aus <b>${esc(kN(kId()))}</b> in einer Datei: Charaktere, Taschen, Gegenstände, Notizen, Hausregeln und Bilder.</p><p class="sub">${l?`Zuletzt auf diesem Gerät gesichert: ${siT(l)}`:'Auf diesem Gerät hast du noch nichts gesichert.'}</p><button class="go" data-a="sima">Sicherung erstellen</button><p class="sub">Behalte die Datei für dich, sie enthält eure Daten. Geheime Gegenstände und private Notizen bleiben darin verschlüsselt. Zum Wiederherstellen brauchst du auch deinen Link als Spielleitung.</p><hr><h3>Wiederherstellen</h3><label class="btn sil">Sicherung auswählen<input id="sif" type="file" accept=".json,application/json"></label><p class="sub">Vorher siehst du, was in der Datei steckt. Es ändert sich erst etwas, wenn du zustimmst.</p>${siZ?'<button data-a="sizu">Letztes Wiederherstellen rückgängig machen</button>':''}`,{k:'si'})}
async function siLes(f){let o;try{o=JSON.parse(await f.text())}catch{return toast('Diese Datei ist keine Sicherung aus dem Abenteuerbuch.')}
 try{siP=await db.sicherPlan(o)}catch(e){return e.sicher?toast(e.sicher):siW()}if(mode?.k!=='si'||!dlg.open)return;
 if(!siP.ops.length)return toast('Es ist schon alles auf dem Stand dieser Sicherung.');const a=siZahl(o.d),j=siZahl(siP.jetzt);
 show('Zurück zu diesem Stand?',`<p>Sicherung vom <b>${siT(o.at)}</b></p><table class="sit"><tr><th></th><th>Sicherung</th><th>Jetzt</th></tr>${Object.keys(a).map(k=>`<tr><th>${k}</th><td>${a[k]}</td><td>${j[k]}</td></tr>`).join('')}</table><p>Danach ist für <b>alle</b> wieder alles so wie in der Sicherung. Was seitdem geändert wurde oder dazukam, ist dann weg. Private Notizen werden nur ergänzt und nie überschrieben.</p><button data-a="sima">Jetzigen Stand vorher sichern</button><button class="bad" data-a="sija">Ja, diesen Stand herstellen</button>`,{k:'si2',at:o.at})}
async function siLauf(ops,ok){for(const b of dc.querySelectorAll('button'))b.disabled=true;const b=dc.querySelector('.bad')||dc.querySelector('[data-a=sizu]');
 try{await db.sicherSchreib(ops,(n,g)=>{if(b)b.textContent=`Bitte warten … ${Math.round(n/g*100)} %`});if(dlg.open)dlg.close();setTimeout(ok,80)}
 catch{for(const x of dc.querySelectorAll('button'))x.disabled=false;if(b)b.textContent='Noch einmal versuchen';toast('Unterbrochen, ein Teil fehlt noch. Prüfe die Verbindung und tippe auf „Noch einmal versuchen“.')}}
dc.addEventListener('change',e=>{if(e.target.id==='sif'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';toast('Die Sicherung wird geprüft …');siLes(f)}});
Object.assign(A,{
 si:()=>siD(),
 /* Erst laden, dann speichern: Das iPhone erlaubt „Teilen“ nur direkt nach einem Tipp */
 sima:async()=>{const b=dc.querySelector('[data-a=sima]');try{siF=await siLad(b);b.dataset.a='sisp';b.textContent=`Datei speichern (${siMB(siF.size)})`}catch{b.textContent='Noch einmal versuchen';siW()}b.disabled=false},
 sisp:async()=>{if(!siF||!await siSp(siF))return;try{localStorage.setItem(siK(),Date.now())}catch{}toast('Sicherung gespeichert')},
 sija:()=>{const p=siP,at=mode.at;siLauf(p.ops,()=>{siZ=p.alt;toast(`Stand vom ${siT(at)} ist wieder da`,()=>A.sizu())})},
 sizu:()=>{const z=siZ;if(z)siLauf(z,()=>{siZ=null;toast('Rückgängig gemacht')})}
});
