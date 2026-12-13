 function callout([key,{label,marker:[x,y,bx,by]}]){
  const side=Math.sign(bx-x), w=label.length*19+36
  const end=bx-side*(w/2), elbow=end-side*23
  return `<g data-part="${key}" class="callout" transform="translate(${bx} ${by})">
   <path class="leader" d="M${x-bx} ${y-by}L${elbow-bx} 0H${end-bx}"/>
   <g transform="translate(${x-bx} ${y-by})"><circle class="halo" r="13"/><circle class="spot" r="6"/></g>
   <rect x="${-w/2}" y="-20" width="${w}" height="40" rx="20"/>
   <text y="6" text-anchor="middle">${label}</text>
  </g>`
 }
const drawing=$('#drawing'),labels=$('#labels'),query=$('#chemical')
let species,selected,hoverTimer,comparing=false,pair=[]
const lastSpecies={crustacean:'crab',cephalopod:'squid'}
const byCategory=id=>catalogue[id].category==='甲壳类'?'crustacean':'cephalopod'
function resultParts(){
 const term=query.value.trim().toLowerCase()
 if(!term)return []
 const key=({chitin:'几丁质','甲壳素':'几丁质',taurine:'牛磺酸','二十二碳六烯酸':'dha','二十碳五烯酸':'epa',collagen:'胶原蛋白',glycine:'甘氨酸'})[term]||term
 return entries.filter(p=>p.chemicals.toLowerCase().includes(key))
}
function paint(){
 const hits=resultParts()
 const searching=!!query.value.trim()
 for(const g of drawing.querySelectorAll('[data-part]')){
  const p=species.parts[g.dataset.part]
  const on=comparing?pair.includes(p):searching?hits.includes(p):selected===p
  g.classList.toggle('chosen',on)
  g.classList.toggle('second',comparing&&pair[1]===p)
  g.classList.toggle('faded',searching&&!hits.includes(p)&&!on)
  if(g.hasAttribute('role'))g.setAttribute('aria-pressed',String(on))
 }
}
function search(){
 const results=$('#match-list')
 results.replaceChildren()
 results.hidden=!query.value.trim()
 if(!results.hidden){
  const hits=resultParts()
  results.textContent=hits.length?'示例记录 '+hits.length+' 处':'暂无匹配。试试牛磺酸、DHA 或几丁质。'
  for(const p of hits){
   button(results,p.species+' · '+p.label,()=>{
    explore(catalogue[p.id.split('-')[0]],p)
    if(comparing)pick(p)
   }).classList.toggle('here',p===selected)
  }
  button(results,'清除',()=>{query.value='';search()}).className='clear'
  const first=hits.find(p=>p.species===species.name)
  if(first&&!hits.includes(selected)&&!comparing)selectPart(first)
 }
 paint()
}
query.oninput=()=>{if(activeLayer)applyLayer(0);search()}
query.onkeydown=e=>{if(e.key==='Enter')$('#match-list button:not(.clear)')?.click()}
function selectPart(part){
 clearTimeout(hoverTimer)
 selected=part
 context.choose(part)
 layerInfo(part)
 paint()
 $('#part-name').textContent=part.name
 $('#english').textContent=part.english
 $('#description').textContent=part.note
 const chemicals=$('#chemicals')
 chemicals.replaceChildren()
 for(const c of part.list){
  const b=button(chemicals,c,()=>{context.set(part,c,context.method);compound(c)})
  b.title='查看'+c+'详情及分布部位'
 }
 chemicals.append('等')
 const list=$('#suggestions')
 list.replaceChildren()
 for(const q of questions(part,levelIndex())){
  const item=button(list,q,()=>draft(q))
  item.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>')
 }
 const actions=$('#part-actions')
 actions.replaceChildren()
 button(actions,'关系图谱',()=>networkPage(part)).className='pill'
 button(actions,'相关文献',()=>evidence(topic(part.title))).className='pill'
 button(actions,'加工模拟',()=>processPage(part)).className='pill'
 Lab.attach(actions,()=>({kind:'部位',title:part.title,text:part.note+'\n代表性成分　'+part.chemicals+'等。仅为示例，未列出不代表不含。',part:part.id,chemical:context.chemical,refs:[topic(part.title)]}))
 if(resourceFor(part))button(actions,'开发利用',()=>resourcePage(resourceFor(part),part)).className='pill'
}
function explore(s,target){
 clearTimeout(hoverTimer)
 const cat=byCategory(s.id)
 lastSpecies[cat]=s.id
 switchPage(cat)
 species=s
 $('#category').textContent=s.category+' · 部位图谱'
 $('#species').textContent=s.name
 $('#latin').textContent=s.latin
 $('#species-list').replaceChildren()
 for(const option of Object.values(catalogue).filter(x=>x.category===s.category)){
  button($('#species-list'),option.name,()=>explore(option)).setAttribute('aria-pressed',String(s===option))
 }
 drawing.innerHTML=`<svg class="plate" viewBox="0 0 760 620" role="group" aria-label="${s.name}部位图">
   ${specimenArt.defs}
   <g class="scale" aria-hidden="true"><circle cx="380" cy="310" r="280"/><circle cx="380" cy="310" r="247" stroke-dasharray="2 7"/>
    <path d="M380 21v18m0 542v18M91 310h18m542 0h18"/>
   </g>
   <g class="animal">${s.draw()}</g>
   <g class="annotations" aria-hidden="true">${Object.entries(s.parts).map(callout).join('')}</g>
  </svg>`
 for(const g of drawing.querySelectorAll('[data-part]')){
  const p=s.parts[g.dataset.part]
  const activate=()=>{
   clearTimeout(hoverTimer)
   if(comparing)return pick(p)
   if(query.value&&!resultParts().includes(p)){query.value='';search()}
   selectPart(p)
  }
  if(g.closest('.animal')){
   g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',p.label)
   g.onfocus=()=>{if(!comparing&&!query.value)selectPart(p)}
   g.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
     e.preventDefault();activate()
     if(!comparing)$('#suggestions button').focus()
    }
   }
  }
  g.onpointerenter=e=>{
   if(comparing||e.pointerType==='touch'||query.value&&!resultParts().includes(p))return
   clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>selectPart(p),110)
  }
  g.onpointerleave=()=>clearTimeout(hoverTimer)
  g.onclick=activate
 }
 selectPart(target||(context.p?.species===s.name?context.p:Object.values(s.parts)[0]))
 applyLayer(activeLayer)
 search()
 renderComparison()
 window.scrollTo(0,0)
}
function pick(p){
 if(pair.includes(p))pair=pair.filter(v=>v!==p)
 else pair=[...pair.slice(0,1),p]
 paint()
 renderComparison()
}
function saveCSV(rows,filename='部位对比_示例.csv'){
 const csv=rows.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 link.download=filename;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function renderComparison(){
 const div=$('#comparison')
 div.hidden=!comparing
 $('.readout').hidden=comparing
 $('#compare').setAttribute('aria-pressed',String(comparing))
 $('#compare').textContent=comparing?'退出对比':'对比模式'
 $('figcaption span').textContent=comparing?'点击两个部位，可切换物种继续选择':'悬停或点击部位，查看代表性成分'
 if(!comparing)return
 div.innerHTML='<h3>部位对比　'+pair.length+' / 2</h3>'
 for(const p of pair)button(div,p.title+'　×',()=>pick(p)).className='selection'
 if(pair.length<2){
  div.insertAdjacentHTML('beforeend','<p>'+(pair.length?'再选一个部位。切换侧栏分类时，第一项会保留。':'点选图形或文字标注。试试比较河蟹的肝胰腺和卵巢。')+'</p>')
  return
 }
 const [a,b]=pair
 const data=[['部位',...pair.map(p=>p.label)],['组织说明',...pair.map(p=>p.note)],['成分示例',a.chemicals,b.chemicals],['关注指标',a.focus,b.focus],['利用方向',...pair.map(p=>resourceFor(p)?.use||'食用品质研究')]]
 const common=a.list.filter(c=>b.list.includes(c))
 div.insertAdjacentHTML('beforeend','<table>'+data.map(([k,x,y])=>'<tr><th>'+k+'</th><td>'+x+'</td><td>'+y+'</td></tr>').join('')+'</table><p>'+(common.length?'共同列出的成分有'+common.join('、'):'两份示例列表中没有相同条目')+'。仅比较示例条目，未列出不代表不含。</p>')
 const actions=document.createElement('div');actions.className='tools';div.append(actions)
 button(actions,'深入分析',()=>draft('请比较'+a.title+'与'+b.title+'的组成和利用价值，说明取样条件及数据可比性。')).className='pill'
 button(actions,'查看依据',()=>{
  const body=panel('对比参考文献')
  for(const p of pair){
   const i=topic(p.title)
   button(body,p.title+'　'+papers[i].title+' ↗',()=>evidence(i)).className='paper-link'
  }
  body.insertAdjacentHTML('beforeend','<p>以上为主题相关研究，未对这两个样品进行配对测定。</p>')
 }).className='pill'
 button(actions,'导出对比表',()=>saveCSV([['物种',a.species,b.species],...data,['参考 DOI',...pair.map(p=>papers[topic(p.title)].doi)]])).className='pill'
}
$('#compare').onclick=()=>{
 clearTimeout(hoverTimer)
 comparing=!comparing;pair=[];applyLayer(0)
 query.value='';search();renderComparison()
}
labels.onclick=()=>{
 const hidden=drawing.classList.toggle('unlabelled')
 labels.setAttribute('aria-pressed',String(!hidden))
 $('#labels span').textContent=hidden?'显示标注':'隐藏标注'
}
function syncLevel(){
 $('#atlas-mode').textContent=selectedLevel.value+'  ⌄'
 if(selected&&!$('#atlas').hidden)selectPart(selected)
}
$('#atlas-mode').onclick=()=>{
 const body=panel('思考强度')
 levels.forEach(level=>{
  const b=button(body,level.value+(selectedLevel===level?'　✓':''),()=>{level.click();$('#drawer').close()})
  b.className='paper-link'
  b.insertAdjacentHTML('beforeend','<small>'+level.querySelector('small').textContent+'</small>')
 })
}
document.addEventListener('levelchange',syncLevel)
syncLevel()
for(const cat of Object.keys(lastSpecies))$('#'+cat).onclick=()=>{
 if($('#atlas').hidden){query.value='';pair=[];comparing=false}
 explore(context.p&&byCategory(owner(context.p).id)===cat&&$('#atlas').hidden?owner(context.p):catalogue[lastSpecies[cat]])
}
