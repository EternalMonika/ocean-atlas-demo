// Chinese titles and summaries are editorial translations. Quotes are excerpts from abstracts.
const papers=[
 [
  "大赤鱿外套膜、鳍和腕的胶原蛋白特性",
  "Muscle lysyl oxidase activity and structural/thermal properties of highly cross-linked collagen in jumbo squid (Dosidicus gigas) mantle, fins and arms",
  "Héctor M Sarabia-Sainz",
  "Food Science and Biotechnology",
  "2018",
  "10.1007/s10068-017-0242-8",
  "The arms collagen presented the highest temperature (Tp) and enthalpy of transition.",
  "研究比较了大赤鱿外套膜、鳍和腕中的高交联胶原蛋白。腕部样品的热转变峰温和焓值最高，不能据此推算鱿鱼圈的烹饪时间。"
 ],
 [
  "中华绒螯蟹加工与可持续利用",
  "Status and prospects of product processing and sustainable utilization of Chinese mitten crab (Eriocheir sinensis)",
  "Fang Xu",
  "Heliyon",
  "2024",
  "10.1016/j.heliyon.2024.e32922",
  "the prospects of future product processing and sustainable utilization",
  "综述梳理了河蟹加工现状与综合利用方向。评估蟹壳的开发价值还需核对实际样品的组成和回收率。"
 ],
 [
  "四种烹饪方式对梭子蟹感官与滋味的影响",
  "Effects of four cooking methods on sensory and taste quality of Portunus trituberculatus",
  "Shanshan Shi",
  "Food Science & Nutrition",
  "2020",
  "10.1002/fsn3.1398",
  "Sensory evaluation and electronic tongue indicated that taste quality was different under four cooking methods.",
  "研究比较了水煮、蒸制和不同起始温度的四种组合，感官评价和电子舌均显示滋味差异。"
 ],
 [
  "普通章鱼不同组织与加工状态下的脂肪酸",
  "A Comparative Study of the Fatty Acid Profile of Non-Edible and Edible Tissues of Raw and Processed Common Octopus (Octopus vulgaris)",
  "Luis Freiría-Martínez",
  "Marine Drugs",
  "2025",
  "10.3390/md23050182",
  "The effect of the cooking process (40 min at 90 °C) and frozen storage (4 months at -18 °C) was analyzed.",
  "研究分别取普通章鱼的内脏、外套膜和腕，比较烹煮和冻藏条件下的脂肪酸组成。整份内脏的数据不能直接当作消化腺含量。"
 ],
 [
  "欧洲乌贼内壳的结构与形成",
  "The cuttlefish Sepia officinalis (Sepiidae, Cephalopoda) constructs cuttlebone from a liquid-crystal precursor",
  "Antonio G Checa",
  "Scientific Reports",
  "2015",
  "10.1038/srep11513",
  "a complex internal arrangement of calcified pillars and organic membranes",
  "研究观察到欧洲乌贼内壳中的钙化支柱和有机膜，讨论了这种多层结构如何形成。"
 ],
 [
  "虾加工副产物在食品包装膜中的应用",
  "Shrimp Processing By-Product as Sustainable Resources for Biodegradable and Active Food Packaging Films: A Review",
  "Wondemu Bogale Teseme",
  "Comprehensive Reviews in Food Science and Food Safety",
  "2026",
  "10.1111/1541-4337.70631",
  "it contains chitin, proteins, minerals, lipids, and carotenoids such as astaxanthin",
  "综述将虾头、壳和尾列为可利用的加工副产物，涉及几丁质、蛋白质和虾青素等成分。没有给出当前样品的实测含量。"
 ],
 [
  "不同养殖环境下河蟹的生化组成与品质",
  "The Biochemical Composition and Quality of Adult Chinese Mitten Crab Eriocheir sinensis Reared in Carbonate-Alkalinity Water",
  "Shihui Wang",
  "Foods",
  2024,
  "10.3390/foods13030362",
  "the edible yield, coloration, and nutritional and flavor quality",
  "研究分析了中华绒螯蟹肌肉、肝胰腺和性腺中的营养和呈味成分。比较不同样品前，需要对齐组织类型和养殖条件。"
 ],
 [
  "大赤鱿与剑鱼的组织脂肪酸特征",
  "Fatty acid biomarkers reveal the interaction between two highly migratory species in the Southern Humboldt System: the swordfish and its prey, the jumbo squid",
  "Marco Quispe-Machaca",
  "PeerJ",
  2025,
  "10.7717/peerj.19129",
  "the fatty acid profile of the digestive gland of D. gigas",
  "大赤鱿消化腺的脂肪酸分析涉及棕榈酸、油酸、EPA 和 DHA。不同器官的数值应分别比较。"
 ],
 [
  "海洋软体动物墨汁的化学组成",
  "Chemical composition of inks of diverse marine molluscs suggests convergent chemical defenses",
  "Charles D. Derby",
  "Journal of Chemical Ecology",
  2007,
  "10.1007/s10886-007-9279-0",
  "We found millimolar levels of total FAA and ammonium in these secretions",
  "研究分析了包括大赤鱿在内的多种软体动物的分泌物，检测了游离氨基酸和铵。多物种结果不宜直接用于单一墨汁样品的定量。"
 ]
].map(([title,en,author,journal,year,doi,quote,summary],id)=>({title,en,author,journal,year,doi,quote,summary,id,type:[1,5].includes(id)?'综述文献':'实验研究'}))
papers.push({id:9,title:'热加工对大赤鱿甲醛和二甲胺形成的影响',en:'Effects of thermal processing and various chemical substances on formaldehyde and dimethylamine formation in squid Dosidicus gigas',author:'Junli Zhu',year:2012,journal:'Journal of the Science of Food and Agriculture',doi:'10.1002/jsfa.5649',type:'实验研究',quote:'increased heating temperature and extended heating time at pH 6–7',summary:'在 pH 6–7 的大赤鱿上清液中，升高加热温度或延长加热时间时，研究者观察到甲醛和二甲胺水平升高。这项研究无法给出特定冻藏样品的甲醛含量。'})
function topic(q){
 if(/甲醛/.test(q)&&/鱿|外套膜/.test(q))return 9
 if(/鱿|外套膜/.test(q)&&/变硬|硬度|口感|加热|质构|持水性|烹调/.test(q))return 10
 if(/配料|法规|标准|添加剂|出口|合规/.test(q))return null
 if(/墨汁|墨囊|黑色素/.test(q))return 8
 if(/梭子|蒸蟹/.test(q))return 2
 if(/虾/.test(q))return 5
 if(/蟹壳|头胸甲|甲壳素/.test(q))return 1
 if(/蟹|螯|卵巢|步足/.test(q))return 6
 if(/章鱼/.test(q))return 3
 if(/乌贼|内壳/.test(q))return 4
 if(/消化腺|鱿鱼内脏|大赤鱿.*脂/.test(q))return 7
 if(/鱿|外套膜|胶原蛋白/.test(q))return 0
 return null
}
function panel(title){
 const drawer=$('#drawer'),body=$('#panel')
 body.replaceChildren();body.oninput=body.onchange=null
 const h=document.createElement('h2')
 h.textContent=title;body.append(h)
 if(!drawer.open)drawer.showModal()
 drawer.scrollTop=0
 $('#dismiss').focus({preventScroll:true})
 return body
}
function draft(question,follow=false){
 $('#drawer').close()
 if(!follow)show(null)
 input.value=question;input.oninput()
 input.focus({preventScroll:true})
 input.setSelectionRange(question.length,question.length)
 input.scrollIntoView({block:'center'})
}
const saved=new Set()
try{for(const id of JSON.parse(projectStorage.atlasSaved||'[]'))if(papers[id])saved.add(id)}catch{}
function listPapers(onlySaved=false){
 const div=panel(onlySaved?'我的收藏':'参考文献')
 button(div,onlySaved?'全部文献':'我的收藏（'+saved.size+'）',()=>listPapers(!onlySaved)).className='pill'
 button(div,'文献对比'+(basket.length?' · '+basket.length:''),()=>comparisonPage()).id='to-compare'
 if(onlySaved&&!saved.size)div.insertAdjacentHTML('beforeend','<p>在文献详情页选择“收藏文献”后，可在这里查看。</p>')
 for(const p of papers)if(!onlySaved||saved.has(p.id)){
  const row=document.createElement('div');row.className='source-row';div.append(row)
  const b=button(row,p.title,()=>evidence(p.id,onlySaved));basketButton(row,p.id);b.className='paper-link'
  b.insertAdjacentHTML('beforeend','<small>'+p.type+'　'+p.journal+' · '+p.year+'</small>')
 }
}
function evidence(id,onlySaved=false,sample=context.p){
 const p=papers[id],div=panel('文献溯源')
 div.insertAdjacentHTML('beforeend',`<div class="kicker">${p.type} · ${p.year}</div><h3>${p.title}</h3>
 <div lang="en">${p.en}</div><p>${p.author} 等<br>${p.journal}</p>
 <a href="https://doi.org/${p.doi}" target="_blank" rel="noopener">DOI　${p.doi} ↗</a>
 <h4>摘要原文节选</h4><blockquote><mark>${p.quote}</mark></blockquote>
 <h4>研究对象与证据范围</h4><p>${p.summary}</p>
 <div class="tools"><button class="pill" id="star"></button><button class="pill" id="copy-ref">复制引用</button></div>`)
 if(sample){div.insertAdjacentHTML('beforeend','<h4>样品适用性 · '+sample.label+'</h4>');grade(div,id,sample,'',sample===context.p?context.method:'')}
 basketButton(div,id)
 const jump=button(div,'文献对比',()=>comparisonPage(sample||context.p,basket.includes(id)?basket:[id,...basket]));jump.id='to-compare'
 const star=$('#star')
 function update(){star.textContent=saved.has(id)?'已收藏 ✓':'收藏文献'}
 update()
 star.onclick=()=>{
  saved.has(id)?saved.delete(id):saved.add(id)
  try{projectStorage.atlasSaved=JSON.stringify([...saved])}catch{}
  update()
 }
 $('#copy-ref').onclick=async e=>{
  const b=e.currentTarget
  const ref=p.author+' et al. '+p.en+'. '+p.journal+', '+p.year+'. https://doi.org/'+p.doi
  try{await navigator.clipboard.writeText(ref);b.textContent='已复制'}
  catch{const box=document.createElement('textarea');box.value=ref;div.append(box);box.select()}
 }
 button(div,'继续追问',()=>draft('《'+p.title+'》的研究结论适用于哪些样品和实验条件？',!!current&&!$('#thread').hidden&&$('.active:not(.exploring)')!==null)).className='primary'
 Lab.attach(div,()=>({kind:'文献',title:p.title,text:p.summary+'\nDOI '+p.doi,part:sample?.id,refs:[id]}),false)
 button(div,'查看文献列表',()=>listPapers(onlySaved)).className='more'
}
function answer(item){
 const node=document.createElement('article')
 const label=document.createElement('b')
 label.textContent=[item.model||'前端演示',item.level,item.mode].filter(Boolean).join(' · ')
 node.append(label)
 if(!item.demo){node.append(document.createElement('br'),'已记录问题。当前未连接 AI 服务或知识库。');return node}
 if(item.demo===3)return reply(node,item)
 const ref=papers.find(p=>item.q.includes(p.title))||papers[topic(item.q)]
 const prompt= item.level==='企业研判'?'请明确产品类别、加工方式和目标市场。原料研究不能替代现行法规及条款核查。':
  item.level==='科研分析'?'建议先核对取样部位、处理条件、检测方法和计量基准，再比较数据。':'可以从原料部位和加工方式入手，看看研究中的样品与你关心的食品是否相同。'
 const body=document.createElement('div')
 body.textContent=prompt
 node.append(body)
 if(ref&&item.mode!=='不引用'){
  const excerpt=document.createElement('div')
  excerpt.textContent='延伸阅读　'+ref.summary
  const cite=button(excerpt,'[1]',()=>evidence(ref.id));cite.className='citation';cite.title=ref.title
  node.append(excerpt)
  button(node,'[1] '+ref.title+' ↗',()=>evidence(ref.id)).className='more'
 }
 node.insertAdjacentHTML('beforeend','<small>前端演示，使用预设内容，未接入 AI。阅读材料仅按主题匹配。'+(!ref&&item.mode!=='不引用'?'未匹配到相关示例文献。':'')+'</small>')
 return node
}
