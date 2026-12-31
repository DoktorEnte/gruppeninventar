/* Woraus sich ein Wert zusammensetzt: Antippen zeigt die Teile und lässt eigene eintragen.
   Bogen: mo {<Wert>:[{n:Wodurch,w:Zahl,t:1 = vorübergehend}]}, ra = Rüstung, sc = Schild.
   Bei Fertigkeiten und Rettungswürfen heißt g:1 geübt, g:2 Expertise statt einer Zahl. Es zählt nur die höchste Stufe.
   v:1 Vorteil, v:-1 Nachteil. Kommt beides zusammen, hebt es sich auf, egal wie oft (Regel 2014).
   Werte: rk ini bew pw sg za, Attribute (sta …), f-<Fertigkeit>, r-<Attribut> (Rettungswurf), rwa = alle Rettungswürfe */
/* Rüstungen (2014): Name, Grundwert, Attribute, höchstens so viel Geschicklichkeit */
const RUE={ohne:['Keine Rüstung',10,'ges'],gepolstert:['Gepolsterte Rüstung',11,'ges'],leder:['Lederrüstung',11,'ges'],beschlagen:['Beschlagenes Leder',12,'ges'],fell:['Fellrüstung',12,'ges',2],kettenhemd:['Kettenhemd',13,'ges',2],schuppen:['Schuppenpanzer',14,'ges',2],brust:['Brustplatte',14,'ges',2],platten:['Plattenpanzer',15,'ges',2],ring:['Ringpanzer',14,''],ketten:['Kettenpanzer',16,''],schienen:['Schienenpanzer',17,''],ritter:['Ritterrüstung',18,''],barbar:['Ungerüstete Verteidigung (Barbar)',10,'ges kon'],moench:['Ungerüstete Verteidigung (Mönch)',10,'ges wei'],drache:['Drakonische Widerstandskraft',13,'ges'],magier:['Zauber Magierrüstung',13,'ges'],fest:['Nur den Gesamtwert eintragen',0,'']};
const raK=d=>RUE[d.ra]?d.ra:d.rk?'fest':'ohne';
const moL=(d,k)=>[...(k==='ini'&&d.ini?[{n:'Extra',w:d.ini}]:[]),...(d.mo?.[k]||[])],moS=(d,k)=>moL(d,k).reduce((s,x)=>s+(+x.w||0),0),moT=(d,k)=>moL(d,k).some(x=>x.t);
/* Wie gut geübt (0, 1, 2), t: nur wegen eines vorübergehenden Eintrags, n: wodurch */
const GRD=['Nicht geübt','Geübt','Expertise'],grad=(d,k)=>{const a=k.slice(2),o={g:(k[0]==='r'?d.rw:d.fk)?.[a]||0};for(const x of[...moL(d,k)].sort((a,b)=>(a.t||0)-(b.t||0)))if(x.g>o.g)Object.assign(o,{g:x.g,t:x.t,n:x.n});return o};
const VT=v=>v>0?'Vorteil':'Nachteil',kannV=k=>k==='ini'||k==='rwa'||k[1]==='-',vorL=(d,k)=>[...moL(d,k),...(k[0]==='r'&&k[1]==='-'?moL(d,'rwa'):[])].filter(x=>x.v),vor=(d,k)=>{const l=vorL(d,k);return(l.some(x=>x.v>0)?1:0)-(l.some(x=>x.v<0)?1:0)};
const abw=(d,a)=>Math.max(1,(d.ab?.[a]||10)+moS(d,a));
/* Meter mit Komma: Textfeld, damit das iPhone die Tastatur mit Komma zeigt */
const mf=(id,n,v)=>`<label class="f">${n}<input id="${id}" type="text" inputmode="decimal" maxlength="5" autocomplete="off" value="${kz(+v||9)}"></label>`,meter=(id,s)=>{const n=parseFloat($(id).value.replace(',','.'));return n>=0?Math.min(60,Math.round(n*10)/10):s};
const kz=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1}),vk=n=>(n<0?'−':'+')+kz(Math.abs(n));
/* Name, Teile [Wodurch, Zahl, vorübergehend, Zusatz], Summe, Einheit, mit Vorzeichen */
function wert(d,k){const A_=(a,m=99)=>[ABN[a],Math.min(m,ma(d,a)),moT(d,a),ma(d,a)>m?`höchstens ${vz(m)} bei dieser Rüstung`:`Wert ${abw(d,a)}`],U=(n=1)=>[n>1?'Expertise':'Übungsbonus',n*ueb(d)],UG=()=>{const x=grad(d,k);return x.g?[[...U(x.g),!!x.t,x.n?'durch '+x.n:'']]:[]},za=kla(d)[3]||d.zat;let n='',T=[],v=1,e='';
 if(k==='rk'){const r=raK(d),[rn,b,at,m]=RUE[r];n='Rüstungsklasse';v=0;T=r==='fest'?[['Eingetragener Gesamtwert',d.rk||10]]:[[rn,b,r==='magier'],...at.split(' ').filter(Boolean).map(a=>A_(a,a==='ges'?m:99))];if(d.sc)T.push(['Schild',2])}
 else if(k==='ini'){n='Initiative';T=[A_('ges')]}
 else if(k==='bew'){n='Bewegung';v=0;e='\u00a0m';T=[['Grundwert',d.bew||9]]}
 else if(k==='pw'){n='Passive Wahrnehmung';v=0;const w=wert(d,'f-wah');T=[['Grundwert',10],['Wahrnehmung',w.s,w.tz],...(w.v?[[VT(w.v)+' auf Wahrnehmung',5*w.v,vorL(d,'f-wah').some(x=>x.t)]]:[])]}
 else if(k==='sg'){n='Zauber-SG';v=0;T=[['Grundwert',8],U(),A_(za)]}
 else if(k==='za'){n='Zauberangriff';T=[U(),A_(za)]}
 else if(k==='ueb'){n='Übungsbonus';T=[[`Stufe ${d.st||1}`,ueb(d)]]}
 else if(k==='rwa'){n='Alle Rettungswürfe'}
 else if(ABN[k]){n=ABN[k];v=0;T=[['Grundwert',d.ab?.[k]||10]]}
 else if(k[0]==='r'){const a=k.slice(2);n='Rettungswurf '+ABN[a];T=[A_(a),...UG(),...moL(d,'rwa').filter(x=>!x.v).map(x=>[x.n,+x.w,!!x.t,'gilt für alle Rettungswürfe'])]}
 else{const f=FK.find(x=>x[0]===k.slice(2));n=f[1];T=[A_(f[2]),...UG()]}
 const s=T.reduce((s,x)=>s+x[1],0)+moS(d,k),fm=x=>(v?vk(x):kz(x))+e;return{n,T,s,fm,z:fm(s),v:vor(d,k),tz:T.some(x=>x[2])||moL(d,k).some(x=>x.t&&x.w),t:T.some(x=>x[2])||moT(d,k)||vorL(d,k).some(x=>x.t)}}
const vtH=w=>w.v?`<em class="vt${w.v<0?' vn':''}">${VT(w.v)}</em>`:'';
const UHR='<svg class="uhr" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500V12l3 2"/></svg>';
const wzA=(k,w)=>`data-a="wz" data-i="${k}"${w.t?` title="Vorübergehend verändert"`:''} aria-label="${w.n} ${w.z}${w.v?', '+VT(w.v):''}${w.t?', vorübergehend verändert':''}, Zusammensetzung zeigen"`;
const wzK=(d,k,n)=>{const w=wert(d,k);return`<button ${wzA(k,w)} class="${w.t?'zt_':''}"><b>${w.z}</b><span>${n||w.n}</span>${w.v?`<em class="va${w.v<0?' vn':''}" aria-hidden="true">${w.v>0?'▲':'▼'}</em>`:''}${w.t?UHR:''}</button>`};
/* Alles Vorübergehende: [Wert, Stelle, Eintrag]. Betroffene Werte tragen eine Uhr, beendet wird im Fenster des Werts */
const zeitL=d=>[...(d.ra==='magier'?[['rk',-1,{n:'Magierrüstung'}]]:[]),...Object.keys(d.mo||{}).sort().flatMap(k=>k==='rwa'||wert_(k)?(d.mo[k]||[]).map((x,i)=>[k,i,x]).filter(x=>x[2].t):[])];
const wert_=k=>/^(rk|ini|bew|pw|sg|za)$/.test(k)||!!ABN[k]||k[1]==='-'&&(k[0]==='r'?!!ABN[k.slice(2)]:FK.some(f=>f[0]===k.slice(2)));
/* Welche Einträge in einen Wert hineinspielen, so lässt sich auch die Magierrüstung oder ein Bonus auf Geschicklichkeit dort beenden, wo er auffällt */
const zuW=(d,k)=>{const a=k==='rk'?RUE[raK(d)][2].split(' '):k==='ini'?['ges']:k==='pw'?['f-wah','wei']:k==='sg'||k==='za'?[kla(d)[3]||d.zat]:k[1]!=='-'?[]:k[0]==='r'?['rwa',k.slice(2)]:[FK.find(f=>f[0]===k.slice(2))[2]];return zeitL(d).filter(([x])=>x===k||a.includes(x))};
/* Oben auf dem Bogen sieht man nur die Kampfwerte und Attribute, für alles andere trägt der Reiter „Werte“ die Uhr */
const zeitW=d=>zeitL(d).some(([k])=>!ABN[k]&&!['rk','ini','bew',kla(d)[3]||d.zat?'sg':'pw'].includes(k));
const zeitH=()=>{const d=bog(),l=zuW(d,mode.w).filter(([k,i])=>k!==mode.w||i<0||mode.L.some(x=>x.i===i&&x.h));return l.length?`<section class="zeit" aria-label="Vorübergehend">${l.map(([k,i,x])=>`<div><span><b>${UHR}${esc(x.n)}</b>${x.w||x.g||x.v||k!==mode.w?`<small>${k!==mode.w?wert(d,k).n+' ':''}${x.v?VT(x.v):x.g?GRD[x.g]:x.w?vk(+x.w)+(k==='bew'?'\u00a0m':''):''}</small>`:''}</span>${k===mode.w&&i>=0?`<button class="stift" data-a="wzb" data-i="${i}" aria-label="${esc(x.n)} ändern">${PEN}</button>`:''}<button data-a="wzx" data-i="${k}" data-d="${i}">Beenden</button></div>`).join('')}</section>`:''};
/* Fenster */
const wzD=()=>{const d=bog(),{w:k,L}=mode,q={...d,mo:{...d.mo,[k]:L},...(k==='ini'?{ini:0}:{}),...mode.p};return q};
function wzR(){const q=wzD(),w=wert(q,mode.w),vz_=([x,s])=>`<div class="tz${x.t?' zt_':''}"><span>${x.t?UHR:''}${esc(x.n||'Sonstiges')}${s?`<small>${s}</small>`:''}</span><em class="vt${x.v<0?' vn':''}">${VT(x.v)}</em></div>`,V=[...mode.L.filter(x=>x.v).map(x=>[x]),...(mode.w[0]==='r'&&mode.w[1]==='-'?moL(q,'rwa').filter(x=>x.v).map(x=>[x,'gilt für alle Rettungswürfe']):[])],z=([n,v,t,s],i)=>`<div class="tz${t?' zt_':''}"><span>${t?UHR:''}${esc(n)}${s?`<small>${esc(s)}</small>`:''}</span><b>${i||w.fm(0)[0]==='+'?vk(v):w.fm(v)}</b></div>`;
 $('wzs').innerHTML=`<b>${w.z}</b>${w.v?`<p>${vtH(w)} Wirf zwei W20, der ${w.v>0?'höhere':'niedrigere'} zählt.</p>`:V.length?'<p>Vorteil und Nachteil heben sich auf.</p>':''}`;$('wzt').innerHTML=w.T.map(z).join('')+V.map(vz_).join('')+(mode.nur?mode.L.filter(x=>!x.g&&!x.v).map(x=>z([x.n,+x.w,x.t,x.t?'vorübergehend':''],1)).join(''):'')||'<p class="sub">Hier zählt nur, was du selbst einträgst.</p>'}
function wzL(){$('wzz').innerHTML=zeitH();$('wzl').innerHTML=mode.L.map((x,i)=>x.h?'':`<div class="wm${x.t?' zt_':''}"><input data-n="${i}" maxlength="60" value="${esc(x.n)}" placeholder="Wodurch? Zum Beispiel Ring oder Zauber" aria-label="Wodurch"><button class="x" data-a="wzw" data-i="${i}" aria-label="Entfernen">×</button>${x.v?`<select data-v="${i}" aria-label="Vorteil oder Nachteil">${[1,-1].map(v=>`<option value="${v}"${x.v===v?' selected':''}>${VT(v)}</option>`).join('')}</select>`:x.g?`<select data-g="${i}" aria-label="Wie gut">${GRD.slice(1,mode.w[0]==='r'?2:3).map((n,j)=>`<option value="${j+1}"${x.g===j+1?' selected':''}>${n}</option>`).join('')}</select>`:`<span class="wst"><button data-a="wzp" data-i="${i}" data-d="-1" aria-label="Weniger">−</button><b>${vk(+x.w)}</b><button data-a="wzp" data-i="${i}" data-d="1" aria-label="Mehr">+</button></span>`}<label class="ck"><input type="checkbox" data-t="${i}"${x.t?' checked':''}> Vorübergehend</label></div>`).join('');wzR()}
const wzP=()=>{const k=mode.w;return{...mode.p,mo:{[k]:mode.L.filter(x=>x.n.trim()||x.w||x.g||x.v).map(x=>({n:x.n.trim()||'Sonstiges',w:+x.w||0,t:x.t?1:0,...(x.g?{g:x.g}:{}),...(x.v?{v:x.v}:{})}))},...(k==='ini'?{ini:0}:{})}};
Object.assign(A,{
 wz:d=>{const b=bog(),k=d.i,w=wert(b,k),nur=fremd()||k==='ueb',r=raK(b);
  show(w.n,`<div class="wzs" id="wzs"></div><div id="wzz"></div>${!nur&&k==='rk'?`<label class="f">Rüstung<select id="wzra">${Object.entries(RUE).map(([i,x])=>`<option value="${i}"${i===r?' selected':''}>${x[0]}${x[1]?` (${x[1]})`:''}</option>`).join('')}</select></label><label class="f" id="wzf"${r==='fest'?'':' hidden'}>Gesamtwert<input id="wzrk" type="number" inputmode="numeric" min="1" max="40" value="${b.rk||10}"></label><label class="ck"><input type="checkbox" id="wzsc"${b.sc?' checked':''}> Schild (+2)</label>`:''}${!nur&&k==='bew'?mf('wzb','Grundwert in Metern',b.bew):''}<h3>So setzt es sich zusammen</h3><div id="wzt"></div>${nur?me==='dm'&&k!=='ueb'?'<p class="sub">Zum Ändern tippe zuerst auf dem Bogen auf „Bearbeiten“.</p>':'':`<div id="wzl"></div><button class="addl" data-a="wzn">Bonus oder Abzug hinzufügen</button>${kannV(k)?'<button class="addl" data-a="wzv">Vorteil oder Nachteil</button>':''}${k[1]==='-'&&grad(b,k).g<(k[0]==='r'?1:2)?`<button class="addl" data-a="wzg">Vorübergehend ${grad(b,k).g?'Expertise':'geübt'}</button>`:''}${ABN[k]?'<p class="sub">Den Grundwert änderst du über den Stift bei „Attribute“. Was hier dazukommt, zählt überall mit, auch bei Fertigkeiten und der Traglast.</p>':''}<button class="go" data-a="wzo">Speichern</button>`}`,{k:'wert',w:k,L:[...(k==='ini'&&b.ini?[{n:'Extra',w:b.ini}]:[]),...(b.mo?.[k]||[]).map((x,i)=>({...x,i,h:x.t?1:0}))],p:{},nur});
  if(nur)return wzR();wzL();const c=()=>{if(k==='rk'){const f=$('wzra').value;$('wzf').hidden=f!=='fest';mode.p={ra:f,sc:$('wzsc').checked?1:0,rk:zahl('wzrk',1,40,b.rk||10)}}if(k==='bew')mode.p={bew:meter('wzb',b.bew||9)};wzR()};
  for(const i of['wzra','wzrk','wzsc','wzb'])if($(i))$(i).oninput=$(i).onchange=c},
 wzn:()=>{mode.L.push({n:'',w:mode.w==='bew'?1.5:1,t:0});wzL();$('wzl').lastChild.querySelector('input').focus()},
 wzv:()=>{mode.L.push({n:'',w:0,v:1,t:1});wzL();$('wzl').lastChild.querySelector('input').focus()},
 wzg:()=>{mode.L.push({n:'',w:0,g:Math.min(mode.w[0]==='r'?1:2,grad(wzD(),mode.w).g+1),t:1});wzL();$('wzl').lastChild.querySelector('input').focus()},
 wzw:d=>{mode.L.splice(+d.i,1);wzL()},
 wzp:d=>{const x=mode.L[+d.i];x.w=Math.max(-40,Math.min(40,(+x.w||0)+d.d*(mode.w==='bew'?1.5:1)));wzL()},
 wzb:d=>{mode.L.find(x=>x.i===+d.i).h=0;wzL()},
 wzo:()=>{const p=wzP();dlg.close();bset(p,'Gespeichert')},
 /* Beendet einen Eintrag und speichert mit, was im Fenster sonst schon geändert ist */
 wzx:d=>{const b=bog(),k=d.i,i=+d.d,n=i<0?'Magierrüstung':b.mo?.[k]?.[i]?.n;if(!n)return;if(k===mode.w)mode.L=mode.L.filter(x=>i<0||x.i!==i);const p=wzP();if(i<0)p.ra='ohne';else if(k!==mode.w)p.mo[k]=b.mo[k].filter((_,j)=>j!==i);dlg.close();bset(p,`${n} beendet`)}
});
dc.addEventListener('input',e=>{if(mode?.k!=='wert'||mode.nur)return;const s=e.target.dataset;if(s.n!=null)mode.L[+s.n].n=e.target.value;if(s.v!=null){mode.L[+s.v].v=+e.target.value;wzR()}if(s.g!=null){mode.L[+s.g].g=+e.target.value;wzR()}if(s.t!=null){mode.L[+s.t].t=e.target.checked?1:0;e.target.closest('.wm').classList.toggle('zt_',e.target.checked);wzR()}});
