/* Geräusche des Würflers, im Gerät erzeugt, keine Tondateien. iPhones erlauben Ton erst nach einem Tipp, darum bereit() bei jedem Knopf */
const KLANG=(()=>{let a=null,rausch=null,ist=null;
 const bereit=()=>{try{if(!a){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;a=new C();rausch=a.createBuffer(1,a.sampleRate*.25,a.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(a.state!=='running')a.resume().catch(()=>{});return true}catch{return false}};
 const bus=()=>{const g=a.createGain();g.gain.value=.8;const k=a.createDynamicsCompressor();g.connect(k);k.connect(a.destination);return g};
 const ton=(z,t,f,l,v,art='sine',f2)=>{const o=a.createOscillator(),g=a.createGain();o.type=art;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+l);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(z);o.start(t);o.stop(t+l+.02)};
 const zisch=(z,t,f,q,l,v)=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=rausch;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+l);s.connect(b);b.connect(g);g.connect(z);s.start(t,Math.random()*.1,l+.02)};
 const w=(m,s)=>m*(1+(Math.random()-.5)*s);
 /* art: 0 Filz (dumpf), 1 Holzrand (hohl), 2 Würfel an Würfel (hell) */
 const schlag=(z,t,art,v)=>{if(art===0){zisch(z,t,w(1500,.3),1,.05,v*.8);ton(z,t,w(170,.2),.07,v*.55,'sine',90)}else if(art===1){zisch(z,t,w(1100,.2),2.500,.06,v*.9);ton(z,t,w(430,.15),.09,v*.45,'triangle',300)}else{zisch(z,t,w(4200,.25),3,.03,v*1.1);ton(z,t,w(2500,.2),.025,v*.18,'triangle')}};
 const stumm=()=>{if(ist&&a){const g=ist;ist=null;g.gain.setTargetAtTime(0,a.currentTime,.015);setTimeout(()=>g.disconnect(),150)}};
 return{bereit,stumm,
  wurf(l){if(!bereit())return;stumm();ist=bus();const t=a.currentTime+.02;let n=0;for(const[s,art,v]of l){if(n++>90)break;schlag(ist,t+s,art,.08+.6*v*v+.2*v)}},
  tick(k){if(!bereit())return;const z=ist||=bus(),t=a.currentTime;zisch(z,t,2300-900*k,2.500,.03,.35+.25*k);ton(z,t,520-160*k,.035,.1+.1*k,'triangle')},
  ende(z){if(!bereit())return;const b=ist||=bus(),t=a.currentTime+.03;if(z===20)[523,659,784,1047].forEach((f,i)=>ton(b,t+i*.085,f,i===3?.7:.28,.2,'triangle'));else if(z===1){ton(b,t,220,.35,.24,'triangle',150);ton(b,t+.24,150,.6,.26,'triangle',75)}else{zisch(b,t,900,1.500,.06,.35);ton(b,t,300,.1,.25,'triangle',210)}}}})();
