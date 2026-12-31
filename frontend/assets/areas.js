'use strict'
let areaCatalog
const normalizeArea=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu,'')
let locationDirectory
function citiesIn(region){
  return locationDirectory[region]||[]
}
function locationFields(q,mode='profile'){
  const filter=mode==='filter', region=q.region||'', city=q.city==='All cities'?'':q.city
  const regionOptions=Object.keys(locationDirectory).map(r=>option(r,r,region)).join('')
  const custom=city&&region&&!citiesIn(region).includes(city)
  const required=filter?'':'required'
  return `<label class="field"><span>State or union territory</span>
    <select name="region" ${required}>${option(filter?'All states':'Select state','',region)}${regionOptions}</select></label>
    <label class="field"><span>City or town</span>
    <select name="city" ${required} ${region?'':'disabled'}>
      ${option(filter?'All cities':'Select city','',city)}
      ${citiesIn(region).map(c=>option(c,c,city)).join('')}
      <option value="__other" ${custom?'selected':''}>Other city or town</option>
    </select></label>
    <label class="field" ${custom?'':'hidden'}><span>City or town name</span>
      <input name="customCity" value="${custom?esc(city):''}" minlength="2" maxlength="60" ${custom?'required':'disabled'}></label>
    <div class="area-search"><label class="field">Area or PIN code
    <input name="area" ${required} ${region&&city?'':'disabled'} maxlength="60" placeholder="Area name or 6-digit PIN" autocomplete="off"
      value="${esc(q.area)}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="area-list" aria-describedby="geo-status"></label>
    <div id="area-list" role="listbox" aria-label="Matching areas" hidden></div></div>
    <p id="geo-status" class="muted small" role="status">${filter?'':q.latitude!=null?'Saved location in use.':'Choose a state and city, then start typing your area.'}</p>
    ${filter?'':geoControls(q)}`
}
function geoControls(m){
  return `<input type="hidden" name="latitude" value="${m.latitude??''}">
    <input type="hidden" name="longitude" value="${m.longitude??''}">

    <div class="row wrap">${btn('Use my location','locate','','','pin')}${btn('Clear location','clear-location','ghost')}</div>
    <p class="muted small">Your area is public. Others see distance ranges. Postal locations are approximate. Data from <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> and © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.</p>`
}
function areaFields(m,city){
  return `<h2>Where would you like to live?</h2><div class="form-grid">${locationFields({...m,city,region:m.pref?.region})}</div>`
}
function readLocation(data){
  if(data.city==='__other')data.city=data.customCity.trim()
  delete data.customCity
  data.city=data.city||''
  data.area=data.area||''
  return data
}
function bindAreas(form=document.getElementById('enroll')){
  if(!form||!form.elements.region||form.dataset.bound)return
  form.dataset.bound='1'
  const {area,city,region,customCity}=form.elements
  const latitude=form.elements.latitude||{value:''},longitude=form.elements.longitude||{value:''}
  const currentCity=()=>city.value==='__other'?customCity.value.trim():city.value
  const status=form.querySelector('#geo-status'),list=form.querySelector('#area-list')
  const gps=form.querySelector('[data-act=locate]')||{}
  let rows=[],active=-1,revision=0,cacheKey,postal
  const close=()=>{
    list.hidden=true
    area.setAttribute('aria-expanded','false')
    area.removeAttribute('aria-activedescendant')
    active=-1
  }
  function choose(row){
    area.value=row[0]
    if(form.id==='refine'){status.textContent='';close();return}
    latitude.value=row[1]
    longitude.value=row[2]
    gps.disabled=false
    status.textContent=row[1]==null?'Area saved without distance. Use GPS to enable it.':'Using an approximate location for '+row[0]+', '+currentCity()+'.'
    close()
  }
  async function search(){
    const query=normalizeArea(area.value)
    const ticket=++revision
    close()
    if(!query)return
    try{
      areaCatalog??=fetch('/assets/areas.json').then(r=>r.json())
      const pin=/^\d{6}$/.test(query)?query:''
      const key=new URLSearchParams({region:region.value,city:currentCity(),pin}).toString()
      if(key!==cacheKey){cacheKey=key;postal=api('areas?'+key)}
      const [catalog,places]=await Promise.all([areaCatalog,postal])
      const local=Object.keys(catalog).find(k=>citiesIn(region.value).includes(k)&&normalizeArea(k)===normalizeArea(currentCity()))
      const candidates=pin?places:[...(catalog[local]||[]),...places]
      if(ticket!==revision||!form.isConnected)return
      const results=[]
      for(const row of candidates){
        const rank=Math.min(...[row[0],...row[3]].map(label=>{
          const text=normalizeArea(label)
          return text===query?0:text.startsWith(query)?1:text.includes(query)?2:3
        }))
        if(rank<3)results.push({row,rank})
      }
      results.sort((a,b)=>a.rank-b.rank)
      rows=results.slice(0,pin?results.length:7).map(x=>x.row)
      if(!rows.length){
        status.textContent='Try a PIN code or use GPS. You can also save the area without distance matching.'
        return
      }
      if(!pin&&!latitude.value&&results[0].rank===0&&results[1]?.rank!==0&&normalizeArea(results[0].row[0])===query&&results.length===1){
        choose(rows[0])
        return
      }
      if(!latitude.value)status.textContent=form.id==='refine'?'Choose an area or type part of its name.':'Choose an area to enable distance matching.'
      if(document.activeElement!==area)return
      list.innerHTML=rows.map(([name,,,,near],i)=>`<div tabindex="-1" role="option" aria-selected="false" id="area-${i}" data-index="${i}"><strong>${esc(name)}</strong><small>${esc(near||currentCity())}</small></div>`).join('')
      list.hidden=false
      area.setAttribute('aria-expanded','true')
    }catch{
      cacheKey=null
      areaCatalog=null
      status.textContent='Area suggestions are unavailable. Try again or use your current location.'
    }
  }
  function reset(){
    revision++
    gps.disabled=false
    latitude.value=longitude.value=''
    status.textContent=''
    close()
  }
  function update(){
    reset()
    area.value=''
    const other=city.value==='__other'
    customCity.disabled=!other
    customCity.required=other
    customCity.parentElement.hidden=!other
    area.disabled=!currentCity()
    gps.disabled=area.disabled
    if(form.id==='wizard'&&state.draft){
      Object.assign(state.draft,{region:region.value,city:currentCity(),area:'',latitude:null,longitude:null})
    }
  }
  gps.disabled=area.disabled
  region.addEventListener('change',()=>{
    city.replaceChildren(new Option(form.id==='refine'?'All cities':'Select city',''))
    for(const name of citiesIn(region.value))city.add(new Option(name,name))
    city.add(new Option('Other city or town','__other'))
    city.disabled=!region.value
    customCity.value=''
    update()
  })
  city.addEventListener('change',()=>{update();(city.value==='__other'?customCity:area).focus()})
  customCity.addEventListener('input',update)
  area.addEventListener('input',()=>{reset();search()})
  area.addEventListener('focus',()=>{if(!latitude.value)search()})
  area.addEventListener('blur',e=>{
    if(!list.contains(e.relatedTarget))close()
  })
  list.addEventListener('mousedown',e=>e.preventDefault())
  list.addEventListener('click',e=>{
    const item=e.target.closest('[data-index]')
    if(item)choose(rows[Number(item.dataset.index)])
  })
  area.addEventListener('keydown',e=>{
    if(list.hidden)return
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Enter'){e.preventDefault();choose(rows[Math.max(0,active)]);return}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    active=(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
    Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)))
    area.setAttribute('aria-activedescendant','area-'+active)
    list.children[active].scrollIntoView({block:'nearest'})
  })
  form.addEventListener('click',e=>{
    if(e.target.closest('[data-act=locate],[data-act=clear-location]')){revision++;close()}
  })
}
