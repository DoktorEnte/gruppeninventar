/* Eigene Bilder: auswählen, zuschneiden, verkleinern. Der Browser rechnet alles selbst, hochgeladen wird nur das kleine Ergebnis. */
const ladB=async f=>{const u=URL.createObjectURL(f),m=new Image;try{m.src=u;await m.decode();const w=m.naturalWidth,h=m.naturalHeight,s=Math.min(1,1600/Math.max(w,h)),k=document.createElement('canvas');k.width=Math.max(1,Math.round(w*s));k.height=Math.max(1,Math.round(h*s));k.getContext('2d').drawImage(m,0,0,k.width,k.height);return k}finally{URL.revokeObjectURL(u)}};
/* Safari kann kein WebP schreiben, dann wird es JPEG. Die Qualität sinkt, bis die Datei klein genug ist. */
const packB=(k,max)=>{let d='';for(const q of[.84,.74,.62,.5,.38]){d=k.toDataURL('image/webp',q);if(!d.startsWith('data:image/webp'))d=k.toDataURL('image/jpeg',q);if(d.length<=max)break}return d};
/* Rand suchen: Was ringsum einfarbig oder durchsichtig ist, fällt beim ersten Vorschlag weg */
function randB(k){const n=160,s=n/Math.max(k.width,k.height),w=Math.max(1,Math.round(k.width*s)),h=Math.max(1,Math.round(k.height*s)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(k,0,0,w,h);
 const D=x.getImageData(0,0,w,h).data,P=i=>[D[i*4],D[i*4+1],D[i*4+2],D[i*4+3]],e=[0,w-1,(h-1)*w,h*w-1].map(P),nah=(a,b)=>a[3]<20&&b[3]<20||Math.abs(a[3]-b[3])<30&&Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<42;
 if(!e.every(q=>nah(q,e[0])))return null;let a=w,b=h,r=-1,u=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!nah(P(j*w+i),e[0])){if(i<a)a=i;if(i>r)r=i;if(j<b)b=j;if(j>u)u=j}
 return r<a||u<b?null:{x:a/s,y:b/s,w:(r-a+1)/s,h:(u-b+1)/s}}
/* Zuschneiden: Bild schieben, mit zwei Fingern oder dem Regler vergrößern. Liefert eine Funktion, die das Ergebnis in einer Größe malt, oder null. */
const zus=(k,rund)=>new Promise(ok=>{const z=$('zus'),c=$('zc'),R=$('zr_'),x=c.getContext('2d'),N=600,BG=rund?'#ffffff':'#f8e9cf';c.width=c.height=N;z.classList.toggle('rund',!!rund);
 const min=N/Math.max(k.width,k.height),deck=N/Math.min(k.width,k.height),max=deck*5,g=randB(k);let s=deck,X=(N-k.width*s)/2,Y=(N-k.height*s)*(rund&&k.height>k.width?.2:.5);
 /* Fertiges Token mit eigenem Rand: so weit hineinzoomen, dass nur der Rahmen der App übrig bleibt */
 if(g&&rund===2&&Math.abs(g.w-g.h)<g.w*.08){s=Math.min(max,N/(Math.min(g.w,g.h)*.89));X=N/2-(g.x+g.w/2)*s;Y=N/2-(g.y+g.h/2)*s}
 if(g&&!rund){s=Math.min(max,Math.max(min,N*.94/Math.max(g.w,g.h)));X=N/2-(g.x+g.w/2)*s;Y=N/2-(g.y+g.h/2)*s}
 const auf=v=>Math.log(v/min)/Math.log(max/min)*100,halt=()=>{const f=(p,l)=>l*s>=N?Math.min(0,Math.max(N-l*s,p)):Math.min(N-l*s,Math.max(0,p));X=f(X,k.width);Y=f(Y,k.height)},mal=(t,n)=>{t.fillStyle=BG;t.fillRect(0,0,n,n);t.imageSmoothingQuality='high';t.drawImage(k,X*n/N,Y*n/N,k.width*s*n/N,k.height*s*n/N)},neu=()=>{halt();mal(x,N);R.value=auf(s)},zoom=(v,a,b)=>{v=Math.max(min,Math.min(max,v));X=a-(a-X)*v/s;Y=b-(b-Y)*v/s;s=v;neu()};
 const F=new Map,ort=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*N/b.width,(e.clientY-b.top)*N/b.height]};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);F.set(e.pointerId,ort(e))};
 c.onpointermove=e=>{const o=F.get(e.pointerId);if(!o)return;const n=ort(e);if(F.size===1){X+=n[0]-o[0];Y+=n[1]-o[1];F.set(e.pointerId,n);return neu()}
  const q=[...F.entries()].find(([i])=>i!==e.pointerId)[1],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);F.set(e.pointerId,n);X+=(n[0]-o[0])/2;Y+=(n[1]-o[1])/2;zoom(s*d(n,q)/Math.max(1,d(o,q)),(n[0]+q[0])/2,(n[1]+q[1])/2)};
 c.onpointerup=c.onpointercancel=e=>F.delete(e.pointerId);c.onwheel=e=>{e.preventDefault();const[a,b]=ort(e);zoom(s*Math.exp(-e.deltaY/400),a,b)};
 R.oninput=()=>zoom(min*Math.pow(max/min,R.value/100),N/2,N/2);
 let gut=false;$('zok').onclick=()=>{gut=true;z.close()};$('zab').onclick=()=>z.close();
 z.onclose=()=>ok(gut?n=>{const t=document.createElement('canvas');t.width=t.height=n;mal(t.getContext('2d'),n);return t}:null);z.showModal();neu()});
/* Bildfeld im Gegenstand. mode.pic: undefined = unverändert, sonst {img,th,big} */
const bildF=i=>`<div class="cb ib"><span id="ivor">${pic(i)}</span><div class="cbb"><label class="btn">${bk(i)&&i.th?'Anderes Bild':'Bild wählen'}<input id="ibild" type="file" accept="image/*"></label><button data-a="ibx" id="ibx"${bk(i)&&i.th?'':' hidden'}>Entfernen</button>${i.type!=='person'?`<button data-a="symz" id="syb" aria-expanded="false"${bk(i)&&i.th?' hidden':''}>Symbol ändern</button>`:''}</div></div>`;
const bildP=()=>{const p=mode.pic;if(!p)return{};if(p.big)window.GI?.bildNeu?.(p.img,p.big);return{img:p.img,th:p.th}};
Object.assign(A,{ibx:()=>{mode.pic={img:'',th:''};$('ibx').hidden=true;if($('itype'))symV();else $('ivor').innerHTML=ico('person')}});
dc.addEventListener('change',async e=>{if(e.target.id!=='ibild')return;const f=e.target.files[0],m=mode;if(!f)return;let k;try{k=await ladB(f)}catch{return toast('Dieses Bild lässt sich nicht öffnen.')}finally{e.target.value=''}
 const g=await zus(k);if(!g||mode!==m)return;m.pic={img:'b-'+uid(),th:packB(g(112),7000),big:packB(g(640),160000)};$('ivor').innerHTML=pic(m.pic);$('ibx').hidden=false;symV()});
