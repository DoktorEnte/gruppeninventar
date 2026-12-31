/* Würfeltablett: echte Körper mit Schwerkraft, Reibung und Stößen, gemalt von GLANZ, ohne fremde Bibliothek.
   Der ganze Wurf wird vorab durchgerechnet. Welche Fläche oben landet, steht damit fest, und die Zahlen werden so auf den Würfel
   gesetzt, dass dort das schon ausgeloste Ergebnis liegt. Die Drehung dafür ist eine Symmetrie des Körpers, gegenüberliegende Zahlen passen also weiter zusammen.
   Achsen: x rechts, y nach hinten, z nach oben. Würfel: {s:Seiten, x:Ergebnis, weg:zählt nicht, zehn:Zehnerwürfel beim W100} */
const TAB=(()=>{
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],krz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mal=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>mal(a,1/(len(a)||1));
/* Drehung als Quaternion w,x,y,z, zum Rechnen als Matrix in Zeilen */
const qM=([w,x,y,z])=>[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)],mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const qn=q=>{const l=Math.hypot(...q)||1;return q.map(x=>x/l)},qq=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
/* kürzeste Drehung von Richtung a nach b, davon den Anteil k */
const qVon=(a,b,k=1)=>{const x=krz(a,b),l=len(x),w=Math.atan2(l,dot(a,b))*k/2,s=l>1e-9?Math.sin(w)/l:0;return[Math.cos(w),x[0]*s,x[1]*s,x[2]*s]};
/* Flächen eines konvexen Körpers aus seinen Ecken */
const bau=(E,um)=>{const m=Math.max(...E.map(len));E=E.map(e=>mal(e,um/m));const F=[];
 for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)for(let k=j+1;k<E.length;k++){let n=norm(krz(sub(E[j],E[i]),sub(E[k],E[i])));let d=dot(n,E[i]);if(d<0){n=mal(n,-1);d=-d}if(d<1e-6||E.some(e=>dot(n,e)>d+1e-4)||F.some(f=>dot(f.n,n)>.9999))continue;
  const l=E.map((e,x)=>x).filter(x=>dot(n,E[x])>d-1e-4),c=mal(l.reduce((s,x)=>[s[0]+E[x][0],s[1]+E[x][1],s[2]+E[x][2]],[0,0,0]),1/l.length),u=norm(sub(E[l[0]],c)),v=krz(n,u);l.sort((a,b)=>{const w=x=>{const r=sub(E[x],c);return Math.atan2(dot(r,v),dot(r,u))};return w(a)-w(b)});F.push({n,l,c,d})}
 return{E,F}};
const vz=(l)=>l.flatMap(([a,b,c])=>{const o=[];for(const x of a?[a,-a]:[0])for(const y of b?[b,-b]:[0])for(const z of c?[c,-c]:[0])o.push([x,y,z]);return o}),g=(1+Math.sqrt(5))/2,K={};
const KP={4:()=>bau([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],1.18),6:()=>bau(vz([[1,1,1]]),1.2),8:()=>bau(vz([[1,0,0],[0,1,0],[0,0,1]]),1.12),
 10:()=>{const c=(1-Math.cos(Math.PI/5))/(1+Math.cos(Math.PI/5));return bau([[0,0,1.05],[0,0,-1.05],...Array.from({length:10},(_,i)=>[Math.cos(i*Math.PI/5),Math.sin(i*Math.PI/5),(i%2?-1:1)*c*1.05])],1.1)},
 12:()=>bau(vz([[1,1,1],[0,1/g,g],[1/g,g,0],[g,0,1/g]]),1.08),20:()=>bau(vz([[0,1,g],[1,g,0],[g,0,1]]),1.06)};
/* Zahlen: Gegenseiten ergeben zusammen immer dasselbe. Beim W4 stehen sie an den Ecken, oben zählt */
const form=s=>{if(K[s])return K[s];const k=K[s]=KP[s]();k.s=s;if(s===4){k.z=[1,2,3,4];return k}k.z=Array(s).fill(null);const nul=s===10?0:1,summe=s===10?9:s+1,hoch=[];for(let i=0;i<s/2;i++)hoch.push(i%2?nul+i:summe-nul-i);
 k.F.forEach((f,i)=>{if(k.z[i]!=null)return;const o=k.F.findIndex(h=>dot(h.n,f.n)<-.999),a=hoch.shift();k.z[i]=a;k.z[o]=summe-a});
 /* Schreibrichtung je Fläche: zur Ecke hin, beim W6 zur Kante, beim W10 zur Spitze */
 for(const f of k.F){const e=s===10?f.l.find(x=>Math.abs(k.E[x][0])+Math.abs(k.E[x][1])<1e-6):f.l[0],p=s===6?mal([0,1,2].map(i=>k.E[f.l[0]][i]+k.E[f.l[1]][i]),.5):k.E[e];f.o=norm(sub(p,f.c));f.o=norm(sub(f.o,mal(f.n,dot(f.o,f.n))))}
 return k};
/* Alle Drehungen, die Fläche a auf Fläche b legen und den Körper in sich überführen: als Liste „Fläche i zeigt danach die Zahl von Fläche j“ */
const sym=(k,a,b)=>{const A=k.F[a],B=k.F[b],r=(F,e)=>{const u=norm(sub(k.E[e],F.c));return[u,krz(F.n,u),F.n]},fa=r(A,A.l[0]),o=[];for(const e of B.l){const fb=r(B,e),dreh=v=>{const c=fa.map(x=>dot(x,v));return[0,1,2].map(i=>fb[0][i]*c[0]+fb[1][i]*c[1]+fb[2][i]*c[2])};
  const E=k.E.map(v=>{const w=dreh(v);return k.E.findIndex(x=>len(sub(x,w))<1e-3)});if(E.includes(-1))continue;o.push({E,F:k.F.map(f=>{const w=dreh(f.n);return k.F.findIndex(x=>dot(x.n,w)>.999)}),dreh})}return o};
let KOPF=58;const gross=n=>n<=2?40:n<=4?34:n<=7?28:24;/* Höhe der Überschrift über dem Tablett, Größe der Würfel */
const GEW=2100,DT=1/240,zf=(a,b)=>a+Math.random()*(b-a);
/* Rechnet den Wurf durch. W,H = Fläche des Tabletts. Liefert Bilder (60 je Sekunde), Geräusche und die Lage am Ende */
function rechne(D,W,H){const n=D.length,r=gross(n),sei=Math.random()<.5?-1:1,B=D.map((d,i)=>{const k=form(d.s),E=k.E.map(e=>mal(e,r));return{d,k,E,r,I:.4*r*r,p:[sei*(-W/2-r*1.6-(i>>1)*r*1.5),(n===1?zf(-.2,.2):(i%2?-.24:.24)+zf(-.1,.1))*H,zf(50,95)],v:[sei*zf(720,1000),zf(-260,260),zf(-60,120)],w:[zf(-14,14),sei*zf(10,24),zf(-9,9)],q:qn([zf(-1,1),zf(-1,1),zf(-1,1),zf(-1,1)]),innen:false}});
 const Wd=[[[0,0,1],0,0],[[1,0,0],-W/2,1],[[-1,0,0],-W/2,2],[[0,1,0],-H/2,3],[[0,-1,0],-H/2,3]],bilder=[],ton=[];let ruhe=0,t=0,s=0;
 const stoss=(b,rr,N,e,mu)=>{const u=krz(b.w,rr),x=[b.v[0]+u[0],b.v[1]+u[1],b.v[2]+u[2]],vn=dot(x,N);if(vn>=0)return 0;const rn=krz(rr,N),j=-(1+(vn<-70?e:0))*vn/(1+dot(rn,rn)/b.I),T=sub(x,mal(N,vn)),tl=len(T);let J=mal(N,j);
  if(tl>1e-6){const td=mal(T,1/tl),rt=krz(rr,td),jt=Math.min(mu*j,tl/(1+dot(rt,rt)/b.I));J=sub(J,mal(td,jt))}
  const a=krz(rr,J);for(let i=0;i<3;i++){b.v[i]+=J[i];b.w[i]+=a[i]/b.I}return-vn};
 const laut=(a,v,x)=>{if(v>90)ton.push([t,a,Math.min(1,v/800),x/W])};
 for(;t<3.4;t+=DT,s++){
  if(s%4===0)bilder.push(B.map(b=>[...b.p,...b.q]));
  for(const b of B){b.v[2]-=GEW*DT;for(let i=0;i<3;i++)b.p[i]+=b.v[i]*DT;const dq=qq([0,...b.w],b.q);b.q=qn(b.q.map((x,i)=>x+dq[i]*DT/2));if(!b.innen&&Math.abs(b.p[0])<W/2-b.r*1.25)b.innen=true;
   const m=qM(b.q),R=b.E.map(e=>mv(m,e));let hart=0,wand=0;
   for(const[N,d,a]of Wd){if((a===1||a===2)&&!b.innen&&(a===1?sei>0:sei<0))continue;let tief=0;const c=[];for(const e of R){const h=dot(N,e)+dot(N,b.p)-d;if(h<0){c.push(e);tief=Math.min(tief,h)}}if(!c.length)continue;
    for(let i=0;i<3;i++)for(const e of c){const v=stoss(b,e,N,a?.45:.36,a?.12:.5);if(!i){if(a)wand=Math.max(wand,v);else hart=Math.max(hart,v)}}
    for(let i=0;i<3;i++)b.p[i]-=N[i]*tief*.7}
   if(t-(b.tb||-1)>.045&&hart>90){laut(0,hart,b.p[0]);b.tb=t}if(t-(b.tw||-1)>.06&&wand>90){laut(1,wand,b.p[0]);b.tw=t}
   const df=1-(b.p[2]<b.r*1.2?1.5:.25)*DT;b.w=mal(b.w,df);b.v[0]*=1-.35*DT;b.v[1]*=1-.35*DT}
  /* Würfel gegen Würfel: als Kugeln, das genügt fürs Auge und nichts stapelt sich */
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=B[i],b=B[j],x=sub(b.p,a.p),l=len(x),z=(a.r+b.r)*1.03-l;if(z<=0)continue;let N=mal(x,1/(l||1));if(Math.abs(N[2])>.6)N=norm([N[0]+zf(-.2,.2),N[1]+zf(-.2,.2),N[2]*.5]);const ab=sub(b.v,a.v),vn=dot(ab,N);for(let c=0;c<3;c++){a.p[c]-=N[c]*z*.25;b.p[c]+=N[c]*z*.25}
   if(vn<0){const J=-(1.45)*vn/2;for(let c=0;c<3;c++){a.v[c]-=N[c]*J;b.v[c]+=N[c]*J}const dr=krz(N,ab);for(let c=0;c<3;c++){a.w[c]+=dr[c]*.004;b.w[c]+=dr[c]*.004}laut(2,-vn,a.p[0])}}
  ruhe=B.every(b=>b.innen&&len(b.v)<16&&len(b.w)<.55)?ruhe+DT:0;if(ruhe>.12)break}
 /* Letzter Schliff: jede liegt am Ende ganz flach, die Korrektur verteilt sich auf die letzten Bilder */
 let kipp=0;bilder.push(B.map(b=>[...b.p,...b.q]));const N=bilder.length,Z=Math.min(16,N-1);
 B.forEach((b,i)=>{const m=qM(b.q);let u=0,best=2;b.k.F.forEach((f,j)=>{const z=mv(m,f.n)[2];if(z<best){best=z;u=j}});const n0=mv(m,b.k.F[u].n);kipp=Math.max(kipp,Math.acos(Math.min(1,-n0[2])));const zi=b.k.F[u].d*b.r;
  for(let f=0;f<=Z;f++){const x=(f/Z)**2*(3-2*f/Z),e=bilder[N-1-Z+f][i],q=qq(qVon(n0,[0,0,-1],x),e.slice(3));e[2]+=(zi-b.p[2])*x;for(let c=0;c<4;c++)e[3+c]=q[c]}
  b.q=bilder[N-1][i].slice(3);b.u=u;b.m=qM(b.q);
  /* Welche Zahl liegt wo? Von allen passenden Drehungen die, bei der die Zahl am ehesten aufrecht steht */
  const k=b.k,ziel=b.d.s===4?k.F.findIndex(f=>!f.l.includes(k.z.indexOf(b.d.x))):k.F.findIndex(f=>dot(f.n,k.F[k.z.indexOf(b.d.s===10?b.d.x%10:b.d.x)].n)<-.999);
  const L=sym(k,u,ziel);if(b.d.s===4){b.z=L[0].E.map(x=>k.z[x])}else{const o=k.F.findIndex(f=>dot(f.n,k.F[u].n)<-.999);let bs=-2;for(const l of L){const h=k.F[l.F[o]].o,a=k.F[o];/* Schreibrichtung zurückdrehen */const inv=mitInv(l.dreh,h),y=mv(b.m,inv)[1];if(y>bs){bs=y;b.z=l.F.map(x=>k.z[x]);b.o=l.F.map(x=>norm(mitInv(l.dreh,k.F[x].o)))}}}});
 return{B,bilder,ton,dauer:(N-1)/60,kipp,r}}
/* Umkehrung einer Drehung, die nur als Funktion vorliegt */
const mitInv=(f,v)=>{const a=f([1,0,0]),b=f([0,1,0]),c=f([0,0,1]);return[dot(a,v),dot(b,v),dot(c,v)]};
const oben=b=>{let j=0,h=-9;if(b.d.s===4){b.k.E.forEach((e,i)=>{const z=mv(b.m,e)[2];if(z>h){h=z;j=i}});return b.z[j]}b.k.F.forEach((f,i)=>{const z=mv(b.m,f.n)[2];if(z>h){h=z;j=i}});return b.z[j]};
/* Die Optiken, f = Schrift der Zahlen. Alle Würfel haben dasselbe Material wie ein gekauftes Set */
const ST={salon:{n:'Strahds Salon',f:'700 #px Cinzel,serif',w:{a:'#6d0716',z:'#e6b554',zm:1,rauh:.14,kante:1},g:{m:1,a:'#3d0711',b:'#6a1020',rand:5,ra:2,c:'#c79a4b',schatten:.75}},
 leder:{n:'Schattenleder',f:'700 #px Cinzel,serif',w:{a:'#0c0b0e',z:'#e8b64c',zm:1,rauh:.1},g:{m:2,a:'#1d1a1b',b:'#322b2a',rand:9,ra:3,c:'#2a2322',naht:1,schatten:.75}}};
/* Zahlen der Würfel: Cinzel 700, nur die zehn Ziffern (SIL Open Font License) */
const CINZEL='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';
let da=false,Z=null,geht=true,schrift=null,lauf=0,akt=null,stil='salon',gr=null,grK='';const tief=()=>17+(KOPF-ST[stil].g.rand)/2;
const zeichner=()=>{if(Z&&!Z.weg())return Z;Z=null;grK='';if(akt)akt.B.forEach(b=>b.gl=null);if(!geht)return null;try{Z=GLANZ()}catch{Z=null}geht=!!Z;return Z};
const bereit=()=>schrift||=(async()=>{for(const[n,b,g]of[['Cinzel',CINZEL,'700']])try{const f=new FontFace(n,Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,{weight:g});await f.load();document.fonts.add(f)}catch{}da=true})();
const mass=(c,x)=>{const w=c.clientWidth,h=c.clientHeight,d=Math.min(2.5,devicePixelRatio||1),a=Math.round(w*d),b=Math.round(h*d);if(c.width!==a||c.height!==b){c.width=a;c.height=b}x.setTransform(d,0,0,d,0,0);return[w,h,d]};
/* Der Untergrund ändert sich nicht, darum wird er einmal gemalt und aufgehoben */
function grund(c){const x=c.getContext('2d'),[w,h,d]=mass(c,x),k=[stil,w,h,d].join();x.clearRect(0,0,w,h);if(!w||!zeichner())return[x,0,h,d];if(grK!==k){gr||=document.createElement('canvas');gr.width=Math.round(w*d);gr.height=Math.round(h*d);const g=gr.getContext('2d');g.setTransform(d,0,0,d,0,0);Z.grund(g,w,h,d,ST[stil].g,tief());grK=k}x.drawImage(gr,0,0,w,h);return[x,w,h,d]}
function male(c,bild,ende){const W=akt,[x,w,h,d]=grund(c),s=ST[stil];if(!w)return;if(!W.B[0].gl)Z.lade(W);
 if(ende)W.B.forEach((b,i)=>{if(!b.d.licht)return;const e=bild[i],a=w/2+e[0],y=h/2+tief()-(e[1]*Z.cK+b.r*.35),R=b.r*2.5,G=x.createRadialGradient(a,y,b.r*.7,a,y,R),f=b.d.licht>0?'255,206,92':'0,0,0';G.addColorStop(0,`rgba(${f},.9)`);G.addColorStop(.45,`rgba(${f},.35)`);G.addColorStop(1,`rgba(${f},0)`);x.save();x.beginPath();x.rect(0,0,w,h-s.g.rand);x.clip();x.fillStyle=G;x.fillRect(a-R,y-R,2*R,2*R);x.restore()});
 Z.wuerfel(x,w,h,d,W,bild,s.w,s.g,s.f,tief(),ende)}
const halt=()=>{cancelAnimationFrame(lauf);lauf=0},letzt=()=>akt.bilder[akt.bilder.length-1];
return{rechne,oben,ST,bereit,kopf:h=>{KOPF=h},liegt:()=>!!akt,kann:()=>!!zeichner(),stil:s=>{stil=ST[s]?s:'salon'},
 leer(c){halt();if(akt&&Z)Z.frei(akt);akt=null;grund(c)},
 /* nach einem Wechsel der Optik oder der Größe: dieselben Würfel noch einmal malen */
 neu(c){if(lauf)return;akt?male(c,letzt(),true):grund(c)},
 /* Spielt den Wurf ab, fertig() kommt am Ende. sofort = gleich das Endbild */
 wurf(c,D,fertig,ton,sofort){halt();if(!zeichner())return fertig();if(!da)return void bereit().then(()=>this.wurf(c,D,fertig,ton,sofort));if(akt)Z.frei(akt);const w=c.clientWidth,h=c.clientHeight,r=KOPF+ST[stil].g.rand,q=gross(D.length);akt=rechne(D,w-26,(h-r-q*1.25)/Z.cK-14);Z.lade(akt);const N=akt.bilder.length;if(sofort){male(c,letzt(),true);return fertig()}ton?.(akt.ton);const t0=performance.now();
  const z=()=>{const f=(performance.now()-t0)*.06,i=Math.floor(f);if(i>=N-1){lauf=0;male(c,letzt(),true);return fertig()}const k=f-i,A=akt.bilder[i],B=akt.bilder[i+1];male(c,A.map((a,j)=>{const b=B[j],s=a[3]*b[3]+a[4]*b[4]+a[5]*b[5]+a[6]*b[6]<0?-1:1,o=a.map((x,l)=>x+((l>2?s:1)*b[l]-x)*k);return[...o.slice(0,3),...qn(o.slice(3))]}));lauf=requestAnimationFrame(z)};z()},
 ende(c){if(!lauf||!akt)return;halt();male(c,letzt(),true)}}
})();
