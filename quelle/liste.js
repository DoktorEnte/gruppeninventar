/* Volksmerkmale, Übung, Sprachen und Notizen auf dem Bogen als aufklappbare Einträge.
   Bogen: li {mrk|uebg|nt:[{n:Name,z:Woher,t:Text}]}. Solange es li nicht gibt, wird der frühere Freitext (d.mrk, d.uebg, d.nt) zerlegt.
   Er bleibt beim ersten Ändern als Sicherung stehen. Volksmerkmale und Erklärungen kommen aus zauber.json (v = Völker, g = Übung und Sprachen, t = Talente) */
const LT={mrk:['Volksmerkmale und Talente','Merkmal oder Talent hinzufügen','Zum Beispiel Kriegszauberer'],uebg:['Sprachen und Werkzeuge','Sprache oder Werkzeug hinzufügen','Zum Beispiel Zwergisch oder Diebeswerkzeug'],nt:['Notizen','Notiz hinzufügen','Worum geht es?']};
const liZ=(k,txt)=>{const L=(txt||'').split('\n').map(x=>x.trimEnd()),voll=L.filter(x=>x.trim());if(!voll.length)return[];
 if(k==='uebg')return voll.flatMap(z=>{const m=z.match(/^([^:,]{2,30}):\s*(.+)$/),l=(m?m[2]:z).split(/[,;](?![^(]*\))/).map(x=>x.trim().replace(/^[-•]\s*|\.$/g,'')).filter(Boolean);return l.map(n=>({n:n[0].toUpperCase()+n.slice(1),z:m?m[1].trim():'',t:''}))});
 const T=k==='nt'?/^([^:\-•|#][^:]{0,59}):\s*()$/:/^([^:\-•|#][^:]{0,59}):\s*(.*)$/,o=[];let vor=[],x=null;
 for(const z of L){const m=z.match(T);if(m){if(!x&&vor.filter(Boolean).length===1&&vor.find(Boolean).length<=30)x={z:vor.find(Boolean)};else{if(!x&&vor.some(Boolean))o.push(liE(k,vor));x={}}Object.assign(x,{n:m[1].trim(),z:x.z||'',t:m[2]});o.push(x)}else if(x)x.t+=(x.t?'\n':'')+z;else vor.push(z)}
 if(!x)return k==='mrk'&&voll.every(z=>z.length<=60&&!/^[-•]/.test(z))?voll.map(n=>({n,z:'',t:''})):[liE(k,vor)];
 return o.map(x=>({...x,t:x.t.trim()}))};
const liE=(k,l)=>{const i=l.findIndex(z=>z.trim()),n=l[i].trim();return n.length<=60&&!/^[-•]/.test(n)?{n:n.replace(/^#+\s*/,''),z:'',t:l.slice(i+1).join('\n').trim()}:{n:k==='nt'?'Notizen':'Merkmal',z:'',t:l.join('\n').trim()}};
const liL=(d,k)=>d.li?.[k]||liZ(k,d[k]);
/* Volk am Namen erkannt, auch Unterarten wie Hochelf */
const volkM=d=>{const s=slug(d.volk||'');if(!s)return[];const hat=k=>k==='drachenbluetig'?/drachenblu(e?)t/.test(s):new RegExp(`(^|-)${/^(elf|zwerg|gnom|halbling)$/.test(k)?'[a-z]*':''}${k}(-|$)`).test(s);
 for(const v of DAT?.v||[]){const u=v.u?.find(x=>[].concat(x.k).some(k=>s.includes(k)));if(u||v.k.some(hat))return[...(u?u.m.map(x=>({...x,z:u.n})):[]),...v.m.filter(x=>!u?.x?.includes(x.n)).map(x=>({...x,z:v.n}))]}return[]};
/* Was ein Volk an Attributen und Bewegung mitbringt (Regeln 2014, SRD 5.1). Unterarten aus Paketen bringen ab und bew selbst mit */
const VAB={Drachenblütiger:'Stärke +2, Charisma +1',Elf:'Geschicklichkeit +2',Hochelf:'Geschicklichkeit +2, Intelligenz +1',Gnom:'Intelligenz +2',Felsengnom:'Intelligenz +2, Konstitution +1',Halbelf:'Charisma +2, zwei andere Attribute je +1',Halbling:'Geschicklichkeit +2','Leichtfuß-Halbling':'Geschicklichkeit +2, Charisma +1',Halbork:'Stärke +2, Konstitution +1',Mensch:'alle Attribute +1',Tiefling:'Charisma +2, Intelligenz +1',Zwerg:'Konstitution +2',Hügelzwerg:'Konstitution +2, Weisheit +1'};
const volkL=()=>(DAT?.v||[]).slice().sort((a,b)=>a.n.localeCompare(b.n,'de')).flatMap(v=>{const t=v.m.find(x=>x.n==='Bewegungsrate')?.t||'',b=+(t.match(/(\d+(?:,\d+)?) Meter/)?.[1]||'9').replace(',','.');return[v,...(v.u||[])].map(u=>({n:u.n,pk:u.pk,bew:u.bew||b,ab:R24()?'':u.ab||VAB[u.n]||''}))});
/* Auswahl des Volks im Fenster „Charakter ändern“, aufgebaut wie die Auswahl der Unterklasse */
function volkF(v,neu){const A_=volkL(),L=A_.filter(x=>!x.pk||pkO(x.pk)||x.n===v),frei=v&&!L.some(x=>x.n===v),opt=l=>l.map(x=>`<option${x.n===v?' selected':''}>${esc(x.n)}</option>`).join('');let auto=kz(9);
 $('bvo_').innerHTML=`<label class="f">${R24()?'Spezies':'Volk'}<select id="bvs"><option value="">Noch keins</option>${opt(L.filter(x=>!x.pk))}${Object.keys(PAK).map(i=>{const l=L.filter(x=>x.pk===i);return l.length?`<optgroup label="${esc(pkN(i))}">${opt(l)}</optgroup>`:''}).join('')}<option value="-"${frei?' selected':''}>Anderes, selbst eintragen</option></select></label>${tf('bvolk','Name',frei?v:'')}<p class="sub" id="bvh"></p>`;
 const f=()=>{const w=$('bvs').value,x=L.find(y=>y.n===w),h=$('bvh');$('bvolk').parentElement.hidden=w!=='-';h.hidden=!x||!neu&&w===v;if(x&&!h.hidden)h.textContent=`Bringt ${[x.ab,`${kz(x.bew)}\u00a0m Bewegung`].filter(Boolean).join(' und ')} mit. ${neu?x.ab?'Trag die Attribute schon mit diesen Boni ein.':'':'Werte, die schon auf dem Bogen stehen, ändern sich dadurch nicht.'}`;
  const b=$('bbew');if(neu&&b&&x&&(!b.value||b.value===auto))b.value=auto=kz(x.bew)};f();$('bvs').onchange=f}
/* 2024 bringt auch der Hintergrund etwas mit */
const hgM=d=>(DAT?.h||[]).filter(x=>slug(x.n)===slug(d.hg||'')).map(x=>({...x,n:'Hintergrund: '+x.n,z:'Hintergrund'}));
/* Erklärung zu einer Übung, einer Sprache oder einem Talent */
const erkl=(k,n)=>{const s=slug(n);if(k==='mrk')return DAT?.t?.find(x=>slug(x.n)===s)?.t||'';if(k!=='uebg')return'';
 let r=s,l=(DAT?.g||[]).filter(x=>{const R=new RegExp(`(^|-)(${x.k})(?=-|$)`);if(!R.test(r))return false;r=r.replace(R,'');return true});const w=l.filter(x=>x.n!=='Handwerkszeug');if(w.length)l=w;
 return l.length===1?l[0].t:l.map(x=>`**${x.n}**\n${x.t}`).join('\n')};
const liK=(k,x,i)=>{const key=`l:${k}:${i==null?'a':'e'}${slug(x.n)}`,o=open.has(key),t=x.t||erkl(k,x.n);
 return`<article class="za"><button class="zn" data-a="open" data-i="${esc(key)}" aria-expanded="${o}"><span><b>${esc(x.n)}</b>${x.z?`<small>${esc(x.z)}</small>`:''}</span>${STI}</button>${o?`<div class="zt"><div class="rt">${t?blks(t):fremd()?'<p class="sub">Ohne Beschreibung</p>':''}</div>${i==null?'':`<button${t?'':' class="addl"'} data-a="led" data-x="${k}" data-i="${i}">${t?PEN+'Ändern':'Beschreibung hinzufügen'}</button>`}</div>`:''}</article>`};
/* Stehen Sprachen schon einzeln da, wäre der allgemeine Eintrag „Sprachen“ des Volks doppelt */
const SPR=/(^|-)(gemeinsprache|handelssprache|diebessprache|zwergisch|elfisch|gnomisch|halblingisch|orkisch|riesisch|goblinisch|drakonisch|celestisch|himmlisch|infernalisch|abyssisch|urtuemlich|sylvanisch|tiefensprache|unterirdisch|druidisch|sprachen?)(-|$)/;
const liDa=(d,k)=>liL(d,k).length>0||k!=='nt'&&[...volkM(d),...hgM(d)].some(x=>(k==='uebg')===/sprache/i.test(x.n));
const liH=(d,k)=>{if(!liDa(d,k))return'';const L=liL(d,k),eig=new Set(L.map(x=>slug(x.n))),V=k==='nt'?[]:[...volkM(d),...hgM(d)].filter(x=>(k==='uebg')===/sprache/i.test(x.n)&&!eig.has(slug(x.n))&&!(k==='uebg'&&L.some(y=>SPR.test(slug(y.n)))));
 return`<section class="bag mk" data-l="${k}"><div class="kt"><h3>${LT[k][0]}</h3>${plu('led',LT[k][1],` data-x="${k}" data-i=""`)}</div>${L.map((x,i)=>k==='uebg'&&!(x.t||'').trim()&&ugT(x.n).length?'':liK(k,x,i)).join('')}${V.map(x=>liK(k,x)).join('')}</section>`};
Object.assign(A,{
 led:d=>{const k=d.x,neu=d.i==='',x=neu?{}:liL(bog(),k)[+d.i];if(!x)return;const e=neu?'':erkl(k,x.n);
  show(neu?LT[k][1].replace(' hinzufügen',''):'Ändern',`<label class="f">Name<input id="ln" maxlength="80" value="${esc(x.n||'')}" placeholder="${LT[k][2]}"></label>${k==='nt'?'':`<label class="f">Woher? (freiwillig)<input id="lz" maxlength="40" value="${esc(x.z||'')}" placeholder="Zum Beispiel Volk, Talent oder Hintergrund"></label>`}<label class="f">${k==='nt'?'Text':'Was bringt es?'}<textarea id="lt" class="gross" maxlength="6000"${e?' placeholder="Leer lassen, dann zeigt die App ihre eigene Erklärung"':''}>${esc(x.t||'')}</textarea></label>${k==='uebg'?'<p class="sub">Die üblichen Sprachen und Werkzeuge erklärt die App von selbst. Waffen und Rüstungen trägst du darüber unter „Übung“ ein.</p>':''}<button class="go" data-a="leds">Speichern</button>${neu?'':'<button class="bad" data-a="ledx">Löschen</button>'}`,{k:'li',l:k,i:neu?-1:+d.i,alt:JSON.stringify(neu?null:x)})},
 leds:()=>{const{l:k,i}=mode,n=$('ln').value.trim(),L=[...liL(bog(),k)];if(!n)return toast('Trag einen Namen ein.');if(i>=0&&JSON.stringify(L[i])!==mode.alt)return toast('Das wurde gerade woanders geändert. Kopiere deinen Text und öffne es neu.');
  const x={n,z:$('lz')?.value.trim()||'',t:$('lt').value.trim()};if(i<0)L.push(x);else L[i]=x;open.add(`l:${k}:e${slug(n)}`);dlg.close();bset({li:{[k]:L}},'Gespeichert')},
 ledx:()=>{const{l:k,i}=mode,L=liL(bog(),k);if(JSON.stringify(L[i])!==mode.alt)return dlg.close();dlg.close();bset({li:{[k]:L.filter((_,j)=>j!==i)}},`„${L[i].n}“ gelöscht`)}
});
