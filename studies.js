
// Manual abstract indexing. IDs 0–9 remain stable for previous local bookmarks.
papers.push(
 {id:10,title:'大赤鱿不同部位的烹煮与质构',en:'Effect of cooking on physicochemical and structural properties of jumbo squid (Dosidicus gigas) muscle',year:2018,author:'W. Torres-Arreola',journal:'Journal of Food Processing and Preservation',doi:'10.1111/jfpp.13528',type:'实验研究',quote:'squid muscle (mantle, fins, and arms) during cooking (30 min at 100 °C)',summary:'研究比较了外套膜、鳍和腕肌肉的持水性、蛋白溶解性、坚实度等。三个部位的收缩和失重表现有差异。不能用蛋白溶解性的变化代替硬度变化。'},
 {id:11,title:'鱿鱼外套膜的真空低温烹调与结构变化',en:'Gastrophysical and chemical characterization of structural changes in cooked squid mantle',year:2021,author:'Charlotte Vinther Schmidt',journal:'Journal of Food Science',doi:'10.1111/1750-3841.15936',type:'实验研究',quote:'mantles were cooked by sous vide cooking using different temperatures',summary:'研究比较两种枪乌贼外套膜在多个温度和时间下的烹调损失及质构。研究对象与美洲大赤鱿不同，不能直接用来预测大赤鱿的硬度。'}
)
const indexed=[
 ['squid','外套膜、鳍、腕','分离胶原蛋白','热分析','胶原蛋白热特性','mantle fin arms'],
 ['crab','多种加工原料','加工与综合利用','综述','加工与利用方向',''],
 ['swimming','食用组织','蒸制与水煮','感官评价、电子舌','滋味差异',''],
 ['octopus','外套膜、腕、内脏','烹煮与冻藏','90 ℃ 40 分钟，−18 ℃ 4 个月','脂肪酸组成','mantle arms'],
 ['cuttle','内壳','结构观察','矿化结构分析','支柱和有机膜','bone'],
 ['shrimp','虾头、壳、尾','包装材料开发','综述','副产物成分与应用','', '多种虾类'],
 ['crab','肌肉、肝胰腺、性腺','不同养殖环境','生化组成比较','营养与呈味品质','liver'],
 ['squid','消化腺等','组织比较','脂肪酸分析','脂肪酸组成','digestive'],
 ['squid','墨汁等分泌物','分泌物比较','化学组成分析','游离氨基酸与铵','', '多种软体动物'],
 ['squid','上清液','加热','pH 6–7 等条件','甲醛与二甲胺',''],
 ['squid','外套膜、鳍、腕','烹煮','100 ℃，30 分钟','坚实度、持水性等','mantle fin arms'],
 ['other','外套膜','真空低温烹调','46、55、77 ℃，30 秒至 24 小时（分组）','剪切质构、烹调损失','mantle','Loligo forbesii、L. vulgaris']
].map(([species,part,process,conditions,metric,keys,name],i)=>({species,keys:keys.split(' '),rows:[name||catalogue[species].name,part,process,conditions,metric,papers[i].type]}))
const axes=['物种','取样部位','研究处理','条件或方法','主要指标','文献类型']
const suggested={shrimp:[5,1],swimming:[2,6],octopus:[3,7],cuttle:[4,8],crab:[6,1]}
function recommend(p,q=''){
 const a=topic(q),b=topic(p.title)
 const ids=a===10?[10,11,b]:[a,b]
 if(owner(p).id==='squid'&&muscle(p))ids.push(10,11,0)
 if(p.key==='ink')ids.push(8)
 const family=owner(p).category
 if(suggested[owner(p).id])ids.push(...suggested[owner(p).id])
 return [...new Set([...ids,...papers.map(t=>t.id).filter(id=>indexed[id].species===owner(p).id),...papers.map(t=>t.id).filter(id=>catalogue[indexed[id].species]?.category===family)])].filter(id=>papers[id])
}
// Grade the stated scope, not a numerical confidence in the article.
function assess(id,p,q='',method=''){
 if(id==null||!p)return ['none','证据不足','未找到可核对的样品与文献组合。请补充物种、部位或研究指标。']
 const {species,keys,rows}=indexed[id],mismatch=[]
 if(rows[5]==='综述文献')mismatch.push('综述汇集多项研究，需核对原始实验')
 if(species!==owner(p).id||rows[0]!==p.species)mismatch.push('文献对象为'+rows[0]+'，与所选物种范围不同')
 if(!keys.includes(p.key))mismatch.push('摘要索引的取样范围为'+rows[1]+'，没有单列'+p.label)
 if(p.id==='squid-arms'&&keys.includes('arms'))mismatch.push('文献仅对应腕肌，不能代表完整头腕部')
 if(method&&!rows[2].includes(method)&&!(method==='加热'&&[9,10,11].includes(id)))mismatch.push('处理方式需核对，文献为'+rows[2])
 if(/甲醛/.test(q)&&id!==9||/质构|硬度|变硬|弹性|口感|持水性/.test(q)&&![10,11].includes(id)||/脂肪酸|DHA|EPA/.test(q)&&![3,7].includes(id))mismatch.push('主要指标为'+rows[4]+'，与提问指标需分开核对')
 if(/多少|浓度|含量|℃|°C|分钟|一定|安全|合规/.test(q))return ['none','证据不足',[...mismatch,'现有摘要索引不足以确认指定数值、普遍规律或合规结论。'].join('。')]
 if(mismatch.length)return ['indirect','间接证据',mismatch.join('。')+'。']
 if(q&&!(id===0&&/胶原/.test(q)||id===10&&/质构|坚实度|持水性/.test(q)||[3,7].includes(id)&&/脂肪酸/.test(q)||id===4&&/结构/.test(q)||id===6&&/营养|呈味/.test(q)))return ['indirect','间接证据','部位匹配，当前索引还不能确认提问中的具体指标或因果关系。']
 return ['direct','直接证据','物种和取样部位匹配，仅直接支持研究涉及“'+rows[4]+'”这一范围。实际数值和外推条件须核对原文。']
}
function explainGrade(id,p,q,method){
 const body=panel('证据适用性')
 const [key,name,reason]=assess(id,p,q,method)
 body.insertAdjacentHTML('beforeend',`<h3>${p?.title||'未指定部位'}</h3><span class="grade ${key}">${name}</span><p>${reason}</p>`)
 if(papers[id])button(body,papers[id].title+' ↗',()=>evidence(id,false,p)).className='paper-link'
 body.insertAdjacentHTML('beforeend','<h4>怎样理解标记？</h4><p>按人工整理的摘要字段检查物种、部位、处理条件与指标。直接证据只针对匹配范围，间接证据仅作背景。资料缺失时标记为证据不足。</p><p>不同实验条件不等于结论分歧。尚未核实的解释标为机制推测。标记由前端规则生成，不代表论文质量评分。</p>')
}
function grade(parent,id,p,q='',method=''){
 const [key,name]=assess(id,p,q,method)
 const b=button(parent,name+'　ⓘ',()=>explainGrade(id,p,q,method))
 b.className='grade '+key
}
let basket=[]
function basketButton(parent,id){
 const b=button(parent,'',()=>{
  if(basket.includes(id))basket=basket.filter(x=>x!==id)
  else if(basket.length<3)basket.push(id)
  else {b.textContent='已满 3 篇，请先移除一篇';return}
  update()
 })
 function update(){
  b.className='pill';b.textContent=basket.includes(id)?'移出对比':'加入对比'
  b.setAttribute('aria-pressed',String(basket.includes(id)))
  if($('#to-compare'))$('#to-compare').textContent='文献对比'+(basket.length?' · '+basket.length:'')
 }
 update()
}
function comparisonPage(p=context.p||catalogue.squid.parts.mantle,ids=basket){
 context.choose(p)
 basket=[...new Set(ids)].slice(0,3)
 if(basket.length<2)basket=[...new Set([...basket,...recommend(p,p===catalogue.squid.parts.mantle?'鱿鱼圈加热质构':'')])].slice(0,2)
 openStudio('papers','文献对比','研究工具')
 studio.insertAdjacentHTML('beforeend',`<div class="compare-sheet sample"><div class="compare-top"><div class="fields" id="samples"></div><div class="tools"><button class="pill" id="suggest-papers">匹配文献</button><button class="pill" id="export-papers">导出 CSV</button><button class="primary" id="pick-papers">选择文献</button></div></div><div class="muted">按所选样品核查 2–3 篇文献。浅蓝行表示字段不同，点选标记查看原因。</div><div id="matrix"></div><div id="verdict"></div><div class="tools" id="comparison-actions"></div></div>`)
 function picker(){
  const body=panel('选择 2–3 篇文献'),next=new Set(basket)
  const ok=button(body,'',()=>{if(next.size>=2){$('#drawer').close();basket=[...next];render()}})
  ok.className='primary'
  function status(){
   ok.disabled=next.size<2;ok.textContent='确认对比（'+next.size+' / 3）'
   body.querySelectorAll('input').forEach(i=>i.disabled=next.size===3&&!i.checked)
  }
  for(const s of papers){
   const l=document.createElement('label')
   l.className='pick-row';l.innerHTML=`<input type="checkbox" value="${s.id}"><span>${s.title}<small>${s.author} · ${s.year}</small></span>`
   body.append(l);const box=l.firstChild;box.checked=next.has(s.id)
   box.onchange=()=>{box.checked?next.add(s.id):next.delete(s.id);status()}
  }
  status()
 }
 $('#pick-papers').onclick=picker
 $('#suggest-papers').onclick=()=>{basket=recommend(p,p.id==='squid-mantle'?'鱿鱼圈加热质构':'').slice(0,2);render()}
 sampleForm($('#samples'),p,v=>{p=v;context.choose(p);render()})
 function render(){
  const matrix=$('#matrix')
  $('.compare-sheet .muted').textContent='按所选样品'+(context.method?'（'+context.method+'）':'')+'核查 2–3 篇文献。浅蓝行表示字段不同，点选标记查看原因。'
  const sources=basket.map(i=>papers[i])
  const data=axes.map((title,n)=>[title,...basket.map(i=>indexed[i].rows[n])])
  const differences=data.filter(row=>new Set(row.slice(1)).size>1)
  matrix.innerHTML=`<table><thead><tr><th>核查项目</th>${sources.map(s=>'<th><button class="more" data-id="'+s.id+'">'+s.title+' ↗</button><small>'+s.author+' · '+s.year+'</small></th>').join('')}</tr></thead><tbody>${data.map(row=>'<tr class="'+(differences.includes(row)?'diff':'')+'"><th>'+row[0]+'</th>'+row.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}<tr><th>适用性</th>${basket.map(()=>'<td></td>').join('')}</tr></tbody></table>`
  matrix.querySelectorAll('button').forEach(b=>b.onclick=()=>evidence(+b.dataset.id,false,p))
  matrix.querySelectorAll('tr:last-child td').forEach((td,i)=>grade(td,basket[i],p,'',context.method))
  const diff=differences.map(v=>v[0]).join('、')
  $('#verdict').textContent='比较提示　'+(diff?'以下字段不同：'+diff+'。请分组解读，不能直接合并数值。':'核对全文中的取样和检测方法后再比较。')+(basket.includes(10)&&basket.includes(11)?' 两项研究的物种与加热方式均不同，不能拼成一条时间与硬度曲线。':'')
  $('#export-papers').onclick=()=>saveCSV([['核查对象',p.title,context.method],['文献',...sources.map(s=>s.title)],...data,['适用性',...basket.map(i=>assess(i,p,'',context.method).slice(1).join(' · '))],['DOI',...sources.map(s=>s.doi)]],'文献对比.csv')
  const actions=$('#comparison-actions');actions.replaceChildren()
  Lab.attach(actions,()=>({kind:'对比',title:p.title+'文献对比',part:p.id,method:context.method,refs:[...basket],
   text:sources.map(s=>s.title+'\n'+axes.map((a,i)=>a+'　'+indexed[s.id].rows[i]).join('，')+'\n'+assess(s.id,p,'',context.method).slice(1).join(' · ')).join('\n\n')+'\n'+$('#verdict').textContent}))
  if(!caseId)Lab.action(actions,'据此设计实验',()=>designPage({question:p.title+'在不同处理条件下的'+p.focus+'有何差异？',refs:[...basket]}))
  button(actions,'返回部位图谱',()=>navigatePart(p)).className='pill'
  button(actions,'带入问答',()=>draft('针对'+p.title+'，请对比'+sources.map(s=>'《'+s.title+'》').join('与')+'的研究条件，哪些结论能直接使用？')).className='primary'
 }
 render()
}
$('#papers').onclick=()=>comparisonPage()

function reply(node,item){
 const {q,scope={},level}=item,p=context.part(scope.id)
 const refs=papers.filter(s=>q.includes(s.title)).sort((a,b)=>q.indexOf(a.title)-q.indexOf(b.title)).slice(0,3),id=refs[0]?.id??topic(q)??(p?topic(p.title):null)
 const source=papers[id],cite=item.mode!=='不引用'&&source
 const blocks=[
  ['可以这样理解','先区分研究对象和日常食品。','容易混淆的地方','一份样品的观察结果不能代表每个品种或所有加工方式。'],
  ['原料与产品','先确认原料批次、产品类别和销售市场。','研判清单','核对取样记录、温度与时间、检测报告及适用标准。论文只能提供调查线索。'],
  ['取样与研究设计','把部位、加工条件与检测指标分开记录，明确对照组。','证据边界','比较原文中的计量基准、处理条件与检测方法，缺少对应数据时不推算含量。']
 ]
 const i=levels.findIndex(l=>l.value===level)
 const [a,b,c,d]=blocks[i<0?0:i]
 const sample=p?[p.title,scope.chemical,scope.method].filter(Boolean).join(' · '):'尚未指定样品'
 const lead=id===10?'仅凭这些研究，不能断定加热越久就一定越硬。':id===9?'需要区分加热研究的上清液与实际取样组织。':p?p.note:'点击“完善问题”补充取样条件。'
 const section=(title,copy)=>{
  const div=document.createElement('div'),h=document.createElement('h4');h.textContent=title
  div.append(h,copy);node.append(div)
 }
 section(a+' · '+sample,i===0?lead:i===1?b+(p?'将“'+p.focus+'”列为待确认的品质指标。':''):b+(p?'可从'+p.focus+'入手，比较不同处理组。':''))
 if(cite){
  const group=refs.length?refs:[source]
  if(group.length>1){
   const diff=axes.filter((_,index)=>new Set(group.map(v=>indexed[v.id].rows[index])).size>1)
   section('研究条件对比',diff.length?'在'+diff.join('、')+'方面有差异。应分开核对，不能据此判定研究结论冲突。':'需回到原文核对取样与检测方法。')
  }
  group.forEach((entry,index)=>{
  const id=entry.id,source=entry,tag='['+(index+1)+']'
  const div=document.createElement('div')
  div.className='answer-evidence';div.textContent=source.summary
  const link=button(div,tag,()=>evidence(id,false,p));link.className='citation';link.title=source.title
  node.append(div)
  const row=document.createElement('div');row.className='tools';node.append(row)
  grade(row,id,p,q,scope.method)
  button(row,tag+' '+source.title+' ↗',()=>evidence(id,false,p)).className='more'
  if(i===2)section('文献核查',assess(id,p,q,scope.method)[2])
  })
 }else if(!source)section('证据不足','没有匹配到相应的主题文献，暂不能作出判断。')
 section(c,d)
 if(i===2&&id===10){
  const why=button(node,'机制推测　ⓘ',()=>{panel('机制推测').insertAdjacentHTML('beforeend','<p>这是有待验证的解释。需在相同样品和加热条件下，分别测量组织失水与质构，再排查其他因素。</p>')})
  why.className='grade guess'
  node.append('　可进一步检验组织失水与质构变化是否相关。')
 }
 const actions=document.createElement('div');actions.className='tools';node.append(actions)
 if(p){
  if(i===0)button(actions,'查看部位',()=>navigatePart(p,scope.chemical)).className='pill'
  if(i===1&&resourceFor(p))button(actions,'开发路线与标准',()=>resourcePage(resourceFor(p),p)).className='pill'
  if(i===1){
   Lab.action(actions,'品质排查',()=>qualityPage({sample:p.id,notes:q}))
   Lab.action(actions,'配方核查',()=>formulaPage({sample:p.id}))
   Lab.action(actions,'产品研发',()=>developPage({sample:p.id,brief:q}))
  }
  if(i===1)button(actions,'核查加工条件',()=>processPage(p)).className='pill'
  if(cite)button(actions,'对比文献',()=>comparisonPage(p,refs.length>1?refs.map(r=>r.id):recommend(p,q).slice(0,2))).className='pill'
  button(actions,'探索关系',()=>networkPage(p,scope.chemical)).className='pill'
 }
 const summary=[...node.querySelectorAll(':scope > div:not(.tools)')].map(v=>[...v.childNodes].map(z=>z.textContent).join('\n')).join('\n')
 Lab.attach(actions,()=>({kind:'问答',level,part:p?.id,title:q,chemical:scope.chemical,method:scope.method,text:'问题　'+q+'\n'+level+' · 预设回答\n'+summary,refs:cite?(refs.length?refs.map(s=>s.id):[id]):[]}))
 Lab.action(actions,'多智能体协作',()=>teamPage({q,sample:p?.id,level:i}))
 if(i===2&&p)Lab.action(actions,'实验设计',()=>{context.set(p,scope.chemical,scope.method);designPage({question:q})})
 const change=document.createElement('div')
 change.className='views';change.append('切换视角')
 for(const option of levels){
  const b=button(change,option.value,()=>{
   option.click()
   const replacement=answer({...item,level:option.value})
   node.replaceWith(replacement)
   replacement.scrollIntoView({block:'start'})
  })
  b.setAttribute('aria-pressed',String(level===option.value))
 }
 node.append(change)
 node.insertAdjacentHTML('beforeend','<small>前端演示 · 按主题匹配预设内容，未接入 AI。切换视角不改变原始记录。</small>')
 return node
}
