// Schreibt einen Datenexport ({"chars/id":{...},...}) nach Firestore. node umzug.mjs export.json [emulator-port]
import fs from 'fs';
const dir=new URL('.',import.meta.url).pathname,code=fs.readFileSync(dir+'../privat/code.txt','utf8').trim();
const data=JSON.parse(fs.readFileSync(process.argv[2])),port=process.argv[3];
const cfg=port?{projectId:'demo-gi'}:Function('window',fs.readFileSync(dir+'../config.js','utf8')+';return window.GI_CONFIG')({});
const base=(port?`http://127.0.0.1:${port}`:'https://firestore.googleapis.com')+`/v1/projects/${cfg.projectId}/databases/(default)/documents`;
const val=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(val)}}:{mapValue:{fields:fields(v)}};
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,val(v)]));
let ok=0;for(const[p,d]of Object.entries(data)){const r=await fetch(`${base}/runden/${code}/${p}${cfg.apiKey?'?key='+cfg.apiKey:''}`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:fields(d)})});if(!r.ok)throw new Error(p+' '+r.status+' '+await r.text());ok++}
console.log(ok+' Dokumente geschrieben');
