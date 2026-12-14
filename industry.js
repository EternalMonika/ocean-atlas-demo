
// Processing illustration. The split and playback affect only the visual comparison.
function makeScene(){
 const holder=$('#mini')
 holder.insertAdjacentHTML('beforebegin',`<div class="visual-top"><span>变化示意</span><div class="tools"><button class="pill" id="whole">整体</button><button class="pill" id="micro">组织</button></div></div>`)
 holder.insertAdjacentHTML('afterend',`<div class="split-tools"><label>加工前<input id="split" aria-label="加工前后分割位置" type="range" min="0" max="100" value="49">加工后</label>
 <button class="more" id="play-cut">▶ 演示</button></div><div id="visual-notes"></div>`)
 holder.classList.add('cutaway')
 const split=$('#split'),play=$('#play-cut')
 let micro=false,frame=0,latest,rendered
 function cut(){holder.style.setProperty('--split',split.value+'%')}
 function stop(){cancelAnimationFrame(frame);frame=0;play.textContent='▶ 演示'}
 split.oninput=()=>{stop();cut()}
 play.onclick=()=>{
  if(frame)return stop()
  const start=performance.now()
  function animate(now){
   if(!play.isConnected)return
   const f=Math.min(1,(now-start)/3700)
   split.value=50+48*Math.cos(f*Math.PI*1.5);cut()
   if(f<1)frame=requestAnimationFrame(animate)
   else stop()
  }
  play.textContent='Ⅱ 暂停';frame=requestAnimationFrame(animate)
 }
 holder.onpointerdown=e=>{holder.setPointerCapture(e.pointerId);slide(e)}
 holder.onpointermove=e=>{if(holder.hasPointerCapture(e.pointerId))slide(e)}
 function slide(e){
  const box=holder.getBoundingClientRect()
  split.value=100*(e.clientX-box.left)/box.width;split.oninput()
 }
 function tissue(k){
  let fibers='',water=''
  for(let i=0;i<8;i++){
   const y=62+42*i+k*(i-3)*6
   const off=Math.sin(i*17)*16+k*12
   const color=i%2?'#83bad9':'#5c9cca'
   fibers+=`<path d="M43 ${y}Q168 ${y+off} 260 ${y}T480 ${y+6}" stroke="${k?i%2?'#edb592':'#e99a74':color}" stroke-width="${32-13*k}"/>
    <path d="M43 ${y-6}Q168 ${y-6+off} 260 ${y-6}T480 ${y}" stroke="#ffffff85" stroke-width="4"/>`
  }
  for(let i=0;i<27;i++){
   const x=60+i*79%420,y=40+i%9*42
   water+=`<circle cx="${x}" cy="${y}" r="${3+i%5}" fill="#099edc" stroke="white" stroke-width="2" opacity="${1-k*(i%3?1:.36)}"/>`
  }
  return `<svg viewBox="0 0 520 420" class="plate"><g transform="translate(260 210) scale(${1-.2*k} 1) translate(-260 -210)">${fibers}</g>${water}</svg>`
 }
 function update(p,value,heat,time,cold,days){
  latest=[p,value,heat,time,cold,days]
  const k=Math.min(1,(value[0]+value[1])/130)
  const warm=heat*time/7200
  const s=owner(p)
  // The selected region is shown in both views. Reuse SVG definitions only once.
  const animal=changed=>`<svg viewBox="0 0 760 620" class="plate">${changed?'':specimenArt.defs}<g transform="translate(380 310) scale(${changed?1-.13*k:1} ${changed?1-.06*k:1}) translate(-380 -310)">${s.draw()}</g></svg>`
  if(micro||rendered!==p)holder.innerHTML=`<div class="slice-before">${micro?tissue(0):animal(false)}</div><div class="slice-after">${micro?tissue(k):animal(true)}</div><i></i>`
  rendered=micro?null:p
  if(!micro){
   holder.querySelector('.slice-after svg>g').setAttribute('transform','translate(380 310) scale('+(1-.13*k)+' '+(1-.06*k)+') translate(-380 -310)')
   holder.querySelectorAll('[data-part="'+p.key+'"]').forEach(g=>g.classList.add('chosen'))
   holder.querySelector('.slice-after').style.filter=`sepia(${k*.8}) hue-rotate(${-24*k}deg) saturate(${1+warm*1.5})`
   holder.querySelectorAll('.slice-after .chosen .tissue').forEach(el=>{
    el.style.fill=`hsl(${203-182*Math.min(1,k*1.7+warm)} 82% ${60+10*k}%)`
   })
  }
  $('#visual-notes').textContent=micro?'组织示意 · 条带表示结构，蓝点表示水分。仅展示疏密与收缩变化。':'整体示意 · 拖动分割线查看色泽与轮廓变化。'
  $('#whole').setAttribute('aria-pressed',String(!micro));$('#micro').setAttribute('aria-pressed',String(micro))
  cut()
 }
 $('#whole').onclick=()=>{micro=false;update(...latest)}
 $('#micro').onclick=()=>{micro=true;update(...latest)}
 return {update,snapshot:()=>({micro,split:split.value})}
}
function resourceTabs(r,p,calc){
 const el=$('#resource-list')
 el.insertAdjacentHTML('beforebegin','<div class="tools" id="reuse-tabs"></div>')
 const bar=$('#reuse-tabs')
 for(const [name,on,fn] of [['开发资料',!calc,()=>resourcePage(r,p)],['经济测算',calc,()=>economicsPage(r,p)]])
  Lab.action(bar,name,fn).setAttribute('aria-pressed',String(on))
}
// Synthetic prices and yields, intentionally separate from the research index.
const routes=[
 [['壳聚糖基材料',19,95,'分离、干燥'],['矿物填料',32,18,'粉碎、干燥'],['壳粉原料',71,9,'粉碎、筛分']],
 [['调味基料',32,62,'分离、浓缩'],['色素粗提物',4,390,'分离、浓缩'],['蛋白原料',46,27,'分离、干燥']],
 [['包装膜原料',24,81,'分离、干燥'],['壳粉原料',65,12,'粉碎、筛分'],['色素粗提物',3,410,'分离、浓缩']],
 [['色素粗提物',25,120,'分离、浓缩'],['墨汁干粉',58,41,'浓缩、干燥'],['复合材料原料',40,46,'分离、干燥']],
 [['油脂原料',22,66,'分离、过滤'],['蛋白原料',33,38,'分离、干燥'],['浓缩基料',54,23,'分离、浓缩']],
 [['多孔骨架材料',45,36,'切割、筛分'],['矿物填料',68,13,'粉碎、干燥'],['结构研究样品',26,58,'切割、干燥']]
]
const machines=['分离','浓缩','干燥','粉碎','筛分','过滤','切割']
const costFields=[
 ['qty','每日湿料（kg）',500,1,1e6],['water','含水率（%）',65,0,100],['buy','原料单价（元/kg）',.8,0,1e5],
 ['yield','干基回收率（%）',0,0,100],['price','干品售价（元/kg）',0,0,1e6],['power','能耗（元/天）',320,0,1e7],
 ['labor','人工（元/天）',480,0,1e7],['other','其他（元/天）',160,0,1e7]]
function economicsPage(r,p,stored={}){
 const {action,attach}=Lab,raw=resources.indexOf(r),list=routes[raw]
 let branch=stored.branch??0
 const settings=stored.settings?structuredClone(stored.settings):list.map(([name,rate,price])=>({yield:rate,price}))
 const vals={...Object.fromEntries(costFields.map(([key,,n])=>[key,n])),...stored.vals}
 const gear=new Set(stored.gear||['分离','干燥'])
 context.choose(p);Lab.page('resources','副产物开发利用','产业应用')
 studio.insertAdjacentHTML('beforeend',`<div id="resource-list"></div>
 <p class="muted">回收率、单价和成本均为可编辑的假设值。测算按干品口径，未计入未填列的税费、折旧等项目。</p>
 <div class="design-layout money-layout"><section class="sample lab-form"><h3>原料及成本</h3>
 <label>目标产品<select id="branch">${options(list.map(v=>v[0]))}</select></label>
 <div class="fields">${costFields.map(([id,title,,min,max])=>`<label>${title}<input type="number" id="cost-${id}" min="${min}" max="${max}" step="any"></label>`).join('')}</div>
 <div class="muted">当前设备 · 可多选</div><div class="tools" id="equipment"></div>
 <button class="more" id="reset-cost">恢复示例值</button></section><section class="sample" id="profit" aria-live="polite"></section></div>`)
 resourceTabs(r,p,true)
 for(const v of resources)action($('#resource-list'),v.name,()=>economicsPage(v,context.part(v.id)),'').setAttribute('aria-pressed',String(v===r))
 for(const name of machines){
  const b=action($('#equipment'),name,()=>{gear.has(name)?gear.delete(name):gear.add(name);b.setAttribute('aria-pressed',String(gear.has(name)));render()})
  b.setAttribute('aria-pressed',String(gear.has(name)))
 }
 function select(i){
  branch=i;$('#branch').selectedIndex=i
  for(const [id] of costFields){
   const el=$('#cost-'+id)
   el.value=settings[i][id]??vals[id];el.oninput=render
  }
  render()
 }
 $('#branch').onchange=e=>select(e.target.selectedIndex)
 $('#reset-cost').onclick=()=>economicsPage(r,p)
 const format=n=>Number.isFinite(n)?n.toLocaleString('zh-CN',{maximumFractionDigits:2}):'—'
 function render(){
  const div=$('#profit')
  for(const [id,title] of costFields){
   const el=$('#cost-'+id)
   if(!el.value||!el.validity.valid){
    div.innerHTML=`<div class="insight" role="alert">${title}须在 ${el.min} 至 ${el.max} 之间。</div>`;return
   }
   if(['yield','price'].includes(id))settings[branch][id]=+el.value
   else vals[id]=+el.value
  }
  const {qty,water,buy,power,labor,other}=vals
  const cost=[qty*buy,power,labor,other],total=cost.reduce((a,b)=>a+b,0)
  const dry=qty*(1-water/100),colors=['#137fda','#1db6b0','#f3ae54','#9080da']
  const calc=(i,m=1)=>{
   const mass=dry*settings[i].yield/100,revenue=mass*settings[i].price*m
   const missing=list[i][3].split('、').filter(v=>!gear.has(v)).join('、')
   return {mass,revenue,profit:revenue-total,gap:missing||'清单已覆盖'}
  }
  const {mass,revenue,profit}=calc(branch)
  const lines=list.map(([name],i)=>{const v=calc(i);return [name,settings[i].yield+'%',format(v.mass),format(settings[i].price),format(v.profit),v.gap]})
  const header=['候选路线','回收率','干品 kg','售价 元/kg','日结余 元','待补设备']
  const sensitivity=[.8,1,1.2].map(m=>[m===1?'当前售价':m<1?'售价 −20%':'售价 +20%',format(calc(branch,m).profit)+' 元'])
  let cursor=0
  const pie=cost.map((c,i)=>{const start=cursor;cursor+=100*c/(total||1);return colors[i]+' '+start+'% '+cursor+'%'}).join(',')
  const breakeven=mass?format(total/mass)+' 元/kg':'无产出，无法计算'
  div.innerHTML=`<div class="kicker">${r.name}　/　${list[branch][0]}</div><h3>每日收支测算</h3>
   <div class="stat-strip"><div>收入（元）<b>${format(revenue)}</b></div><div>成本（元）<b>${format(total)}</b></div><div>结余（元）<b class="${profit<0?'below-zero':''}">${format(profit)}</b></div></div>
   <div class="cost-body"><div class="cost-pie" style="background:${total?'conic-gradient('+pie+')':'#e4edf7'}"><b>成本构成</b></div><div>${cost.map((n,i)=>`<div class="cost-line" style="--dot:${colors[i]}">${['湿料','能耗','人工','其他'][i]}<b>${format(n)} 元</b></div>`).join('')}</div></div>
   <p class="muted">干物质 ${format(dry)} kg → 干品 ${format(mass)} kg　·　湿料利用率 ${format(mass/qty*100)}%<br>收支平衡售价　${breakeven}</p>
   <h4>开发路线对比</h4><div class="grid-scroll"><table class="lab-table" id="cost-table"><thead><tr>${header.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${lines.map((line,i)=>`<tr class="${i===branch?'active-cost':''}">${line.map((x,j)=>j?'<td>'+x+'</td>':'<td><button class="more">'+x+'</button></td>').join('')}</tr>`).join('')}</tbody></table></div>
   <h4>售价敏感性 · 每日结余</h4><div class="steps sensitivity">${sensitivity.map(([label,value])=>'<span>'+label+'<b>'+value+'</b></span>').join('')}</div>
   <details><summary>计算口径与限制</summary><p class="muted">干品产量 = 湿料量 × (1 − 含水率) × 干基回收率。日结余 = 干品收入 − 四项成本。收支平衡售价 = 日成本 ÷ 干品产量。点击路线可分别修改售价与回收率，其余成本共享。设备仅比较名称，未计新增投资。</p></details><div class="tools" id="cost-actions"></div>`
  div.querySelectorAll('#cost-table button').forEach((b,i)=>b.onclick=()=>select(i))
  const text=['假设测算，未核实实际产率、报价和新增投资。',...costFields.map(([id,title])=>title+'　'+$('#cost-'+id).value),'现有设备　'+([...gear].join('、')||'未选'),
   '干品产量 '+format(mass)+' kg，日成本 '+format(total)+' 元，日收入 '+format(revenue)+' 元，结余 '+format(profit)+' 元。','平衡售价　'+breakeven,
   ...[header,...lines,...sensitivity].map(row=>row.join('　'))].join('\n')
  attach($('#cost-actions'),()=>({kind:'测算',part:p.id,title:r.name+' · '+list[branch][0],text,state:structuredClone({raw,branch,settings,vals,gear:[...gear]})}))
  action($('#cost-actions'),'导出 Excel',()=>LabFiles.xlsx('副产物经济测算',[header,...list.map(([name],i)=>[name,settings[i].yield+'%',calc(i).mass,settings[i].price,calc(i).profit,calc(i).gap]),[],
    ['原料',r.name,'目标产品',list[branch][0]],['现有设备',[...gear].join('、')],['平衡售价',breakeven],
    ...sensitivity,...costFields.map(([id,title])=>[title,+$('#cost-'+id).value]),['假设参数，仅供演示']]))
 }
 select(branch)
}

const issueGroups=[
 ['外观',[
  ['局部黑变','原料外观与处理差异','同批原料接收时是否已有深色斑点？按部位对照照片。','色差、斑点面积占比'],
  ['色泽异常','原料差异或受热不均','对比相同光源下原料与成品的截面颜色，核对批次记录。','色差、样品厚度'],
  ['表面白斑','表面失水或冰层差异','比较白斑分布与包装接触位置，记录解冻前后的外观。','表面水分、失重率']]],
 ['质构',[
  ['口感过硬','受热历程或失水差异','比较相同厚度和部位样品的处理记录，区分整体失水和局部收缩。','硬度、蒸煮损失'],
  ['组织松散','取样部位与冻融条件差异','核对切片方向和解冻记录，比较完整样品与破碎样品。','剪切力、持水性'],
  ['弹性下降','原料状态或工艺波动','统一样品形状与测定条件，排查仪器设置及取样差异。','弹性、回复性']]],
 ['风味',[
  ['腥味突出','原料本底或贮藏变化','核对原料来源、部位和批次，比较已有的挥发性成分记录。','挥发性成分谱、感官记录'],
  ['氧化异味','包装差异或脂质变化','核对包装和贮藏记录，比较同批对照与异常样品的既有检测结果。','过氧化值、脂质氧化指标'],
  ['苦味异常','配料或呈味组成差异','核对调味品批次和投料记录，检查配料替换情况。','配方比例、游离氨基酸']]],
 ['贮藏',[
  ['解冻失水','温度波动或原料状态差异','按批次核对净重、冰衣和沥水口径，再比较冷链记录。','解冻损失、持水性'],
  ['表面干耗','包装阻隔或密封差异','核对包装规格、破损记录及贮藏时长，比较失重数据。','质量变化、水分含量'],
  ['结霜明显','温度波动或包装内水分迁移','核对温度记录缺口和包装完整性，定位结霜首次出现的环节。','霜层分布、温度记录']]]
]
function qualityPage(seed={}){
 const {esc,action,attach}=Lab
 let p=context.part(seed.sample)||context.p||catalogue.shrimp.parts.abdomen
 context.choose(p)
 const issues=issueGroups.flatMap(g=>g[1])
 const st={shape:seed.stage==='加热后'?'熟制品':'鲜冻原料',issue:seed.stage==='加热后'?3:9,stage:'解冻后',pack:'袋装',storage:'冻藏',trace:'尚未核对',lot:'未核对',notes:'',...seed}
 let step=seed.complete?2:seed.step??0
 Lab.page('quality','品质问题排查','产业应用')
 studio.insertAdjacentHTML('beforeend',`<div class="tools" id="quality-steps"></div>
 <div class="design-layout quality-grid"><section class="sample"><h3>排查对象</h3><div class="fields" id="samples"></div>
 <div class="sample-art"></div><div id="case-notes"></div></section>
 <section class="sample lab-form" id="case-page"></section></div>
 <p class="muted">按所选条件生成待验证假设，不判断食品能否食用或产品是否合格。</p>`)
 sampleForm($('#samples'),p,v=>{p=v;context.choose(v);step=0;draw()})
 const controls=[
  ['shape','产品形态','鲜冻原料|熟制品|调理品|干制品|其他'],
  ['stage','首次发现','原料接收|加热后|贮藏后|解冻后|包装后'],
  ['storage','贮藏方式','冻藏|冷藏|常温|未知'],
  ['pack','包装形式','袋装|真空包装|盒装|散装|未知'],
  ['trace','温度记录','尚未核对|有波动|记录缺失|记录平稳'],
  ['lot','同批对照','未核对|同批均有|个别样品|无对照']]
 function draw(){
  const nav=$('#quality-steps'),area=$('#case-page'),issue=issues[st.issue]
  area.caseData=()=>({...st,sample:p.id,step,complete:step===2})
  nav.replaceChildren()
  ;['选择现象','补充记录','查看清单'].forEach((name,i)=>{
   const b=action(nav,(i+1)+'　'+name,()=>{step=i;draw()})
   b.disabled=i>step;b.setAttribute('aria-pressed',String(step===i))
  })
  const art=$('.sample-art')
  art.innerHTML='<svg class="plate" viewBox="0 0 760 620">'+specimenArt.defs+owner(p).draw()+'</svg>'
  art.querySelector('[data-part="'+p.key+'"]').classList.add('chosen')
  const info=$('#case-notes')
  info.innerHTML=`<div class="insight"><b>${p.species} · ${p.label}</b><div>${issue[0]}${step?'　/　'+esc(st.stage):''}</div>${step===2?esc(st.storage+' · '+st.pack+' · '+st.trace):p.note}</div>`
  const advance=i=>{step=i;draw();if(innerWidth<780)area.scrollIntoView({block:'start'})}
  if(step===0){
   area.innerHTML='<h3>观察到了什么？</h3>'
   issueGroups.forEach(([name,items])=>{
    area.insertAdjacentHTML('beforeend','<h4>'+name+'</h4><div class="case-group"></div>')
    items.forEach(item=>{
     const b=action(area.lastChild,item[0],()=>{st.issue=issues.indexOf(item);if(!seed.stage)st.stage=st.issue===3?'加热后':st.issue>=10?'贮藏后':st.issue===9?'解冻后':'原料接收';draw()})
     b.setAttribute('aria-pressed',String(item===issue))
    })
   })
   action(area,'下一步 · 补充记录',()=>advance(1),'primary advance')
  }else if(step===1){
   area.innerHTML='<h3>补充加工与批次记录</h3><div class="fields"></div>'
   for(const [key,label,values] of controls){
    const el=document.createElement('label')
    el.innerHTML=label+'<select id="case-'+key+'">'+options(values.split('|'))+'</select>'
    area.lastChild.append(el);el.lastChild.value=st[key]
    el.lastChild.onchange=e=>{st[key]=e.target.value;info.querySelector('.insight div').textContent=issue[0]+'　/　'+st.stage}
   }
   area.insertAdjacentHTML('beforeend','<label>已有检测结果或其他观察（选填）<textarea id="case-text" rows="4" maxlength="800" placeholder="例如，解冻后净重变化、包装状态或批次差异"></textarea></label><div class="tools advance"></div>')
   $('#case-text').value=st.notes;$('#case-text').oninput=e=>st.notes=e.target.value
   action(area.lastChild,'上一步',()=>advance(0))
   action(area.lastChild,'生成排查清单',()=>advance(2),'primary')
  }else{
   const details=controls.map(([key,label])=>label+'　'+st[key]).join('，')
   const chain=st.trace==='有波动'?'根据温度波动时间核对出入库与运输记录，筛出同时段的其他批次。':st.trace==='记录平稳'?'核对记录点能否代表样品实际温度，再检查原料及工艺条件。':'补齐'+st.storage+'期间的温度与交接记录。不能把缺失记录当作温度稳定。'
   const lot=st.lot==='个别样品'?'对照异常样品的包装位置、外观和净重，核查'+st.pack+'的完整性。':st.lot==='同批均有'?'先核查本批共用的原料、配方与工艺变更，再与相邻批次比较。':'查找同物种、同部位和相同加工条件下的可比样品与历史数据。'
   const checks=[['可能因素 · '+issue[1],issue[2]],['温度记录',chain],['批次与包装',lot],['建议核查的指标',issue[3]+'。统一样品部位、检测方法和计量口径。']]
   if(st.trace==='有波动')checks.unshift(checks.splice(1,1)[0])
   const refs=recommend(p,p.title+issue[0]).slice(0,2)
   area.innerHTML=`<div class="kicker">核查建议 · 尚未验证</div><h3>${issue[0]}排查清单</h3><p class="muted">${esc(details)}</p>
   ${checks.map(([a,b],i)=>`<div class="check-line"><i>${i+1}</i><div><b>${esc(a)}</b><p>${esc(b)}</p></div></div>`).join('')}
   <details><summary>背景研究 · 需核对适用范围</summary></details><div class="tools" id="case-actions"></div>`
   for(const i of refs)action(area.querySelector('details'),papers[i].title+' ↗',()=>evidence(i,false,p),'more')
   const tools=$('#case-actions')
   action(tools,'修改记录',()=>advance(1))
   attach(tools,()=>({kind:'排查',title:p.title+' · '+issue[0],part:p.id,refs,state:{...st,sample:p.id,complete:true},text:[details,'观察记录　'+(st.notes||'未填写'),...checks.map(x=>x.join('　')),'假设有待验证，不能据此判断安全与合规。'].join('\n')}))
   action(tools,'带入问答',()=>draft(p.title+'在'+st.stage+'出现'+issue[0]+'，'+details+'。'+st.notes+' 应核对哪些证据？'),'primary')
  }
 }
 draw()
}
$('#quality').onclick=()=>qualityPage()
