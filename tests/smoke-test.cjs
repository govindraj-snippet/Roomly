// Run against an isolated Roomly server with Node 22+ and Chrome.
const {spawn}=require('node:child_process')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'roomly-chrome-'))
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',['--headless','--remote-debugging-port=0','--user-data-dir='+dir,'--disable-background-networking','--no-first-run','about:blank'])
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function run(){
 const portFile=path.join(dir,'DevToolsActivePort')
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await sleep(100)
 const port=fs.readFileSync(portFile,'utf8').split('\n')[0]
 const tabs=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
 const ws=new WebSocket(tabs.find(x=>x.type==='page').webSocketDebuggerUrl)
 await new Promise(r=>ws.onopen=r)
 let id=0
 const pending={}
 ws.onmessage=e=>{
   const m=JSON.parse(e.data)
   if(m.method==='Runtime.exceptionThrown')console.error(m.params.exceptionDetails.exception?.description)
   pending[m.id]?.(m.result)
 }
 const call=(method,params={})=>new Promise(resolve=>{pending[++id]=resolve;ws.send(JSON.stringify({id,method,params}))})
 const js=async expression=>{
   const r=await call('Runtime.evaluate',{expression,returnByValue:true})
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
   return r.result.value
 }
 const wait=async sel=>{
   for(let i=0;i<60;i++){if(await js('!!document.querySelector('+JSON.stringify(sel)+')'))return;await sleep(100)}
   throw Error(sel+' missing. '+await js('document.body.innerText.slice(0,750)'))
 }
 const click=async sel=>{await wait(sel);await js('document.querySelector('+JSON.stringify(sel)+').click()');await sleep(220);for(let i=0;i<100&&await js('busy');i++)await sleep(50)}
 const fill=async data=>js('Object.entries('+JSON.stringify(data)+').forEach(([key,v])=>document.getElementsByName(key)[0].value=v)')
 await call('Runtime.enable')
 await call('Page.navigate',{url:'http://127.0.0.1:8197/'})
 await wait('.front-hero')
 for(const width of [390,768,1366]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600})
   await js('document.querySelector(".front-art img").complete')
   if(await js('document.documentElement.scrollWidth>innerWidth'))throw Error('Homepage overflow at '+width)
   if(process.env.ROOMLY_PREVIEW){
     await sleep(500)
     const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})
     fs.writeFileSync('/tmp/roomly-front-'+width+'.png',Buffer.from(shot.data,'base64'))
   }
 }
 await click('[data-act=login]')
 await wait('#credentials')
 await click('[data-act=welcome]')
 const password='temporary-12345'
 async function register(name){
   await click('[data-act=switch]')
   await fill({email:name+'@example.com'})
   await click('#credentials button')
   await wait('[name=code]')
   await fill({code:fs.readFileSync(process.env.ROOMLY_TEST_MAIL,'utf8'),password})
   await click('#credentials button')
   await wait('#enroll')
   await fill({name,area:'Domlur',bio:'Love to cook.',ask:'Shared meals?'})
   await fill({gender:'Woman',preferred_gender:'Man','weight-gender':'5',profession:'Technology',workplace:'Hybrid',start:'22:00',end:'06:00','weight-profession':'5'})
   await js("document.querySelector('[name=area]').focus()")
   const chooseState=async region=>{
     await fill({region})
     await js("document.querySelector('[name=region]').dispatchEvent(new Event('change',{bubbles:true}))")
   }
   if(await js("document.querySelector('[name=region]').options.length")!==37)throw Error("Missing states")
   await chooseState('Telangana')
   await wait('select[name=city] option[value="Hyderabad"]')
   await js("document.querySelector('[name=city]').value='Hyderabad';document.querySelector('[name=city]').dispatchEvent(new Event('change',{bubbles:true}))")
   await fill({area:'500081'})
   await js("document.querySelector('[name=area]').dispatchEvent(new Event('input',{bubbles:true}))")
   await wait('#area-list:not([hidden]) [role=option]')
   if(!await js("document.getElementById('area-list').textContent.includes('Madhapur')"))throw Error('PIN lookup failed')
   await chooseState('Maharashtra')
   await js("document.querySelector('[name=city]').value='Pune';document.querySelector('[name=city]').dispatchEvent(new Event('change',{bubbles:true}))")
   await fill({area:'Hinjew'})
   await js("document.querySelector('[name=area]').dispatchEvent(new Event('input',{bubbles:true}))")
   await wait('#area-list:not([hidden]) [role=option]')
   await js("document.querySelector('[name=area]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))")
   if(!await js("document.querySelector('[name=area]').value==='Hinjawadi'"))throw Error('Pune alias failed')
   await chooseState('Karnataka')
   await js("document.querySelector('[name=city]').value='Bengaluru';document.querySelector('[name=city]').dispatchEvent(new Event('change',{bubbles:true}))")
   if(await js("document.querySelector('[name=latitude]').value || document.querySelector('[name=area]').value"))throw Error('Stale area')
   await fill({area:name==='Priya'?'Doml':'Indira Nag'})
   await js("document.querySelector('[name=area]').dispatchEvent(new Event('input',{bubbles:true}))")
   await wait('#area-list:not([hidden]) [role=option]')
   await click('#area-0')
   if(!await js("document.querySelector('[name=latitude]').value && document.querySelector('[name=latitude]').type==='hidden'"))throw Error('Area lookup failed')
   await click('#enroll button.burgundy')
   await wait('#lookup')
 }
 async function logout(){
   await click('.top-profile')
   await click('[data-act=logout]')
   await wait('#credentials')
 }
 await register('Priya')
 await logout()
 await register('Asha')
 await wait('#sort option[value="Nearest first"]')
 if(!await js("document.body.innerText.includes('1–3 km') && document.body.innerText.includes('100% work hours overlap')"))throw Error('Missing shift or distance')
 await fill({q:'missing'})
 await js("document.querySelector('#lookup').dispatchEvent(new Event('input',{bubbles:true}))")
 await wait('#matches .empty')
 await click('[data-act=reset-filters]')
 await click('[data-act=drawer]')
 const selectLocation=async (region,city,area)=>{
   for(const [key,value] of Object.entries({region,city,area})){
     await fill({[key]:value})
     const event=key==='area'?'input':'change'
     await js("document.getElementsByName('"+key+"')[0].dispatchEvent(new Event('"+event+"',{bubbles:true}))")
   }
   await wait('#area-list:not([hidden]) [role=option]')
   await click('#area-0')
 }
 await selectLocation('Karnataka','Bengaluru','Doml')
 await fill({radius:'3',profession:'Technology',sort:'Nearest first'})
 await click('#refine button.primary')
 await click('[data-act=skip]')
 await click('[data-act=restore]')
 await click('[data-act=save]')
 await click('[data-act=compare]')
 await click('[data-act=nav][data-id=compare]')
 await wait('.compare-table')
 await click('[data-act=nav][data-id=home]')
 await click('[data-act=decide]')
 await logout()
 await click('[data-act=forgot]')
 await fill({email:'Priya@example.com'})
 await click('#credentials button')
 await wait('[name=code]')
 const changed='changed-password-123'
 await fill({code:fs.readFileSync(process.env.ROOMLY_TEST_MAIL,'utf8'),password:changed})
 await click('#credentials button')
 await wait('[data-act=forgot]')
 await fill({email:'Priya@example.com',password:changed})
 await click('#credentials button')
 await click('.request-bell')
 await click('[data-act=decline]')
 await click('[data-act=undo-decline]')
 await click('[data-act=accept]')
 await wait('#message-form')
 await fill({message:'Hello!'})
 await click('#message-form button[type=submit]')
 await wait('.bubble')
 await click('[data-act=nav][data-id=preferences]')
 await selectLocation('Telangana','Hyderabad','Madhap')
 for(let i=0;i<4;i++)await click('#wizard button[type=submit]')
 await wait('#lookup')
 await call('Page.reload',{ignoreCache:true})
 await sleep(500)
 await wait('#lookup')
 if(!await js("member.pref.region==='Telangana' && member.pref.city==='Hyderabad' && member.area.startsWith('Madhap') && member.latitude!=null"))throw Error('Location save failed')
 await click('.top-profile')
 await click('[data-id=settings]')
 await wait('[name=visibility]')
 console.log('Chrome flow passed')
 ws.close()
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>chrome.kill())
