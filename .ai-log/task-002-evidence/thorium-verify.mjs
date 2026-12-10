import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
const base = new URL('./', import.meta.url);
const pages = await (await fetch('http://127.0.0.1:9228/json/list')).json();
const page = pages.find(x => x.type === 'page');
if (!page) throw new Error('Thorium target unavailable');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
let id = 0;
const pending = new Map();
ws.onmessage = e => { const m=JSON.parse(e.data); if(m.id && pending.has(m.id)) { const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result); } };
const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
async function screenshot(name) { const image=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(new URL(`thorium-${name}.png`,base),Buffer.from(image.data,'base64')); }
await send('Page.enable');
const viewports=[
  {name:'mobile',width:390,height:667,mobile:true,points:[['home',53,609],['history',148,609],['charts',242,609],['settings',337,612],['home-return',53,609]]},
  {name:'desktop',width:1365,height:900,mobile:false,points:[['home',120,118],['history',120,168],['charts',120,216],['settings',120,266],['home-return',120,118]]},
];
const result={browser:'Thorium 138.0.7204.303; sandbox enabled',url:'http://127.0.0.1:8765/',viewports:[]};
for(const v of viewports){
  await send('Emulation.setDeviceMetricsOverride',{width:v.width,height:v.height,deviceScaleFactor:1,mobile:v.mobile});
  await send('Page.navigate',{url:result.url});await delay(4000);
  const sections=[];
  for(const [section,x,y] of v.points){
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});
    await delay(350);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:v.mobile?300:700,y:v.mobile?350:500});
    await delay(150);
    await screenshot(`${v.name}-${section}`);
    sections.push(section);
  }
  result.viewports.push({name:v.name,width:v.width,height:v.height,sections});
}
await writeFile(new URL('thorium-verify.json',base),JSON.stringify(result,null,2));
console.log(JSON.stringify(result));ws.close();
