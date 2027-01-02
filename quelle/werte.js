/* Woraus sich ein Wert zusammensetzt: Antippen zeigt die Teile und lässt eigene eintragen.
   Bogen: mo {<Wert>:[{n:Wodurch,w:Zahl,t:1 = vorübergehend}]}, ra = Rüstung, sc = Schild am Arm (1 normal, 2 bis 4 magisch mit +1 bis +3), sa = derselbe Schild, gerade abgelegt, ro = Rüstung gerade ausgezogen. o:1 = Eintrag zählt gerade nicht.
   Bei Fertigkeiten und Rettungswürfen heißt g:1 geübt, g:2 Expertise statt einer Zahl. Es zählt nur die höchste Stufe.
   v:1 Vorteil, v:-1 Nachteil. Kommt beides zusammen, hebt es sich auf, egal wie oft (Regel 2014).
   Werte: rk ini bew pw sg za, Attribute (sta …), f-<Fertigkeit>, r-<Attribut> (Rettungswurf), rwa = alle Rettungswürfe */
/* Rüstungen (2014): Name, Grundwert, Attribute, höchstens so viel Geschicklichkeit */
const RUE={ohne:['Keine Rüstung',10,'ges'],gepolstert:['Gepolsterte Rüstung',11,'ges'],leder:['Lederrüstung',11,'ges'],beschlagen:['Beschlagenes Leder',12,'ges'],fell:['Fellrüstung',12,'ges',2],kettenhemd:['Kettenhemd',13,'ges',2],schuppen:['Schuppenpanzer',14,'ges',2],brust:['Brustplatte',14,'ges',2],platten:['Plattenpanzer',15,'ges',2],ring:['Ringpanzer',14,''],ketten:['Kettenpanzer',16,''],schienen:['Schienenpanzer',17,''],ritter:['Ritterrüstung',18,''],barbar:['Ungerüstete Verteidigung (Barbar)',10,'ges kon'],moench:['Ungerüstete Verteidigung (Mönch)',10,'ges wei'],drache:['Drakonische Widerstandskraft',13,'ges'],magier:['Zauber Magierrüstung',13,'ges'],fest:['Nur den Gesamtwert eintragen',0,'']};
/* Schild: Das Zeichen auf der Rüstungsklasse zeigt, dass er gerade mitzählt. Abgelegt ist es blass und durchgestrichen */
const SCN=n=>'Schild'+(n>1?` +${n-1}`:''),schK=aus=>`<svg class="sch${aus?' aus':''}" viewBox="0 0 24 24" aria-hidden="true"><g><path fill="currentColor" d="M12 2L4 5v6c0 5.200 3.400 9 8 11z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 3l7 2.700V11c0 4.600-2.900 8-7 9.900C7.900 19 5 15.600 5 11V5.700z"/></g>${aus?'<path d="M3 21L21 3" stroke="var(--bad)" stroke-width="3" stroke-linecap="round"/>':''}</svg>`;
const raK=d=>d.ro&&d.ra!=='fest'?'ohne':RUE[d.ra]?d.ra:d.rk?'fest':'ohne';
const moL=(d,k)=>[...(k==='ini'&&d.ini?[{n:'Extra',w:d.ini}]:[]),...(d.mo?.[k]||[]).filter(x=>!x.o)],moS=(d,k)=>moL(d,k).reduce((s,x)=>s+(+x.w||0),0),moT=(d,k)=>moL(d,k).some(x=>x.t);
/* Wie gut geübt (0, 1, 2), t: nur wegen eines vorübergehenden Eintrags, n: wodurch */
const GRD=['Nicht geübt','Geübt','Expertise'],grad=(d,k)=>{const a=k.slice(2),o={g:(k[0]==='r'?d.rw:d.fk)?.[a]||0};for(const x of[...moL(d,k)].sort((a,b)=>(a.t||0)-(b.t||0)))if(x.g>o.g)Object.assign(o,{g:x.g,t:x.t,n:x.n});return o};
const VT=v=>v>0?'Vorteil':'Nachteil',kannV=k=>k==='ini'||k==='rwa'||k[1]==='-',vorL=(d,k)=>[...moL(d,k),...(k[0]==='r'&&k[1]==='-'?moL(d,'rwa'):[])].filter(x=>x.v),vor=(d,k)=>{const l=vorL(d,k);return(l.some(x=>x.v>0)?1:0)-(l.some(x=>x.v<0)?1:0)};
const abw=(d,a)=>Math.max(1,(d.ab?.[a]||10)+moS(d,a));
/* Meter mit Komma: Textfeld, damit das iPhone die Tastatur mit Komma zeigt */
const mf=(id,n,v)=>`<label class="f">${n}<input id="${id}" type="text" inputmode="decimal" maxlength="5" autocomplete="off" value="${kz(+v||9)}"></label>`,meter=(id,s)=>{const n=parseFloat($(id).value.replace(',','.'));return n>=0?Math.min(60,Math.round(n*10)/10):s};
const kz=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1}),vk=n=>(n<0?'−':'+')+kz(Math.abs(n));
/* Name, Teile [Wodurch, Zahl, vorübergehend, Zusatz], Summe, Einheit, mit Vorzeichen */
function wert(d,k){const A_=(a,m=99)=>[ABN[a],Math.min(m,ma(d,a)),moT(d,a),ma(d,a)>m?`höchstens ${vz(m)} bei dieser Rüstung`:`Wert ${abw(d,a)}`],U=(n=1)=>[n>1?'Expertise':'Übungsbonus',n*ueb(d)],UG=()=>{const x=grad(d,k);return x.g?[[...U(x.g),!!x.t,x.n?'durch '+x.n:'']]:[]},za=zaA(d);let n='',T=[],v=1,e='';
 if(k==='rk'){const r=raK(d),[rn,b,at,m]=RUE[r];n='Rüstungsklasse';v=0;T=r==='fest'?[['Eingetragener Gesamtwert',d.rk||10]]:[[rn,b,r==='magier'],...at.split(' ').filter(Boolean).map(a=>A_(a,a==='ges'?m:99))];if(d.sc)T.push([SCN(d.sc),+d.sc+1]);if(stil(d,'verteidigung')&&!['ohne','fest','barbar','moench','drache','magier'].includes(r))T.push(['Kampfstil Verteidigung',1])}
 else if(k==='ini'){n='Initiative';T=[A_('ges')]}
 else if(k==='bew'){n='Bewegung';v=0;e='\u00a0m';T=[['Grundwert',d.bew||9]]}
 else if(k==='pw'){n='Passive Wahrnehmung';v=0;const w=wert(d,'f-wah');T=[['Grundwert',10],['Wahrnehmung',w.s-erM(d),w.tz],...(w.v?[[VT(w.v)+' auf Wahrnehmung',5*w.v,vorL(d,'f-wah').some(x=>x.t)]]:[])]}
 else if(k==='sg'){n='Zauber-SG';v=0;T=[['Grundwert',8],U(),A_(za)]}
 else if(k==='za'){n='Zauberangriff';T=[U(),A_(za)]}
 else if(k==='ueb'){n='Übungsbonus';T=[[`Stufe ${d.st||1}`,ueb(d)]]}
 else if(k==='rwa'){n='Alle Rettungswürfe'}
 else if(ABN[k]){n=ABN[k];v=0;T=[['Grundwert',d.ab?.[k]||10]]}
 else if(k[0]==='r'){const a=k.slice(2);n='Rettungswurf '+ABN[a];T=[A_(a),...UG(),...moL(d,'rwa').filter(x=>!x.v).map(x=>[x.n,+x.w,!!x.t,'gilt für alle Rettungswürfe'])]}
 else{const f=FK.find(x=>x[0]===k.slice(2));n=f[1];T=[A_(f[2]),...UG()]}
 const er=erM(d);if(er){if(k==='bew')T.push(['Erschöpfung',-Math.min(.75*-er,d.bew||9)]);else if(k==='ini'||k==='za'||k[1]==='-')T.push(['Erschöpfung',er])}
 const s=T.reduce((s,x)=>s+x[1],0)+moS(d,k),fm=x=>(v?vk(x):kz(x))+e;return{n,T,s,fm,z:fm(s),v:vor(d,k),tz:T.some(x=>x[2])||moL(d,k).some(x=>x.t&&x.w),t:T.some(x=>x[2])||moT(d,k)||vorL(d,k).some(x=>x.t)}}
const vtH=w=>w.v?`<em class="vt${w.v<0?' vn':''}">${VT(w.v)}</em>`:'';
const UHR='<svg class="uhr" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500V12l3 2"/></svg>';
/* Dauerhafter Bonus oder Abzug, zum Beispiel durch einen Gegenstand: kleiner Pfeil vor der Zahl. Vorübergehendes hat die Uhr */
const fixB=(d,k)=>[...moL(d,k),...(k[0]==='r'&&k[1]==='-'?moL(d,'rwa'):[])].reduce((s,x)=>s+(x.t||x.v||x.g?0:+x.w||0),0),boH=n=>n?`<svg class="bo${n<0?' mi':''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/></svg>`:'',boS=n=>n?`, darin ${vk(n)} ${n>0?'Bonus':'Abzug'}`:'';
const wzA=(k,w)=>`data-a="wz" data-i="${k}"${w.t?` title="Vorübergehend verändert"`:''} aria-label="${w.n} ${w.z}${w.v?', '+VT(w.v):''}${w.sx||''}${w.t?', vorübergehend verändert':''}, Zusammensetzung zeigen"`;
const wzK=(d,k,n)=>{const w=wert(d,k),sc=k==='rk'&&(d.sc||d.sa);ng=k==='rk'&&ugR(d).length>0;if(sc)w.sx=d.sc?', mit Schild':', Schild abgelegt';if(ng)w.sx=(w.sx||'')+', nicht geübt';return`<button ${wzA(k,w)} class="${w.t?'zt_':''}${ng?' ng_':''}"><b>${w.z}</b><span>${ng?'<i aria-hidden="true">!</i> ':''}${n||w.n}</span>${w.v?`<em class="va${w.v<0?' vn':''}" aria-hidden="true">${w.v>0?'▲':'▼'}</em>`:''}${sc?schK(!d.sc):''}${w.t?UHR:''}</button>`};
/* Alles Vorübergehende, das gerade zählt: [Wert, Stelle, Eintrag] */
const zeitL=d=>[...(d.ra==='magier'&&!d.ro?[['rk',-1,{n:'Magierrüstung'}]]:[]),...zeitA(d).filter(x=>!x[2].o)];
/* wie zeitL, auch mit dem, was gerade ausgeschaltet ist */
const zeitA=d=>Object.keys(d.mo||{}).sort().flatMap(k=>k==='rwa'||wert_(k)?(d.mo[k]||[]).map((x,i)=>[k,i,x]).filter(x=>x[2].t):[]);
const wert_=k=>/^(rk|ini|bew|pw|sg|za)$/.test(k)||!!ABN[k]||k[1]==='-'&&(k[0]==='r'?!!ABN[k.slice(2)]:FK.some(f=>f[0]===k.slice(2)));
/* Vorübergehendes an anderer Stelle, das hier hineinspielt, zum Beispiel ein Zauber auf Geschicklichkeit bei der Rüstungsklasse */
const zuW=(d,k)=>{const a=k==='rk'?RUE[raK(d)][2].split(' '):k==='ini'?['ges']:k==='pw'?['f-wah','wei']:k==='sg'||k==='za'?[zaA(d)]:k[1]!=='-'?[]:k[0]==='r'?['rwa',k.slice(2)]:[FK.find(f=>f[0]===k.slice(2))[2]];return zeitA(d).filter(([x])=>x!==k&&a.includes(x))};
/* Oben auf dem Bogen sieht man nur die Kampfwerte und Attribute, für alles andere trägt der Reiter „Werte“ die Uhr */
const zeitW=d=>zeitL(d).some(([k])=>!ABN[k]&&!['rk','ini','bew',zaA(d)?'sg':'pw'].includes(k));
/* Fenster: oben die Zahl, darunter eine einzige Liste. Alles, was man an- und ausziehen oder beenden kann, hat denselben Schalter (o:1, sa, ro = zählt gerade nicht).
   Antippen klappt eine Zeile zum Ändern auf. Jede Änderung gilt sofort, das Fenster bleibt offen.
   mode.auf = aufgeklappte Zeile: ra, sc, bew, Stelle in der Liste oder 'neu' (mode.neu, noch nicht gespeichert) */
const moA=(d,k)=>[...(k==='ini'&&d.ini?[{n:'Extra',w:d.ini}]:[]),...(d.mo?.[k]||[])],wzB=()=>{const d=bog(),k=mode.w;return mode.neu?{...d,mo:{...d.mo,[k]:[...moA(d,k),mode.neu]},...(k==='ini'?{ini:0}:{})}:d};
const wzS=(L,msg)=>bset({mo:{[mode.w]:L},...(mode.w==='ini'?{ini:0}:{})},msg);
const wzV=(k,x)=>x.v?VT(x.v):x.g?GRD[x.g]:vk(+x.w||0)+(k==='bew'?'\u00a0m':'');
/* Zeile: n Name, z Wert rechts, s Zusatz, t vorübergehend, a Schalter an/aus (sonst keiner), i zum Aufklappen, f Felder, b = Bild davor */
const wzZ=({n,z,s,t,a,sw,i,f,b=''})=>{const nur=mode.nur,auf=!nur&&i!=null&&mode.auf===i,aus=a===false,k=`<span>${t?UHR:''}${b}${esc(n)}${aus?'<small>zählt gerade nicht</small>':s?`<small>${esc(s)}</small>`:''}</span>`;
 return`<div class="wy${t&&!aus?' zt_':''}${aus?' aus':''}${auf?' auf':''}"><div class="wyk">${nur||i==null?`<div class="wyn">${k}</div>`:`<button class="wyn"${i==='neu'?' disabled':''} data-a="wza" data-i="${i}" aria-expanded="${auf}">${k}${i==='neu'?'':'<i class="cv"></i>'}</button>`}<b>${z}</b>${a==null?'':nur?'':`<button class="sca" data-a="wzt" data-i="${sw??i}" role="switch" aria-checked="${a}" aria-label="${esc(n)} zählt mit"><i></i></button>`}</div>${auf?`<div class="wyf">${f()}${i==='neu'?'<div class="wyj"><button data-a="wzw">Abbrechen</button><button class="go" data-a="wzf">Hinzufügen</button></div>':`<div class="wyj">${i==='ra'||i==='bew'?'':'<button class="weg_" data-a="wzw">Entfernen</button>'}<button class="go" data-a="wzf">Fertig</button></div>`}</div>`:''}</div>`};
const wzEin=(x,i)=>()=>{const k=mode.w;return`<label class="f">Wodurch?<input id="wzn_" maxlength="60" value="${esc(x.n)}" placeholder="Zum Beispiel Ring oder Zauber"></label>${x.v?`<label class="f">Was<select id="wzv_">${[1,-1].map(v=>`<option value="${v}"${x.v===v?' selected':''}>${VT(v)}</option>`).join('')}</select></label>`:x.g?`<label class="f">Was<select id="wzg_">${GRD.slice(1,k[0]==='r'?2:3).map((n,j)=>`<option value="${j+1}"${x.g===j+1?' selected':''}>${n}</option>`).join('')}</select></label>`:`<div class="wst"><button data-a="wzp" data-d="-1" aria-label="Weniger">−</button><b>${wzV(k,x)}</b><button data-a="wzp" data-d="1" aria-label="Mehr">+</button></div>`}<label class="ck"><input type="checkbox" id="wzt_"${x.t?' checked':''}> Vorübergehend</label>`};
function wzR(){if(mode?.k!=='wert'||!$('wzs'))return;const d=wzB(),k=mode.w,w=wert(d,k),nur=mode.nur,Z=[],r=raK(d),VV=vorL(d,k);
 const T=w.T.map(([n,v,t,s])=>({n,z:w.fm(0)[0]==='+'?vk(v):w.fm(v),t,s}));
 if(k==='rk'){const ra=RUE[d.ra]?d.ra:d.rk?'fest':'ohne',an=!d.ro,zieh=!['ohne','fest','barbar','moench','drache'].includes(ra),sc=+d.sc||+d.sa,fr=()=>`<label class="f">Rüstung<select id="wzra">${Object.entries(RUE).map(([i,x])=>`<option value="${i}"${i===ra?' selected':''}>${x[0]}${x[1]?` (${x[1]})`:''}</option>`).join('')}</select></label>${ra==='fest'?`<label class="f">Gesamtwert${sc?' ohne Schild':''}<input id="wzrk" type="number" inputmode="numeric" min="1" max="40" value="${d.rk||10}"></label>`:''}`;
  T[0]={...T[0],i:'ra',f:fr,...(zieh?{a:an}:{}),n:ra==='fest'?'Eingetragener Gesamtwert':RUE[ra][0],z:RUE[ra][1]&&!an?RUE[ra][1]:T[0].z,s:T[0].s||(zieh&&an&&RUE[ra][3]===2?'mittelschwer':'')};if(!an)T[0].t=false;
  if(+d.sc)T.pop();Z.push(T[0],...(zieh&&!an?[{n:RUE.ohne[0],z:10}]:[]),...T.slice(1));
  if(sc)Z.push({n:SCN(sc),z:vk(sc+1),s:'belegt eine Hand',a:!!+d.sc,i:'sc',f:()=>`<label class="f">Schild<select id="wzsc">${[1,2,3,4].map(i=>`<option value="${i}"${i===sc?' selected':''}>${SCN(i)} (${vk(i+1)})</option>`).join('')}</select></label>`})}
 else if(k==='bew')Z.push({...T[0],i:'bew',f:()=>mf('wzb','Grundwert in Metern',d.bew)});else Z.push(...T);
 moA(d,k).forEach((x,i,l)=>{const neu=mode.neu&&i===l.length-1,id=neu?'neu':i;Z.push({n:x.n||(neu?'Neuer Eintrag':'Sonstiges'),z:wzV(k,x),t:x.t,...(neu?{}:{a:!x.o}),i:id,f:wzEin(x,id)})});
 const fremdT=zuW(d,k).map(([q,i,x])=>({n:x.n,z:wzV(q,x),s:'auf '+wert(d,q).n,t:1,a:!x.o,sw:q+':'+i})),rv=k[0]==='r'&&k[1]==='-'?moL(d,'rwa').filter(x=>x.v&&!x.t).map(x=>({n:x.n||'Sonstiges',z:VT(x.v),s:'gilt für alle Rettungswürfe'})):[];Z.push(...rv);
 $('wzs').innerHTML=`<b>${w.z}</b>${w.v?`<p>${vtH(w)} Wirf zwei W20, der ${w.v>0?'höhere':'niedrigere'} zählt.</p>`:VV.length?'<p>Vorteil und Nachteil heben sich auf.</p>':''}${k==='rk'&&ugR(d).length?`<p class="wfw">Nicht geübt mit ${esc(ugR(d).join(' und '))}: ${UGF}.</p>`:''}`;
 $('wzt').innerHTML=(Z.map(wzZ).join('')||'<p class="sub">Hier zählt nur, was du selbst einträgst.</p>')+(fremdT.length?`<h3 class="wyh">Darin enthalten</h3>${fremdT.map(wzZ).join('')}`:'');
 if(nur||mode.auf!=null){$('wzl').innerHTML='';return}
 const W=[...(k==='rk'&&!+d.sc&&!+d.sa?[['s','Schild']]:[]),['b','Bonus oder Abzug'],...(kannV(k)?[['v','Vorteil oder Nachteil']]:[]),...(k[1]==='-'&&grad(d,k).g<(k[0]==='r'?1:2)?[['g',`Vorübergehend ${grad(d,k).g?'Expertise':'geübt'}`]]:[])];
 $('wzl').innerHTML=mode.wahl&&W.length>1?`<div class="wyw">${W.map(([i,n])=>`<button data-a="wzn" data-i="${i}">${n}</button>`).join('')}<button class="ab_" data-a="wzna">Abbrechen</button></div>`:`<button class="addl" data-a="wzn"${W.length>1?'':' data-i="b"'}>Hinzufügen</button>`}
/* Eintrag, der gerade offen ist, ändern. Ein neuer entsteht erst mit „Hinzufügen“, bis dahin rechnet nur die Zahl oben schon mit */
const wzE=(p,fest)=>{const d=bog(),L=moA(d,mode.w);if(mode.neu){Object.assign(mode.neu,p);if(!fest)return;const x={...mode.neu,n:mode.neu.n||'Sonstiges'};mode.neu=null;mode.auf=L.length;return wzS([...L,x])}if(!L[mode.auf])return;L[mode.auf]={...L[mode.auf],...p};wzS(L)};
const wzT_=()=>{const e=$('wzn_');if(!e)return;const n=e.value.trim(),x=mode.neu||moA(bog(),mode.w)[mode.auf];if(x&&n&&n!==x.n)wzE({n})};
Object.assign(A,{
 wz:d=>{const k=d.i,nur=fremd()||k==='ueb';show(wert(bog(),k).n,`<div class="wzs" id="wzs"></div><div id="wzt" class="wyl"></div><div id="wzl"></div>${nur?me==='dm'&&k!=='ueb'?'<p class="sub">Zum Ändern tippe zuerst auf dem Bogen auf „Bearbeiten“.</p>':'':`${tipps()?'<p class="sub">Tippe etwas an, um es zu ändern. Der Schalter lässt es kurz nicht mitzählen. Alles gilt sofort.</p>':''}${ABN[k]?'<p class="sub">Den Grundwert änderst du über den Stift bei „Attribute“.</p>':''}`}`,{k:'wert',w:k,nur,auf:null});wzR()},
 wza:d=>{const i=/^\d+$/.test(d.i)?+d.i:d.i,zu=mode.auf===i;wzT_();if(mode.neu&&i!=='neu')mode.neu=null;if(zu&&mode.neu)mode.neu=null;mode.auf=zu?null:i;mode.wahl=false;wzR()},
 wzf:()=>{wzT_();if(mode.neu)wzE({},true);mode.auf=null;wzR()},
 wzt:d=>{const b=bog();wzT_();if(d.i==='sc'){const n=+b.sc||+b.sa;bset(+b.sc?{sc:0,sa:n}:{sc:n,sa:0})}else if(d.i==='ra')bset({ro:b.ro?0:1});else{const[q,i]=d.i.includes(':')?d.i.split(':'):[mode.w,d.i],L=moA(b,q);if(!L[+i])return;L[+i]={...L[+i],o:L[+i].o?0:1};bset({mo:{[q]:L},...(q==='ini'?{ini:0}:{})})}wzR()},
 wzn:d=>{if(!d.i){mode.wahl=true;return wzR()}mode.wahl=false;if(d.i==='s'){bset({sc:1,sa:0},'Schild hinzugefügt');return wzR()}const k=mode.w;mode.neu={n:'',w:d.i==='b'?k==='bew'?1.5:1:0,t:d.i==='b'?0:1,...(d.i==='v'?{v:1}:{}),...(d.i==='g'?{g:Math.min(k[0]==='r'?1:2,grad(bog(),k).g+1)}:{})};mode.auf='neu';wzR();$('wzn_').focus()},
 wzna:()=>{mode.wahl=false;wzR()},
 wzp:d=>{wzT_();const x=mode.neu||moA(bog(),mode.w)[mode.auf];if(!x)return;wzE({w:Math.max(-40,Math.min(40,(+x.w||0)+d.d*(mode.w==='bew'?1.5:1)))});wzR()},
 wzw:()=>{const b=bog(),i=mode.auf;mode.auf=null;if(mode.neu)mode.neu=null;else if(i==='sc')bset({sc:0,sa:0},'Schild entfernt');else{const L=moA(b,mode.w),x=L[i];if(x)wzS(L.filter((_,j)=>j!==i),`${x.n} entfernt`)}wzR()}
});
dc.addEventListener('change',e=>{if(mode?.k!=='wert'||mode.nur)return;const t=e.target,b=bog();
 if(t.id==='wzn_')return wzT_();
 if(t.id==='wzra')bset({ra:t.value,ro:0,...(t.value==='fest'&&!b.rk?{rk:10}:{})});else if(t.id==='wzrk')return bset({rk:zahl('wzrk',1,40,b.rk||10)}),wzG();else if(t.id==='wzsc')bset(+b.sc?{sc:+t.value}:{sa:+t.value});else if(t.id==='wzb')return bset({bew:meter('wzb',b.bew||9)}),wzG();
 else if(t.id==='wzv_')wzE({v:+t.value});else if(t.id==='wzg_')wzE({g:+t.value});else if(t.id==='wzt_')wzE({t:t.checked?1:0});else return;wzT_();wzR()});
/* Nach dem Tippen nur die große Zahl erneuern: Sonst ginge der Tipp auf den nächsten Knopf ins Leere */
const wzG=()=>{const b=$('wzs')?.querySelector('b');if(b)b.textContent=wert(wzB(),mode.w).z};
/* Geht die Tastatur auf, rutscht das Feld nach oben, damit darunter Zahl und Knöpfe Platz haben */
const wzO=()=>{const e=document.activeElement?.closest?.('.wyf .f');if(e)dc.scrollTop+=e.getBoundingClientRect().top-dc.getBoundingClientRect().top-12};
dlg.addEventListener('close',()=>{if(!dlg.open&&mode?.k==='wert'&&!mode.nur)wzT_()},true);
