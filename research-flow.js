
// Each tag describes a topic in the existing abstract index, not a quantitative finding.
const focusTopics=['质构变化','营养组成','风味品质','加工变化','资源利用']
const tags=[[0],[4],[2,3],[1,3],[4],[4,1],[1,2],[1],[1],[3],[0,3],[0,3]]
const indicators=[['硬度','弹性','持水性'],['蛋白质','总脂质','水分'],['游离氨基酸','色差','感官评分'],['失重率','色差','持水性'],['回收率','纯度','能耗']]
function discovery(state={}){
 const {action,attach,esc}=Lab
 let p=Lab.sample(),n=state.n??0
 context.choose(p)
 Lab.page('explore','科研探索')
 studio.insertAdjacentHTML('beforeend',`<div class="sample inquiry"><div class="fields" id="samples"></div><label>研究方向<select id="theme">${options(focusTopics)}</select></label>
 <label class="wide">研究问题<div class="askline"><input id="question" maxlength="180" placeholder="输入问题，或直接在下方选择部位与主题"><button class="primary" id="ask-theme">探索选题</button></div></label></div>
 <div class="lab-grid"><section class="sample"><div class="kicker">本地摘要索引 · ${papers.length} 篇</div><h3>研究覆盖热力图</h3>
 <div id="heatmap"></div><div class="heat-key"><i></i>未收录<i></i>1 篇<i></i>2 篇以上</div>
 <p class="muted">点击格子切换部位与方向。仅统计摘要索引明确列出的物种和部位，按论文主题计数。头腕部匹配腕肌研究时不代表整个头部。空白格不代表国内外研究空白。</p></section>
 <section class="sample" id="idea"></section></div>`)
 const field=$('#question'),theme=$('#theme')
 function research(){
  const q=field.value.trim()
  const match=context.infer(q)
  if(match&&match!==p){p=match;context.choose(p);fill()}
  const index=[/质构|弹性|口感|硬度|持水/,/脂肪|营养|蛋白|DHA|EPA/i,/风味|味|气味/,/加工|加热|冻藏|冷冻/,/副产物|回收|开发|利用/].findIndex(test=>test.test(q))
  if(index!==-1)n=index
  update(q)
 }
 $('#ask-theme').onclick=research
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)research()}
 theme.onchange=()=>{n=theme.selectedIndex;update()}
 function fill(){sampleForm($('#samples'),p,v=>{p=v;context.choose(p);update()})}
 function update(q){
  theme.selectedIndex=n
  const group=Object.values(owner(p).parts)
  const ids=(v,k)=>papers.filter(s=>indexed[s.id].species===owner(v).id&&indexed[s.id].keys.includes(v.key)&&tags[s.id].includes(k)).map(s=>s.id)
  const direct=ids(p,n)
  const refs=[...new Set([...direct,...papers.filter(s=>indexed[s.id].species===owner(p).id&&tags[s.id].includes(n)).map(s=>s.id),...recommend(p)])].slice(0,3)
  const metric=indicators[n],subject=p.species+p.name+'的'+focusTopics[n]
  const process=/冻/.test(q||context.method)?'冻藏':/加热|烹煮|蒸|煮/.test(q||context.method)||n===3?'加热':'冻藏'
  field.value=q||process+'时间如何影响'+subject.replace(/变化$/,'')+'？'
  const grid=$('#heatmap')
  grid.innerHTML='<span>部位</span>'+focusTopics.map(v=>'<span>'+v+'</span>').join('')
  for(const v of group){
   grid.insertAdjacentHTML('beforeend','<b>'+v.label+'</b>')
   focusTopics.forEach((topic,i)=>{
    const count=ids(v,i).length
    const b=action(grid,String(count),()=>{p=v;n=i;context.choose(v);fill();update()},'cell tone'+Math.min(count,2))
    b.setAttribute('aria-pressed',String(p===v&&n===i));b.setAttribute('aria-label',v.label+' · '+topic+' · '+count+' 篇')
   })
  }
  const issue=direct.length?'匹配的是部位与主题。需再核对处理方式、温度和时间，才能判断研究是否适用。':'该组合未在本库中直接标注，建议扩大检索范围，核查其他物种或组织的适用性。'
  const hypothesis='同一批次和处理温度下，'+p.label+'的'+metric[0]+'是否随'+process+'时间变化？'
  const area=$('#idea')
  area.innerHTML=`<div class="kicker">选题线索 · ${direct.length} 篇匹配</div><h3>${esc(field.value)}</h3><p>${issue}</p>
  <div class="insight"><b>待验证问题</b><div>${hypothesis}</div>候选指标　${metric.join('、')}</div>
  <h4>文献线索</h4><div id="related"></div><div class="tools" id="idea-actions"></div>`
  for(const id of refs)action($('#related'),(direct.includes(id)?'主题匹配':'背景参考')+'　'+papers[id].title+' ↗',()=>evidence(id,false,p),'more')
  const question=field.value
  const build=()=>({kind:'选题',part:p.id,title:question,state:{n,question},refs,text:subject+' · 匹配 '+direct.length+' 篇（本地摘要索引）\n'+issue+'\n待验证问题　'+hypothesis+'\n候选指标　'+metric.join('、')})
  const tools=$('#idea-actions')
  action(tools,'设计实验',()=>designPage({question,n,refs,process}),'primary')
  action(tools,'对比文献',()=>comparisonPage(p,refs))
  attach(tools,build)
 }
 fill();update(state.question)
}
function designPage(state={}){
 const {esc,action,attach}=Lab
 let p=Lab.sample(),refs=state.refs||recommend(p).slice(0,2)
 context.choose(p)
 Lab.page('design','实验设计')
 const index=state.n??0
 studio.insertAdjacentHTML('beforeend',`<div class="design-layout"><section class="sample lab-form"><h3>研究条件</h3>
 <div id="samples" class="fields"></div>
 <label>研究问题<textarea id="objective" rows="3" maxlength="240"></textarea></label>
 <div class="fields"><label>处理方式<select id="treatment"><option>冻藏</option><option>加热</option></select></label>
 <label>每组独立重复<input type="number" id="repeats" min="2" max="10" value="${esc(state.reps||3)}"></label></div>
 <label>温度（℃）<input id="temps" maxlength="45"></label><label id="time-label"><span></span><input id="times" maxlength="48"></label>
 <label>检测指标（逗号分隔）<input id="indexes" maxlength="70"></label>
 <p class="muted">各值用逗号分隔，可设置 1–5 个温度、2–8 个时间点和 1–6 个指标。参数仅作分组演示。</p></section>
 <section class="sample" id="scheme" aria-live="polite"></section></div>`)
 const treatment=$('#treatment'),objective=$('#objective'),metrics=$('#indexes'),temps=$('#temps'),times=$('#times')
 treatment.value=state.process||(/加热|熟制|蒸制|水煮/.test(context.method)?'加热':'冻藏')
 function presets(){
  $('#time-label span').textContent='时间（'+(treatment.value==='冻藏'?'天':'分钟')+'）'
  temps.value=treatment.value==='冻藏'?'-18, -25':'60, 80'
  times.value='0, 15, 30'
 }
 const question=()=>treatment.value+'条件如何影响'+p.species+p.name+'的'+focusTopics[index]+'？'
 presets()
 temps.value=state.temps??temps.value;times.value=state.times??times.value
 metrics.value=state.metrics||indicators[index].join('、')
 objective.value=state.question||question()
 function split(s){return [...new Set(s.split(/[,，、;；\n]+/).map(x=>x.trim()).filter(Boolean))]}
 function render(){
  const div=$('#scheme'),reps=Number($('#repeats').value),process=treatment.value
  const days=process==='冻藏',unit=days?'天':'分钟',labels=split(metrics.value)
  const ts=[...new Set(split(temps.value).map(Number))],ds=[...new Set(split(times.value).map(Number))].sort((a,b)=>a-b)
  const error=!objective.value.trim()?'请填写研究问题。':!Number.isInteger(reps)||reps<2||reps>10?'独立重复数须为 2–10 的整数。':!ts.length||ts.length>5||ts.some(t=>!Number.isFinite(t)||(days?t>0||t< -100:t<0||t>200))?'请检查温度。冻藏示例范围为 −100 至 0 ℃，加热为 0 至 200 ℃。':ds.length<2||ds.length>8||ds.some(d=>!Number.isFinite(d)||d<0||d>9999)?'请提供 2–8 个不同的非负时间点（最大值 9999）。':!labels.length||labels.length>6?'请填写 1–6 个检测指标。':''
  if(error){div.innerHTML='<div class="insight" role="alert">'+error+'</div>';return}
  const rows=[]
  for(const [i,t] of ts.entries())for(const [j,d] of ds.entries()){
   if(d===0&&i>0)continue
   rows.push([d===0?'对照':String.fromCharCode(65+i)+(ds[0]===0?j:j+1),d===0?'未处理':t,d,reps])
  }
  const header=['组别','温度 (℃)','时间 ('+unit+')','重复数']
  const info=ds[0]===0?'共用一组未处理对照，零时点只计一次。':'未设零时点，请确认是否需要未处理对照。'
  const outline='以温度与时间为自变量，比较'+labels.join('、')+'。'+info+'\n固定原料批次、规格与取样位置，随机分配独立样品。避免将同一样品的多次读数当作独立重复。\n先检查分布与异常值，再评估温度、时间及交互作用。共用对照应单独比较。'
  div.innerHTML=`<div class="kicker">方案预览 · ${p.label}</div><h3>${esc(objective.value)}</h3><div class="stat-strip"><div>实验分组<b>${rows.length} 组</b></div><div>独立样品<b>${rows.length*reps} 份</b></div><div>检测指标<b>${labels.length} 项</b></div></div>
   <div class="grid-scroll"><table class="lab-table"><thead><tr>${header.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
   <p class="lab-copy">${esc(outline)}</p><div class="tools" id="scheme-actions"></div><details><summary>背景文献与适用范围</summary></details>`
  for(const id of refs)action(div.querySelector('details'),papers[id].title+' ↗',()=>evidence(id,false,p),'more')
  const state={n:index,question:objective.value,temps:temps.value,times:times.value,metrics:metrics.value,reps,process,refs}
  const build=()=>({kind:'方案',title:objective.value,part:p.id,method:process,refs,state,text:p.title+' · '+process+' · '+rows.length+' 组，共 '+rows.length*reps+' 份样品\n'+outline+'\n分组示例，参数尚未验证\n'+[header,...rows].map(r=>r.join('　')).join('\n')})
  const actions=$('#scheme-actions')
  const table=[['组别','温度 (℃)','时间 ('+unit+')','重复编号',...labels]]
  for(const [group,t,d] of rows)for(let i=1;i<=reps;i++)table.push([group,t,d,i,...labels.map(()=>'')])
  action(actions,'模拟数据分析',()=>analysisPage({rows:simulateSheet(table),sim:true,source:'方案模拟 · '+p.label,refs,plan:state,xi:4,yi:labels.length>1?5:2,gi:0,vars:labels.length>1?labels.map((_,i)=>i+4):[2,4]}),'primary')
  attach(actions,build)
  action(actions,'下载 Excel 记录表',()=>LabFiles.xlsx('实验记录表',table))
  action(actions,'下载 Word 方案',()=>LabFiles.doc('实验方案',[['研究问题',objective.value],['方案与分组',build().text],['背景资料',Lab.sourceLines(refs)]]))
 }
 sampleForm($('#samples'),p,v=>{p=v;context.choose(p);refs=recommend(p).slice(0,2);objective.value=question();render()})
 treatment.onchange=()=>{presets();objective.value=question();render()}
 for(const el of [temps,times,metrics,objective,$('#repeats')])el.oninput=render
 render()
}
// Deliberately synthetic, dimensionless values for a UI walkthrough.
function simulateSheet(sheet){
 return sheet.map((r,i)=>!i?r:r.map((x,j)=>j<4?x:+(55+j*2+Math.sin(i*1.83+j)*3+(j%2?1:-1)*(r[2]/5+(Number(r[1])||0)/9)).toFixed(2)))
}
$('#explore').onclick=()=>discovery()
$('#design').onclick=()=>designPage()
