/* Regelwerk und Aussehen gelten für die ganze Kampagne: meta/kampagnen l.<Kennung>.{r:'24' = Regeln 2024 (5.5e), sonst 2014; o:Aussehen aus OPT}.
   Das Gerät merkt sich beides (gi-reg, gi-opt), damit beim Öffnen nichts umspringt. */
const kFeld=(f,s)=>{if(KL)return KL[kId()]?.[f]||'';try{return localStorage.getItem(LS(s))||''}catch{return''}};
const R24=()=>rJetzt==='24';let rJetzt='';
/* Was 2024 anders ist. Beim Umschalten tauscht regE den Inhalt der Tabellen, der Rest der App merkt davon nichts */
const paare=s=>Object.fromEntries(s.split(' ').map(x=>x.split(':')));
const REG=[
 [UKN,Object.fromEntries(Object.keys(UKN).map(k=>[k,'Unterklasse']))],
 [UKS,{kleriker:3,hexenmeister:3,zauberer:3,druide:3,magier:3}],
 [VB,{waldlaeufer:['wei',1]}],
 [DOMN,{}],
 [RUE,{drache:['Drakonische Widerstandskraft',10,'ges cha']}],
 [LT,{mrk:['Spezies und Talente',LT.mrk[1],'Zum Beispiel Wachsam']}],
 [UGK,{barde:'leicht ein',druide:'leicht schild ein',magier:'ein',moench:'ein krummsaebel kurzschwert handarmbrust',schurke:'leicht ein handarmbrust krummsaebel kurzschwert rapier peitsche',zauberer:'ein'}],
 [UGU,[]],[UGV,[]],
 [WAF,{kriegspicke:{v:'1W10'},dreizack:{d:'1W8',v:'1W10'},lanze:{d:'1W10',e:'sch zwe lang'},grossaxt:{n:'Zweihandaxt'},pistole:{n:'Pistole',d:'1W10',v:'',t:'Stich',e:'fern lad',r:'9/27',x:/pistole/},muskete:{n:'Muskete',d:'1W12',v:'',t:'Stich',e:'fern zwe lad',r:'12/36',x:/muskete/}}],
 [ZUK,{'Betäubt':'Keine Aktionen, Bonusaktionen und Reaktionen. Angriffe gegen dich haben Vorteil.','Gepackt':'Bewegung 0. Angriffe gegen andere als den, der dich gepackt hat, haben Nachteil.','Kampfunfähig':'Keine Aktionen, Bonusaktionen und Reaktionen. Deine Konzentration endet.','Unsichtbar':'Deine Angriffe und deine Initiative haben Vorteil, Angriffe gegen dich Nachteil.'}],
 [ARF,{barbar:s=>[['kr','Kampfrausch',2+st_(s,3,6,12,17),2]],
  druide:s=>[['tg','Tiergestalt',s>1?2+st_(s,6,17):0,2]],
  hexenmeister:s=>[['mr','Magische Raffinesse',s>1?1:0,0]],
  kaempfer:s=>[['ds','Durchschnaufen',2+st_(s,4,10),2],['td','Tatendrang',st_(s,2,17),1],['ub','Unbeugsamkeit',st_(s,9,13,17),0]],
  kleriker:s=>[['gm','Göttliche Macht fokussieren',s>1?2+st_(s,6,18):0,2]],
  moench:s=>[['ki','Fokuspunkte',s>1?s:0,1],['us','Unglaublicher Stoffwechsel',s>1?1:0,0]],
  paladin:s=>[['ha','Handauflegen (Punkte)',5*s,0],['gm','Göttliche Macht fokussieren',s>2?2+st_(s,11):0,2]],
  schurke:s=>[['gt','Glückstreffer',s>19?1:0,1]],
  waldlaeufer:s=>[['ef','Zeichen des Jägers ohne Zauberplatz',2+st_(s,5,9,13,17),0]],
  zauberer:s=>[['iz','Intuitive Zauberei',2,0],['zp','Zaubereipunkte',s>1?s:0,0]]}]
].map(([T,n])=>[T,Array.isArray(T)?[...T]:{...T},n]);
/* Welche Meisterschaft eine Waffe hat */
const WAM=paare('beil:Plagen dolch:Einkerben kampfstab:Umstoßen knueppel:Verlangsamen lhammer:Einkerben sichel:Einkerben speer:Auslaugen streitkolben:Auslaugen wurfspeer:Verlangsamen zweihandknueppel:Stoßen kurzbogen:Plagen armbrust:Verlangsamen schleuder:Verlangsamen wurfpfeil:Plagen dreizack:Umstoßen flegel:Auslaugen glefe:Streifen hellebarde:Spalten kriegshammer:Stoßen kriegspicke:Auslaugen krummsaebel:Einkerben kurzschwert:Plagen langschwert:Auslaugen lanze:Umstoßen morgenstern:Auslaugen peitsche:Verlangsamen pike:Stoßen rapier:Plagen streitaxt:Umstoßen grossaxt:Spalten zweihandhammer:Umstoßen zweihandschwert:Streifen blasrohr:Plagen handarmbrust:Plagen langbogen:Verlangsamen muskete:Verlangsamen pistole:Plagen schwarmbrust:Stoßen');
/* wm am Bogen: gemeisterte Waffenarten {Schlüssel:1}. wmM = wie viele erlaubt sind */
const wmL=d=>R24()?Object.keys(d?.wm||{}).filter(k=>d.wm[k]&&WAM[k]):[],wmM=d=>R24()&&DAT?.k[d.kl]?.[(d.st||1)-1]?.w||0;
const wmN=(d,s)=>s?.b&&wmL(d).includes(s.b)?WAM[s.b]:'';
/* Erschöpfung 2024: je Stufe −2 auf alle Würfe mit dem W20 und 1,5 m weniger Bewegung */
const erM=d=>R24()?-2*(d.er||0):0,erT=er=>!R24()?ERS.slice(0,er).join(', '):er>5?'Tod':`−${2*er} auf alle Würfe mit dem W20, Bewegung ${kz(1.5*er)}\u00a0m weniger`;
/* Dieselbe Unterklasse heißt in beiden Regelwerken manchmal anders */
const UKA=[['Der Unhold','Unhold-Schutzherr'],['Schule der Hervorrufungsmagie','Hervorrufer'],['Weg der Offenen Hand','Krieger der Offenen Hand'],['Drakonische Blutlinie','Drakonische Zauberei'],['Zirkel des Landes','Zirkel des Landes (Gemäßigt)']];
const ukG=(kl,n)=>{const u=DAT?.m[kl]?.u||{};if(!n||u[n])return n;for(const[a,b]of UKA){if(n===a&&u[b])return b;if((n===b||n.startsWith(a+' ('))&&u[a])return a}return pakG(u,n)};
const regE=()=>{const r=kFeld('r','gi-reg')==='24'?'24':'';try{r?localStorage.setItem(LS('gi-reg'),r):localStorage.removeItem(LS('gi-reg'))}catch{}if(r===rJetzt)return false;rJetzt=r;DAT=null;
 for(const[T,alt,neu]of REG){if(Array.isArray(T)){T.splice(0,T.length,...(r?neu:alt));continue}
  for(const k of Object.keys(neu)){const v=!r?alt[k]:T===WAF?{...alt[k],...neu[k]}:neu[k];if(v===undefined)delete T[k];else T[k]=v}}
 return true};
/* Aussehen: n Name, t Untertitel, h Farben hell, d Farben dunkel, f Überschriften, g Text, m Muster der Kopfzeile. Ohne Eintrag gilt „Gotisch“ aus index.html */
const muS=(w,h,p)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.500" stroke-linecap="round">${p}</svg>`).replace(/'/g,'%27')}")`;
const OPT={
 '':{n:'Gotisch',t:'Weinrot, Pergament',z:['#6e1220','#f0e6d8','#c79a4b'],f:'"Grenze Gotisch",Georgia,serif'},
 schl:{n:'Vampirschloss',t:'Immer dunkel, Blutrot',p:19,f:'"Grenze Gotisch",Georgia,serif',g:'"Alegreya Sans",system-ui,sans-serif',nacht:1,z:['#1c1215','#3a2b30','#b3202f'],m:'linear-gradient(var(--deep),var(--deep))',wf:'#f0c66b',zier:'#b3202f',
  h:'bg:#120e10 ink:#f3eaea soft:#bfacae slot:#211a1d line:#45343a red:#1c1215 deep:#6b0f1d act:#ff8d8d onact:#2b0508 bad:#ffa27a ok:#7ccb90 am:#edb954 bagc:#c9b0f5 bagb:#2c2338 icon:#e5969a',
  d:'bg:#120e10 ink:#f3eaea soft:#bfacae slot:#211a1d line:#45343a red:#1c1215 deep:#6b0f1d act:#ff8d8d onact:#2b0508 bad:#ffa27a ok:#7ccb90 am:#edb954 bagc:#c9b0f5 bagb:#2c2338 icon:#e5969a'},
 hf:{n:'High Fantasy',t:'Pergament und Gold',w:700,f:'Almendra,Georgia,serif',g:'Alegreya,Georgia,serif',m:muS(48,28,'<path d="M24 3l9 11-9 11-9-11zM0 3l9 11L0 25M48 3l-9 11 9 11"/>'),zier:'#d3a94a',
  h:'bg:#fbf5e4 ink:#2a2110 soft:#675836 slot:#f2e7c9 line:#dccb9c red:#1e5b3c deep:#123f28 act:#1f4f8f onact:#fff bad:#a3241c ok:#2a6b38 am:#8c5a00 bagc:#63409a bagb:#eee4f3 icon:#7a5200',
  d:'bg:#16160f ink:#f5ecd2 soft:#c8b98c slot:#25241a line:#47422b red:#174a30 deep:#0d3320 act:#e3bd5d onact:#241a00 bad:#ff9488 ok:#82cf8f am:#f2bd4f bagc:#cdb0f7 bagb:#2f2740 icon:#e3bd5d'},
 see:{n:'Seefahrt',t:'Tiefblau und Messing',w:400,f:'"IM Fell DW Pica",Georgia,serif',g:'"Alegreya Sans",system-ui,sans-serif',m:muS(44,22,'<path d="M0 8q11-9 22 0t22 0M0 19q11-9 22 0t22 0"/>'),zier:'#c99a45',
  h:'bg:#f9f4ea ink:#1c2430 soft:#5c5548 slot:#efe4d0 line:#d8c6a6 red:#173f63 deep:#0d2b47 act:#7a4715 onact:#fff bad:#a8251d ok:#22694a am:#8f5900 bagc:#1b6475 bagb:#dcecee icon:#1f547f',
  d:'bg:#0d1722 ink:#edf1f2 soft:#a9bac6 slot:#172635 line:#2e4355 red:#12395a deep:#0a2439 act:#e0ae5b onact:#2a1900 bad:#ff948b ok:#6fcca0 am:#f0b854 bagc:#7fd3e0 bagb:#12333c icon:#8dc0e8'},
 wald:{n:'Elfenwald',t:'Moosgrün, Erdtöne',w:400,f:'Fondamento,Georgia,serif',g:'Overlock,system-ui,sans-serif',m:muS(46,30,'<path d="M4 26C4 14 12 7 22 5c0 12-7 20-18 21zM4 26L16 12M27 29c0-9 6-15 15-17 0 10-6 16-15 17zM27 29l9-11"/>'),zier:'#a9b96a',
  h:'bg:#f8f7ee ink:#222a18 soft:#585c43 slot:#e9ecd8 line:#cdd3b0 red:#455e27 deep:#2e4217 act:#7b4a1e onact:#fff bad:#a32c20 ok:#2e6b35 am:#875800 bagc:#5d4a9c bagb:#e9e6f4 icon:#4c6522',
  d:'bg:#12170e ink:#eef1e0 soft:#b6bf9c slot:#1f2718 line:#3a4630 red:#344a1c deep:#223311 act:#d9ab70 onact:#2a1802 bad:#ff9787 ok:#8ad08f am:#edba56 bagc:#c5b6f5 bagb:#29263c icon:#b4cf7d'},
 nord:{n:'Eisiger Norden',t:'Silber, Frostblau',p:17,f:'Cinzel,Georgia,serif',g:'Cabin,system-ui,sans-serif',m:muS(52,44,'<path d="M13 4v18M5 8.500l16 9M21 8.500l-16 9M39 24v18M31 28.500l16 9M47 28.500l-16 9"/>'),zier:'#a9c4d6',
  h:'bg:#fbfdff ink:#15212c soft:#50606e slot:#eaf1f6 line:#c9d7e1 red:#335f7d deep:#21455e act:#0b5f8f onact:#fff bad:#a92634 ok:#1f6d55 am:#875a00 bagc:#5148a8 bagb:#e8e8f8 icon:#2b6385',
  d:'bg:#0e151b ink:#eef5fa soft:#a8bac8 slot:#1a252e line:#344551 red:#25495f deep:#163142 act:#8fd3f5 onact:#06283a bad:#ff97a0 ok:#78cfb2 am:#efbd5c bagc:#bdb6ff bagb:#262744 icon:#a5d2ec'},
 neu:{n:'Schlicht',t:'Neutral und modern',f:'system-ui,-apple-system,sans-serif',g:'system-ui,-apple-system,sans-serif',m:'none',zier:'',
  h:'bg:#fff ink:#1b1d20 soft:#5b6068 slot:#f2f3f5 line:#d8dbe0 red:#3b4451 deep:#282f39 act:#1d5fb8 onact:#fff bad:#b3262e ok:#22703f am:#8a5a00 bagc:#6440a8 bagb:#efeaf8 icon:#3f5f8a',
  d:'bg:#131416 ink:#f1f2f4 soft:#adb2ba slot:#202226 line:#3c4047 red:#2d343e deep:#1c2128 act:#8cbcff onact:#06213f bad:#ff979c ok:#7acb93 am:#efbc5d bagc:#c8b3ff bagb:#2c2740 icon:#a9c3e6'}
};
for(const[,o]of Object.entries(OPT))if(o.h&&!o.z){const w=paare(o.h);o.z=[w.red,w.slot,w.act]}
const opCss=k=>{const o=OPT[k];if(!o?.h)return'';const v=s=>s.split(' ').map(x=>'--'+x).join(';'),z=o.zier||'transparent',D=v(o.d);
 return`html:root{${o.nacht?'color-scheme:dark;--tpf:#5fd0d8;--tpb:#5fd0d8;--tpo:#06262a;':''}${v(o.h)};--fh:${o.f};--ft:${o.g};--mu:${o.m};--zier:${z};--wu:radial-gradient(circle at 35% 28%,color-mix(in srgb,var(--red) 78%,#fff),var(--red) 45%,var(--deep));--wug:linear-gradient(var(--red),var(--deep));--wur:${o.zier||'var(--line)'};--wuf:${o.wf||'#fff'};--wuk:var(--red);--hg:color-mix(in srgb,color-mix(in srgb,var(--deep) 55%,#000) 70%,transparent)}@media(prefers-color-scheme:dark){html:root:not([data-theme=light]){${D}}}html:root[data-theme=dark]{${D}}`};
let oJetzt=null;
const optE=()=>{const a=kFeld('o','gi-ok'),k=OPT[a]?a:'';try{k?localStorage.setItem(LS('gi-ok'),k):localStorage.removeItem(LS('gi-ok'))}catch{}if(k===oJetzt)return;oJetzt=k;const c=opCss(k);let e=$('opt');if(!e){e=document.createElement('style');e.id='opt'}e.textContent=c;document.head.append(e);document.documentElement.dataset.o=k;
 try{c?localStorage.setItem('gi-opt',c):localStorage.removeItem('gi-opt')}catch{}opF()};
/* Farbe der Statusleiste */
const opF=()=>document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--red').trim());
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',opF);
/* Nach jeder Änderung der Kampagnenliste */
const regN=()=>{optE();const r=regE(),p=pakE();if(r||p){datLad();if(dlg.open&&mode?.k!=='einst')return draw();render()}if(mode?.k==='einst'&&dlg.open)einD()};
const einT=()=>`${OPT[kFeld('o','gi-ok')]?.n||OPT[''].n}, D&amp;D-Regeln ${R24()?'2024':'2014'}`;
const einB=()=>me==='dm'&&db?.kampSet&&KL?mzB('einst',`<span>Aussehen und Regeln<small>${einT()}</small></span>`,'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5'):'';
/* Auswahlkacheln, auch beim Anlegen einer Kampagne */
const opB=(o,a='opt')=>`<div class="opts" role="group" aria-label="Aussehen">${Object.entries(OPT).map(([k,x])=>`<button data-a="${a}" data-i="${k}" aria-pressed="${k===o}"><i aria-hidden="true">${x.z.map(c=>`<u style="background:${c}"></u>`).join('')}</i><b style='font:${x.w||600} ${x.p||21}px/1.15 ${x.f}'>${x.n}</b><small>${x.t}</small></button>`).join('')}</div>`;
const rgB=(r,a='regw')=>`<div class="regs" role="group" aria-label="Regeln">${[['','D&amp;D 5e','Regeln von 2014'],['24','D&amp;D 5.5e','Regeln von 2024']].map(([k,n,t])=>`<button data-a="${a}" data-g="r" data-i="${k}" aria-pressed="${k===r}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>`;
const wahlB=()=>`<h3>Aussehen</h3>${opB('','wahl')}<h3>Regeln</h3>${rgB('','wahl')}`,wahlO=()=>Object.fromEntries([['o','.opts'],['r','.regs']].map(([k,q])=>[k,dc.querySelector(q+' [aria-pressed=true]')?.dataset.i]).filter(x=>x[1]));
const einD=()=>{const o=OPT[kFeld('o','gi-ok')]?kFeld('o','gi-ok'):'',r=kFeld('r','gi-reg')==='24'?'24':'',y=dc.scrollTop;
 show('Einstellungen',`<p class="sub">Gilt für alle in „${esc(kN(kId()))}“ und sofort auf jedem Gerät.</p><h3>Aussehen</h3>${opB(o)}<h3>Regeln</h3>${rgB(r)}<p class="sub">Beim Wechsel bleiben alle Bögen erhalten, und du kannst jederzeit zurück. Zauber, Klassenmerkmale, Waffen und Zustände zeigen dann die gewählten Regeln.</p>${pakB()}`,{k:'einst'});dc.scrollTop=y};
const einS=(p,t)=>{const i=kId(),alt=KL?.[i]||{};KL={...KL,[i]:{...alt,...p}};regN();db.kampSet(i,p).then(()=>toast(t)).catch(()=>{KL={...KL,[i]:alt};regN();toast('Nicht gespeichert. Prüfe die Verbindung und versuch es noch einmal.')})};
Object.assign(A,{einst:()=>{einD();pakA()},
 wahl:d=>{for(const x of dc.querySelectorAll((d.g==='r'?'.regs':'.opts')+' [data-a=wahl]'))x.setAttribute('aria-pressed',x.dataset.i===d.i)},
 opt:d=>{if((kFeld('o','gi-ok')||'')!==d.i)einS({o:d.i},`Aussehen: ${OPT[d.i].n}`)},
 regw:d=>{if((R24()?'24':'')!==d.i)einS({r:d.i},d.i?'Es gelten die Regeln von 2024':'Es gelten die Regeln von 2014')},
 wmz:d=>{const b=BG.get(d.h)||{},an=!b.wm?.[d.i];bset({wm:{[d.i]:an?1:0}},'',d.h);const n=wmL(BG.get(d.h)).length,m=wmM(BG.get(d.h));if(an&&n>m)toast(`Das sind ${n} gemeisterte Waffen, erlaubt ${m===1?'ist':'sind'} ${m}.`)}});
optE();regE();
