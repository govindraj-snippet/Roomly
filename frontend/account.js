"use strict"
let genders=[],matchOptions={},priorities={}
let member=null, accountId, busy=false, snapshot='', authMode='login', resendTimer
const localTime = value => new Date(value.replace(' ','T')).toLocaleString([], {dateStyle:'short',timeStyle:'short'})
async function api(path,body){
  const res=await fetch('/api/'+path,body===undefined?{}:{
    method:'POST',headers:{'Content-Type':'application/json','X-Roomly':'1',...(accountId?{'X-Account':String(accountId)}:{})},body:JSON.stringify(body)
  })
  const data=await res.json()
  if(!res.ok){
    if(res.status===401 && path!=='auth/login') authPage()
    throw new Error(typeof data.detail==='string'?data.detail:'Check your entries and try again.')
  }
  return data
}
let polling=null
async function perform(fn){
  if(polling)await polling
  if(busy)return
  busy=true
  try{await fn()}catch(e){
    const error=document.querySelector('dialog[open] .error,#account-error')
    if(error){error.hidden=false;error.textContent=e.message;error.scrollIntoView({block:'nearest'})}
    else say(e.message)
  }finally{busy=false}
}
function landing(){
  document.title='Roomly — Apni vibe ka roommate'
  return `<div class="front">
    <header class="front-nav">${logo(true)}
      <button class="btn" data-act="login">Log in ${ic('chevron',true)}</button>
    </header>
    <main id="main">
      <section class="front-hero">
        <div class="front-copy">
          <h1 lang="hi-Latn">Rent baantna<br>aasaan hai.<br><em>Vibe bhi mile?</em></h1>
          <p lang="hi-Latn">Apne area mein aisa roommate dhundo jiska budget, routine aur ghar ke rules tumse match karein.</p>
          <button class="btn burgundy" data-act="switch">Find my roommate <span aria-hidden="true">→</span></button>
        </div>
        <div class="front-art"><img src="assets/neighborhood.svg" alt="" width="540" height="330"></div>
      </section>
      ${benefits()}
    </main>
  </div>`
}
function benefits(){
  return `<section class="advantages" lang="hi-Latn" aria-label="Roomly ke fayde">
    <div>${ic('pin')}<h2>Area apna, budget apna</h2><p>Metro ke paas rehna hai? Area chuno, rent set karo aur paas ke profiles pehle dekho.</p></div>
    <div>${ic('sliders')}<h2>Night shift ya early bird?</h2><p>Work timings, sleep aur safai ko apne hisaab se priority do. Match score usi se banega.</p></div>
    <div>${ic('chat')}<h2>Dono ki haan, phir baat</h2><p>Shortlist private rehti hai. Chat tabhi khulti hai jab saamne wala bhi request accept kare.</p></div>
  </section>`
}
function authPage(showHome=true){
  member=null
  accountId=null
  snapshot=''
  state=initial()
  people.length=0
  dialog.close()
  window.scrollTo(0,0)
  clearInterval(resendTimer)
  if(showHome){authMode='login';app.innerHTML=landing();return}
  const login=authMode==='login', reset=authMode==='reset'
  const title=login?'Welcome back':reset?'Reset your password':'Create your account'
  document.title='Roomly | '+title
  app.innerHTML=`<main id="main" class="entry"><div class="entry-inner">
    ${logo(true)}<button class="front-back" data-act="welcome">&larr; Home</button><h1>${title}</h1>
    <p class="muted" id="auth-note" role="status">${login?'Log in to discover roommates and check your chats.':reset?'Enter your account email to request a reset code.':'Verify your email once. After that, log in with your password.'}</p>
    <form id="credentials" class="stack">
      <label class="field">Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
      ${login?passwordField(true):''}
      <p id="account-error" role="alert" class="error" hidden></p>
      <button class="btn burgundy" type="submit">${login?'Log in':'Send code'}</button>
    </form>
    ${login?'<p><button class="link-button" data-act="forgot">Forgot password?</button></p>':''}
    <p>${login?'New to Roomly?':'Already registered?'} <button class="link-button" data-act="switch">${login?'Sign up':'Log in'}</button></p>
  </div></main>`
}
function passwordField(login){
  return `<label class="field">${login?'Password':'New password'}<input name="password" type="password" autocomplete="${login?'current':'new'}-password" required minlength="10" maxlength="128" placeholder="At least 10 characters"></label>`
}
async function sendCode(form){
  const email=form.elements.email
  const button=form.elements.code?form.querySelector('[data-act=resend]'):form.querySelector('[type=submit]')
  const label=button.textContent
  button.disabled=true
  button.textContent='Sending...'
  email.readOnly=true
  form.querySelector('#account-error').hidden=true
  let result
  try{result=await api('auth/code',{email:email.value,purpose:authMode})}
  catch(error){
    if(!form.elements.code)email.readOnly=false
    throw error
  }finally{button.disabled=false;button.textContent=label}
  const reset=authMode==='reset'
  document.getElementById('auth-note').textContent=reset?
    'If this email is registered, check your inbox for a code. It expires in 5 minutes.':
    'Check your inbox for a code valid for 5 minutes. Already registered? Log in instead.'
  if(!form.elements.code){
    form.querySelector('#account-error').insertAdjacentHTML('beforebegin',`
      <label class="field">Email code<input name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="6-digit code" required></label>
      ${passwordField(false)}`)
    form.querySelector('[type=submit]').textContent=reset?'Reset password':'Verify and sign up'
    form.insertAdjacentHTML('afterend','<p class="row wrap"><button class="link-button" data-act="resend">Resend code</button><button class="link-button" data-act="edit-email">Change email</button></p>')
  }else say('Check your inbox for the latest code.')
  form.elements.code.value=''
  form.elements.code.focus()
  const resend=document.querySelector('[data-act=resend]')
  const until=Date.now()+result.cooldown*1000
  function countdown(){
    const left=Math.ceil((until-Date.now())/1000)
    resend.disabled=left>0
    resend.textContent=left>0?'Resend in '+left+'s':'Resend code'
    if(left<=0)clearInterval(resendTimer)
  }
  resendTimer=setInterval(countdown,1000)
  countdown()
}
function editor(m=member||{}){
  const q=m.pref||state.pref
  const field=(title,key,max,min=1)=>`<label class="field">${title}<input required name="${key}" minlength="${min}" maxlength="${max}" value="${esc(m[key])}"></label>`
  const rent=(title,key)=>`<label class="field">${title} (₹)<input type="number" required name="${key}" min="3000" max="100000" step="500" value="${q[key]}"></label>`
  document.title='Roomly — Your profile'
  app.innerHTML=`<main class="enroll" id="main">${logo(true)}
  ${head(member?'Edit your profile':'Complete your profile','Use one name only. Keep surnames, social handles and exact addresses out of your public profile.',btn(member?'Cancel':'Log out',member?'cancel-edit':'logout'))}
  <form id="enroll" class="stack panel pad"><h2>About you</h2>
  <div class="form-grid">${field('First name or nickname','name',30)}</div>
  ${areaFields(m,q.city)}
  <label class="field">Introduce yourself<textarea name="bio" required minlength="3" maxlength="500" placeholder="What does a typical day look like for you?">${esc(m.bio)}</textarea></label>
  ${field('One question for a future roommate','ask',180,3)}
  <fieldset><legend>Choose an illustration</legend><div class="portraits">${Array.from({length:6},(_,palette)=>`<label><input type="radio" aria-label="Portrait ${palette+1}" name="palette" value="${palette}" ${palette===(m.palette??0)?'checked':''}>${avatar({palette})}</label>`).join('')}</div></fieldset>
  <div class="form-grid">${select('Diet','diet',['No preference','Vegetarian','Non-vegetarian','Vegan'],m.diet)}
  ${select('Smoking','smoking',['Non-smoker','Occasional smoker','Smoker'],m.smoking)}
  ${select('Your tidiness (5 is very tidy)','tidy',[1,2,3,4,5],m.tidy||3)}
  ${select('Your routine','sleep',['Early bird','Night owl','Flexible'],q.sleep)}</div>
  ${matchEditor(m)}
  <h2>Your shared home</h2><div class="form-grid">
  
  ${select('Room type','room',['Any room type','Private room','Shared room'],q.room)}
  ${rent('Monthly minimum','min')}${rent('Monthly maximum','max')}
  ${select('Home environment','smoke',['Smoke-free','No preference'],q.smoke)}
  ${select('Preferred tidiness','clean',['Very tidy','Balanced','Flexible'],q.clean)}</div>
  <p id="account-error" role="alert" class="error" hidden></p>
  <button class="btn burgundy">${member?'Save changes':'Publish profile and discover'}</button></form></main>`
  bindAreas()
  window.scrollTo(0,0)
}
function me(){
  return head('My profile','How other members see you.',btn('Edit profile','edit-profile','primary'))+
    `<section class="panel pad stack">${avatar(member,'medium')}<h2>${esc(member.name)}</h2><p>${esc(member.bio)}</p>
    ${metrics([...lifestyleRows(member),['Neighborhood',member.area],['City',state.pref.city],['State / UT',state.pref.region],['Monthly budget',budget(state.pref)],['Room',state.pref.room],['Sleep',state.pref.sleep],['Tidiness',member.tidy+'/5'],['Diet',member.diet],['Smoking',member.smoking],['Worth asking',member.ask]])}
    <div class="row wrap">${link('Preferences','preferences')}${link('Settings','settings')}${link('Safety & help','safety')}${btn('Log out','logout')}</div></section>`
}
function safety(){
  return head('Safety and help','Profiles are self-reported. Roomly does not verify identity.')+
    [['What do matching labels mean?','They compare budget, city, room type and routines. Discuss your expectations before committing.'],
    ['Who can message me?','Only accepted connections. Closing a chat deletes messages for both people.'],
    ['How do I block or report?','Use the controls on a profile. Reports are recorded locally. Blocking ends the connection and hides both profiles from each other.'],
    ['Who sees my details?','Your email and shortlist stay private. Avoid sharing your exact address, payment details or documents. Meet in public first.']].map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')
}
async function refresh(first=false){
  const data=await api('state')
  const serialized=JSON.stringify(data)
  if(accountId && accountId!==data.id){location.reload();return}
  if(!first && serialized===snapshot)return
  if(!first && (dialog.open||document.querySelector('#enroll')||state.page==='preferences'))return
  locationDirectory??=await api("locations")
  snapshot=serialized
  accountId=data.id
  genders=data.genders
  matchOptions=data.options
  priorities=data.priorities
  member=data.profile
  if(!member){editor();return}
  const draft=document.querySelector('[name=message]')
  const old=state.selected
  const focus=document.activeElement
  const wasFocused=(draft&&focus===draft)||focus?.id==='lookup'
  const pos=wasFocused?focus.selectionStart:0
  if(!first && data.alerts){
    if(data.requests.some(id=>!state.requests.has(id)))say('New connection request')
    else if(Object.entries(data.messages).some(([id,list])=>list.length>(state.messages[id]?.length||0)&&!list.at(-1).mine))say('New message')
  }
  state.pref=member.pref
  state.profileVisible=data.profileVisible
  state.alerts=data.alerts
  state.messages=data.messages
  for(const key of ['saved','hidden','blocked','sent','requests','connected'])state[key]=new Set(data[key])
  state.compare=new Set([...state.compare].filter(id=>state.saved.has(id)))
  people.length=0
  for(const p of data.people){
    for(const k of ['name','first','area','bio','ask'])p[k]=esc(p[k])
    people.push(p)
  }
  if(first){
    state.filters.region=member.pref.region
    state.filters.city=member.pref.city
    const page=location.hash.slice(1)
    state.page=Object.hasOwn(views,page)?page:'home'
  }
  render()
  const next=document.querySelector('[name=message]')
  if(next&&draft&&old===state.selected)next.value=draft.value
  if(wasFocused){
    const input=focus===draft?next:document.querySelector('#lookup')
    input?.focus()
    input?.setSelectionRange(pos,pos)
  }
  document.querySelector('.message-items')?.scrollTo(0,999999)
}
async function savePreferences(){
  const {area,latitude,longitude,...pref}=state.draft
  if(!area||/^\d+$/.test(area.trim()))throw Error('Select an area in the location step.')
  await api('profile',{...member,area,latitude:latitude||null,longitude:longitude||null,pref})
  state.draft=null
  state.step=0
  state.filters={...initial().filters}
  await refresh(true)
  navigate('home')
  say('Preferences saved.')
}
async function dispatch(a,id){
  if(a==='welcome')return authPage()
  if(a==='resend')return sendCode(document.getElementById('credentials'))
  if(a==='edit-email')return authPage(false)
  if(a==='login'||a==='switch'||a==='forgot'){
    authMode=a==='forgot'?'reset':a==='switch'&&authMode==='login'?'signup':'login'
    authPage(false)
    document.querySelector('#credentials input').focus({preventScroll:true})
    return
  }
  if(a==='logout'){await api('logout',{});authMode='login';history.replaceState(null,'','#');return authPage(false)}
  if(a==='locate'||a==='clear-location')return locate(a==='clear-location')
  if(!member)return
  if(a==='reset-preferences'){
    state.draft={...initial().pref,city:member.pref.city,region:member.pref.region}
    state.step=0
    navigate('preferences')
    return
  }
  if(a==='edit-profile'){dialog.close();return editor()}
  if(a==='cancel-edit')return render()
  const actions={save:state.saved.has(id)?'unsave':'save','save-modal':state.saved.has(id)?'unsave':'save',
    skip:'pass',pass:'pass',request:'request',decide:state.requests.has(id)?null:'request',
    accept:'accept',decline:'decline',withdraw:'withdraw',block:'block',unblock:'unblock','confirm-close-chat':'close',
    restore:'restore','undo-decline':'undo-decline'}
  let kind=actions[a],peer=id,value=''
  if(a==='restore'){peer=state.lastPass.id;value=String(state.lastPass.saved)}
  if(a==='undo-decline'){peer=state.declined;value=String(state.beforeDecline.saved)}
  if(a==='replace'){peer=id.split('-')[1];kind='save'}
  if(a==='compare'&&!state.compare.has(id)&&state.compare.size<2)kind='save'
  if(kind)await api('action/'+kind,{peer,value})
  handleAction(a,id)
  if(kind)snapshot=''
}
document.addEventListener('submit',e=>{
  const f=e.target
  if(!['credentials','enroll','message-form','report-form','refine'].includes(f.id))return
  e.preventDefault()
  const data=Object.fromEntries(new FormData(f))
  perform(async()=>{
    if(f.id==='credentials'){
      if(authMode!=='login'&&!f.elements.code)return sendCode(f)
      await api('auth/'+authMode,data)
      if(authMode==='reset'){
        authMode='login'
        authPage(false)
        document.querySelector('#credentials [name=email]').value=data.email
        document.getElementById('auth-note').textContent='Password updated. Log in with your new password.'
        return
      }
      return refresh(true)
    }
    if(f.id==='enroll'){
      if(/^\d+$/.test(data.area.trim()))throw Error('Choose a neighborhood from the PIN code results.')
      readLocation(data)
      readMatching(data)
      const {region,city,min,max,room,sleep,smoke,clean,...details}=data
      if(+min>+max)throw Error('Minimum rent cannot exceed maximum rent.')
      await api('profile',{...details,pref:{region,city,min,max,room,sleep,smoke,clean}})
      state.draft=null
      state.step=0
      state.filters={...initial().filters}
      state.current=null
      if(!member)history.replaceState(null,'','#home')
      return refresh(true)
    }
    if(f.id==='refine'){
      if(data.budget==='100000')data.budget='Any budget'
      state.current=null
      readLocation(data)
      data.city=data.city.trim()?(await api('city-name?q='+encodeURIComponent(data.city.trim()))):'All cities'
      Object.assign(state.filters,data)
      dialog.close()
      return render()
    }
    if(f.id==='report-form'){
      if(data.reason==='Select a reason')throw Error('Select a reason.')
      await api('action/report',{peer:f.dataset.id,value:data.reason})
      dialog.close()
      return say('Report recorded.')
    }
    if(!data.message.trim())return
    try{
      await api('action/message',{peer:f.dataset.id,value:data.message})
      f.reset()
      await refresh()
    }catch(error){
      const el=f.querySelector('.error')
      el.hidden=false
      el.textContent=error.message
    }
  })
})
document.addEventListener('input',({target:t})=>{
  if(t.name?.startsWith('weight-'))t.nextElementSibling.textContent=t.value
  if(t.id==='lookup'){
    state.filters.q=t.value
    document.getElementById('matches').innerHTML=workspace()
  }
  if(t.name==='budget'&&t.form?.id==='refine')t.form.querySelector('output').textContent=money(t.value)
})
document.addEventListener('change',({target:t})=>{
  if(!['alerts','visibility'].includes(t.name))return
  const key=t.name==='alerts'?'alerts':'visible'
  if(busy){t.checked=!t.checked;return}
  perform(async()=>{
    try{
      await api('action/'+key,{value:String(t.checked)})
      state[key==='visible'?'profileVisible':'alerts']=t.checked
      say('Setting saved.')
    }catch(e){t.checked=!t.checked;throw e}
  })
})
perform(async()=>{try{await refresh(true)}catch(e){if(!accountId)authPage();if(e.message!=='Please log in again.')throw e}})
setInterval(()=>{
  if(!member||document.hidden||busy||polling||dialog.open||document.querySelector('#enroll')||state.page==='preferences')return
  polling=refresh().catch(error=>say(error.message)).finally(()=>{polling=null})
},6000)

const matchLabels={
  gender:'Roommate gender',distance:'Distance',budget:'Rent overlap',city:'City',hours:'Work hours',sleep:'Sleep routine',
  smoking:'Smoking',room:'Room type',tidiness:'Tidiness',profession:'Profession',
  workplace:'Work arrangement',diet:'Diet',weekends:'Days off',guests:'Guest frequency'
}
function matchEditor(m){
  const clock=(key,title)=>`<label class="field">${title}<input name="${key}" type="time" value="${m[key]||''}"></label>`
  return `<h2>Gender and roommate preference</h2>
    <div class="form-grid">
    ${select('Your gender','gender',[['Not shared',''],...genders],m.gender)}
    ${select('Preferred roommate gender','preferred_gender',[['No preference',''],...genders],m.preferred_gender)}
    </div>
    <p class="muted">Your gender appears on your profile if shared. Your preference is private. Adjust its weight in Matching priorities below. Other profiles can still appear.</p>
    <h2>Work and daily life</h2>
    <p class="muted">Choose a field without naming your employer. Leave hours blank for a changing schedule.</p>
    <div class="form-grid">${Object.entries(matchOptions).map(([key,values])=>select(matchLabels[key],key,[['Not shared',''],...values],m[key])).join('')}
    ${clock('start','Work or class start')}${clock('end','Finish time (including overnight)')}</div>
    <details class="priority-panel"><summary>Matching priorities</summary>
    <p class="muted">Adjust what matters to you. 0 ignores a factor and 5 gives it the most weight. Similar hours and habits increase your score. Missing details on your profile are skipped. Missing details on another profile earn no points for those factors.</p>
    ${Object.entries(priorities).map(([key,weight])=>`<label class="priority-row">${matchLabels[key]}<input type="range" min="0" max="5" name="weight-${key}" value="${m.weights?.[key]??weight}"><output>${m.weights?.[key]??weight}</output></label>`).join('')}</details>`
}
function locate(clear){
  const f=document.querySelector('#enroll, #wizard'),status=f.querySelector('#geo-status')
  const button=f.querySelector('[data-act=locate]')
  const update=(lat,lon,msg)=>{
    f.elements.latitude.value=lat
    f.elements.longitude.value=lon
    status.textContent=msg
  }
  if(clear){button.disabled=false;return update('','','Location cleared. Save your profile to apply.')}
  if(!navigator.geolocation){status.textContent='Location is unavailable. Search for an area.';return}
  status.textContent='Waiting for your browser to share your location…'
  button.disabled=true
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if(!button.disabled)return
    button.disabled=false
    update(coords.latitude.toFixed(6),coords.longitude.toFixed(6),'Location added. Estimated accuracy ±'+Math.round(coords.accuracy)+' m.')
  },()=>{
    button.disabled=false
    status.textContent='Could not get your location. Allow location access or search for an area.'
  },{enableHighAccuracy:true,timeout:12000})
}
function readMatching(data){
  const weights={}
  for(const key of Object.keys(priorities)){
    weights[key]=Number(data['weight-'+key])
    delete data['weight-'+key]
  }
  if(!Object.values(weights).some(Boolean))throw Error('Set at least one matching priority above zero.')
  data.weights=weights
  for(const k of ['latitude','longitude','start','end'])data[k]=data[k]||null
  if((data.latitude===null)!==(data.longitude===null))throw Error('Please select an area again.')
  if(Boolean(data.start)!==Boolean(data.end)||data.start&&data.start===data.end)throw Error('Enter different start and finish times or leave both blank.')
  if(!/^\p{L}[\p{L}\p{M}’'-]*$/u.test(data.name.trim()))throw Error('Use only a first name or single nickname without spaces, numbers or handles.')
}
function distanceLabel(p){
  return ({1:'Within 1 km',3:'1–3 km',5:'3–5 km',10:'5–10 km',20:'10–20 km',50:'20–50 km',51:'Over 50 km'})[p.band]||'Distance unavailable'
}
const shift=p=>p.start?p.start+' – '+p.end+(p.end<p.start?' (+1 day)':''):'Not shared'
const summary=p=>[p.score!=null?p.score+'% match':'',p.band?distanceLabel(p):''].filter(Boolean).join(' · ')
function lifestyleRows(p){
  return [['Gender',p.gender||'Not shared'],['Profession',p.profession||'Not shared'],['Hours',shift(p)],['Work',p.workplace||'Not shared'],['Days off',p.weekends||'Not shared'],['Guests',p.guests||'Not shared']]
}
function matchFilters(f){
  return select('Profession','profession',['Any profession',...matchOptions.profession],f.profession)+
    select('Work arrangement','workplace',['Any arrangement',...matchOptions.workplace],f.workplace)+
    (member.latitude!=null?select('Straight-line distance','radius',[['Any distance',''],...[1,3,5,10,20,50].map(n=>['Within '+n+' km',String(n)])],f.radius):'<p class="muted">Add a location to filter or sort by distance.</p>'+btn('Edit profile','edit-profile'))
}
