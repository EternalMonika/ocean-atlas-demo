
const Lab=(()=>{
 const {esc,doc}=LabFiles
 const key='wenji.projects.v1'
 const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
 const project=name=>({name,id:uid(),items:[]})
 let db,lastToast
 try{db=JSON.parse(projectStorage.getItem(key))}catch{}
 if(!db?.projects?.length)db={projects:[project(caseId?'案例演示':'我的研究')]}
 const active=()=>db.projects.find(v=>v.id===db.selected)||db.projects[0]
 const sample=()=>context.p||catalogue.squid.parts.mantle
 function notify(msg){
  clearTimeout(lastToast)
  if(!$('#lab-toast'))document.body.insertAdjacentHTML('beforeend','<div id="lab-toast" role="status"></div>')
  const el=$('#lab-toast')
  ;($('#drawer').open?$('#drawer'):document.body).append(el)
  el.hidden=false;el.textContent=msg;lastToast=setTimeout(()=>el.hidden=true,2600)
 }
 function persist(){
  try{projectStorage.setItem(key,JSON.stringify(db));return true}
  catch{notify('浏览器未能保存，请导出文件并检查存储空间。');return false}
 }
 function action(el,text,cb,cls='pill'){
  const b=button(el,text,cb);b.className=cls;return b
 }
 function storeItem(item){
  const group=active(),prev=group.items
  const other=prev.find(v=>v.kind===item.kind&&v.title===item.title&&v.text===item.text&&v.part===item.part&&JSON.stringify(v.state)===JSON.stringify(item.state))
  if(other&&!item.id){notify('已在「'+group.name+'」中');return true}
  const entry={...item,id:item.id||uid(),time:Date.now()}
  group.items=[entry,...prev.filter(s=>s.id!==entry.id)]
  if(!persist()){group.items=prev;return false}
  notify('已保存到「'+group.name+'」')
  return entry
 }
 function attach(el,build,withReport=true){
  const save=action(el,caseId?'暂存案例':'加入项目',()=>storeItem(build()),'pill lab-add')
  save.buildRecord=build
  save.title=caseId?'仅保存在本次案例中':'保存至当前工作台项目'
  if(withReport)action(el,'生成报告',()=>report([build()]),'pill lab-report')
 }
 function sourceLines(ids){
  return [...new Set(ids)].filter(id=>papers[id]).map((id,n)=>{
   const s=papers[id]
   return '['+(n+1)+'] '+s.author+' 等（'+s.year+'）. '+s.en+'. '+s.journal+'. https://doi.org/'+s.doi
  }).join('\n')
 }
 function page(id,title,sub='科研助手'){
  openStudio(id,title,sub)
  studio.classList.add('lab-page')
  const bar=document.createElement('div');bar.className='project-head'
  studio.insertBefore(bar,$('#studio h2'));bar.append($('#studio h2'))
  const btn=action(bar,active().name+'　⌄',()=>chooseProject(()=>{btn.textContent=active().name+'　⌄';if(id==='desk')desk();if(id==='reports')reports();document.dispatchEvent(new Event('projectchange'))}),'pill current-project')
  btn.title='切换或新建项目'
 }
 function chooseProject(done,rename=false){
  const el=panel(rename?'重命名项目':'切换项目')
  if(!rename)for(const g of db.projects)action(el,g.name+'　·　'+g.items.length+' 项'+(g===active()?'　✓':''),()=>{
   db.selected=g.id;persist();$('#drawer').close();done()
  },'paper-link')
  el.insertAdjacentHTML('beforeend','<h4>'+(rename?'项目名称':'新建项目')+'</h4><input id="project-name" maxlength="48" placeholder="例如，鱿鱼冻藏品质研究">')
  const field=$('#project-name')
  if(rename)field.value=active().name
  const go=action(el,rename?'确认修改':'创建并切换',()=>{
   const name=field.value.trim()
   if(!name||db.projects.some(v=>v.name===name&&(!rename||v!==active())))return notify('请填写未使用的项目名称')
   if(rename)active().name=name
   else{const g=project(name);db.projects.push(g);db.selected=g.id}
   $('#drawer').close();persist();done()
  },'primary')
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go.click()}
 }
 const stamp=t=>new Date(t).toLocaleDateString('zh-CN')
 function resume(v){
  const p=context.part(v.part)
  if(p)context.set(p,v.chemical,v.method)
  if(v.kind==='报告')return report([],v)
  if(v.kind==='方案')return designPage(v.state)
  if(v.kind==='选题')return discovery(v.state)
  if(v.kind==='数据')return analysisPage(v.state)
  if(v.kind==='文献')return evidence(v.refs[0])
  if(v.kind==='对比')return comparisonPage(p,v.refs)
  if(v.kind==='协作')return teamPage(v.state)
  if(v.kind==='预测')return forecastPage(v.state)
  if(v.kind==='识别')return Knowledge.reader(v.state)
  if(v.kind==='排查')return qualityPage(v.state)
  if(v.kind==='配方')return formulaPage(v.state)
  if(v.kind==='研发')return developPage(v.state)
  if(v.kind==='测算')return economicsPage(resources[v.state.raw],p,v.state)
  if(v.kind==='开发')return resourcePage(resourceFor(p),p)
  if(v.kind==='部位')return navigatePart(p,v.chemical)
  if(v.kind==='物质')return compound(v.chemical)
  if(v.kind==='问答')return draft(v.title)
  if(v.kind==='模拟'){
   processPage(p)
   sliders.forEach(([id],i)=>$('#'+id).value=v.state[i])
   $(v.state[5]===3?'#cold':'#heat').dispatchEvent(new Event('input',{bubbles:true}))
   if(v.state[4]){
    if(v.state[4].micro)$('#micro').click()
    $('#split').value=v.state[4].split;$('#split').oninput()
   }
  }
 }
 function showItem(v,refresh){
  const el=panel(v.kind+'详情')
  el.insertAdjacentHTML('beforeend',`<h3>${esc(v.title)}</h3><p class="lab-copy">${esc(v.text)}</p><div class="tools"></div>`)
  const bar=el.querySelector('.tools')
  action(bar,v.kind==='问答'?'再次提问':v.kind==='报告'?'编辑报告':'打开原工具',()=>{$('#drawer').close();resume(v)})
  if(v.kind!=='报告')action(bar,'生成报告',()=>report([v]))
  for(const id of v.refs||[])action(el,papers[id].title+' ↗',()=>evidence(id),'paper-link')
  const remove=action(el,'从项目移除',()=>{
   if(remove.textContent!=='确认移除'){remove.textContent='确认移除';return}
   const g=active()
   g.items=g.items.filter(e=>e.id!==v.id)
   $('#drawer').close();persist();refresh()
  },'more')
 }
 function list(el,items,refresh){
  for(const v of items){
   const row=action(el,'',()=>v.kind==='报告'?report([],v):showItem(v,refresh),'lab-entry')
   row.innerHTML=`<span>${esc(v.kind)}</span><div><b>${esc(v.title)}</b><small>${esc(v.text.slice(0,110))}</small></div><time>${stamp(v.time)}　›</time>`
  }
 }
 function desk(filter='全部'){
  page('desk','我的工作台','个人空间')
  const items=active().items
  studio.insertAdjacentHTML('beforeend',`<div class="sample project-summary"><div><div class="kicker">当前项目</div><h3>${esc(active().name)}</h3><p>已保存 ${items.length} 项内容，记录仅保留在当前浏览器。</p></div><div class="tools" id="manage"></div></div>
  <div id="shortcuts"></div><section class="sample"><div class="tools" id="filters"></div><div id="archive"></div></section>`)
  action($('#manage'),'新建项目',()=>{chooseProject(()=>desk());$('#project-name').focus()})
  action($('#manage'),'重命名',()=>chooseProject(()=>desk(),true))
  action($('#manage'),'汇总报告',()=>report(items.filter(v=>v.kind!=='报告')),'primary').disabled=!items.some(v=>v.kind!=='报告')
  for(const [id,label,detail] of [['explore','科研探索','查阅资料与选题'],['design','实验设计','配置变量和分组'],['analysis','数据分析','导入表格与绘图'],['reports','我的报告','编辑与导出']]){
   const b=action($('#shortcuts'),'',()=>$('#'+id).click(),'sample')
   b.innerHTML=$('#'+id+' svg').outerHTML+'<b>'+label+'　↗</b><small>'+detail+'</small>'
  }
  const types=['全部',...new Set(items.map(v=>v.kind))]
  function fill(type){
   const area=$('#archive');area.replaceChildren()
   ;[...$('#filters').children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===type)))
   const group=items.filter(v=>type==='全部'||v.kind===type)
   list(area,group,()=>desk(type))
   if(!items.length)area.innerHTML='<div class="lab-empty"><b>从一个研究问题开始</b><p>在图谱、文献、问答或科研助手里选择「加入项目」，就能在这里继续研究。</p></div>'
  }
  for(const type of types)action($('#filters'),type,()=>fill(type))
  fill(types.includes(filter)?filter:'全部')
 }
 function reports(){
  page('reports','我的报告','个人空间')
  const items=active().items,all=items.filter(v=>v.kind==='报告')
  studio.insertAdjacentHTML('beforeend','<div class="tools" id="report-tools"></div><p class="muted">汇总当前项目的资料，或在各工具中选择「生成报告」。支持编辑、下载 Word 和打印为 PDF。</p><section class="sample" id="report-list"></section>')
  action($('#report-tools'),'从项目生成',()=>report(items.filter(v=>v.kind!=='报告')),'primary').disabled=!items.some(v=>v.kind!=='报告')
  action($('#report-tools'),'空白报告',()=>report([]))
  list($('#report-list'),all,reports)
  if(!all.length)$('#report-list').innerHTML='<div class="lab-empty">当前项目暂无已保存的报告。</div>'
 }
 function report(items,existing,caseTitle){
  openStudio('reports','报告编辑','科研助手')
  studio.classList.add('lab-page')
  const refs=existing?.refs||[...new Set(items.flatMap(v=>v.refs||[]))]
  const single=items.length===1?items[0]:null
  const reportType=single&&({协作:'协作简报',预测:'品质预测演示',识别:'文件识读',排查:"品质排查单",配方:"配方核查单",研发:"研发初案",测算:"经济测算",部位:'成分分析',对比:'文献对比',方案:'实验设计方案',开发:'副产物开发调研',模拟:'加工模拟',数据:'数据分析',选题:'选题分析',问答:single.level==='科普解答'?'科普知识卡片':single.level==='企业研判'?'企业品质排查单':'研究问题分析'})[single.kind]
  const title=caseTitle||existing?.title||(single?single.title.slice(0,80)+' · '+(reportType||single.kind):active().name+' · 研究报告')
  const text=existing?.text??(items.map(v=>{
   const ids=(v.refs||[]).map(id=>refs.indexOf(id)+1).filter(Boolean)
   return '【'+v.kind+'】'+v.title+'\n'+v.text+(v.level==='企业研判'?'\n□ 原料批次　□ 工艺与贮藏记录　□ 检测报告　□ 适用标准与版本':'')+(ids.length?'\n相关资料　'+ids.map(id=>'['+id+']').join(' '):'')
  }).join('\n\n')||'研究目的\n\n研究对象与条件\n\n分析与讨论\n\n待验证事项')
  const notice='前端演示。请核对原始文献、数据来源和适用条件。模拟数据不可用作实测结果。'
  studio.insertAdjacentHTML('beforeend',`<div class="report-actions tools"></div><article id="report-body" class="sample"><div class="kicker">文基智能　/　${esc(active().name)}</div><input aria-label="报告标题" id="report-title" maxlength="120"><textarea id="report-text" aria-label="报告正文"></textarea><div id="report-preview"></div><div id="report-cites"></div><p class="muted">${notice}</p></article>`)
  const bar=$('.report-actions'),heading=$('#report-title'),body=$('#report-text')
  heading.value=title;body.value=text
  if(refs.length)$('#report-cites').innerHTML='<h4>参考资料</h4>'+esc(sourceLines(refs))
  const snapshot=()=>({kind:'报告',title:heading.value.trim()||'研究报告',text:body.value.trim(),refs})
  const save=action(bar,'保存报告',()=>{
   const result=storeItem({...snapshot(),id:existing?.id})
   if(result?.id)existing=result
  },'primary')
  save.id='save-report'
  action(bar,'下载 Word',()=>doc(snapshot().title,[['研究记录 · '+active().name,body.value],...(refs.length?[['参考资料',sourceLines(refs)]]:[]),['说明',notice]]))
  action(bar,'打印 / PDF',()=>window.print())
  action(bar,'查看我的报告',reports)
  function preview(){$('#report-preview').textContent=snapshot().title+'\n\n'+body.value}
  heading.oninput=body.oninput=preview;preview()
  if(existing&&!caseTitle)action(bar,'管理报告',()=>showItem(existing,reports),'more')
 }
 $('#desk').onclick=()=>desk()
 $('#reports').onclick=reports
 document.addEventListener('labroute',()=>studio.classList.remove('lab-page'))
 return {page,action,attach,notify,sample,report,sourceLines,esc,active,persist}
})()
