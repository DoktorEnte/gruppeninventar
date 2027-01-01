/* Neuer Gegenstand nach einem vorhandenen: Aus dem Fenster „Neuer Gegenstand“ wählt man eine Grundlage, und alles ist ausgefüllt.
   Das neue Stück ist eigenständig und bekommt sein Bild unter eigenem Namen, damit es bleibt, wenn das Original geändert, versteckt oder gelöscht wird. */
const voB=i=>`<button class="vo" data-a="vo">${i.vo?`<small>Übernommen von</small>${esc(i.vo)}`:'Vorhandenen als Grundlage nehmen'}</button>${i.vo?'<p class="sub">Ändere nur, was anders ist, oder leg ihn gleich so an.</p>':''}`;
/* Am Handy öffnet sich die Tastatur nicht von selbst, sonst rutscht das Fenster zum Namen und der Knopf für die Grundlage ist weg */
const voF=i=>{if(!i.vo&&!feT())$(i.name?'idesc':'iname').focus({preventScroll:true});else document.activeElement?.blur?.();dc.scrollTop=0};
const voD=()=>({name:$('iname').value,type:$('itype').value,desc:$('idesc').value,kg:$('ikg').value,magic:$('imag').checked,att:$('iatt').checked,sy:$('isym')?.value,...wafP(),...($('iqty')?{qty:$('iqty').value}:{}),...($('prno')?{note:$('prno').value}:{})});
const voAuf=(x,i,pic)=>{x.p?privE(x.h,'',i):newD(x.h,i);mode.pic=pic;mode.vo=i.vo};
function voH(){const w=slug($('voq').value).split('-').filter(Boolean),l=all('items').filter(([,i])=>(!i.geh||dmOn())&&w.every(x=>slug(i.name+' '+TY[i.type]).includes(x))).sort((a,b)=>a[1].name.localeCompare(b[1].name,'de'));
 $('hits').innerHTML=l.map(([id,i])=>`<button class="hit vz" data-a="vow" data-i="${esc(id)}">${pic(i)}<div>${esc(i.name)}<small>${esc([i.geh&&'Geheim',!multi(i)&&owner(id)&&'Bei '+spot(owner(id)),TY[i.type]].filter(Boolean).join(', '))}</small></div></button>`).join('')||'<p class="empty">Nichts gefunden</p>'}
dc.addEventListener('input',e=>{if(e.target.id==='voq')voH()});
Object.assign(A,{
 vo:()=>{const x={h:mode.h,p:mode.k==='priv',geh:mode.geh},e={...voD(),geh:mode.geh,vo:mode.vo},b=mode.pic,q=mode.vo?'':e.name.trim();
  show('Grundlage wählen',`<input id="voq" type="search" placeholder="Suchen, z. B. Rapier" aria-label="Gegenstand suchen" autocomplete="off" value="${esc(q)}"><div id="hits"></div><button data-a="voz">Zurück</button>`,{k:'vo',x,e,b});voH();if(q&&!dc.querySelector('.vz')){$('voq').value='';voH()}},
 voz:()=>{const{x,e,b}=mode;voAuf(x,b?{...e,...b}:e,b)},
 vow:async d=>{const m=mode,o=get('items/'+d.i);if(!o||m.laed)return;m.laed=1;let p;if(o.th&&o.img){const g=window.GI?.bild?await Promise.race([Promise.resolve().then(()=>GI.bild(o.img)).catch(()=>''),new Promise(r=>setTimeout(r,5000))]):'';p=g?{img:'b-'+uid(),th:o.th,big:g}:{img:o.img,th:o.th}}
  if(mode!==m||!dlg.open)return;const{old,by,at,geh,id,...r}=o;voAuf(m.x,{...r,...p,vo:o.name,...(m.x.geh||geh&&!m.x.h&&dmOn()?{geh:true}:{})},p)}});
