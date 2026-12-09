import { spawn } from 'node:child_process';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const files = ['mobile.html', 'web.html', 'approval.html'];
const base = resolve('work/task-001');
const out = resolve('.ai-log/task-001-evidence/browser');
const port = 19227;
const profile = await mkdtemp(join(tmpdir(), 'task001-thorium-'));
const browser = spawn('/usr/bin/thorium-browser', [
  '--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`, 'about:blank'
], { stdio: 'ignore' });
let ws;
try {
  let endpoint;
  for (let i=0; i<80; i++) {
    try { endpoint = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {method:'PUT'})).json(); break; }
    catch { await delay(250); }
  }
  if (!endpoint) throw Error('Thorium did not expose CDP. Check sandbox/runtime constraints.');
  ws = new WebSocket(endpoint.webSocketDebuggerUrl);
  await new Promise((ok, bad) => { const t=setTimeout(()=>bad(Error('CDP websocket connect timed out')),6000); ws.onopen=()=>{clearTimeout(t);ok()}; ws.onerror=()=>{clearTimeout(t);bad(Error('CDP websocket connection failed'))}; });
  let id=0; const pending=new Map(); const events=[]; const contexts={}; let currentContextId=undefined;
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id && pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)} else {events.push(m);if(m.method==='Runtime.executionContextCreated'){const c=m.params.context;if(c.auxData?.frameId)contexts[c.auxData.frameId]=c.id;}} };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const t=setTimeout(()=>{pending.delete(n);reject(Error(`CDP timeout: ${method}`))},7000);pending.set(n,{resolve:v=>{clearTimeout(t);resolve(v)},reject:e=>{clearTimeout(t);reject(e)}});ws.send(JSON.stringify({id:n,method,params}));});
  const evalJs=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,...(currentContextId?{contextId:currentContextId}:{})});if(r.exceptionDetails)throw Error(`Page evaluate failed: ${JSON.stringify(r.exceptionDetails)}`);return r.result?.value};
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  const errors=[];
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(['Runtime.exceptionThrown','Log.entryAdded'].includes(m.method)){const d=m.params.exceptionDetails||m.params.entry; if(d?.level==='error'||m.method==='Runtime.exceptionThrown') errors.push(d?.text||d?.message||JSON.stringify(d));}});
  const report={viewportChecks:[],browser:'Thorium headless / CDP',sandboxFlags:'--no-sandbox not used'};
  for (const file of files) {
    const url='file://'+join(base,file);
    await send('Page.navigate',{url}); await delay(1100);
    const frameTree=await send('Page.getFrameTree'); currentContextId=undefined; if(file==='mobile.html'){const frame=frameTree.frameTree.childFrames?.[0]?.frame;for(let i=0;i<30&&!contexts[frame?.id];i++)await delay(100);currentContextId=contexts[frame?.id];if(!currentContextId)throw Error('Mobile iframe execution context unavailable');}
    const dimensions={width:1365,height:file==='mobile.html'?667:900,deviceScaleFactor:1,mobile:false};
    await send('Emulation.setDeviceMetricsOverride',dimensions);
    await delay(600);
    const state=await evalJs(`(()=>{const names=['Главная','История','Графики','Настройки и профиль'];const body=document.body;const all=[...document.querySelectorAll('body *')];const visible=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0};const text=body?.innerText||'';const controls=all.filter(e=>visible(e)&&/button|input|textarea|select/i.test(e.tagName));const nav=[...document.querySelectorAll('nav')].find(n=>n.getClientRects().length&&n.querySelector('[data-section]'));const r=nav?.getBoundingClientRect();const coin=[...document.images].find(e=>/coin/i.test(e.src));return {title:document.title,sections:Object.fromEntries(names.map(n=>[n,text.includes(n)])),viewport:{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,horizontalOverflow:document.documentElement.scrollWidth>innerWidth},background:getComputedStyle(body).backgroundColor,accent:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),navigation:nav&&r?{label:nav.getAttribute('aria-label'),x:r.x,y:r.y,width:r.width,height:r.height,position:getComputedStyle(nav).position}:null,coin:coin?{src:new URL(coin.src).pathname.split('/').pop(),complete:coin.complete,naturalWidth:coin.naturalWidth}:null,sampleControls:controls.slice(0,6).map(e=>({tag:e.tagName,text:(e.innerText||e.getAttribute('aria-label')||e.placeholder||'').trim().slice(0,100),bg:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color,border:getComputedStyle(e).borderRadius})),links:all.filter(e=>visible(e)&&e.matches('a,button')).map(e=>({text:(e.innerText||e.getAttribute('aria-label')||'').trim(),href:e.getAttribute('href')})).filter(x=>x.text)}})()`);
    const activations=[]; for (const section of ['Главная','История','Графики','Настройки и профиль']) { const encoded=JSON.stringify(section); const before=await evalJs(`(()=>{const e=[...document.querySelectorAll('[data-section],a,button')].find(x=>(x.innerText||x.getAttribute('aria-label')||'').trim()===${encoded});if(e)e.click();return true})()`); await delay(120); const after=await evalJs(`(()=>{const e=[...document.querySelectorAll('[data-section],a,button')].find(x=>(x.innerText||x.getAttribute('aria-label')||'').trim()===${encoded});const panels=[...document.querySelectorAll('[data-panel]')];const p=panels.find(x=>!x.hidden&&getComputedStyle(x).display!=='none');const h=p?.querySelector('h1,h2,h3')||document.querySelector('main h1');const fields=[...(p?.querySelectorAll('input,select,textarea')||[])].map(x=>({label:x.labels?.[0]?.innerText||x.closest('.form-field')?.querySelector('label')?.innerText||x.getAttribute('aria-label')||'',tag:x.tagName,bg:getComputedStyle(x).backgroundColor,border:getComputedStyle(x).borderRadius}));const buttons=[...(p?.querySelectorAll('button')||[])].map(x=>({text:x.innerText.trim(),bg:getComputedStyle(x).backgroundColor,color:getComputedStyle(x).color,border:getComputedStyle(x).borderRadius}));return {found:!!e,active:e?.getAttribute('aria-current')||e?.classList.contains('is-active')||null,visiblePanel:!!p,heading:h?.innerText?.trim()||null,fields,buttons,url:location.href}})()`); activations.push({section,...after}); }
    for(const label of (file==='approval.html'?[]:['Главная','История','Настройки и профиль'])){await evalJs(`(()=>{const e=[...document.querySelectorAll('[data-section],a,button')].find(x=>(x.innerText||x.getAttribute('aria-label')||'').trim()===${JSON.stringify(label)});if(e)e.click();return true})()`);await delay(120);const img=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await (await import('node:fs/promises')).writeFile(join(out,file.replace('.html',`-${label==='Главная'?'home':label==='История'?'history':'settings'}.png`)),Buffer.from(img.data,'base64'));}
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await (await import('node:fs/promises')).writeFile(join(out,file.replace('.html','.png')),Buffer.from(shot.data,'base64'));
    report.viewportChecks.push({file,...state,activations});
  }
  report.consoleErrors=errors;
  const checks=[]; const check=(name,ok,details='')=>checks.push({name,status:ok?'PASS':'FAIL',details});
  for(const entry of report.viewportChecks.filter(x=>x.file!=='approval.html')) {
    check(`${entry.file}: четыре названия разделов`,Object.values(entry.sections).every(Boolean),JSON.stringify(entry.sections));
    check(`${entry.file}: все разделы активируются и показывают панель`,entry.activations.length===4&&entry.activations.every(a=>a.found&&a.visiblePanel&&a.heading===a.section&&a.url.endsWith('#'+({'Главная':'home','История':'history','Графики':'charts','Настройки и профиль':'settings'}[a.section]))),JSON.stringify(entry.activations));
    check(`${entry.file}: нет горизонтального переполнения`,!entry.viewport.horizontalOverflow,JSON.stringify(entry.viewport));
    check(`${entry.file}: монета загружена`,entry.coin?.complete&&entry.coin.naturalWidth>0,JSON.stringify(entry.coin));
  }
  const mob=report.viewportChecks.find(x=>x.file==='mobile.html'), web=report.viewportChecks.find(x=>x.file==='web.html'), approval=report.viewportChecks.find(x=>x.file==='approval.html');
  for(const entry of [mob,web,approval].filter(Boolean)) check(`${entry.file}: акцент #168C88`,entry.accent.toLowerCase()==='#168c88',entry.accent);
  if(mob) check('mobile.html: нижняя навигация',!!mob.navigation&&mob.navigation.y+mob.navigation.height>=mob.viewport.height-100,JSON.stringify(mob.navigation));
  if(web) check('web.html: боковая навигация',!!web.navigation&&web.navigation.x<web.viewport.width*0.4,JSON.stringify(web.navigation));
  if(mob&&web) { const mi=mob.activations.find(a=>a.section==='Настройки и профиль'), wi=web.activations.find(a=>a.section==='Настройки и профиль'); check('web/mobile: одинаковые названия и оформление полей',JSON.stringify(mi?.fields?.map(f=>[f.label,f.bg,f.border]))===JSON.stringify(wi?.fields?.map(f=>[f.label,f.bg,f.border]))&&JSON.stringify(mi?.fields?.map(f=>f.label))===JSON.stringify(['Имя','Электронная почта','Основная валюта']),JSON.stringify({mobile:mi?.fields,web:wi?.fields})); check('web/mobile: одинаковые кнопки настроек',JSON.stringify(mi?.buttons?.map(b=>[b.text,b.bg,b.color,b.border]))===JSON.stringify(wi?.buttons?.map(b=>[b.text,b.bg,b.color,b.border])),JSON.stringify({mobile:mi?.buttons,web:wi?.buttons})); }
  if(mob&&web&&approval) check('один файл знака во всех макетах',mob.coin?.src===web.coin?.src&&mob.coin?.src===approval.coin?.src,JSON.stringify({mobile:mob.coin,web:web.coin,approval:approval.coin}));
  check('ошибки консоли отсутствуют',errors.length===0,JSON.stringify(errors)); report.assertions=checks;
  await (await import('node:fs/promises')).writeFile(join(out,'run.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  if(checks.some(c=>c.status==='FAIL')) process.exitCode=1;
} finally { try{ws?.close()}catch{}; browser.kill('SIGTERM'); }
