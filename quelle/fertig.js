/* Auf dem Handy fehlt der Zahlentastatur eine Taste zum Bestätigen, und in großen Textfeldern macht „Return“ nur eine neue Zeile.
   Darum bekommt das Feld, in dem man gerade tippt, einen Haken: Zahlenfelder rechts, Textfelder unten rechts im sichtbaren Teil.
   Er schließt nur die Tastatur, gespeichert wird wie immer mit dem Knopf im Fenster */
const feB=document.createElement('button');feB.type='button';feB.className='feb';feB.setAttribute('aria-label','Fertig');feB.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const feT=()=>matchMedia('(pointer:coarse)').matches;
const feWeg=()=>{const i=feB.feld;if(!i)return;feB.feld=null;i.classList.remove('fef');feB.parentElement?.classList.remove('fep');feB.remove()};
const feOrt=()=>{const i=feB.feld,p=feB.parentElement;if(!i||!p)return;const a=i.getBoundingClientRect(),b=p.getBoundingClientRect(),v=window.visualViewport;let y=a.top+(a.height-36)/2;
 if(i.tagName==='TEXTAREA'){const u=Math.min(a.bottom,i.closest('dialog')?.getBoundingClientRect().bottom??1e6,v?v.offsetTop+v.height:innerHeight);y=Math.max(a.top+5,u-42)}
 feB.style.top=y-b.top-p.clientTop+'px';feB.style.left=a.right-b.left-p.clientLeft-41+'px'};
document.addEventListener('focusin',e=>{const i=e.target;if(i===feB)return;feWeg();const g=i.tagName==='TEXTAREA';if(!feT()||!g&&i.tagName!=='INPUT')return;
 if(!g&&i.type!=='number'&&!/numeric|decimal/.test(i.inputMode)){if(!i.enterKeyHint)i.enterKeyHint='done';return}
 i.parentElement.classList.add('fep');i.classList.add('fef');i.after(feB);feB.feld=i;feOrt()});
document.addEventListener('focusout',e=>{if(e.target===feB.feld)feWeg()});
document.addEventListener('scroll',feOrt,true);document.addEventListener('input',feOrt);window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(feOrt));
/* Sonst nähme der Knopf dem Feld schon beim Drücken den Fokus und verschwände vor dem Antippen */
for(const t of['pointerdown','mousedown'])feB.addEventListener(t,e=>{e.preventDefault();e.stopPropagation()});
feB.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();feB.feld?.blur()});
/* „Fertig“ auf der Buchstabentastatur: Bei mehreren Feldern nur die Tastatur schließen, sonst wäre das Fenster schon gespeichert und zu */
document.addEventListener('keydown',e=>{const i=e.target;if(e.key!=='Enter'||e.isComposing||i.tagName!=='INPUT'||!feT()||!i.closest('dialog'))return;
 const n=[...i.closest('dialog').querySelectorAll('input:not([type=checkbox],[type=radio],[type=file],[type=range]),select,textarea')].filter(x=>x.offsetParent).length;
 if(n>1||i.type==='search'||i.id==='note'){e.preventDefault();e.stopPropagation();i.blur()}},true);
