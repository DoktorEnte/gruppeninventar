/* Führung: erscheint beim allerersten Öffnen auf einem Gerät, später über „Menü“. Jeder Schritt zeigt auf ein echtes Stück der App.
   Schritt: Bereich, Ziel (CSS), Titel, Text, nur für (Spielleitung/Spieler) */
const TOUR=[
 ['inv','','Willkommen im Abenteuerbuch','Ein Buch für eure ganze Gruppe. Was jemand einträgt, sehen alle anderen sofort.',,'alle'],
 ['inv','.bag .addl','Etwas gefunden?','Tippe auf „Hinzufügen“ und such den Gegenstand. Gibt es ihn noch nicht, legst du ihn gleich dort an.',,'neu'],
 ['inv','.bag .it','Ansehen und weitergeben','Antippen zeigt, was der Gegenstand kann. Gedrückt halten und auf jemanden ziehen gibt ihn weiter.',,'geben'],
 ['inv','#ber [data-h=kom]','Alle Gegenstände','Hier steht alles, was es in eurer Welt gibt. Unter „Geheim“ bereitest du Dinge vor. Ziehst du sie heraus, sehen die Spieler sie auch.','dm','geheim'],
 ['held','#fuss [data-i=held]','Dein Charakter','Hier hast du im Kampf alles im Blick. Wisch über die Punkte: nach links verbrauchst du sie, nach rechts kommen sie zurück.','sp','stand'],
 ['held','#fuss [data-i=held]','Charaktere','Oben wählst du, wessen Bogen du siehst. Zum Ändern tippst du erst auf „Bearbeiten“.','dm','stand'],
 ['held','#fuss [data-i=held]','Zustände und Effekte','Vergiftet, oder Blindsicht durch einen Trank? Trag es beim Stand ein. Effekte enden bei der passenden Rast von selbst.','sp','effekt'],
 ['held','#wub','Würfeln','Der runde Knopf würfelt für dich, in jedem Bereich und auch mit Vorteil oder Nachteil.',,'wurf'],
 ['zaub','#fuss [data-i=zaub]','Zauber','Unter „Alle“ suchst du deine Zauber aus. „Wirken“ zieht den Zauberplatz gleich ab.',,'zauber'],
 ['not','#fuss [data-i=not]','Notizen','Haltet fest, was passiert ist und wen ihr getroffen habt. Unter „Privat“ liest nur du mit. Gleich daneben stehen eure Hausregeln.',,'notiz'],
 ['inv','#gbtn','Menü','Unter „Charaktere und Truhen“ änderst du Name und Bild. Diese Führung findest du hier auch wieder. Viel Spaß!','sp','menu'],
 ['inv','#gbtn','Menü','Unter „Charaktere und Truhen“ legst du Charaktere an. Hier verschickst du auch die Links an deine Spieler und findest diese Führung wieder.','dm','menu']];
/* Kleine Szenen über dem Text, nur zum Zuschauen. Ohne Animation zeigen sie das Endbild */
const sS=k=>`<svg viewBox="0 0 512 512"><path d="${SYM[k][1]}"/></svg>`,sZ=(k,t,c='')=>`<span class="sz-r ${c}">${sS(k)}<b>${t}</b></span>`,
 sA=(n,c='')=>`<i class="sz-a ${c}" style="--f:${COL[n]}"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4.500"/><path d="M3.500 22c0-5 3.800-8 8.500-8s8.500 3 8.500 8z"/></svg></i>`,sF='<i class="sz-f"></i>',sP=(n,c='')=>`<span class="sz-p ${c}">${'<i></i>'.repeat(n)}</span>`;
const SZN={
 alle:()=>[1,2,3].map(n=>`<span class="sz-h">${sA(n-1)}<u></u><u></u>${sZ('trank','','n'+n)}</span>`).join(''),
 neu:()=>`<span class="sz-k">${PLUS}Hinzufügen</span>${sZ('trank','Heiltrank')}${sF}`,
 geben:()=>`<span class="sz-l"></span>${sZ('schwert','Langschwert')}${sA(1)}${sA(2,'z')}${sF}`,
 geheim:()=>`<span class="sz-g"><svg viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>Geheim</span>${sZ('ring','Zauberring')}${sA(0,'a1')}${sA(1,'a2')}${sF}`,
 stand:()=>`<b class="sz-n"><em>28</em><em>13</em></b><span class="sz-b"><i></i></span><small>Zauberplätze</small>${sP(4)}${sF}`,
 effekt:()=>`<span class="sz-c rot">Vergiftet<s>×</s></span><span class="sz-c ef">${UHR}Blindsicht<s>×</s></span><span class="sz-k">Lange Rast</span>${sF}`,
 wurf:()=>`<svg class="sz-w" viewBox="0 0 40 40"><path d="${WUF[20]}"/><path d="M20 11l9 15.500H11zM20 3v8M35 11.500L29 26.500l6 2M5 11.500l6 15-6 2M11 26.500L20 37l9-10.500"/></svg><b class="sz-e">17</b>`,
 zauber:()=>`<span class="sz-r"><b>Heilendes Wort</b><span class="sz-k">Wirken</span></span><small>Grad 1</small>${sP(4)}${sF}`,
 notiz:()=>`<span class="sz-t">${sA(3)}<b>Die Wirtin</b><u></u><u></u><u></u></span>`,
 menu:()=>`<span class="sz-m">${['Charaktere und Truhen',me==='dm'?'Links verschicken':'Was ist neu?','Führung'].map(t=>`<b>${t}</b>`).join('')}</span>`};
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
const tourS=n=>{tN=n;const[a,q,t,x]=tL[n];if(area!==a){area=a;render()}$('tt_').textContent=t;$('tx').innerHTML=x;const sz=SZN[tL[n][5]];$('ts_').hidden=!sz;$('ts_').className='sz-'+tL[n][5];$('ts_').innerHTML=sz?sz():'';$('ts_').style.setProperty('--w',$('ts_').offsetWidth-(tL[n][5]==='geben'?111:164)+'px');$('tp_').style.width=(n+1)/tL.length*100+'%';$('tn').textContent=`${n+1} von ${tL.length}`;$('tz').textContent=n?'Zurück':'Überspringen';$('tz').hidden=tL[n][4]==='home';$('tw').textContent=n<tL.length-1?'Weiter':'Los geht’s';
 const e=q&&document.querySelector(q);if(!e||e.closest('#fuss,#gbtn,#wub'))scrollTo(0,0);else{e.style.scrollMarginTop='96px';e.scrollIntoView({block:'start',inline:'center'});e.style.scrollMarginTop=''}};
const tourA=()=>{tWill=false;grp_(false);if(dlg.open)dlg.close();tAlt=[area,sel];if(me&&me!=='dm'&&holders().includes(me))sel=me;else sel='all';render();const w=me==='dm'?'dm':'sp';tL=[...tHome(),...TOUR.filter(([,q,,,f])=>(!f||f===w)&&(q==='#wub'?wAn:!q||q[0]!=='.'||document.querySelector('#main '+q)))];if(tL[0][4]==='home')tAdr();tourE.showModal();tourS(0);tourZ();$('tw').focus({preventScroll:true})};
tourE.addEventListener('close',()=>{try{localStorage.setItem('gi-tour','1')}catch{}if(tAlt){[area,sel]=tAlt;tAlt=null}render();scrollTo(0,0)});
$('tw').onclick=()=>tN<tL.length-1?tourS(tN+1):tourE.close();$('tz').onclick=()=>tN?tourS(tN-1):tourE.close();$('tb').onclick=()=>tourE.close();
/* Beim ersten Mal kommt zuerst die Frage, wer man ist, danach die Führung */
const tourNeu=()=>{try{if(!window.GI?.code||GI.neu&&!GI.dm||localStorage.getItem('gi-tour'))return;if(localStorage.getItem('gi-stand'))return localStorage.setItem('gi-tour','1')}catch{return}if(dlg.open)tWill=true;else tourA()};
dlg.addEventListener('close',()=>{if(tWill)setTimeout(()=>{if(tWill&&!dlg.open)tourA()},150)});
Object.assign(A,{tour:()=>tourA()});
