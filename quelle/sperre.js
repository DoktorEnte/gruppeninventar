/* Tasche sperren: chars/<h>.sp=1. Dann ändern nur noch der Charakter selbst und die Spielleitung Gegenstände und Münzen. Aufheben können es auch beide.
   Geprüft wird in act und beim Rückgängigmachen, also an der einen Stelle, durch die jede Änderung geht */
const spZu=h=>!!h&&!isT(h)&&!!holder(h)?.sp,spF=h=>spZu(h)&&me!==h&&!leit();
const spOps=ops=>{const m=c=>JSON.stringify(COIN.map(([k])=>c?.coins?.[k]||0));for(const[p,d]of ops){const o=roh(p);
  if(p.startsWith('inv/')){for(const h of[o?.h,d?.h])if(spF(h))return h}else if(p.startsWith('chars/')&&spF(p.slice(6))&&(!d||d.weg||m(o)!==m(d)||!!o?.sp!==!!d.sp))return p.slice(6)}return''};
const spSag=h=>{toast(`${nm(h)} hat die eigene Tasche gesperrt. Nur ${nm(h)} und die Spielleitung können daran etwas ändern.`);return false};
/* Deutlicher Hinweis, solange gesperrt ist, und der unauffällige Knopf zum Sperren */
const spH=h=>!spZu(h)?'':`<div class="tspe">${LOCK}<span><b>Tasche gesperrt</b>${me===h?'Andere Spieler können nichts herausnehmen oder hineinlegen.':leit()?'Andere Spieler können hier nichts ändern, du schon.':`Nur ${esc(nm(h))} und die Spielleitung können hier etwas ändern.`}</span>${me===h||leit()?`<button data-a="sperr" data-h="${esc(h)}">Aufheben</button>`:''}</div>`;
const LOFF='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.500 10.500V7a4.500 4.500 0 0 1 8.800-1.300M6 10.500h12a1.500 1.500 0 0 1 1.500 1.500v7.500A1.500 1.500 0 0 1 18 21H6a1.500 1.500 0 0 1-1.500-1.500V12A1.500 1.500 0 0 1 6 10.500zM12 14.500v2.500"/></svg>';
const spK=h=>isT(h)||spZu(h)||me!==h&&!leit()?'':`<button class="tspk" data-a="sperr" data-h="${esc(h)}" aria-label="Tasche vor anderen Spielern sperren" title="Tasche vor anderen Spielern sperren">${LOFF}</button>`;
A.sperr=d=>{const c=holder(d.h);if(!c||isT(d.h)||me!==d.h&&!leit())return;const{sp,...r}=c;act(sp?`Tasche von ${nm(d.h)} ist wieder offen`:me===d.h?'Deine Tasche ist jetzt gesperrt':`Tasche von ${nm(d.h)} ist jetzt gesperrt`,[['chars/'+d.h,sp?r:{...c,sp:1}]])};
