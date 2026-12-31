/* Zeichner mit Licht und Material (WebGL). Bekommt die Lagen vom Würfeltablett und malt Untergrund, weiche Schatten und Würfel.
   Entsteht erst beim ersten Öffnen des Würflers. Liefert null, wenn das Gerät es nicht kann */
const GLANZ=()=>{
const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)return null;
const KI=.5,cK=Math.cos(KI),sK=Math.sin(KI);
const NOISE=`precision highp float;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*no(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 ton(vec3 c){c=max(c,0.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
const vec3 KEY=vec3(-.401,.446,.80);
`;
const VS=`attribute vec3 aP,aN,aT;attribute vec4 aU;uniform mat3 uM;uniform vec3 uX,uL;uniform vec4 uV;uniform float uR,uS;varying vec3 vO,vN,vT,vW,vK;varying vec4 vU;
void main(){vO=aP;vU=aU;vN=uM*aN;vT=uM*aT;vec3 p=uM*(aP*uR)+uX;if(uS>.5)p-=uL*(p.z/uL.z);vW=p;float t=p.z*${cK.toFixed(5)}-p.y*${sK.toFixed(5)},w=(1000.-t)/1000.;vK=vec3(-p.x,-p.y-1000.*${sK.toFixed(5)},1000.*${cK.toFixed(5)}-p.z);
gl_Position=vec4(p.x*uV.x,(p.y*${cK.toFixed(5)}+p.z*${sK.toFixed(5)})*uV.y+uV.z*w,-t/900.*w,w);}`;
const FS=NOISE+`varying vec3 vO,vN,vT,vW,vK;varying vec4 vU;uniform sampler2D uA;uniform mat3 uM;uniform vec3 c1,c2,cI,cG;uniform vec4 uF;/* rauh, Metall, Muster, Kantenmetall */uniform vec4 uI;/* Zahl: Metall, Leuchten, Tiefe, - */uniform float uS,uZ,uAl;
vec3 env(vec3 d,float r){vec3 e=mix(cG*.55,mix(vec3(.20,.19,.21),vec3(.62,.66,.74),smoothstep(0.,1.,d.z)),smoothstep(-.15-r*.5,.15+r*.5,d.z));float k=dot(d,KEY);e+=smoothstep(.90-r*.75,.965+r*.1,k)*vec3(3.6,3.35,3.)*(1.-.72*r);float s=dot(d,normalize(vec3(.86,.1,.42)));e+=smoothstep(.86-r*.6,.97,s)*vec3(.75,.85,1.05)*(1.-.6*r);e+=smoothstep(.93-r*.5,.99,dot(d,normalize(vec3(.1,-.75,.6))))*vec3(.7,.6,.5)*(1.-.6*r);return e;}
vec2 tx(vec2 u){if(vU.z<-.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(0);float i=floor(vU.z+.5);vec2 t=vec2(mod(i,8.),floor(i/8.));return texture2D(uA,(t+vec2(u.x,1.-u.y))/vec2(8.,8.)).rg;}
void main(){if(uS>.5){gl_FragColor=vec4(0,0,0,uAl);return;}
 vec3 N=normalize(vN),V=normalize(vK),p=vO*2.2+uZ;vec3 T=normalize(vT-N*dot(vT,N)+1e-5),B=cross(N,T);
 float ro=uF.x,me=uF.y,m=tx(vU.xy).r,gx=0.,gy=0.;
 if(vU.z>-.5){float e=.012;gx=tx(vU.xy+vec2(e,0)).g-tx(vU.xy-vec2(e,0)).g;gy=tx(vU.xy+vec2(0,e)).g-tx(vU.xy-vec2(0,e)).g;}
 vec3 a=c1;
 a=c1*(.96+.08*no(p*3.));
 if(uF.w>.5){float k=smoothstep(.02,.06,vU.w);a=mix(a,cI,k);me=mix(me,1.,k);ro=mix(ro,.26,k);}
 N=normalize(N+(T*gx+B*gy)*uI.z*.9);
 float ink=smoothstep(.35,.65,m);a=mix(a,cI,ink);me=mix(me,uI.x,ink);ro=mix(ro,uI.x>.5?.28:.6,ink);
 vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
 float dl=max(dot(N,KEY),0.),ao=mix(.45,1.,smoothstep(0.,uAl*1.,vW.z*.03));
 vec3 hemi=mix(cG*.5+.06,vec3(.50,.52,.57),N.z*.5+.5);
 vec3 F0=mix(vec3(.045),a,me),di=a*(1.-me)*(dl*vec3(1.55,1.45,1.3)+hemi*.75);
 vec3 S=env(R,ro)*mix(F0,vec3(1),fr*(1.-ro*.8))*(me>.5?1.15:1.);
 if(me<.5)S*=1.-ro*.75;
 vec3 col=(di+S)*ao;
 gl_FragColor=vec4(ton(col*.92),1.)*uAl;}`;
const GV=`attribute vec3 aP;varying vec2 v;void main(){v=aP.xy;gl_Position=vec4(aP.xy,0,1);}`;
const GF=NOISE+`varying vec2 v;uniform vec4 uG;/* halbe Breite, halbe Höhe, Versatz, Randbreite */uniform vec4 uK;/* Muster, Randart, Radius, Naht */uniform vec3 c1,c2,cR;
vec4 g(vec2 p){float t=uK.x;vec3 q=vec3(p*.02,1.7);
 if(t<1.5){float f=no(vec3(p*1.3,1.)),w=fb(vec3(p*.018,2.));return vec4(mix(c1,c2,w*.7)*(.86+.28*f),f*.25+w*2.);}
 {vec2 a=p*.30;vec2 i=floor(a),f=fract(a);float d=9.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),r=o+vec2(h1(vec3(i+o,1.)),h1(vec3(i+o,2.)))-f;float l=dot(r,r);if(l<d){e=d;d=l;}else if(l<e)e=l;}float k=smoothstep(0.,.35,sqrt(e)-sqrt(d)),w=fb(q*1.3);return vec4(mix(c1,c2,w)*(.72+.3*k),k*1.1+w*5.);}}
void main(){vec2 px=v*uG.xy;if(uK.x<.5){gl_FragColor=vec4(0);return;}/* Kante und Naht nur unten, sonst läuft der Stoff bis an den Fensterrand */float d=-px.y-uG.y;vec2 gr=vec2(0,-1);
 float rw=uG.w;vec3 col,N;vec3 H=normalize(KEY+vec3(0,-.48,.88));
 if(-d<rw){float k=-d/rw;N=normalize(vec3(gr*cos(3.1416*k)*1.1,1.));vec3 a=cR;float me=0.;if(uK.y<1.5){float w=fb(vec3(gr.x!=0.&&abs(gr.x)>.7?px.yx*vec2(.02,.5):px*vec2(.02,.5),2.));a*=.65+.7*w;}else if(uK.y<2.5)me=1.;else if(uK.y<3.5)a*=.75+.45*no(vec3(px*.5,2.));else{a*=.6+.7*fb(vec3(px*.09,1.));}
  float l=max(dot(N,KEY),0.),s=pow(max(dot(N,H),0.),me>.5?26.:40.);col=me>.5?a*(.22+.75*l+1.7*s+.35*smoothstep(.2,.9,N.y)):a*(.3+1.2*l)+s*.16;col*=smoothstep(0.,.10,k)*.5+.5;col*=1.-.6*smoothstep(.86,1.,k);}
 else{float y=px.y-uG.z,f=1000./(1000.*${cK.toFixed(5)}-y*${sK.toFixed(5)});vec2 p=vec2(px.x*(1000.+y*f*${sK.toFixed(5)})/1000.,y*f);vec4 a=g(p),b=g(p+vec2(.8,0)),e=g(p+vec2(0,.8));N=normalize(vec3((a.w-b.w)/.8,(a.w-e.w)/.8,1.6));float l=max(dot(N,KEY),0.);
  float pool=1.12-.42*length((px-uG.xy*vec2(-.25,.25))/uG.xy);col=a.rgb*(.30+1.05*l)*pool;float gz=uK.x>1.5?.7:0.;col+=pow(max(dot(N,H),0.),30.)*.05*gz;
  if(uK.w>.5){float e2=abs(-d-rw-8.);float u=abs(gr.x)>.7?px.y:px.x;float st=smoothstep(1.5,.7,e2)*step(.32,fract(u/9.));col*=1.-.45*smoothstep(3.2,0.,e2);col=mix(col,vec3(.62,.47,.28)*(.4+.8*l),st);}
  col*=1.-.45*exp((d+rw)/7.);col*=1.-.42*smoothstep(75.,0.,uG.y-px.y);}
 gl_FragColor=vec4(ton(col),1.);}`;
const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['aP','aN','aT','aU'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const P=pr(VS,FS),G=pr(GV,GF),quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),gl.STATIC_DRAW);
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
/* Zahlen: Rot = scharf, Grün = weich, daraus entsteht die Gravur */
const TX=[...Array(21).keys()].map(String).concat('00','30','40','50','60','70','80','90','6.','9.'),TI=Object.fromEntries(TX.map((t,i)=>[t,i]));const AT={};
const atlas=s=>{if(AT[s])return AT[s];const n=128,k=document.createElement('canvas');k.width=k.height=1024;const x=k.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle='#fff';x.font=s.replace('#','74');x.textAlign='center';x.textBaseline='alphabetic';TX.forEach((t,i)=>{const a=t.replace('.',''),m=x.measureText('8'),h=m.actualBoundingBoxAscent,cx=(i%8+.5)*n,cy=((i>>3)+.5)*n,f=50/h,w=Math.min(1,100/(x.measureText(a).width*f));x.save();x.translate(cx,cy);x.scale(f*w,f*w);const b=x.measureText(a);x.fillText(a,(b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2,(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2);x.restore();if(t.includes('.'))x.fillRect(cx-15,cy+32,30,6)});
 const d=x.getImageData(0,0,1024,1024),D=d.data,N=1024;let a=new Float32Array(N*N),b=new Float32Array(N*N);for(let i=0;i<N*N;i++)a[i]=D[i*4];for(let r=0;r<2;r++){for(const[dx,dy]of[[1,0],[0,1]]){const st=dx+dy*N;for(let i=0;i<N*N;i++){let s=0;for(let j=-3;j<4;j++)s+=a[i+j*st]||0;b[i]=s/7}[a,b]=[b,a]}}for(let i=0;i<N*N;i++)D[i*4+1]=a[i];
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return AT[s]=t};
const ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const wort=(b,z)=>{const t=b.d.s===10?(b.d.zehn?z+'0':b.d.eins?''+z:z===0?'10':''+z):''+z;return b.d.s>8&&(t==='6'||t==='9')?t+'.':t};
/* Körper mit runden Kanten: Kern verkleinern, dann eine Kugel rundherum rollen lassen */
const netz=(b,rho=.085)=>{const k=b.k,S=4,V=[],C=(f,e)=>k.E[e].map(x=>x*(k.F[f].d-rho)/k.F[f].d),pu=(p,n,t=[1,0,0],u=[0,0],i=-1,e=0)=>V.push(...p,...n,...t,...u,i,e),GR={6:1.0,8:.70,10:.56,12:.62,20:.50};
 k.F.forEach((f,i)=>{const P=f.l.map(e=>ad(C(i,e),f.n,rho)),m=ad(P.reduce((s,p)=>ad(s,p),[0,0,0]),[0,0,0],0).map(x=>x/P.length);
  const feld=(pts,mi,o,g,t)=>{const re=kr(o,f.n),q=p=>{const d=ad(p,mi,-1),h=g*1.3;return[.5+dt(d,re)/h,.5+dt(d,o)/h]};for(let j=1;j<pts.length-1;j++)for(const p of[pts[0],pts[j],pts[j+1]])pu(p,f.n,re,q(p),TI[t])};
  if(b.d.s===4)f.l.forEach((e,j)=>{const n=P.length,a=P[j],v=P[(j+n-1)%n],w=P[(j+1)%n],h=(x,y)=>x.map((c,i)=>(c+y[i])/2);feld([m,h(v,a),a,h(a,w)],ad(f.c,ad(k.E[e],f.c,-1),.44),nm(ad(k.E[e],f.c,-1)),.52,wort(b,b.z[e]))});
  else feld([m,...P,P[0]],f.c,b.o[i],GR[b.d.s],wort(b,b.z[i]));
  f.l.forEach((e,j)=>{const w=f.l[(j+1)%f.l.length],g=k.F.findIndex((h,x)=>x>i&&h.l.includes(e)&&h.l.includes(w));if(g<0)return;const A=C(i,e),B=C(i,w);for(let s=0;s<S;s++){const n0=nm(ad(f.n.map(x=>x*(1-s/S)),k.F[g].n,s/S)),n1=nm(ad(f.n.map(x=>x*(1-(s+1)/S)),k.F[g].n,(s+1)/S)),R=[[A,n0],[A,n1],[B,n1],[A,n0],[B,n1],[B,n0]];for(const[c,n]of R)pu(ad(c,n,rho),n,[1,0,0],[0,0],-1,1)}})});
 k.E.forEach((e,x)=>{const c=nm(e),fs=k.F.map((f,i)=>i).filter(i=>k.F[i].l.includes(x)),u=nm(kr(c,Math.abs(c[0])<.8?[1,0,0]:[0,1,0])),v=kr(c,u);fs.sort((a,b)=>Math.atan2(dt(k.F[a].n,v),dt(k.F[a].n,u))-Math.atan2(dt(k.F[b].n,v),dt(k.F[b].n,u)));const M=C(fs[0],x);fs.forEach((a,i)=>{const nA=k.F[a].n,nB=k.F[fs[(i+1)%fs.length]].n,n=(r,s)=>r===0?c:nm(ad(c.map(x=>x*(1-r/S)),nm(ad(nA.map(x=>x*(1-s/r)),nB,s/r)),r/S));for(let r=0;r<S;r++)for(let s=0;s<=r;s++){const T=[[n(r,s),n(r+1,s),n(r+1,s+1)]];if(s<r)T.push([n(r,s),n(r+1,s+1),n(r,s+1)]);for(const t of T)for(const w of t)pu(ad(M,w,rho),w,[1,0,0],[0,0],-1,1)}})});
 const n=V.length/13;/* dahinter der einfache Körper nur für den Schatten */k.F.forEach(f=>{for(let j=1;j<f.l.length-1;j++)for(const e of[f.l[0],f.l[j],f.l[j+1]])pu(k.E[e].map(x=>x*.975),f.n)});return{f:new Float32Array(V),n,s:V.length/13-n}};
const qM=([w,x,y,z])=>[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)];
const groesse=(w,h,d)=>{const a=Math.round(w*d),b=Math.round(h*d);if(c.width!==a||c.height!==b){c.width=a;c.height=b}gl.viewport(0,0,a,b);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
return{c,cK,weg:()=>gl.isContextLost(),
 lade(W){W.B.forEach(b=>{if(b.gl)gl.deleteBuffer(b.gl.b);const n=netz(b),o=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,n.f,gl.STATIC_DRAW);b.gl={b:o,n:n.n,s:n.s,z:Math.random()*40}})},
 frei(W){W.B.forEach(b=>{if(b.gl)gl.deleteBuffer(b.gl.b);b.gl=null})},
 grund(x,w,h,d,T,vs){groesse(w,h,d);gl.useProgram(G.p);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,quad);for(let i=1;i<4;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);const u=G.u;gl.uniform4f(u.uG,w/2,h/2,-vs,T.rand||0);gl.uniform4f(u.uK,T.m,T.ra||0,T.r??14,T.naht?1:0);gl.uniform3fv(u.c1,lin(T.a));gl.uniform3fv(u.c2,lin(T.b));gl.uniform3fv(u.cR,lin(T.c||'#000000'));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);x.drawImage(c,0,0,w,h)},
 wuerfel(x,w,h,d,W,bild,S,T,F,vs,ende){groesse(w,h,d);gl.useProgram(P.p);const u=P.u;gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas(F));gl.uniform1i(u.uA,0);gl.uniform4f(u.uV,2/w,2/h,-2*vs/h,0);
  const setz=(b,e)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b.gl.b);[[0,3,0],[1,3,12],[2,3,24],[3,4,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,52,o)});gl.uniformMatrix3fv(u.uM,false,qM(e.slice(3)));gl.uniform3f(u.uX,e[0],e[1],e[2]);gl.uniform1f(u.uR,W.r);gl.uniform1f(u.uZ,b.gl.z)};
  gl.disable(gl.DEPTH_TEST);gl.uniform1f(u.uS,1);const NS=36,st=T.schatten??.62;W.B.forEach((b,i)=>{for(let j=0;j<NS;j++){const a=j*2.39996,r=.21*Math.sqrt((j+.5)/NS);setz(b,bild[i]);gl.uniform3f(u.uL,-.401+Math.cos(a)*r,.446+Math.sin(a)*r,.8);gl.uniform1f(u.uAl,(1-Math.pow(1-st,1/NS))*(ende&&b.d.weg?.35:1));gl.drawArrays(gl.TRIANGLES,b.gl.n,b.gl.s)}});
  gl.enable(gl.DEPTH_TEST);gl.uniform1f(u.uS,0);gl.uniform3fv(u.c1,lin(S.a));gl.uniform3fv(u.c2,lin(S.b||S.a));gl.uniform3fv(u.cI,lin(S.z));gl.uniform3fv(u.cG,T.m?lin(T.a):[.5,.5,.5]);gl.uniform4f(u.uF,S.rauh??.25,S.metall||0,S.m||0,S.kante||0);gl.uniform4f(u.uI,S.zm||0,S.glut||0,S.tief??1,0);
  W.B.forEach((b,i)=>{setz(b,bild[i]);gl.uniform1f(u.uAl,ende&&b.d.weg?.38:1);gl.drawArrays(gl.TRIANGLES,0,b.gl.n)});x.drawImage(c,0,0,w,h)}}
};
