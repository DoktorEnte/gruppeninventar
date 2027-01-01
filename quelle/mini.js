/* Miniaturansicht: Taschen als Raster aus Symbolen, Antippen zeigt den Gegenstand darunter.
   Zum Ausbauen MINI auf false setzen, dann gibt es wieder nur die normale und die vereinfachte Ansicht. */
const MINI=true;let mini=false,miniO='';
try{mini=MINI&&localStorage.getItem('gi-mini')==='1'}catch{}
const miniM=on=>{mini=on;miniO='';try{localStorage.setItem('gi-mini',on?'1':'0')}catch{}};
const miniL=l=>{const G=[];for(const x of l){const t=headOf(x[1]);if(!G.length||G[G.length-1][0]!==t)G.push([t,[]]);G[G.length-1][1].push(x)}
 return G.map(([t,z])=>`${t?`<h4>${esc(t)}</h4>`:''}<div class="mg">${z.map(([id,v])=>{const i=cat(v.item,v),k=inB(v),o=miniO===id||pend.has(id),q=multi(i)||v.qty>1;
  return`<button class="it mt${i.magic?' mag':''}" data-it="${esc(id)}" data-a="mini" data-i="${esc(id)}" aria-expanded="${o}" title="${esc(i.name)}" aria-label="${esc(i.name)}${q?', '+esc(v.qty)+' Stück':''}${i.att&&v.tuned?', eingestimmt':''}">${pic(i)}${q?`<b>${esc(v.qty)}</b>`:''}${i.att&&v.tuned?'<em></em>':''}</button>${o?`<div class="mc"><p class="mn"><b>${esc(i.name)}</b>${v.note?`<small>${esc(v.note)}</small>`:''}</p>${shortD(id,v,i,k)}${pb(id,i)}</div>`:''}`}).join('')}</div>`).join('')};
Object.assign(A,{mini:d=>{miniO=miniO===d.i?'':d.i;render()}});
