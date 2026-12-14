const studio=$('#studio')
function options(names){
 return names.map(s=>'<option>'+s+'</option>').join('')
}
function sampleForm(el,p,update){
 el.innerHTML='<label>物种<select id="sample-species">'+options(Object.values(catalogue).map(s=>s.name))+'</select></label><label>取样部位<select id="sample-part"></select></label>'
 const speciesField=$('#sample-species'),partField=$('#sample-part')
 speciesField.value=p.species
 function fill(){
  partField.innerHTML=options(entries.filter(e=>e.species===speciesField.value).map(e=>e.name))
 }
 fill();partField.value=p.name
 speciesField.onchange=()=>{fill();partField.onchange()}
 partField.onchange=()=>update(entries.find(e=>e.species===speciesField.value&&e.name===partField.value))
}
$('#refine').onclick=()=>{
 const [q,previous='']=input.value.trim().split('\n取样条件：')
 const hint=previous||q
 const body=panel('完善问题')
 const inferred=Object.values(catalogue).find(s=>hint.includes(s.name))||catalogue[/章鱼/.test(q)?'octopus':/乌贼/.test(q)?'cuttle':/虾/.test(q)?'shrimp':/梭子/.test(q)?'swimming':/蟹/.test(q)?'crab':'squid']
 let p=Object.values(inferred.parts).find(v=>hint.includes(v.label)||v.questions?.includes(q))||Object.values(inferred.parts)[0]
 p=context.infer(hint)||p
 body.insertAdjacentHTML('beforeend',`<label>原问题<textarea id="raw" placeholder="输入想了解的问题"></textarea></label>
 <div class="fields" id="samples"></div>
 <div class="fields">
 <label>加工方式<select id="method">${options(['冷冻','生鲜','干制','熟制','蒸制','水煮','不限'])}</select></label>
 <label>数据基准<select id="basis">${options(['鲜重','干重','不限'])}</select></label>
 <label>贮藏温度（℃）<input type="number" step="any" id="degrees" placeholder="可选"></label>
 <label>贮藏时间（天）<input type="number" min="0" id="days" placeholder="可选"></label>
 </div><h4>问题预览</h4><div id="preview"></div>`)
 $('#raw').value=q||'该样品的主要成分如何变化？'
 $('#method').value=['冷冻','生鲜','干制','熟制','蒸制','水煮'].find(v=>hint.includes(v))||(/冻/.test(hint)?'冷冻':/煮/.test(hint)?'水煮':/加热/.test(hint)?'熟制':'不限')
 $('#degrees').value=hint.split('贮藏').at(-1).replaceAll('−','-').match(/(-?\d+(?:\.\d+)?)\s*(?:℃|°C)/i)?.[1]||''
 $('#days').value=hint.match(/(\d+)\s*天/)?.[1]||''
 $('#basis').value=hint.includes('干重')?'干重':/含量|组成|数据|鲜重/.test(hint)?'鲜重':'不限'
 function preview(){
  const a=$('#degrees').value,b=$('#days').value
  const filters=[p.title,$('#method').value,a&&a+' ℃',b&&b+' 天',$('#basis').value==='不限'?'':'按'+$('#basis').value+'计'].filter(v=>v&&v!=='不限')
  $('#preview').textContent=$('#raw').value.trim()+'\n取样条件：'+filters.join('，')+'。'+['请用通俗语言说明。','请列出原料和工艺需要核查的要点。','请对照检测方法和文献依据，说明数据的可比性。'][levelIndex()]
 }
 sampleForm($('#samples'),p,v=>{p=v;preview()})
 body.oninput=preview;body.onchange=preview;preview()
 button(body,'填入聊天框',()=>{
  for(const field of body.querySelectorAll('input'))if(!field.reportValidity())return
  if(!$('#raw').value.trim())return $('#raw').focus()
  context.set(p,context.chemical,$('#method').value==='不限'?'':$('#method').value)
  draft($('#preview').textContent,true)
 }).className='primary'
}
function openStudio(id,title,sub){
 $('#drawer').close()
 sub=({'知识探索':'专业知识','产业应用':'企业服务','科研助手':'科研辅助'})[sub]||sub
 switchPage(id);window.scrollTo(0,0)
 studio.innerHTML='<div id="category-studio">'+sub+'</div><h2>'+title+'</h2>'
}
const sliders=[['heat','加热温度',30,120,80,'℃'],['minutes','加热时间',0,60,15,'分钟'],['cold','贮藏温度',-30,10,-18,'℃'],['duration','贮藏时间',0,120,30,'天']]
function processPage(p=context.p||catalogue.squid.parts.mantle){
 openStudio('process','加工过程模拟','产业应用')
 studio.insertAdjacentHTML('beforeend',`<p class="caution">虚构数据，仅演示参数与曲线的联动。不能用于预测实际含量、制定工艺或判断食品安全。</p>
 <div class="lab">
  <div class="sample"><div class="fields" id="samples"></div><div id="mini"></div><div id="adjust"></div></div>
  <div class="plot"><div class="tools"><h3>模拟变化曲线</h3><button id="reset-lab" class="pill">重置参数</button></div>
  <div id="metrics"></div><div id="graph"></div>
  <div id="graph-note"></div><details class="mechanism"><summary>如何读图与核查机制？</summary><p>固定其余条件，拖动时间滑块观察虚线处的三个读数。改变温度会重新绘制整条曲线。数值只表示示例函数的响应，不代表百分比或浓度。</p><p id="explain"></p></details><div class="tools" id="lab-tools"></div></div>
 </div>`)
 const scene=makeScene()
 const field=$('#adjust')
 field.innerHTML=sliders.map(([id,name,min,max,val])=>`<label>${name}<output id="${id}-out"></output><input id="${id}" type="range" min="${min}" max="${max}" value="${val}"></label>`).join('')
 const colors=['#097ce0','#009c95','#ef873a']
 let variable=['冷冻','冻藏'].includes(context.method)?3:1
 function draw(){
  const [heat,time,cold,days]=sliders.map(([id,,,,,unit])=>{
   const v=+$('#'+id).value;$('#'+id+'-out').textContent=v+' '+unit;return v
  })
  const sim=(t,d)=>{
   const a=(heat/120)**2*(t/60),b=((cold+35)/45)*(d/120)
   return [100*(1-Math.exp(-2.4*a-.6*b)),85*(1-Math.exp(-a-1.4*b)),12+72*(1-Math.exp(-.45*a-1.35*b))]
  }
  const value=sim(time,days)
  scene.update(p,value,heat,time,cold,days)
  const max=sliders[variable][3],cur=variable===1?time:days
  const labels=['蛋白质变性','质构变化',p.species==='美洲大赤鱿'?'甲醛变化':'成分变化']
  $('#metrics').innerHTML=labels.map((v,i)=>'<div style="color:'+colors[i]+'">'+v+'<b>'+value[i].toFixed(1)+'</b></div>').join('')
  const x=i=>48+i/max*452,y=n=>263-2.35*n
  let svg='<svg viewBox="0 0 524 310" role="img" aria-label="模拟相对指数随时间变化">'
  for(const n of [0,25,50,75,100])svg+='<path d="M48 '+y(n)+'H500" stroke="#deeaf3"/><text x="38" y="'+(y(n)+5)+'" text-anchor="end">'+n+'</text>'
  for(let i=0;i<=max;i+=max/4)svg+='<text x="'+x(i)+'" y="291" text-anchor="middle">'+i+'</text>'
  svg+='<path d="M'+x(cur)+' 22V263" stroke="#67849f" stroke-dasharray="5 4"/>'
  colors.forEach((color,j)=>{
   const points=Array.from({length:max+1},(_,i)=>[x(i),y((variable===1?sim(i,days):sim(time,i))[j])].join(','))
   svg+='<polyline stroke="'+color+'" stroke-width="3" points="'+points.join(' ')+'"/><circle r="5" fill="'+color+'" stroke="white" cx="'+x(cur)+'" cy="'+y(value[j])+'"/>'
  })
  $('#graph').innerHTML=svg+'</svg>'
  for(const v of [1,3])button($('#graph'),sliders[v][1]+'（'+sliders[v][5]+'）',()=>{variable=v;draw()}).setAttribute('aria-pressed',String(v===variable))
  $('#graph-note').textContent=p.title+'　各项均为演示指数（0–100）。虚线对应当前时间。所有样品共用示意函数，相关文献仅作背景阅读。'
  $('#explain').textContent=p.species==='美洲大赤鱿'?'文献对大赤鱿上清液的研究涉及氧化三甲胺受热转化与甲醛形成。核对样品类型、温度和 pH 后再讨论实际变化。曲线没有使用该论文的数据。':'比较组织变化时，可把蛋白质结构变化作为解释质构差异的待验证假设，同时核对含水量、取样组织和检测方法。'
  const tools=$('#lab-tools');tools.replaceChildren()
  button(tools,'相关文献',()=>evidence(p.species==='美洲大赤鱿'?9:topic(p.title))).className='pill'
  Lab.attach(tools,()=>({kind:'模拟',part:p.id,title:p.title+'加工模拟',refs:[p.species==='美洲大赤鱿'?9:topic(p.title)],state:[heat,time,cold,days,scene.snapshot(),variable],text:p.title+' · 虚构模拟指数，不能用于工艺决策。\n加热 '+heat+' ℃、'+time+' 分钟，贮藏 '+cold+' ℃、'+days+' 天。\n'+labels.map((s,i)=>s+' '+value[i].toFixed(1)).join('，')}))
  Lab.action(tools,'品质排查',()=>qualityPage({sample:p.id,stage:variable===1?'加热后':'贮藏后',notes:'加工模拟条件（示意）　'+heat+' ℃ / '+time+' 分钟，'+cold+' ℃ / '+days+' 天'}))
  Lab.action(tools,'品质预测',()=>forecastPage({sample:p.id,heat,time,cold,days,metric:variable===1?0:1}))
  button(tools,'带条件提问',()=>draft(p.title+'在 '+heat+' ℃ 加热 '+time+' 分钟、'+cold+' ℃ 贮藏 '+days+' 天时，如何研究其'+p.focus+'变化？请区分实测证据和假设。')).className='primary'
 }
 function change(v){
  p=v;context.choose(p)
  draw()
 }
 field.oninput=e=>{variable=['heat','minutes'].includes(e.target.id)?1:3;draw()}
 $('#reset-lab').onclick=()=>processPage(p)
 sampleForm($('#samples'),p,change);change(p)
}
$('#process').onclick=()=>processPage()
const resources=[
 ['蟹壳','crab-shell','几丁质与矿物组分','壳聚糖基材料','比较壳体分离和纯化方案，关注残余蛋白、灰分与材料性能。','CN104877043B','从蟹壳粉中提取甲壳素','食品接触用途可检索 GB 4806.1，关注材料分类'],
 ['虾头','shrimp-head','蛋白质与虾青素','海鲜调味基料','比较蛋白质回收和风味改善方案，关注异味、色泽和原料批次。','CN116210882B','海鲜风味酱及其制备','预包装调味品可检索 GB 7718，关注配料及标签要求'],
 ['虾壳','shrimp-tail','几丁质与蛋白质','可降解包装膜','比较原料纯度、成膜性和阻隔性，记录材料的适用条件。','CN103936884A','从虾蟹壳中提取甲壳素','食品接触用途可检索 GB 4806.1 和 GB 9685，关注添加剂和迁移试验'],
 ['墨囊','squid-ink','黑色素与游离氨基酸','天然色素研究','比较不同来源墨汁的色泽和稳定性，区分提取研究与实际用途。','CN112625462A','从墨鱼汁中提取黑色素','着色用途可检索 GB 2760，重点核实原料身份和许可范围'],
 ['鱿鱼内脏','squid-digestive','EPA、DHA 等脂肪酸','水产油脂研究','区分整份内脏和消化腺，比较脂质回收、纯度和氧化稳定性。','CN111635813A','利用鱿鱼内脏浸提精制鱼油','检索 GB 2762 前先确认油脂产品分类，再查污染物限量'],
 ['乌贼骨','cuttle-bone','碳酸钙与有机基质','多孔材料研究','观察层状结构与孔隙，另可查阅有机组分的分离研究。','CN1837243A','乌贼骨多糖研究','若拟用于食品接触材料，可从 GB 4806.1 查起']
].map(([name,id,component,use,route,num,patent,standard])=>({name,id,component,use,route,num,patent,standard}))
function resourceFor(p){
 const i=({shell:0,head:1,tail:2,ink:3,digestive:4,bone:5})[p.key]
 if(p.id==='octopus-head'||p.id==='octopus-digestive')return null
 return resources[i]
}
function resourcePage(r,source){
 openStudio('resources','副产物开发利用','产业应用')
 const p=source||entries.find(v=>r.id===v.id)
 context.choose(p)
 const s=catalogue[p.id.split('-')[0]]
 studio.insertAdjacentHTML('beforeend',`<div id="resource-list"></div>
 <div class="lab reuse"><div class="sample"><h3>${p.species} · ${r.name}</h3>
 <div id="mini"><svg class="plate" viewBox="0 0 760 620">${specimenArt.defs+s.draw()}</svg></div>
 <p>潜在成分　${r.component}</p></div><div class="plot">
 <div class="kicker">产品方向</div><h3>${r.use}</h3><p>${r.route}</p>
 <h4>研究与技术线索</h4><button class="more" id="source-paper">${papers[topic(p.title)].title} ↗</button>
 <p><a target="_blank" rel="noopener" href="https://patents.google.com/patent/${r.num}/zh">${r.patent} · ${r.num} ↗</a></p>
 <h4>标准核查方向</h4><p>${r.standard}。按产品用途核对现行版本与适用范围。</p>
 <a href="https://www.nhc.gov.cn/sps/spaqmu/202601/b8bc7bf0fd6243c1914d8c0708d9929a/files/食品安全国家标准目录（截至2025年9月共1725项）.pdf" target="_blank" rel="noopener">国家卫健委标准目录（2025 年 9 月）↗</a>
 <p class="muted">专利与文献仅供技术调研，原料物种可能不同，未作商业可行性或合规判断。</p>
 <div id="reuse-actions" class="tools"></div></div></div>`)
 $('#mini [data-part="'+p.key+'"]').classList.add('chosen')
 resourceTabs(r,p,false)
 for(const v of resources)button($('#resource-list'),v.name,()=>resourcePage(v)).setAttribute('aria-pressed',String(v===r))
 $('#source-paper').onclick=()=>evidence(topic(p.title))
 button($('#reuse-actions'),'查看部位',()=>{navigatePart(p)}).className='pill'
 Lab.attach($('#reuse-actions'),()=>({kind:'开发',title:p.species+' · '+r.name+'开发',part:p.id,refs:[topic(p.title)],
  text:'目标产品　'+r.use+'\n原料　'+p.title+'\n成分线索　'+r.component+'\n开发方向　'+r.route+'\n参考专利　'+r.patent+' https://patents.google.com/patent/'+r.num+'/zh\n标准核查　'+r.standard+'。请复核适用版本。\n待补充　收率、稳定性、设备、能耗及销售成本。现有资料不足以判定商业可行性。'}))
 Lab.action($('#reuse-actions'),'测算成本',()=>economicsPage(r,p))
 button($('#reuse-actions'),'咨询开发方向',()=>draft('以'+p.species+'的'+r.name+'为原料开展'+r.use+'，应比较哪些技术路线和评价指标？')).className='primary'
}
$('#resources').onclick=()=>context.p&&resourceFor(context.p)?resourcePage(resourceFor(context.p),context.p):resourcePage(resources[0])
