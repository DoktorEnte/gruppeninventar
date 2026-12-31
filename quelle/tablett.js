/* Würfeltablett: echte Körper mit Schwerkraft, Reibung und Stößen, gezeichnet auf eine Leinwand, ohne fremde Bibliothek.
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
const GEW=2100,DT=1/240,zf=(a,b)=>a+Math.random()*(b-a);
/* Rechnet den Wurf durch. W,H = Fläche des Tabletts. Liefert Bilder (60 je Sekunde), Geräusche und die Lage am Ende */
function rechne(D,W,H){const n=D.length,r=n<=2?33:n<=4?29:n<=7?25:22,sei=Math.random()<.5?-1:1,B=D.map((d,i)=>{const k=form(d.s),E=k.E.map(e=>mal(e,r));return{d,k,E,r,I:.4*r*r,p:[sei*(-W/2-r*1.6-(i>>1)*r*1.5),(n===1?zf(-.2,.2):(i%2?-.24:.24)+zf(-.1,.1))*H,zf(50,95)],v:[sei*zf(720,1000),zf(-260,260),zf(-60,120)],w:[zf(-14,14),sei*zf(10,24),zf(-9,9)],q:qn([zf(-1,1),zf(-1,1),zf(-1,1),zf(-1,1)]),innen:false}});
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
/* Farben je Würfel: Fläche, Schrift */
const FA={4:[46,139,98,'#fff'],6:[244,232,208,'#4a2511'],8:[58,112,170,'#fff'],10:[122,72,150,'#fff'],12:[24,128,138,'#fff'],20:[240,186,66,'#4a2511'],0:[70,60,74,'#fff']};
const KI=.5,cK=Math.cos(KI),sK=Math.sin(KI),FERN=1000,LI=norm([-.45,.35,.95]);
let lauf=0,akt=null;
const mass=c=>{const w=c.clientWidth,h=c.clientHeight,d=Math.min(3,devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}return[w,h,d]};
const text=(b,z)=>b.d.s===10?(b.d.zehn?z+'0':b.d.eins?''+z:z===0?'10':''+z):''+z;
function male(c,W,bild,ende){const[w,h,d]=mass(c),x=c.getContext('2d'),mx=w/2,my=h/2+W.r*.42;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
 const P=p=>{const t=p[2]*cK-p[1]*sK,s=FERN/(FERN-t);return[mx+p[0]*s,my-(p[1]*cK+p[2]*sK)*s]};
 const A=W.B.map((b,i)=>{const e=bild[i],m=qM(e.slice(3)),E=b.E.map(v=>{const r=mv(m,v);return[r[0]+e[0],r[1]+e[1],r[2]+e[2]]});return{b,e,m,E,S:E.map(P)}});
 x.lineJoin='round';
 for(const{E,e,b}of A){const S=E.map(p=>P([p[0]+p[2]*.42,p[1]-p[2]*.3,0])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),hu=[],l=(q,p)=>{while(q.length>1&&(q[q.length-1][0]-q[q.length-2][0])*(p[1]-q[q.length-2][1])-(q[q.length-1][1]-q[q.length-2][1])*(p[0]-q[q.length-2][0])<=0)q.pop();q.push(p)},u=[],o=[];S.forEach(p=>l(u,p));S.reverse().forEach(p=>l(o,p));hu.push(...u.slice(0,-1),...o.slice(0,-1));
  const f=Math.max(.12,.36-e[2]/520)*(ende&&b.d.weg?.4:1);x.beginPath();hu.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fillStyle=`rgba(20,0,4,${f})`;x.strokeStyle=`rgba(20,0,4,${f*.35})`;x.lineWidth=7;x.stroke();x.fill()}
 if(ende)for(const{b,e}of A)if(b.d.licht){const[a,c_]=P([e[0],e[1],b.r*.3]),R=b.r*2.1,G=x.createRadialGradient(a,c_,b.r*.6,a,c_,R);G.addColorStop(0,b.d.licht>0?'rgba(255,214,92,.95)':'rgba(0,0,0,.75)');G.addColorStop(1,b.d.licht>0?'rgba(255,214,92,0)':'rgba(0,0,0,0)');x.fillStyle=G;x.fillRect(a-R,c_-R,2*R,2*R)}
 A.sort((a,b)=>(a.e[2]*cK-a.e[1]*sK)-(b.e[2]*cK-b.e[1]*sK));
 for(const{b,m,E,S,e}of A){const fa=FA[b.d.zehn?0:b.d.s];x.globalAlpha=ende&&b.d.weg?.38:1;
  b.k.F.forEach((f,i)=>{const L=f.l.map(j=>S[j]);let a=0;L.forEach((p,j)=>{const q=L[(j+1)%L.length];a+=p[0]*q[1]-q[0]*p[1]});if(a>=0)return;const n=mv(m,f.n),li=Math.max(0,dot(n,LI)),k=.5+.56*li,rgb=v=>`rgb(${fa.slice(0,3).map(c=>Math.min(255,Math.round(c*v+(li>.9?14:0)))).join()})`;
   x.beginPath();L.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fillStyle=rgb(k);x.fill();x.strokeStyle=rgb(k*.8);x.lineWidth=1.6;x.stroke();if(n[2]<.02&&b.d.s!==4&&n[1]>.2)return;
   const setz=(c,o,g,t)=>{/* c Mitte, o oben, je im Körper */const M=mv(m,mal(c,b.r)),up=mv(m,o),re=krz(up,n),p0=[M[0]+e[0],M[1]+e[1],M[2]+e[2]],a=P(p0),h=1,rr=P([p0[0]+re[0]*h,p0[1]+re[1]*h,p0[2]+re[2]*h]),uu=P([p0[0]+up[0]*h,p0[1]+up[1]*h,p0[2]+up[2]*h]);x.save();x.transform(rr[0]-a[0],rr[1]-a[1],a[0]-uu[0],a[1]-uu[1],a[0],a[1]);x.font=`800 ${g}px "Alegreya Sans",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=fa[3];x.fillText(t,0,g*.04);if(b.d.s>8&&(t==='6'||t==='9'))x.fillRect(-g*.2,g*.36,g*.4,g*.07);x.restore()};
   if(b.d.s===4)for(const v of f.l){const o=norm(sub(b.k.E[v],f.c));setz([0,1,2].map(i=>f.c[i]+(b.k.E[v][i]-f.c[i])*.46),o,b.r*.52,text(b,b.z[v]))}
   else{const t=text(b,b.z[i]);setz(f.c,b.o[i],b.r*({6:1.05,8:.72,10:.56,12:.62,20:.5}[b.d.s])*(t.length>1?.88:1),t)}});
  x.globalAlpha=1}}
const halt=()=>{cancelAnimationFrame(lauf);lauf=0};
return{rechne,oben,leer:c=>{halt();akt=null;const[w,h,d]=mass(c),x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h)},
 /* Spielt den Wurf ab, fertig() kommt am Ende. sofort = gleich das Endbild */
 wurf(c,D,fertig,ton,sofort){halt();const[w,h]=mass(c),rr=D.length<=2?33:D.length<=4?29:D.length<=7?25:22,W=akt=rechne(D,w-14,(h-rr*1.25)/cK-6);const N=W.bilder.length;if(sofort)return male(c,W,W.bilder[N-1],true),fertig();ton?.(W.ton);const t0=performance.now();
  const z=()=>{const f=(performance.now()-t0)*.06,i=Math.floor(f);if(i>=N-1){lauf=0;male(c,W,W.bilder[N-1],true);return fertig()}const k=f-i,A=W.bilder[i],B=W.bilder[i+1];male(c,W,A.map((a,j)=>{const b=B[j],s=a[3]*b[3]+a[4]*b[4]+a[5]*b[5]+a[6]*b[6]<0?-1:1,o=a.map((x,l)=>x+((l>2?s:1)*b[l]-x)*k);return[...o.slice(0,3),...qn(o.slice(3))]}));lauf=requestAnimationFrame(z)};z()},
 ende(c){if(!lauf||!akt)return;halt();male(c,akt,akt.bilder[akt.bilder.length-1],true)}}
})();
