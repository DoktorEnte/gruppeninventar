/* Personen, Quests und Gegenstände in Notizen verknüpfen. Volle Namen findet die App von selbst. Mit @ davor klappt es auch mit dem Vornamen,
   und beim Tippen erscheint über dem Textfeld eine Auswahl. Gespeichert wird nur der Text, also „@Isa“, angezeigt wird „Isa“ */
const NNG=/^(der|die|das|ein|eine|pater|mutter|vater|bruder|schwester|madame|frau|herr|baron|baronin|graf|gräfin|lady|lord|sir|geist|toter?|alter?|junger?|schlafendes|könig|königin|hauptmann)$/i;
/* Alle Ziele: {n:Name, z:[Art,Kennung], p:Platz des Porträts}. Stehen mehrere in einem Eintrag, zählt jeder einzeln */
const nnZ=()=>{const P_=[],Q=[],I=[];for(const[i,x]of NO||[])if(x.a==='p')nPers(x.t).forEach((n,p,l)=>P_.push({n:(l.length>1?n:x.t).trim(),z:['n',i],p:x.b1?0:p,x}));else if(x.a==='q')Q.push({n:x.t,z:['n',i],x});
 for(const[i,x]of all('items'))if(!x.geh)I.push({n:x.name,z:['i',i],x});const s=(a,b)=>a.n.localeCompare(b.n,'de');return[...P_.sort(s),...Q.sort(s),...I.sort(s)].filter(x=>x.n)};
/* Was nach einem @ gilt: voller Name, sonst der Vorname, wenn es ihn nur einmal gibt */
const nnK=l=>{const m=new Map,v=new Map;for(const x of l){const k=esc(x.n).toLowerCase();m.has(k)||m.set(k,x.z)}
 for(const x of l){if(x.x.a!=='p')continue;const w=x.n.split(/\s+/);if(w.length<2||NNG.test(w[0]))continue;const k=esc(w[0]).toLowerCase();v.set(k,v.has(k)&&v.get(k)?.[1]!==x.z[1]?null:x.z)}
 for(const[k,z]of v)if(z&&!m.has(k))m.set(k,z);return m};
/* Die Zeile über dem Textfeld behält ihre Höhe, damit beim Tippen nichts springt */
const nnZl=(id,t)=>`<div class="nnz" data-f="${id}"><label for="${id}">${t}</label><button type="button" data-a="nn"><b>@</b> Verknüpfen</button><div class="nna" role="group" aria-label="Wen meinst du?" hidden></div></div>`;
let nnL=[];
const nnS=f=>f.value.slice(0,f.selectionStart).match(/(?:^|[^\p{L}\p{N}])@([^\n@]{0,40})$/u);
function nnZeig(f){const z=f.closest('.f')?.querySelector('.nnz');if(!z)return;const m=document.activeElement===f&&f.selectionStart===f.selectionEnd&&nnS(f),a=z.querySelector('.nna');let l=[];
 if(m){const q=slug(m[1]),alle=nnZ();if(!(/\s$/.test(m[1])&&alle.some(x=>slug(x.n)===q)))l=alle.filter(x=>q?('-'+slug(x.n)).includes('-'+q):x.x.a==='p').filter(x=>x.z[1]!==mode?.i).slice(0,80);if(q)l.sort((a,b)=>!slug(a.n).startsWith(q)-!slug(b.n).startsWith(q))}
 nnL=l;a.hidden=!l.length;z.classList.toggle('an',!!l.length);if(l.length){a.innerHTML=l.map((x,i)=>`<button type="button" data-a="nnw" data-i="${i}">${x.x.a==='p'?`<i class="pgr p1" aria-hidden="true">${porE(nBil(x.x)[x.p],0,x.n)}</i>`:''}<span>${esc(x.n)}<small>${x.x.a==='p'?esc(x.x.o||'NPC'):x.x.a==='q'?'Quest':'Gegenstand'}</small></span></button>`).join('');a.scrollLeft=0}}
const nnF=b=>$(b.closest('.nnz')?.dataset.f);
/* Antippen darf dem Textfeld nicht den Cursor nehmen, sonst klappt die Tastatur zu */
dc.addEventListener('mousedown',e=>{if(e.target.closest('.nnz button'))e.preventDefault()});
for(const t of['input','keyup','click','focusin'])dc.addEventListener(t,e=>{if(e.target.matches?.('textarea'))nnZeig(e.target)});
const nnE=(f,von,t)=>{f.focus();f.setRangeText(t,von,f.selectionEnd,'end');f.dispatchEvent(new Event('input',{bubbles:true}))};
Object.assign(A,{
 nn:()=>{const f=nnF(dc.querySelector('.nnz button'));if(!f)return;const p=f.selectionStart,m=nnS(f);if(m&&!m[1]){f.focus();return nnZeig(f)}nnE(f,p,(/[\p{L}\p{N}.,!?;:]$/u.test(f.value.slice(0,p))?' ':'')+'@')},
 nnw:d=>{const x=nnL[+d.i],f=nnF(dc.querySelector('.nna button')),m=f&&nnS(f);if(!x||!m)return;nnE(f,f.selectionStart-m[1].length,x.n+(/^\s/.test(f.value.slice(f.selectionEnd))?'':' '))}
});
