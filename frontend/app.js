"use strict";
const people=[];








function avatar(p,size=''){
 const [bg,shirt,skin,hair]=[['#edce9b','#3d664b','#a76140','#2b211d'],['#c3d6b4','#365c82','#ba7f55','#291f26'],['#e9bfae','#883c39','#905831','#42292a'],['#ded0e8','#526f68','#b67d4f','#292127'],['#d4ddab','#694355','#734933','#251c21'],['#edcbb2','#37657c','#bc7850','#3c2934']][p.palette];
 const back=['M19 29c-1-26 33-29 35-2l4 24H13z','M17 21c4-15 29-16 39-3l-2 15H19z','M15 26Q15 7 36 8T55 28l4 20H12z','M15 30c-2-28 41-30 42-4l3 25H11z','M17 25Q15 9 25 12q3-8 10-3 13-5 18 4 9 4 3 20H16z','M17 24q0-14 15-15 21-1 24 14l-4 12H20z'][p.palette];
 const front=['M20 31q0-20 17-21 17 0 17 20-13-1-18-13-6 11-16 14z','M19 28q-5-13 7-16 14-7 27 4 4 5 1 13-8-9-19-8-10 6-16 7z','M19 29q-1-18 17-19 15 0 18 15-14-3-21-8-5 9-14 12z','M17 29q0-18 15-19 20-4 23 20-14-2-21-12-8 11-17 11z','M18 28q-1-15 11-15 4-5 15-2 12 5 10 17-8-7-22-7-8 8-14 7z','M18 27q-2-12 9-14 7-6 19-1 10 3 8 15-10-9-20-6-6 6-16 6z'][p.palette];
 return `<svg class="avatar ${size}" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" fill="${bg}"/><path d="${back}" fill="${hair}"/><path d="M4 72q1-16 21-20l11-4 14 5Q67 57 69 72" fill="${shirt}"/><path d="M30 44h12v12q-6 6-12 0z" fill="${skin}"/><path d="M20 28q0-12 16-14 17 1 17 15v9q-3 14-16 15-14-1-17-16z" fill="${skin}"/><path d="${front}" fill="${hair}"/><path d="M27 34h3m12 0h3m-11 9q3 2 6 0" fill="none" stroke="${hair}" stroke-width="1.5" stroke-linecap="round"/>${p.palette===1?'<path d="M23 31h10v7H23zm16 0h10v7H39zm-6 3h6" fill="none" stroke="#302b31" stroke-width="1.3"/>':''}<path d="M21 61l5 11m27-11-5 11" fill="none" stroke="${bg}" stroke-opacity=".53"/></svg>`;
}

const icons={home:'M3 11l9-8 9 8v10H3zM9 21v-7h6v7',search:'M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm6-2 5 5',save:'M6 3h12v18l-6-4-6 4z',chat:'M21 11a9 9 0 0 1-9 9l-4-1-5 2 2-5a9 9 0 1 1 16-5zM8 11h8',sliders:'M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M11 15v6',shield:'M12 2 21 6v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-3a8 8 0 0 1 16 0v3',pin:'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',check:'M5 12l4 4L19 6',plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6 6 18',filter:'M3 6h18M6 12h12M10 18h4',compare:'M4 4h6v16H4zM14 4h6v16h-6z',lock:'M6 10V7a6 6 0 0 1 12 0v3M4 10h16v12H4zM12 14v4',send:'M3 3l18 9-18 9 4-9zM7 12h14',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',info:'M12 11v6M12 7v.1M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20',chevron:'M9 18l6-6-6-6',reset:'M4 11a8 8 0 1 1 2 6M4 4v7h7'};
const ic=(n,s=false)=>'<svg class="ic'+(s?' small':'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[n]||icons.info)+'"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const money=n=>'₹'+Number(n).toLocaleString('en-IN'), budget=p=>money(p.min)+'–'+money(p.max), find=id=>people.find(p=>p.id===id);
function initial(){return {page:'home',saved:new Set([]),hidden:new Set(),blocked:new Set(),requests:new Set([]),connected:new Set(),sent:new Set(),messages:{},compare:new Set(),tab:'requests',selected:'',step:0,pref:{city:'',min:12000,max:18000,room:'Any room type',sleep:'Flexible',smoke:'Smoke-free',clean:'Balanced'},draft:null,filters:{region:'',area:'',profession:'Any profession',workplace:'Any arrangement',radius:'',q:'',city:'All cities',room:'All room types',budget:'Any budget',sleep:'Any routine',sort:'Relevance'},alerts:true,profileVisible:true}}
let state=initial(),returnFocus=null,timer;
const pages={home:'Discover',discover:'Discover',saved:'Saved',compare:'Compare',requests:'Requests',connections:'Chats',preferences:'Preferences',settings:'Settings',safety:'Safety & help'};
const nav=[['home','home','Discover'],['saved','save','Saved'],['requests','mail','Requests'],['connections','chat','Chats'],['preferences','sliders','Preferences']];
const tools=[['settings','settings','Settings'],['safety','shield','Safety & help']];
const btn=(label,act,cls='',id='',icon='')=>'<button type="button" class="btn '+cls+'" data-act="'+act+'"'+(id?' data-id="'+esc(id)+'"':'')+'>'+(icon?ic(icon):'')+label+'</button>';
const link=(label,page)=>'<button class="link-button" data-act="nav" data-id="'+page+'">'+label+'</button>';
const tag=(label,cls='')=>'<span class="tag '+cls+'">'+esc(label)+'</span>';
const app=document.getElementById('app'),dialog=document.getElementById('dialog'),toast=document.getElementById('toast');
const logo=mobile=>'<div class="'+(mobile?'mobile-brand':'logo')+'" aria-label="Roomly" role="img"><span class="logo-mark" aria-hidden="true">R</span><span><span class="logo-name">Roomly.</span>'+(mobile?'':'<div class="logo-caption">A place to belong</div>')+'</span></div>';
function navButton([id,icon,name],mobile=false){const active=state.page===id||(id==='home'&&state.page==='discover');const count=id==='saved'?state.saved.size:id==='requests'?state.requests.size:0;return '<button title="'+name+'" data-act="nav" data-id="'+id+'" class="'+(active?'active':'')+'" aria-label="'+name+'" '+(active?'aria-current="page"':'')+'>'+ic(icon)+'<span>'+name+'</span>'+(count?'<span class="nav-count">'+count+'</span>':'')+'</button>'}
const head=(title,description,action='',label='')=>'<section class="page-heading"><div>'+(label?'<p class="micro">'+label+'</p>':'')+'<h1 tabindex="-1">'+title+'</h1><p>'+description+'</p></div>'+action+'</section>';
const sectionHead=(title,desc,action='')=>'<div class="section-head"><div><h2>'+title+'</h2><p>'+desc+'</p></div>'+action+'</div>';
const empty=(title,desc,action='',icon='save')=>'<div class="empty"><span class="tile-icon rose">'+ic(icon)+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+action+'</div>';
const visible=p=>p&&!state.blocked.has(p.id)&&!state.hidden.has(p.id);
const discoverable=p=>visible(p)&&!state.sent.has(p.id)&&!state.connected.has(p.id);
const tile=(icon,css,num,name,page)=>'<button class="summary-tile panel" data-act="nav" data-id="'+page+'"><span class="tile-icon '+css+'">'+ic(icon)+'</span><span><div class="tile-num">'+num+'</div><div class="tile-title">'+name+'</div></span></button>';
const option=(label,value,selected)=>'<option value="'+esc(value)+'" '+(String(value)===String(selected)?'selected':'')+'>'+esc(label)+'</option>';
const select=(label,key,values,selected)=>'<label class="field"><span>'+label+'</span><select name="'+key+'">'+values.map(v=>option(Array.isArray(v)?v[0]:v,Array.isArray(v)?v[1]:v,selected)).join('')+'</select></label>';
function saved(){const list=people.filter(p=>state.saved.has(p.id)&&visible(p));return head('Your private shortlist.','Save people you want to consider. Nobody is notified.',btn('Compare saved profiles','nav','primary','compare','compare'),'Saved profiles')+(list.length?'<div class="cards">'+list.map(card).join('')+'</div>':empty('Nothing saved yet','Save profiles from Discover.',btn('Explore profiles','nav','primary','discover')))}
function compare(){const list=people.filter(p=>state.saved.has(p.id)&&visible(p)),chosen=[...state.compare].map(find).filter(p=>p&&state.saved.has(p.id)&&visible(p));const rows=[['Match',p=>summary(p)],['Gender',p=>p.gender||'Not shared'],['Profession',p=>p.profession||'Not shared'],['Work hours',shift],['Work arrangement',p=>p.workplace||'Not shared'],['Days off',p=>p.weekends||'Not shared'],['Guests',p=>p.guests||'Not shared'],['Rent / month',p=>budget(p)],['Neighborhood',p=>p.area],['Room type',p=>p.room],['Sleep routine',p=>p.sleep],['Smoking preference',p=>p.smoke],['Tidiness',p=>p.clean+'/5 · self-described'],['Diet',p=>p.diet],['Discuss together',p=>p.ask]];return head('See the differences.','Compare up to two saved profiles by budget and routine.',btn('Back to saved','nav','','saved','save'),'Side by side')+'<div class="two-col"><aside class="panel pad"><h3>Choose profiles</h3><p class="muted small" style="margin:8px 0 16px">Select any two from your private shortlist.</p><div class="compare-select">'+(list.length?list.map(p=>'<button data-act="compare" data-id="'+p.id+'" aria-pressed="'+state.compare.has(p.id)+'" class="select-row">'+avatar(p)+'<div><div class="compare-name">'+p.name+'</div><div class="small muted">'+p.area+'</div></div>'+ic(state.compare.has(p.id)?'check':'plus',true)+'</button>').join(''):'<p class="muted small">No saved profiles.</p>')+'</div></aside>'+(chosen.length?'<div class="panel table-scroll"><table class="compare-table"><thead><tr><th scope="col">Preference</th>'+[0,1].map(i=>'<th scope="col">'+(chosen[i]?avatar(chosen[i],'medium')+'<strong>'+chosen[i].name+'</strong>':'Choose someone')+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([title,get])=>'<tr><th scope="row">'+title+'</th>'+[0,1].map(i=>'<td>'+(chosen[i]?esc(get(chosen[i])):'—')+'</td>').join('')+'</tr>').join('')+'<tr><th scope="row">Profile</th>'+[0,1].map(i=>'<td>'+(chosen[i]?btn('View profile','profile','primary',chosen[i].id):'—')+'</td>').join('')+'</tr></tbody></table></div>':empty('Choose profiles to compare','Select up to two people from your saved list.',btn('Browse profiles','nav','primary','discover'),'compare'))+'</div>'}
const stepNames=['Location & budget','Daily routines','Shared space','Review'];
const choice=(name,value,desc,checked)=>'<label class="choice"><input type="radio" name="'+name+'" value="'+value+'" '+(checked?'checked':'')+'><span><strong>'+value+'</strong><small>'+desc+'</small></span></label>';
const metrics=items=>'<div class="profile-metrics">'+items.map(([k,v])=>'<div class="metric"><p>'+k+'</p><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const catArt='<g stroke="#562839" stroke-width="1.3" stroke-linejoin="round" fill="#efac69"><path d="M136 87q18 13 18-2q0-5-5-3" fill="none" stroke="#efac69" stroke-width="4"/><path d="M115 91q0-21 13-21t14 21Z"/><path d="M113 68l1-14 9 7q4-2 10 0l9-7 1 14c4 17-34 17-30 0Z"/><path d="M119 69q2-3 5 0m8 0q2-3 5 0m-12 4q2 3 3 0 2 3 4 0m-13-1-10-1m10 3-9 2m27-4 10-1m-10 3 9 2" fill="none"/><path d="M123 62l2 4m3-5v5m5-4-2 4" stroke="#ad603e"/><ellipse cx="121" cy="91" rx="5" ry="3" fill="#ffebcd"/><ellipse cx="135" cy="91" rx="5" ry="3" fill="#ffebcd"/></g>'
function roomLamp(){
 const day=state.sky||0,g=state.growth||0,c=state.taps||0
 const hit=(key,name,x,y,w,h)=>'<button type="button" class="spot" data-act="scene" data-id="'+key+'" aria-label="'+name+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></button>'
 return '<div class="scene sky'+day+'"><svg viewBox="0 0 260 179" aria-hidden="true"><defs><clipPath id="arch"><path d="M92 93V48a36 36 0 0 1 72 0v45z"/></clipPath><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+['#392646','#ed8773','#924364'][day]+'"/><stop offset="1" stop-color="'+['#a95678','#ffe3a2','#fa915c'][day]+'"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffda83" stop-opacity=".8"/><stop offset="1" stop-color="#ffc875" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#arch)"><rect width="170" height="94" fill="url(#sky)"/><path fill="#55243e" d="M90 95V79h9V68h9v8h11V66h15v7h10V62h9v14h16v19"/><path stroke="#ffda91" stroke-dasharray="2 3" d="M101 73h6m39-5h6m-57 16h17m32-3h17"/>'+(day?'<circle cx="145" cy="'+(day===1?34:50)+'" r="9" fill="#fff1bb"/>':'<path fill="#ffebaa" d="M146 25a10 10 0 1 0 10 15q-13 2-10-15"/><path class="twinkle" d="M110 32v12m-6-6h12m32 10v6m-3-3h6" stroke="#fff3ca"/>')+'</g><g stroke="#ffd8ae" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M92 93V48a36 36 0 0 1 72 0v45zm36-81v81M93 59h70"/><rect x="86" y="92" width="84" height="5" rx="2.5" fill="#d99185"/><path d="M15 151H245m-201 8h165" opacity=".55"/><path d="M85 22Q54 52 23 42M171 22q26 24 66 18" stroke-width="1" opacity=".65"/><g fill="#ffdc88" stroke="none"><circle cx="32" cy="44" r="3"/><circle cx="51" cy="43" r="3"/><circle cx="69" cy="35" r="3"/><circle cx="189" cy="34" r="3"/><circle cx="209" cy="41" r="3"/><circle cx="229" cy="41" r="3"/></g><path d="M40 116v33m27-33v33m-32-34h37" stroke-width="4"/><path d="M53 91V69m0 20Q24 88 28 73q19-2 25 16m0-4q4-19 23-14-1 17-23 14m0-6q-17-14-4-23 11 6 4 23" fill="#d78884"/><path d="M35 90h36l-5 18q-2 5-13 5t-13-5z" fill="#f9c38d"/><path d="M46 99v1m14-1v1m-10 3q3 4 6 0" stroke="#693248"/><path d="M86 142v7m84-7v7" stroke-width="4"/><rect x="83" y="101" width="91" height="39" rx="13" fill="#bf627a"/><rect x="86" y="124" width="87" height="19" rx="7" fill="#e98f95"/><rect x="75" y="118" width="15" height="25" rx="7" fill="#cd7483"/><rect x="168" y="118" width="15" height="25" rx="7" fill="#cd7483"/><rect x="97" y="108" width="21" height="19" rx="5" fill="#f8c27b" transform="rotate(-13 107 117)"/><path d="M107 122q-11-8-5-9 3-1 5 2 4-5 7-1 2 3-7 8" fill="#a34261" stroke="none"/><path d="M139 117q9-8 22-2l-2 26h-22z" fill="#95435d"/><path d="M144 119l-1 18m8-19-1 19m7-18-1 18" stroke-width="1.2"/><path d="M208 95v53m-14 0h28m-2-55v17"/><circle cx="220" cy="111" r="2" fill="#ffdb80"/><path d="M187 96l9-29q12-5 24 0l10 29q-6 7-11 0-5 7-11 0-5 7-11 0-5 7-10 0z" fill="'+(state.lit?'#ffe595':'#cc7881')+'"/><path d="M202 69l-5 26m11-27v27m6-26 5 26" stroke-width="1.2"/><path class="twinkle" d="M79 61v9m-4-5h8m96-17v10m-4-5h8m51 69v8m-4-4h8"/></g>'+(state.lit?'<path fill="url(#glow)" d="M190 95h36l23 56h-82z"/>':'')+(g?'<path class="rain" d="M41 53v5m10-10v6m10-2v5" stroke="#ffe7b9" stroke-linecap="round" stroke-width="2"/>':'')+(g>=2?'<path fill="#f3c084" d="M53 87Q30 71 29 85Q35 93 53 87Q65 57 77 67Q76 82 53 87"/>':'')+(g===3?'<g fill="#ffa8a9">'+[41,61].map(x=>[0,72,144,216,288].map(a=>'<ellipse cx="'+x+'" cy="63" rx="3" ry="5" transform="rotate('+a+' '+x+' 68)"/>').join('')+'<circle cx="'+x+'" cy="68" r="3" fill="#ffe398"/>').join('')+'</g><g class="flutter" fill="#ffdc89"><path d="M72 46q-14-13-8 0-5 8 8 0 12 8 8 0 7-13-8 0"/></g>':'')+(c>=3?'<g class="mochi">'+catArt+'</g>':c?'<text x="127" y="85" fill="#fff1c8" font-size="12" text-anchor="middle">'+(c===1?'?':'meow')+'</text>':'')+'</svg>'+hit('window',c>=3?'Meet Mochi':'Knock on the window',35,29,29,25)+hit('sky','Change time of day',37,5,26,24)+hit('water','Water the plant',9,33,22,31)+hit('light','Switch the reading lamp',65,36,27,39)+'</div>'
}
function playRoom(id){
 if(id==='window'&&state.taps>=3){modal('Meet Mochi','<div class="profile-hero"><svg width="120" viewBox="105 50 54 50">'+catArt+'</svg><div><h3>Secret roommate</h3><p>Will trade purrs for the sunny spot.</p></div></div>'+metrics([['Rent','₹0 a month'],['Sleep','18 hours a day'],['Chores','Supervises only'],['Room preference','Your windowsill']])+btn('Back to the room','close-modal','primary'));return}
 if(id==='window')state.taps=(state.taps||0)+1
 if(id==='sky')state.sky=((state.sky||0)+1)%3
 if(id==='water'){state.growth=((state.growth||0)+1)%4;if(state.growth===3)say('Good things grow in shared spaces.')}
 if(id==='light')state.lit=!state.lit
 const old=document.querySelector('.scene'),focus=old.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')
 old.outerHTML=roomLamp()
 if(focus)document.querySelector('.spot[data-id="'+id+'"]').focus({preventScroll:true})
}
function estimate(q){
const a=Number(q.min),b=Number(q.max)
if(a<3000||b<a||b>100000)return 'Check your rent range'
const n=people.filter(p=>discoverable(p)&&p.region===q.region&&normalizeArea(p.city)===normalizeArea(q.city)&&p.max>=a&&p.min<=b&&(q.room==='Any room type'||p.room==='Either room type'||q.room===p.room)).length
return n+' '+(n===1?'profile fits':'profiles fit')+' your city, room type and budget'
}
function wizard(){const q=state.draft||state.pref,s=state.step;let content='';
if(s===0)content='<h2>Where would you live?</h2><p class="muted">Enter your share of the monthly rent.</p><div class="form-grid">'+locationFields({area:member.area,latitude:member.latitude,longitude:member.longitude,...q},'wizard')+select('Room type','room',['Any room type','Private room','Shared room'],q.room)+'<label class="field"><span>Minimum budget (₹)</span><input type="number" name="min" min="3000" max="100000" step="500" required value="'+q.min+'"></label><label class="field"><span>Maximum budget (₹)</span><input type="number" name="max" min="3000" max="100000" step="500" required value="'+q.max+'"></label></div>';
else if(s===1)content='<h2>How do you spend your day?</h2><p class="muted">Choose a routine that best describes your preferences.</p><div class="choice-group">'+choice('sleep','Early bird','I prefer mornings and quieter evenings.',q.sleep==='Early bird')+choice('sleep','Night owl','My evenings tend to be more active.',q.sleep==='Night owl')+choice('sleep','Flexible','I can adapt to different schedules.',q.sleep==='Flexible')+'</div>';
else if(s===2)content='<h2>What makes a shared home comfortable?</h2><p class="muted">Select the expectations you want to prioritize.</p><div class="form-grid">'+select('Home environment','smoke',['Smoke-free','No preference'],q.smoke)+select('Tidiness','clean',['Very tidy','Balanced','Flexible'],q.clean)+'</div><div class="tip">'+ic('info')+'<div><h4>Talk through the details.</h4><p>Shared spaces work best with clear expectations and responsibilities.</p></div></div>';
else content='<h2>Does this feel right?</h2><p class="muted">Review your preferences before updating discovery.</p>'+metrics([['State / UT',q.region],['Area',q.area],['City',q.city],['Budget',money(q.min)+'–'+money(q.max)],['Room type',q.room],['Sleep routine',q.sleep],['Home environment',q.smoke],['Tidiness',q.clean]]);
return head('First things first.','Set your rent range and decide which routines matter to you.',btn('Location & matching priorities','edit-profile'),'Your preferences')+'<div class="wizard"><aside class="wizard-rail"><p class="micro">Your ideal shared home</p><h3>Let’s start with you.</h3><ol class="step-list">'+stepNames.map((n,i)=>'<li class="'+(i===s?'current':i<s?'done':'')+'" '+(i===s?'aria-current="step"':'')+'><span class="step-num">'+(i<s?ic('check',true):i+1)+'</span>'+(i<s?btn(n,'step','ghost',String(i)):n)+'</li>').join('')+'</ol>'+roomLamp()+'</aside><form id="wizard" class="panel wizard-form"><div class="progress" role="progressbar" aria-valuenow="'+(s+1)+'" aria-valuemin="1" aria-valuemax="4" aria-label="Preference progress"><span style="width:'+((s+1)*25)+'%"></span></div><p class="micro">Step '+(s+1)+' of 4</p>'+content+(s===0||s===3?'<output id="estimate" aria-live="polite">'+estimate(q)+'</output>':'')+'<p class="error" id="wizard-error" role="alert" hidden></p><div class="wizard-actions">'+btn(s?'Back':'Cancel',s?'wizard-back':'cancel-pref','',s?'':'home')+'<button class="btn burgundy" type="submit">'+(s===3?'Save preferences':'Continue')+'</button></div></form></div>'}
function requests(){
 const sent=state.tab==='sent'
 const list=[...(sent?state.sent:state.requests)].map(find).filter(visible)
 const current=list.find(p=>p.id===state.review)||list[0]
 const tab=(key,label,n)=>`<button class="tab ${sent===(key==='sent')?'active':''}" aria-pressed="${sent===(key==='sent')}" data-act="connection-tab" data-id="${key}">${label} <b>${n}</b></button>`
 const top=`<section class="requestPage"><header class="requestHead"><div><h1 tabindex="-1">Connection <em>requests</em></h1><p>${ic('lock',true)} Chat opens for both people only after the recipient accepts.</p></div>${btn('Chats','nav','','connections','chat')}</header>
 <div class="requestTabs"><div class="tabs">${tab('requests','Received',state.requests.size)}${tab('sent','Sent',state.sent.size)}</div>${state.declined&&!sent?btn('Undo decline','undo-decline','ghost','','reset'):''}</div>`
 if(!current)return top+empty(sent?'No pending requests':'You’re all caught up',sent?'Requests you send appear here until they’re answered or withdrawn.':'New requests will appear here for you to review.',btn('Discover people','nav','primary','home'),'mail')+'</section>'
 const p=current
 return top+`<div class="split reviewSplit"><aside class="panel roster"><div class="queueTitle">${sent?'Waiting for a reply':'Waiting for your reply'}</div>
 ${list.map(x=>`<button class="personRow" data-act="review" data-id="${x.id}" aria-pressed="${x===p}">${avatar(x)}<span><strong>${x.name}</strong><small>${x.area}</small><small class="match-note">${summary(x)}</small><small>${budget(x)}</small></span>${ic('chevron',true)}</button>`).join('')}</aside>
 <article class="panel personDetail"><div class="detailTop">${avatar(p,'medium')}<div><h2>${p.name}</h2><div class="location">${ic('pin',true)}${p.area}, ${p.city}</div></div>${tag(sent?'Pending':'Wants to connect','gold')}</div>
 <div class="detailBody"><div class="rent">${budget(p)} <small>/ month</small></div><p class="quote">“${p.bio}”</p>
 <dl class="traits">${[...lifestyleRows(p),['Room',p.room],['Routine',p.sleep],['Tidiness',p.clean+'/5'],['Diet',p.diet],['Smoking',p.smoke],['City',p.city]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <h4>How you line up</h4><div class="chip-row">${reasons(p).slice(1).map(r=>tag(r,/Different|Outside|differs|Discuss/.test(r)?'gold':'rose')).join('')}</div>
 <div class="safety-actions">${btn('Report','report','ghost',p.id)}${btn('Block','block-confirm','ghost',p.id)}</div></div>
 <div class="decision">${sent?btn('Withdraw request','withdraw','',p.id):btn('Decline','decline','',p.id,'close')+btn('Accept & open chat','accept','primary',p.id,'check')}</div></article></div></section>`
}
function sendRequest(id){
 if(!find(id)||!discoverable(find(id))||state.requests.has(id))return
 state.sent.add(id)
 if(dialog.open)dialog.close()
 render();say('Request sent · Waiting for '+find(id).first+' to accept')
}

function connections(){
 const list=[...state.connected].map(find).filter(visible)
 const p=list.find(x=>x.id===state.selected)||list[0]
 const tabs=btn('Requests ('+state.requests.size+')','nav','','requests','mail')
 let pane=''
 if(p){state.selected=p.id;let content='<div class="message-items" aria-label="Conversation">'+((state.messages[p.id]||[]).map(m=>'<div class="bubble '+(m.mine?'mine':'')+'"><small>'+(m.mine?'You · '+localTime(m.time):p.first+' · '+localTime(m.time))+'</small>'+esc(m.text)+'</div>').join('')||'<p class="muted small">There are no messages yet.</p>')+'</div><form class="message-compose" id="message-form" data-id="'+p.id+'"><label class="field"><span>message</span><textarea name="message" maxlength="300" placeholder="Ask about routines, chores or budgeting" required></textarea></label><p class="small muted">Do not enter contact details, addresses or private information.</p><p class="error" id="message-error" role="alert" hidden></p><div class="row wrap">'+btn('Close chat','close-chat','',p.id)+'<span class="spacer"></span><button type="submit" class="btn primary">'+ic('send')+' Send message</button></div></form>';
pane='<div class="message-pane panel"><div class="spread"><div class="row">'+avatar(p,'medium')+'<div><h3>'+p.name+'</h3><p class="small muted">'+p.area+' · profile</p></div></div>'+btn('Profile','profile','',p.id)+'</div>'+content+'</div>'}
return head('Chats','Only accepted connections appear here.',tabs)+(list.length?'<div class="inbox-grid"><aside class="panel inbox-list">'+list.map(x=>'<button class="inbox-row '+(x.id===p.id?'active':'')+'" data-act="select-thread" data-id="'+x.id+'">'+avatar(x)+'<div><div class="name">'+x.name+'</div><p>'+esc(state.connected.has(x.id)?(state.messages[x.id]?.at(-1)?.text.slice(0,32)||'Start a conversation'):x.area)+'</p></div></button>').join('')+'</aside>'+pane+'</div>':empty('No chats yet','Accept an incoming request or wait for someone to accept yours.',btn('Review requests','nav','primary','requests'),'chat'))}
function settings(){const q=state.pref;return head('Your settings.','Manage your profile, discovery and privacy.','','Account')+'<div class="settings-grid"><section class="panel settings-card"><div class="row"><span class="tile-icon rose">'+ic('user')+'</span><div><h3>profile</h3><p class="muted small">Your public details</p></div></div><div class="setting-line"><div><h4>First name or nickname</h4><p>'+esc(member.name)+'</p></div>'+btn('Edit','edit-profile')+'</div><div class="setting-line"><div><h4>Preferred city</h4><p>'+q.city+'</p></div>'+btn('Edit','nav','','preferences')+'</div><div class="setting-line"><div><h4>Budget range</h4><p>'+money(q.min)+' – '+money(q.max)+'</p></div>'+btn('Edit','nav','','preferences')+'</div></section><section class="panel settings-card"><div class="row"><span class="tile-icon">'+ic('shield')+'</span><div><h3>Privacy controls</h3><p class="muted small">Choose how others find you.</p></div></div><label class="setting-line"><div><h4>profile visibility</h4><p>Show your profile in discovery. Existing requests and chats remain available.</p></div><input class="toggler" type="checkbox" name="visibility" '+(state.profileVisible?'checked':'')+' aria-label="profile visibility"></label><label class="setting-line"><div><h4>notifications</h4><p>Show alerts for new requests and messages while Roomly is open.</p></div><input class="toggler" type="checkbox" name="alerts" '+(state.alerts?'checked':'')+' aria-label="notifications"></label><div class="setting-line"><div><h4>Blocked profiles</h4><p>'+state.blocked.size+' blocked</p></div>'+btn('Manage','blocked','')+'</div></section><section class="panel settings-card"><h3>Help & information</h3><p class="muted">Learn how Roomly handles privacy, connections and safety.</p>'+btn('Safety and help','nav','','safety','shield')+'</section><section class="panel settings-card"><h3>Account</h3><p>Review default preferences before saving, or sign out on this device.</p>'+btn('Reset preferences','reset-preferences')+btn('Log out','logout','danger')+'</section></div>'}

let compact=false,listMode=false,advanced=false
pages.me='My profile'
nav.splice(2,0,['compare','compare','Compare'])
tools.unshift(['me','user','My profile'])
icons.grid='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
icons.list='M4 5h16M4 12h16M4 19h16'
icons.fold='M3 4h18v16H3zM9 4v16'
function shell(content){
 const links=nav.map(n=>navButton(n)).join('')
 return '<div class="layout '+(compact?'compact':'')+'"><aside class="sidebar">'+logo(false)+'<nav class="nav">'+links+'</nav><div class="line"></div><nav class="nav">'+tools.map(n=>navButton(n)).join('')+'</nav><div class="sidebar-bottom">'+'<button class="btn ghost" aria-label="Toggle sidebar" data-act="fold">'+ic('fold')+'<span>Collapse menu</span></button>'+'</div></aside><div class="shell">'+personalHeader()+'<main id="main" tabindex="-1">'+content+'</main></div></div><nav class="mobile-nav">'+nav.filter(n=>n[0]!=='compare').map(n=>navButton(n,true)).join('')+'</nav>'
}
function reasons(p){
 const q=state.pref
 const extra=[summary(p)]
 if(member.preferred_gender && member.weights?.gender!==0 && member.preferred_gender===p.gender)extra.push('Matches your gender preference')
 if(p.overlap!=null)extra.push(p.overlap+'% work hours overlap')
 for(const k of ['profession','workplace','weekends','guests','diet']){
   if(member[k]&&member[k]===p[k]&&!['Other','Variable','Rotating','No preference'].includes(p[k]))extra.push(matchLabels[k]+' in common')
 }
 return [p.region===q.region&&normalizeArea(p.city)===normalizeArea(q.city)?'Same city':'Different city',p.max>=q.min&&p.min<=q.max?'Rent ranges overlap':'Outside budget',q.sleep==='Flexible'||p.sleep==='Flexible'?'Flexible hours':q.sleep===p.sleep?'Same sleep routine':'Different sleep routines',q.room==='Any room type'||p.room===q.room||p.room==='Either room type'?'Room type fits':'Different room types',q.smoke==='No preference'?'Open to either':p.smoke==='Non-smoker'?'Smoke-free':'Smoking differs',q.clean==='Flexible'||p.clean>=(q.clean==='Very tidy'?5:3)?'Tidiness fits':'Discuss chores',...extra.filter(Boolean)]
}
function fit(p){return p.score??-1}
function card(p){
 const saved=state.saved.has(p.id),picked=state.compare.has(p.id)
 return '<article class="person-card"><div class="identity">'+avatar(p,'avatar-big')+'<div><h3>'+p.name+'</h3><p class="location">'+p.area+', '+p.city+'</p></div><button class="bookmark '+(saved?'saved':'')+'" aria-pressed="'+saved+'" aria-label="Toggle saved for '+p.name+'" data-act="save" data-id="'+p.id+'">'+ic('save')+'</button></div><div class="card-body"><div class="rent">'+budget(p)+' <small>/ month</small></div><div class="chip-row">'+tag(p.room,'neutral')+tag(p.sleep,'neutral')+'</div><p class="quote">“'+p.bio.split('.')[0]+'.”</p><div class="why">'+ic('check',true)+reasons(p)[1]+' · '+reasons(p)[4]+'</div><div class="card-actions">'+btn('View profile','profile','primary',p.id)+btn(picked?'Selected':'Compare','compare',picked?'selected':'',p.id,picked?'check':'compare')+'</div></div></article>'
}
const words=[["roommate","en"],["यार","hi"],["flatmate","en"],["भावा","mr"],["buddy","en"],["దోస్త్","te"],["housemate","en"],["दोस्त","hi"],["roomie","en"],["सोबती","mr"],["తోడు","te"],["day one","en"]]
let turn=0, paused=false
function rotatingWord(){
 return '<em id="word" aria-hidden="true">'+words.map(([w,lang],i)=>'<span lang="'+lang+'" class="'+(i===(turn%2?(turn+1)/2:0)?'shown':'')+'">'+w+'.</span>').join('')+'</em>'
}
if(typeof window.matchMedia==='function'){
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 setInterval(()=>{
 const word=document.getElementById('word')
 if(!word||document.hidden||paused||motion.matches||dialog.open)return
 turn=(turn+1)%((words.length-1)*2)
 const index=turn%2?(turn+1)/2:0
 Array.from(word.children).forEach((el,i)=>el.classList.toggle('shown',i===index))
 },3200)
}

function home(){
 const f=state.filters
 return `<div class="hybrid">
 <header class="welcome"><div><h1 tabindex="-1" aria-label="Find your roommate.">Find your ${rotatingWord()}</h1><p lang="hi-Latn">Budget se bedtime tak, dekho kiski vibe tumse milti hai.</p></div>${roomLamp()}<button class="wordPause" data-act="wordPause" aria-label="${paused?"Resume":"Pause"} rotating words">${paused?"▶":"Ⅱ"}</button></header>
 <div class="lookup"><label class="search-input">${ic('search')}<input name="q" id="lookup" type="search" aria-label="Search people or areas" value="${esc(f.q)}" placeholder="Search names or areas"></label>
 ${btn('Filters'+(activeFilters()?' · '+activeFilters():''),'drawer','','','sliders')}
 ${state.compare.size?btn('Compare '+state.compare.size+'/2','peek','','','compare'):''}
 </div>
 <div id="matches">${workspace()}</div>
 <details class="discover-help"><summary>Roomly kaise kaam karta hai?</summary>${benefits()}</details></div>`
}
function activeFilters(){return Object.keys(defaults).filter(k=>state.filters[k]!==defaults[k]&&(k!=='region'||state.filters.city==='All cities')).length}
function workspace(){
 const list=pool(),f=state.filters
 const p=list.find(x=>x.id===state.current)||list[0]
 state.current=p?.id
 const i=list.indexOf(p)
 const undo=state.lastPass?btn('Undo pass','restore','ghost','','reset'):''
 const count=`<div class="countline"><span aria-live="polite">${list.length} profile${list.length===1?'':'s'} · ${esc(f.city==='All cities'&&f.region?f.region:f.city)}</span>${undo}</div>`
 if(!p)return count+empty('No more profiles here','Try another area or clear the filters.',btn('Clear filters','reset-filters','primary'),'search')
 const incoming=state.requests.has(p.id),picked=state.compare.has(p.id),saved=state.saved.has(p.id)
 return count+`<div class="split">
 <aside class="roster panel"><div class="sorter">Sort by <select id="sort" aria-label="Sort profiles">${['Relevance',...(member.latitude!=null?['Nearest first']:[]),'Lowest budget','Name'].map(x=>option(x,x,f.sort)).join('')}</select></div>
 ${list.map(x=>`<button class="personRow" data-act="pick" data-id="${x.id}" aria-pressed="${x===p}">${avatar(x)}<span><strong>${x.name}</strong><small>${x.area}</small><small class="match-note">${summary(x)}</small><small>${budget(x)}</small></span>${state.requests.has(x.id)?ic('chat',true):state.saved.has(x.id)?ic('save',true):''}</button>`).join('')}</aside>
 <div class="deck"><div class="pager">${btn('Previous','prev')}<strong>${i+1} of ${list.length}</strong>${btn('Next','next')}</div>
 <article class="panel personDetail">
 <div class="detailTop">${avatar(p,'medium')}<div><h2>${p.name}</h2><div class="location">${ic('pin',true)}${p.area}, ${p.city}</div></div>
 ${btn(picked?'Selected':'Compare','compare',picked?'selected':'',p.id,picked?'check':'compare')}</div>
 <div class="detailBody">
 ${incoming?tag('Incoming request','gold'):''}
 <div class="rent">${budget(p)} <small>/ month</small></div>
 <p class="quote">“${p.bio}”</p>
 <dl class="traits">${[...lifestyleRows(p),['Room',p.room],['Routine',p.sleep],['Tidiness',p.clean+'/5'],['Diet',p.diet],['Smoking',p.smoke],['City',p.city]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <h4>How you line up</h4><div class="chip-row">${reasons(p).slice(1).map(r=>tag(r,/Different|Outside|differs|Discuss/.test(r)?'gold':'rose')).join('')}</div>
 <p class="ask"><b>Worth asking</b> ${p.ask}</p>
 <div class="safety-actions">${btn('Report','report','ghost',p.id)}${btn('Block','block-confirm','ghost',p.id)}</div></div>
 <div class="decision">${(incoming?'':btn('Pass','skip','',p.id,'close'))}${btn(saved?'Saved':'Save','save',saved?'selected':'',p.id,'save')}${btn(incoming?'Review request':'Connect',incoming?'open-request':'decide','primary',p.id,'mail')}</div>
 </article></div></div>`
}
function drawer(){
 const f=state.filters
 modal('Filter profiles',`<form id="refine" class="stack">${locationFields(f,'filter')}${matchFilters(f)}${select('Room type','room',['All room types','Private room','Shared room'],f.room)}${select('Routine','sleep',['Any routine','Early bird','Night owl','Flexible'],f.sleep)}<label class="field">Maximum starting rent <output>${f.budget==='Any budget'?'Any':money(f.budget)}</output><input type="range" name="budget" min="3000" max="100000" step="500" value="${Number(f.budget)||100000}"></label>${select('Sort by','sort',['Relevance',...(member.latitude!=null?['Nearest first']:[]),'Lowest budget','Name'],f.sort)}<div class="dialog-footer">${btn('Clear','clearDrawer')}<button class="btn primary">Apply filters</button></div>${link('Edit living preferences','preferences')}</form>`)
 bindAreas(dialog.querySelector('#refine'))
}
function move(delta){
 const a=pool(),i=a.findIndex(x=>x.id===state.current)
 state.current=a[(i+delta+a.length)%a.length]?.id
}
function decision(id,pass){
 if(!find(id)||!discoverable(find(id)))return
 if(state.requests.has(id)){handleAction('open-request',id);return}
 move(1)
 if(!pass){sendRequest(id);return}
 state.lastPass={id,saved:state.saved.delete(id),picked:state.compare.delete(id)}
 state.hidden.add(id);render();say('Passed on '+find(id).first)
}
function pool(){
 const f=state.filters
 const list=people.filter(p=>discoverable(p)&&(!f.region||f.region===p.region)&&(!f.area||normalizeArea(p.area).includes(normalizeArea(f.area)))&&(!f.radius||(p.band!=null&&p.band<=Number(f.radius)))&&(f.profession==='Any profession'||p.profession===f.profession)&&(f.workplace==='Any arrangement'||p.workplace===f.workplace)&&(f.city==='All cities'||normalizeArea(p.city)===normalizeArea(f.city))&&(f.room==='All room types'||p.room===f.room||p.room==='Either room type')&&(f.budget==='Any budget'||p.min<=Number(f.budget))&&(f.sleep==='Any routine'||p.sleep===f.sleep)&&[p.name,p.area,p.city].join(' ').toLowerCase().includes(f.q.trim().toLowerCase()))
 list.sort(f.sort==='Nearest first'?(a,b)=>(a.nearbyRank??Infinity)-(b.nearbyRank??Infinity)||fit(b)-fit(a):f.sort==='Lowest budget'?(a,b)=>a.min-b.min:f.sort==='Name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>fit(b)-fit(a))
 return list
}
const defaults={region:'',area:'',profession:'Any profession',workplace:'Any arrangement',radius:'',city:'All cities',budget:'Any budget',room:'All room types',sleep:'Any routine'}
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.form?.id==='wizard'){
 const draft=state.draft??={...state.pref}
 if(t.name!=='customCity')draft[t.name]=t.value
 const out=document.getElementById('estimate')
 if(out)out.textContent=estimate(draft)
 return
 }
 if(t.form?.id!=='filters')return
 state.filters[t.name]=t.value
 if(t.name==='budget')t.form.querySelector('output').textContent=money(t.value)
 if(t.name==='q'||t.name==='budget')document.getElementById('results').innerHTML=results()
 else render()
})
document.addEventListener('change',e=>{if(e.target.name==='budget'&&e.target.form?.id==='filters')render()})
document.addEventListener('submit',e=>{if(e.target.id==='quick'){e.preventDefault();state.filters={...initial().filters,...defaults,q:e.target.elements.q.value};navigate('discover')}})



icons.mail='M3 5h18v14H3zM3 6l9 7 9-7'
// Views supplied by account.js are registered after both scripts load.
const views={requests,me:()=>me(),home,discover:home,saved,compare,connections,preferences:wizard,settings,safety:()=>safety()};
function render(focus=false){if(!member)return;app.innerHTML=shell(views[state.page]());bindAreas(document.getElementById('wizard'));
if(state.page==='saved'&&state.compare.size)app.innerHTML+='<div class="tray">'+[...state.compare].map(id=>btn(find(id).first+' ×','compare','ghost',id)).join('')+btn('Compare ('+state.compare.size+'/2)','nav','primary','compare')+'</div>';document.title='Roomly — '+pages[state.page];if(focus){document.querySelector('#main h1')?.focus({preventScroll:true});window.scrollTo(0,0)}}
function navigate(page){if(!member)return;if(page==='discover')page='home';if(!views[page])return;if(dialog.open)dialog.close();const old=state.page;state.page=page;if(page==='preferences'&&old!==page){if(!state.draft){state.step=0;state.draft={...state.pref}}}if(location.hash!=='#'+page)history.pushState(null,'','#'+page);render(true)}
function say(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3500)}
function modal(title,content){if(!dialog.open){returnFocus=document.activeElement;dialog.showModal()}dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">'+title+'</h2><button class="btn icon" data-act="close-modal" aria-label="Close dialog">'+ic('close')+'</button></div><div class="dialog-body">'+content+'</div>';document.getElementById('dialog-title').focus()}
dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();else document.querySelector('#main h1')?.focus({preventScroll:true});returnFocus=null});
function profile(id){const p=find(id);if(!p||!visible(p))return;modal('Member profile','<div class="profile-hero">'+avatar(p,'avatar-big')+'<div><h2>'+p.name+'</h2><p class="location">'+ic('pin',true)+p.area+', '+p.city+'</p><div class="chip-row" style="margin-top:9px">'+tag('Member profile','neutral')+reasons(p).map(x=>tag(x,'rose')).join('')+'</div></div></div><div class="profile-desc"><h3>About this person</h3><p class="muted">'+p.bio+'</p></div>'+metrics([...lifestyleRows(p),['Monthly budget',budget(p)],['Room type',p.room],['Sleep routine',p.sleep],['Smoking',p.smoke],['Diet',p.diet],['Tidiness',p.clean+'/5 · self-described']])+'<div class="match-explain"><h4>Something to discuss</h4><p>'+p.ask+'</p></div><div class="dialog-footer">'+(state.connected.has(id)?btn('Open chat','open-chat','primary',id,'chat'):state.sent.has(id)?btn('Request pending','pending','',id,'lock'):state.requests.has(id)?btn('Review request','open-request','primary',id):btn('Send request','request','primary',id,'mail'))+btn(state.saved.has(id)?'Remove from saved':'Save privately','save-modal','',id,'save')+(discoverable(p)&&!state.requests.has(id)?btn('Pass','pass','ghost',id):'')+'</div><div class="safety-actions">'+btn('Report','report','ghost',id)+btn('Block profile','block-confirm','ghost',id)+'</div>')}
function report(id){modal('Report profile','<p class="muted">Select a reason. Your report is recorded privately for review.</p><form id="report-form" data-id="'+id+'" class="stack" style="margin-top:16px">'+select('Reason','reason',['Select a reason','Misleading profile','Unwanted contact','Suspected scam','Other concern'],'Select a reason')+'<p class="error" id="report-error" hidden>Please select a reason.</p><button type="submit" class="btn burgundy">Submit report</button></form>')}
function setSaved(id){if(state.saved.has(id)){const picked=state.compare.delete(id);state.saved.delete(id);say(find(id).first+' removed from Saved.');if(!dialog.open){const undo=document.createElement('button');undo.textContent='Undo';undo.onclick=()=>perform(async()=>{if(visible(find(id))){await api('action/save',{peer:id});state.saved.add(id);if(picked&&state.compare.size<2)state.compare.add(id);render();say('Restored to Saved.')}});toast.append(undo);clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),7000)}}else{state.saved.add(id);say('Saved privately.')}render()}
function toggleCompare(id){if(state.compare.has(id)){state.compare.delete(id);say('Removed from comparison.')}else if(state.compare.size>=2){modal('Replace a profile','<p>Choose who to replace with '+find(id).first+'.</p><div class="dialog-footer">'+[...state.compare].map(x=>btn(find(x).name,'replace','',x+'-'+id)).join('')+'</div>')}else{state.saved.add(id);state.compare.add(id);say('Added to your comparison.')}render()}
function chooseTab(tab,id){state.tab=tab;state.selected=id||'';navigate('connections')}
function hideProfile(id,block=false){if(!block)state.lastPass={id,saved:state.saved.has(id),picked:state.compare.has(id)};state.saved.delete(id);state.compare.delete(id);state.requests.delete(id);state.connected.delete(id);state.sent.delete(id);delete state.messages[id];(block?state.blocked:state.hidden).add(id);dialog.close();render();say(block?'Profile blocked.':'Profile hidden.')}
function handleAction(a,id){const p=find(id);switch(a){case 'wordPause':{paused=!paused;const b=document.querySelector('.wordPause');b.textContent=paused?'▶':'Ⅱ';b.setAttribute('aria-label',(paused?'Resume':'Pause')+' rotating words');break}
case 'pick':state.current=id;render();break
case 'prev':case 'next':move(a==='prev'?-1:1);render();break
case 'drawer':drawer();break
case 'clearDrawer':dialog.close();handleAction('reset-filters');break
case 'peek':modal('Compare roommates',compare().split('<div class="two-col">').pop().replace(/<aside[\s\S]*?<\/aside>/,'')+btn('Back to discovery','close-modal'));break
case 'skip':case 'decide':decision(id,a==='skip');break
case 'restore':{const last=state.lastPass;if(!last)break
state.hidden.delete(last.id);if(last.inc)state.requests.add(last.id)
if(last.saved)state.saved.add(last.id);if(last.picked&&state.compare.size<2)state.compare.add(last.id)
state.current=last.id;state.lastPass=null;render();say('Profile restored');break}
case 'scene':playRoom(id);break;
case 'replace':{const [old,next]=id.split('-');state.compare.delete(old);dialog.close();toggleCompare(next);break}case 'lamp':state.lit=!state.lit;document.querySelector('.lamp').setAttribute('aria-pressed',String(state.lit));break;
case 'fold':compact=!compact;render();break;
case 'mode':listMode=id==='list';render();break;
case 'advanced':advanced=!advanced;render();break;
case 'clear-one':state.filters[id]=defaults[id];render();break;
case 'step':state.step=Number(id);render();break;

case'nav':navigate(id);break;case'profile':profile(id);break;case'close-modal':dialog.close();break;case'save':setSaved(id);break;case'save-modal':setSaved(id);profile(id);break;case'compare':toggleCompare(id);break;
case'reset-filters':state.filters={...initial().filters,...defaults};state.current=null;render();break;case 'cancel-pref':state.draft=null;state.step=0;navigate('home');break;case'wizard-back':state.step=Math.max(0,state.step-1);render();break;
case 'review':state.review=id;render();break
case 'connection-tab':state.tab=id;state.review=null;render();break
case 'select-thread':if(state.connected.has(id)){state.selected=id;render()}break
case 'open-chat':if(state.connected.has(id)){state.selected=id;navigate('connections')}break
case 'pending':case 'open-request':state.tab=a==='pending'?'sent':'requests';state.review=id;navigate('requests');break
case 'request':sendRequest(id);break
case 'accept':if(!state.requests.delete(id)||state.blocked.has(id))break
state.connected.add(id);state.selected=id;state.tab='requests';navigate('connections');say('Connected with '+p.first);break
case 'decline':if(state.requests.delete(id)){state.beforeDecline={saved:state.saved.has(id),picked:state.compare.has(id)};state.declined=id;state.hidden.add(id);state.saved.delete(id);state.compare.delete(id);render();say('Request declined')}break
case 'undo-decline':if(state.declined){state.review=state.declined;state.hidden.delete(state.review);state.requests.add(state.review);if(state.beforeDecline.saved)state.saved.add(state.review);if(state.beforeDecline.picked&&state.compare.size<2)state.compare.add(state.review);state.declined=null;render()}break
case 'withdraw':state.sent.delete(id);render();say('Request withdrawn');break
case'close-chat':modal('Close chat?','<p>Delete this conversation and its messages for both people.</p><div class="dialog-footer">'+btn('Close conversation','confirm-close-chat','danger',id)+btn('Cancel','close-modal')+'</div>');break;
case'confirm-close-chat':state.connected.delete(id);delete state.messages[id];dialog.close();state.selected='';render();say('chat closed.');break;
case'pass':hideProfile(id);break;case'block-confirm':modal('Block this profile?','<p>This ends your connection and deletes the chat for both people.</p><div class="dialog-footer">'+btn('Block','block','danger',id)+btn('Cancel','close-modal')+'</div>');break;
case'block':hideProfile(id,true);break;case'report':report(id);break;case'blocked':modal('Blocked profiles',state.blocked.size?[...state.blocked].map(x=>'<div class="setting-line"><strong>'+find(x).name+'</strong>'+btn('Unblock','unblock','',x)+'</div>').join(''):'<p class="muted">No profiles are blocked.</p>');break;
case'unblock':state.blocked.delete(id);render();handleAction('blocked','');say('Profile unblocked.');break;

}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;e.preventDefault();perform(()=>dispatch(a.dataset.act,a.dataset.id||''))});
document.addEventListener('change',e=>{if(e.target.id==='sort'){state.filters.sort=e.target.value;state.current=null;render()}})
document.addEventListener('submit',e=>{const f=e.target;if(!['filters','wizard'].includes(f.id))return;e.preventDefault();const data=Object.fromEntries(new FormData(f));if(f.id==='filters'){state.filters.q=data.q;render();return}
if(f.id==='wizard'){if(state.step===0){readLocation(data);if(/^\d+$/.test(data.area.trim())){say('Pick an area from the PIN code results.');return}const min=Number(data.min),max=Number(data.max);if(!Number.isFinite(min)||!Number.isFinite(max)||min<3000||max>100000||min>max){const err=document.getElementById('wizard-error');err.textContent='Enter a valid budget range. Maximum must be at least minimum.';err.hidden=false;return}data.min=min;data.max=max}state.draft={...(state.draft||state.pref),...data};if(state.step<3){state.step++;render()}else{perform(savePreferences)}return}});


window.addEventListener('popstate',()=>{if(!member)return;const page=location.hash.slice(1);state.page=Object.hasOwn(views,page)?page:'home';if(state.page==='preferences'&&!state.draft)state.draft={...state.pref};render(true)});
document.addEventListener('keydown',e=>{
 if(e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||dialog.open||e.target.closest('input,textarea,select,[contenteditable]'))return
 e.preventDefault()
 if(!document.querySelector('input[name=q]'))navigate('discover')
 document.querySelector('input[name=q]')?.focus()
})

function personalHeader(){
 const hour=new Date().getHours(),count=state.alerts?state.requests.size:0
 const greeting=hour<5?'Hey':hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'
 const update=count
  ? '<button data-act="open-request">'+(count===1?'1 person wants':count+' people want')+' to connect with you.</button>'
  : '<span class="quiet-update">Ready to find your roommate?</span>'
 return `<header class="topbar account-header">${logo(true)}
 <div class="hello"><strong>${greeting}, ${esc(member.name.split(" ")[0])} <span aria-hidden="true">&#128075;</span></strong>
 ${update}</div>
 <div class="right"><button class="request-bell" data-act="open-request" data-id="" aria-label="Incoming requests (${count})" title="Incoming requests (${count})">
 <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 5 3 5 2 7H3.5c-1-2 2-2 2-7M10 20q2 3 4 0M12 2v1"/></svg>${count?'<i></i>':''}</button>
 <button class="top-profile" aria-label="My profile" data-act="nav" data-id="me"><svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#682f45" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5"><path fill="#ffca91" d="M6 21L7 8l9 6q4-1 8 0l9-6 1 13C39 39 1 39 6 21Z"/><path d="M17 14l1 3m3-3v3m-8 5v1m14-1v1m-9 3q2 3 4 0m-3-2h2"/></g><path stroke="#ed887b" stroke-width="3" stroke-linecap="round" d="M10 26h2m16 0h2"/></svg></button></div></header>`
}

