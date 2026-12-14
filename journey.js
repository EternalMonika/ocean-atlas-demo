
// The same native tools power both free exploration and guided examples.
for(const [i,path] of [...document.querySelectorAll('.path')].entries()){
 const icon=$('#'+['design','develop','network'][i]+' svg').cloneNode(true)
 icon.setAttribute('aria-hidden','true')
 path.prepend(icon)
}
if(caseId)startJourney()

function startJourney(){
 const {action,esc}=Lab
 const guide=$('#guide'),home=location.pathname
 const footer=document.createElement('div')
 footer.id='journey-foot'
 $('main').append(footer)
 const cases={
  research:['科研辅助','鱿鱼圈加热时间越长，口感一定越硬吗？','鱿鱼加热与质构研究报告','squid-mantle',2,
   {ask:'提出问题',part:'取样部位',papers:'文献对比',proof:'证据评估',design:'实验设计',analysis:'数据分析',report:'科研报告'}],
  quality:['企业服务','同批鱿鱼加热后口感过硬，先查哪些记录？','鱿鱼品质排查报告','squid-mantle',1,
   {issue:'异常现象',batch:'批次记录',checks:'排查清单',process:'加工模拟',forecast:'品质预测',report:'排查报告'}],
  product:['企业服务','虾头开发调味基料，怎样评估产品方案？','虾头调味基料研发初案','shrimp-head',1,
   {part:'原料部位',resource:'利用价值',develop:'研发初案',formula:'配方核查',cost:'经济测算',report:'研发报告'}],
  knowledge:['专业知识','河蟹的肝胰腺和卵巢有什么区别？','河蟹肝胰腺与卵巢知识卡','crab-liver',0,
   {part:'认识部位',pair:'组织对比',molecule:'分子结构',network:'知识关联',papers:'文献依据',ask:'三档问答',report:'知识卡片'}]
 }
 const [category,question,title,sample,level,labels]=cases[caseId]
 const steps=Object.keys(labels),base=context.part(sample),crab=caseId==='knowledge'
 const initial=()=>({at:0,records:{},visited:[],q:question})
 let data=initial()
 try{const prev=JSON.parse(projectStorage.guide);if(steps[prev.at])data=prev}catch{}
 const records=data.records
 const hint={
  ask:crab?'切换三种视角，比较同一问题的解答。':'可编辑问题，查看科研分析示例，或直接进入取样部位。',
  part:'从已选部位查看名称和成分。可自由浏览，下一步回到案例对象。',
  papers:'查看不同研究的样品与方法。点击证据标记可查看判定理由。',
  proof:'根据取样和处理差异，确定下一步应控制的变量。',
  design:'调整分组与指标，下一步按当前方案生成模拟数据。',
  analysis:'可切换分析方法或导入本地表格，报告会记录当前结果。',
  issue:'选择一个品质现象，接下来核对批次和处理条件。',
  batch:'按案例补充包装、贮藏和温度记录，避免填写敏感信息。',
  checks:'逐项核实可能原因。排查结果不构成安全或放行结论。',
  process:'调节温度和时间，预测页将沿用当前条件。',
  forecast:'设定基准后改变参数。曲线为示意，未经实测标定。',
  resource:'核对调味基料开发方向，留意原料适用性和待验证条件。',
  develop:'调整目标人群和风味，下一步核查候选配料。',
  formula:'确认目标市场及配料表。示例规则不能代替合规审核。',
  cost:'调整得率、单价和能耗，观察每日收支变化。金额均为演示假设。',
  pair:'查看两个组织的共同成分和差异，未列出不代表不含。',
  molecule:'拖动旋转油酸分子。结构示例不代表样品中的含量。',
  network:'沿部位和成分查找联系。图中连线仅作研究线索。',
  report:'仅汇总已查看的内容。可编辑并下载，或主动存入个人项目。'
 }
 let step,rendering=false,away=false
 const save=()=>{projectStorage.guide=JSON.stringify(data)}
 const current=()=>context.part(records.papers?.part)||base
 const refs=()=>records.papers?.refs||(crab?[3,7]:[10,11])
 const custom=(id,name)=>{
  openStudio(id,name,category)
  studio.classList.add('lab-page')
  studio.insertAdjacentHTML('beforeend','<section class="sample walkthrough"></section>')
  return $('.walkthrough')
 }
 function bar(){
  guide.hidden=false
  guide.innerHTML=`<div class="journey-top"><div><small>${category} · 独立案例</small><strong>${question}</strong></div>
   <div class="journey-buttons"><button id="again">重置</button><a href="${home}" id="leave">退出案例</a></div></div>
   <nav id="sequence" aria-label="案例进度"></nav><div class="journey-bottom"><span>${away?'当前正在浏览其他工具，案例进度已保留。':hint[step]}</span><div class="journey-buttons" id="moves"></div></div>`
  steps.forEach((key,i)=>{
   const done=data.visited.includes(key)&&i!==data.at
   const b=button($('#sequence'),'',()=>jump(i))
   b.innerHTML='<i>'+(done?'✓':i+1)+'</i>'+labels[key]
   if(i===data.at)b.setAttribute('aria-current','step')
   if(done)b.className='visited'
  })
  $('#again').onclick=()=>{
   if(!confirm('清除本案例的进度和草稿？已存入个人项目的报告会保留。'))return
   rendering=true
   try{sessionStorage.removeItem(caseKey)}catch{}
   location.reload()
  }
  const moves=$('#moves')
  if(away)button(moves,'回到案例',()=>jump(data.at)).id='next-stage'
  else{
   if(data.at)button(moves,'上一步',()=>jump(data.at-1))
   if(step!=='report')button(moves,labels[steps[data.at+1]]+' →',()=>jump(data.at+1)).id='next-stage'
   else if(category==='企业服务'){
    const a=document.createElement('a');a.href='?case='+(caseId==='quality'?'product':'quality')
    a.textContent=caseId==='quality'?'体验副产物研发 →':'体验品质排查 →';moves.append(a)
   }
  }
  footer.replaceChildren()
  if(!away&&step!=='report'){
   const action=button(footer,'下一步 · '+labels[steps[data.at+1]]+' →',()=>jump(data.at+1))
   action.className='primary'
  }
  const active=$('#sequence [aria-current]')
  $('#sequence').scrollLeft=active.offsetLeft-30
 }
 function remember(){
  if(rendering||away||!step)return
  const target={ask:'.walkthrough article',papers:'#comparison-actions',checks:'#case-actions',design:'#scheme-actions',analysis:'#result',process:'#lab-tools',forecast:'#forecast-actions',resource:'#reuse-actions',develop:'#dev-actions',formula:'#review-actions',cost:'#cost-actions'}[step]
  const b=target&&$(target+' .lab-add')
  if(b?.buildRecord){
   const record=b.buildRecord()
   if(JSON.stringify(record)!==JSON.stringify(records[step])){
    if(step==='design')delete records.analysis
    if(step==='ask'&&!crab&&records.ask?.title!==record.title){
     delete records.proof;delete records.design;delete records.analysis
    }
    if(step==='process')delete records.forecast
    if(step==='develop')delete records.formula
    if(step==='papers'){
     delete records.proof
     if(!crab){delete records.design;delete records.analysis}
    }
    if(data.draft&&!data.edited)data.draft=null
    records[step]=record
   }
  }
  if($('#case-page')?.caseData){
   const batch=$('#case-page').caseData()
   if(['issue','batch'].includes(step)&&records.checks&&Object.keys(batch).some(k=>!['step','complete'].includes(k)&&batch[k]!==records.checks.state[k]))delete records.checks
   if(data.batch&&batch.sample!==data.batch.sample){delete records.process;delete records.forecast}
   data.batch=batch
  }
  if(step==='report'&&$('#report-text')){
   data.draft={title:$('#report-title').value,text:$('#report-text').value,refs:data.reportRefs}
  }
  save()
 }
 function record(kind,name,text,ids=[]){
  records[step]={kind,title:name,text,part:base.id,refs:ids}
 }
 function ask(){
  const box=custom(crab?'network':'explore','案例问答')
  box.innerHTML=`<div class="case-ask"><input maxlength="240" aria-label="案例问题"><button class="primary">查看回答</button></div><div id="case-answer"></div>`
  const q=box.querySelector('input');q.value=data.q
  function replyTo(){
   if(!q.value.trim())return q.focus()
   data.q=q.value.trim()
   const item={demo:3,scope:{id:base.id,method:crab?'':'加热'},q:data.q,model:modelName,level:selectedLevel.value,mode:'知识库'}
   $('#case-answer').replaceChildren(answer(item))
  }
  box.querySelector('button').onclick=replyTo
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)replyTo()}
  replyTo()
 }
 function proof(){
  const box=custom('papers','哪些证据适用于当前问题？')
  const p=current()
  const checks=refs().map(i=>{
   const [grade,label,why]=assess(i,p,data.q,'加热')
   box.insertAdjacentHTML('beforeend',`<h3>${esc(papers[i].title)}</h3><span class="grade ${grade}">${label}</span><p>${esc(why)}</p>`)
   action(box,'查看文献 ↗',()=>evidence(i,false,p),'more')
   const [scope,word,explanation]=assess(i,p,'外套膜质构','加热')
   box.insertAdjacentHTML('beforeend',`<div class="insight"><b>仅考察质构研究的匹配程度</b>　<span class="grade ${scope}">${word}</span><p>${esc(explanation)}</p></div>`)
   return papers[i].title+' · '+label+'，质构研究适用性为'+word+'\n'+why
  })
  const note='控制物种、部位、切片厚度和批次，分别考察加热时间和温度。避免把不同研究的数据拼成一条硬度曲线。'
  box.insertAdjacentHTML('beforeend','<div class="insight">'+note+'</div>')
  record('证据',p.title,checks.join('\n')+'\n'+note,refs())
 }
 function molecule(){
  const box=custom('molecules','肝胰腺中的代表性成分')
  const m=conformers['油酸']
  box.innerHTML=`<div class="kicker">油酸 · ${m.name}</div><h3>${formulaHTML(m)}　·　${m.weight} g/mol</h3>
   <canvas id="mol" tabindex="0" aria-label="旋转油酸分子" width="880" height="570"></canvas>
   <div class="tools" id="mol-controls"></div><p>此处仅展示一种计算构象。<a href="https://pubchem.ncbi.nlm.nih.gov/compound/${m.cid}" target="_blank" rel="noopener">PubChem CID ${m.cid} ↗</a></p>`
  drawModel($('#mol'),m,true)
  record('成分','油酸',m.name+' · PubChem CID '+m.cid+'。分子结构无法说明样品含量。')
 }


 function finish(){
  const intro={kind:'案例',title:category,text:data.q+'\n本次为前端演示。文献条目按本地索引匹配，示例数据须用实测结果复核。'}
  const items=[intro,...steps.map(k=>records[k]).filter(Boolean)]
  if(crab){
   const subjects=[base,catalogue.crab.parts.ovary]
   intro.text=data.q+'\n'+subjects.map(v=>v.label+'　'+v.note+' 示例成分有'+v.chemicals+'等。').join('\n')+'\n未列出不代表不含。比较含量时应核实成熟度、取样和计量基准。'
   for(let i=items.length-1;i>0;i--){
    const item=items[i]
    if(['部位','对比'].includes(item.kind)&&!item.refs?.length)items.splice(i,1)
    else if(item.kind==='对比')items[i]={...item,text:item.refs.map(id=>papers[id].title+' · '+assess(id,base,data.q)[1]).join('\n')+'\n请核对原文中的组织分类，不能据此推断两种组织的含量差。'}
   }
  }
  const ids=[...new Set(items.flatMap(x=>x.refs||[]))]
  const draft=data.draft
  Lab.report(items,draft,title)
  data.reportRefs=draft?.refs||ids
  const bar=$('.report-actions')
  $('#save-report').remove()
  bar.lastElementChild.remove()
  const personal=action(bar,'存入个人项目',()=>{
   try{
    const key='wenji.projects.v1'
    const db=JSON.parse(localStorage.getItem(key)||'null')||{projects:[{id:crypto.randomUUID(),name:'我的研究',items:[]}]}
    const g=db.projects.find(p=>p.id===db.selected)||db.projects[0]
    const text=$('#report-text').value.trim(),name=$('#report-title').value.trim()||title
    if(!text)return Lab.notify('请填写正文')
    if(!g.items.some(v=>v.kind==='报告'&&v.title===name&&v.text===text))
     g.items.unshift({kind:'报告',title:name,text,refs:data.reportRefs,time:Date.now(),id:crypto.randomUUID()})
    localStorage.setItem(key,JSON.stringify(db))
    Lab.notify('已存入「'+g.name+'」的我的报告')
   }catch{Lab.notify('未能保存，请下载 Word 或检查浏览器存储空间')}
  },'primary')
  personal.id='personal-save';bar.prepend(personal)
  const note=document.createElement('p');note.className='muted'
  bar.after(note)
  function edited(){
   data.edited=true
   note.textContent='已保留手动编辑的草稿。如上游步骤有变动，可重新汇总。'
  }
  if(data.edited)edited()
  else note.textContent='案例记录仅保留在本标签页。存入个人项目后，可在正常模式的「我的报告」中查看。'
  for(const id of ['#report-title','#report-text'])$(id).addEventListener('input',edited)
  action(bar,'重新汇总',()=>{
   if(data.edited&&!confirm('用当前步骤的记录替换手动修改的草稿？'))return
   data.edited=false;data.draft=null;rendering=true;finish();rendering=false;save()
  })
 }
 function design(){
  context.choose(context.part(records.design?.part)||current())
  designPage(records.design?.state||{question:data.q,process:'加热',metrics:'硬度、弹性、持水性',refs:refs()})
 }
 function draw(){
  context.set(base,'',caseId==='research'||caseId==='quality'?'加热':'')
  if(step==='part'){
   navigatePart(base)
   record('部位',base.title,base.note+'\n代表性成分　'+base.chemicals+'等。')
  }
  if(step==='pair'){
   navigatePart(base)
   comparing=true;pair=[base,catalogue.crab.parts.ovary];renderComparison()
   record('对比','肝胰腺与卵巢',pair.map(p=>p.title+'　'+p.note+'\n成分示例　'+p.chemicals).join('\n')+'\n成分示例不能用于比较实测含量。')
  }
  if(step==='ask')ask()
  if(step==='molecule')molecule()
  if(step==='network'){
   networkPage(base,'油酸')
   record('关联',base.title,'以油酸为线索查看肝胰腺相关研究，需区分共同检出和含量差异。')
  }
  if(step==='papers')comparisonPage(current(),refs())
  if(step==='proof')proof()
  if(step==='design')design()
  if(step==='analysis'){
   context.choose(context.part(records.design?.part)||current())
   if(records.analysis)analysisPage(records.analysis.state)
   else{
    design()
    records.design=$('#scheme-actions .lab-add').buildRecord()
    $('#scheme-actions .primary').click()
   }
  }
  if(['issue','batch','checks'].includes(step)){
   qualityPage({sample,issue:3,stage:'加热后',notes:'示例批次 SQ-01，复热后口感偏硬。',...data.batch,step:['issue','batch','checks'].indexOf(step),complete:step==='checks'})
  }
  if(step==='process'){
   processPage(context.part(data.batch?.sample)||base)
   const s=records.process?.state
   if(s){
    sliders.forEach(([id],i)=>$('#'+id).value=s[i])
    $(s[5]===3?'#cold':'#heat').dispatchEvent(new Event('input',{bubbles:true}))
   }
  }
  if(step==='forecast'){
   const [heat,time,cold,days,,variable]=records.process?.state||[80,15,-18,30,null,1]
   forecastPage(records.forecast?.state||{sample:records.process?.part||sample,heat,time,cold,days,metric:variable===3?1:0,baseline:variable===3?{t:-18,x:30}:{t:80,x:15}})
  }
  if(step==='resource')resourcePage(resources[1],base)
  if(step==='develop')developPage(records.develop?.state||{sample,byproduct:true,form:2,audience:'餐饮渠道',brief:'以虾头调味基料为研究对象，比较风味与分层情况。'})
  if(step==='formula')formulaPage(records.formula?.state||records.develop?.state.recipe||{sample,name:'虾头调味基料风味酱料',type:'复合调味料',raw:'虾头调味基料、水、植物油、食盐'})
  if(step==='cost')economicsPage(resources[1],base,records.cost?.state)
  if(step==='report')finish()
  if(['develop','process','resource','cost','network','papers','design','forecast','issue','batch','checks'].includes(step)){
   // Prevent unrelated samples from being silently combined inside a single case.
   for(const sel of document.querySelectorAll('#studio #sample-species,#studio #sample-part')){
    sel.disabled=true;sel.title='案例固定样品，退出案例可自由选择'
   }
  }
 }
 function jump(index){
  if(!away&&step==='design'&&index===data.at+1&&!$('#scheme-actions .lab-add'))return Lab.notify('请先修正实验分组条件')
  remember()
  rendering=true;away=false
  data.at=index;step=steps[index]
  if(!data.edited)data.draft=null
  if(!data.visited.includes(step))data.visited.push(step)
  $('#drawer').close()
  draw();bar();save()
  document.body.classList.add('in-case')
  rendering=false;window.scrollTo(0,0)
 }
 document.addEventListener('labroute',()=>{
  if(rendering||away)return
  remember();away=true;document.body.classList.remove('in-case');bar()
 })
 document.addEventListener('click',e=>{
  if(away||rendering)return
  const b=e.target.closest('button')
  if(!b)return
  if(b.closest('#case-answer')&&['对比文献','实验设计'].includes(b.textContent)){
   const target=b.textContent==='对比文献'?'papers':'design'
   if(steps.includes(target)){e.stopImmediatePropagation();jump(steps.indexOf(target));return}
  }
  if(b.matches('#case-page .primary,#scheme-actions .primary,#dev-actions .primary')||
   (step==='process'&&b.closest('#lab-tools')&&b.textContent==='品质预测')){
   e.stopImmediatePropagation();jump(data.at+1)
  }
  if(b.matches('#case-page .tools button:not(.primary),#quality-steps button')||b.closest('#case-actions')&&b.textContent==='修改记录'){
   e.stopImmediatePropagation()
   jump(b.closest('#quality-steps')?[...$('#quality-steps').children].indexOf(b):data.at-1)
  }
  if(b.matches('.lab-report')&&!b.closest('dialog')){
   e.stopImmediatePropagation();jump(steps.length-1)
  }
 },true)
 window.addEventListener('pagehide',remember)
 selectLevel(levels.find(l=>l.value===projectStorage.oceanThinkingLevel)||levels[level])
 jump(data.at)
}
