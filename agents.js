
// Deterministic orchestration demo: each panel cites its actual local input.
function teamPage(seed={}){
 const {action,esc,attach}=Lab
 let p=context.part(seed.sample)||context.p||catalogue.squid.parts.mantle
 context.choose(p)
 Lab.page('team','多智能体协作','智能工具')
 studio.insertAdjacentHTML('beforeend',`<section class="sample team-input">
 <div class="team-picks"><div class="fields" id="samples"></div><label>分析视角<select id="team-mode">${options(levels.map(v=>v.value))}</select></label></div>
 <div class="askline"><input id="team-question" maxlength="500" aria-label="研究任务"><button class="primary" id="run-team">开始协作</button></div>
 <div class="tools" id="presets"></div></section>
 <p class="muted">流程演示 · 六个角色按规则整理本地索引与项目记录。进度为流程回放，未调用外部模型。</p>
 <div class="lab-grid crew"><section class="sample"><div class="tools"><h3>任务进度</h3><span id="progress-count"></span></div><progress id="crew-progress" value="0" max="6"></progress>
 <div id="agents"></div><div class="tools" id="playback"></div></section>
 <section class="sample" id="agent-detail" aria-live="polite"></section></div>`)
 const initial=p.id==='squid-mantle'?'鱿鱼圈加热时间越长，口感一定越硬吗？':questions(p,2)[0]
 const input=$('#team-question'),view=$('#team-mode'),run=$('#run-team'),detail=$('#agent-detail')
 input.value=seed.q||initial;view.selectedIndex=seed.level??levelIndex()
 function fill(){sampleForm($('#samples'),p,v=>{p=v;context.choose(v);input.value=questions(p,view.selectedIndex)[0];reset()})}
 fill()
 const examples=[['加热质构','squid-mantle','美洲大赤鱿加热后外套膜的质构如何变化？'],['虾头利用','shrimp-head','虾头用于开发调味品，需要哪些证据与标准？'],['脂肪酸','crab-liver','河蟹肝胰腺脂肪酸组成可以和卵巢直接比较吗？']]
 for(const [name,id,q] of examples)action($('#presets'),name,()=>{
  p=context.part(id);context.choose(p);fill();input.value=q;reset()
 })
 let done=0,selected=0,timer=null,rows=[],ids=[],result='',state
 const titles=['文献检索','食品化学','加工工艺','标准核查','数据分析','证据审核']
 const icons=['references','molecules','process','formula','analysis','papers']
 function prepare(){
  const q=input.value.trim(),level=view.selectedIndex
  const method=/冷冻|冻藏/.test(q)?'冻藏':/加热|烹|煮|蒸/.test(q)?'加热':context.method
  state={q,level,sample:p.id,complete:true}
  ids=recommend(p,q).slice(0,3)
  const top=papers[ids[0]],grades=ids.map(i=>assess(i,p,q,method))
  const data=Lab.active().items.find(v=>v.kind==='数据'&&v.part===p.id)
  const score=grades.filter(g=>g[0]==='direct').length
  const focus=p.list.find(c=>q.includes(c))||context.chemical||p.list[0]
  const resource=resourceFor(p)
  const checks=resource?resource.standard+'。核查目标用途及现行版本。':'请先确认产品类别、目标市场、加工状态和配料明细，再查找适用标准。'
  const risk=score?'直接匹配限于索引列出的部位与指标，不能据此推算其他条件下的数值。':'这组摘要未能直接回答全部条件。请回查原文或补充相同样品的实测数据。'
  rows=[
   [ids.length+' 篇候选资料',ids.map((id,j)=>'['+(j+1)+'] '+papers[id].title+' · '+papers[id].year).join('\n'),'对比文献',()=>comparisonPage(p,ids)],
   [focus+' · 成分线索',p.title+'的示例成分有'+p.list.join('、')+'等。请区分成分收录、检测含量和实际品质贡献。','查看物质',()=>compound(focus)],
   [method||'处理条件待补充',(method?'以'+method+'为研究条件。':'先记录处理方式、温度和时间。')+'关注'+p.focus+'，比较相同部位及批次。候选文献的处理与方法为「'+indexed[ids[0]].rows.slice(2,4).join(' · ')+'」。','查看加工模拟',()=>processPage(p)],
   ['需要人工核对',checks,'打开配方核查',()=>formulaPage({sample:p.id})],
   [data?'同部位项目记录':'缺少同部位数据',data?data.title+'\n'+data.text.slice(0,270)+'\n仅列出已保存记录，需确认指标、实验条件和数据来源。':'当前项目没有同部位的已保存分析。建议记录分组、条件和独立样品数。可先生成实验记录表。',data?'恢复数据分析':'设计实验',()=>data?analysisPage(data.state):designPage({question:q,refs:ids})],
   [score+' 篇直接匹配',grades.map((g,i)=>'['+(i+1)+'] '+g[1]+' · '+g[2]).join('\n'),'复核证据',()=>explainGrade(top.id,p,q,method)]
  ]
  result=[p.title+' · '+view.value,
   level===0?p.note:level===1?checks:'优先核对物种、部位、处理条件与检测指标。'+rows[2][1],
   '相关研究　'+top.summary,'适用范围　'+risk,level===1?'下一步　补齐批次、产品和目标市场信息。':level===2?'下一步　'+rows[4][0]+'，按实验条件分组复核。':'请勿将单项研究外推至所有同类食品。'].join('\n\n')
 }
 function showDetail(){
  detail.replaceChildren()
  if(selected===6&&done===6){
   detail.innerHTML='<div class="kicker">协作简报 · '+view.value+'</div><h3>'+esc(state.q)+'</h3><p class="lab-copy">'+esc(result)+'</p><div class="tools"></div>'
   const tools=detail.querySelector('.tools')
   attach(tools,()=>({kind:'协作',title:state.q,part:p.id,refs:ids,state,text:['前端模拟 · 仅供复核',result,...rows.map((r,i)=>titles[i]+'　'+r[1])].join('\n\n')}))
   action(tools,'对比文献',()=>comparisonPage(p,ids))
   action(tools,'带入问答',()=>draft(state.q))
   detail.insertAdjacentHTML('beforeend','<h4>可核对的出处</h4>')
   ids.forEach((id,i)=>action(detail,'['+(i+1)+'] '+papers[id].title+' ↗',()=>evidence(id,false,p),'more'))
   return
  }
  if(done===0&&!timer){
   detail.innerHTML='<div class="kicker">任务预览</div><h3>'+esc(p.title)+'</h3><p>'+esc(input.value)+'</p><div class="insight">启动后可暂停、逐步查看各角色的输出，并在最后汇总引用与待核实事项。</div>'
   return
  }
  const row=rows[selected]
  detail.innerHTML='<div class="kicker">角色 '+(selected+1)+' / 6 · '+titles[selected]+'</div><h3>'+esc(row[0])+'</h3><p class="lab-copy">'+esc(row[1])+'</p>'
  action(detail,row[2]+' ↗',row[3],'more')
  if(done===6)action(detail,'返回协作简报',()=>{selected=6;paint()},'primary advance')
 }
 function paint(){
  $('#progress-count').textContent=done+' / 6'
  $('#crew-progress').value=done
  const list=$('#agents');list.replaceChildren()
  titles.forEach((name,i)=>{
   const b=action(list,'',()=>{selected=i;paint()},'agent')
   b.disabled=i>=done
   b.setAttribute('aria-pressed',String(i===selected&&done>0))
   b.innerHTML=$('#'+icons[i]+' svg').outerHTML+'<div><b>'+name+'</b><small>'+esc(i<done?rows[i][0]:i===done&&timer?'整理资料中':'等待处理')+'</small></div><span>'+(i<done?'完成　›':i===done&&timer?'进行中':'—')+'</span>'
  })
  const play=$('#playback');play.replaceChildren()
  if(done&&done<6){
   action(play,timer?'暂停':'继续',()=>{if(timer)stop();else schedule();paint()})
   action(play,'下一步',()=>{stop();next()})
   action(play,'查看汇总',()=>{stop();done=6;selected=6;paint()})
  }
  run.textContent=done?'重新协作':'开始协作'
  showDetail()
 }
 function stop(){clearTimeout(timer);timer=null}
 function next(){
  if(!detail.isConnected)return stop()
  selected=done++
  if(done===6){stop();selected=6}
  else if(timer)schedule()
  paint()
 }
 function schedule(){timer=setTimeout(next,1050)}
 function reset(){stop();done=0;selected=0;paint()}
 input.oninput=reset
 view.onchange=reset
 run.onclick=()=>{
  if(!input.value.trim())return input.focus()
  const suggested=context.infer(input.value)
  if(suggested&&owner(suggested)!==owner(p)){p=suggested;context.choose(p);fill()}
  stop();prepare();done=0;schedule();next()
 }
 if(seed.complete){prepare();done=6;selected=6}
 paint()
}
$('#team').onclick=()=>teamPage()
