
// Reference map for a local checklist. No automatic legal determinations.
const marketIndex={
 '中国大陆':[
  ['GB 7718—2011 · 4.1.3 配料表','https://www.nhc.gov.cn/zwgkzt/psp/201106/51950/files/e84256474d1445919246b4a41a87f172.pdf'],
  ['GB 2760—2024 · 附录 E 分类、附录 A 使用规定','https://scjg.huangshi.gov.cn/zwgk/xxgk/zcfg/202502/P020250211577117629990.pdf'],
  ['GB 7718—2025 · 发布公告（标准于 2027-03-16 实施）','https://www.nhc.gov.cn/bgt/c100270f/202509/819c17abf02c4884818c0f246d62f01b/files/2025%E5%B9%B4%E5%9B%BD%E5%AE%B6%E5%8D%AB%E7%94%9F%E5%81%A5%E5%BA%B7%E5%A7%94%E5%91%98%E4%BC%9A%E5%85%AC%E6%8A%A5%E7%AC%AC3%E6%9C%9F.pdf#page=3']],
 '欧盟':[
  ['EU 1169/2011 · 第 18、21 条及附件 II','https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng'],
  ['EC 1333/2008 · 附件 II，食品分类与使用条件','https://eur-lex.europa.eu/eli/reg/2008/1333/oj/eng']],
 '美国':[
  ['21 CFR ` 101.4 · 配料名称及列示','https://www.law.cornell.edu/cfr/text/21/101.4'],
  ['21 CFR ` 101.22 · 香料、色素及化学防腐剂标示','https://www.law.cornell.edu/cfr/text/21/101.22']]
}
const categoryHints={
 '冷冻水产品':'请区分原料冻品、调制冻品与熟制后冷冻的产品。',
 '熟制水产品':'请说明是否即食、是否罐藏以及包装形式。',
 '干制水产品':'请核对干制方式、复水状态和添加量计量基准。',
 '复合调味料':'请区分酱料、调味粉与水产制品，核实复合配料来源。',
 '其他或待定':'需要先明确产品形态、工艺、用途和适用分类编号。'
}
const foodBase=p=>({crab:'河蟹肉',swimming:'梭子蟹肉',shrimp:'虾仁',squid:'鱿鱼肉',cuttle:'乌贼肉',octopus:'章鱼肉'})[owner(p).id]
function formulaPage(seed={}){
 const {action,attach,esc}=Lab
 const p=context.part(seed.sample)||context.p||catalogue.shrimp.parts.abdomen
 context.choose(p)
 const defaults=foodBase(p)+'、水、食盐、白砂糖、复合调味料（酱油、香辛料）、山梨酸钾'
 Lab.page('formula','配方与标准核查','产业应用')
 studio.insertAdjacentHTML('beforeend',`<p class="muted">按示例词表拆分原料与添加剂，提供人工复核线索。未接入实时法规数据库，不能作出合规或放行判定。</p>
 <div class="design-layout formula-layout"><section class="sample lab-form"><h3>产品与配料</h3>
 <label>产品名称<input id="recipe-name" maxlength="90"></label>
 <div class="fields"><label>目标市场<select id="market">${options(Object.keys(marketIndex))}</select></label>
 <label>产品类别<select id="food-type">${options(Object.keys(categoryHints))}</select></label></div>
 <label>配料表<textarea id="ingredients" rows="6" maxlength="2600" placeholder="以逗号、顿号或换行分隔，可同时输入添加量"></textarea></label>
 <div class="tools"><input type="file" accept=".txt,.csv" id="label-file" hidden><button id="upload-recipe" class="more">导入 TXT / CSV</button>
 <button class="more" id="recipe-demo">载入示例</button></div><p class="muted">UTF-8 文本，每行一项或按逗号分隔。只在本地读取。示例中的配料组合不代表允许使用。</p>
 <button class="primary" id="review">核查配料</button><div id="law-links"></div></section>
 <section class="sample" id="review-sheet" aria-live="polite"></section></div>`)
 const name=$('#recipe-name'),market=$('#market'),type=$('#food-type'),raw=$('#ingredients')
 name.value=seed.name??foodBase(p)+'调制品'
 market.value=seed.market||'中国大陆';type.value=seed.type||'冷冻水产品';raw.value=seed.raw??defaults
 $('#upload-recipe').onclick=()=>$('#label-file').click()
 $('#label-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  if(file.size>50000||!/\.(txt|csv)$/i.test(file.name))return Lab.notify('请选择不超过 50 KB 的 TXT 或 CSV 文件。')
  const content=(await file.text()).trim()
  if(!raw.isConnected)return
  if(content.length>2600||content.includes('\uFFFD'))return Lab.notify('请提供 2600 字以内的 UTF-8 文本。')
  raw.value=content;render()
 }
 $('#recipe-demo').onclick=()=>{raw.value=defaults;render()}
 function render(){
  const area=$('#review-sheet'),rules=marketIndex[market.value],input=raw.value.trim().replace(/^配料(表)?\s*[:：]\s*/,'')
  const tokens=input.replace(/[（()）：:，、;；\n]/g,',').split(',').map(v=>v.trim().replace(/^"|"$/g,'')).filter(Boolean)
  const parts=[]
  for(const v of tokens){
   if(/^\d+(?:\.\d+)?\s*(mg\/kg|g\/kg|%|％|克|毫克|g|kg)$/i.test(v)&&parts.length)parts[parts.length-1]+=' '+v
   else parts.push(v)
  }
  $('#law-links').innerHTML='<h4>原文与版本核对</h4>'+rules.map(([title,url])=>`<a target="_blank" rel="noopener" href="${url}">${title} ↗</a>`).join('')+'<p class="muted">请按生产日期、销售地区和产品分类复核适用版本、修订及例外条款。</p>'
  if(!parts.length||parts.length>60||!name.value.trim()){area.innerHTML='<p role="alert">请填写产品名称并提供 1–60 项配料。</p>';return}
  const rows=parts.map(v=>{
   const add=/山梨酸|苯甲酸|磷酸|抗坏血酸|柠檬酸|味精|谷氨酸钠|卡拉胶|黄原胶|亚硫酸|添加剂|着色剂|色素|香精|防腐剂|增稠剂|E\s?\d{3}/i.test(v)
   const complex=/复合|复配|酱油|调味料|调味酱|调味粉/.test(v)
   const animal=/虾|蟹|鱿|鱼|章鱼|乌贼|贝|海鲜/.test(v)
   const simple=/^(水|食盐|盐|白砂糖|蔗糖|糖|淀粉|香辛料|白糖|植物油|生姜|辣椒|胡椒粉|柠檬汁|葱|蒜|芝麻|砂糖|食用油|玉米淀粉)/.test(v)
   const amount=/\d\s*(mg\/kg|g\/kg|%|％)/i.test(v)
   const group=add?'添加剂线索':complex?'复合配料':animal?'水产原料':simple?'配料':'待识别'
   const note=add?(amount?'核对标示用量、折算基准及适用条件。':'待补充具体用量、单位和使用目的。')+(market.value==='美国'?'标示条款不能证明许可，需另核对使用依据。':'核对分类、限量和例外。'):complex?'索取完整子配料表，核对带入成分及其功能。':animal?'核实物种、原料名称和致敏信息。':simple?'核对规范名称及配料顺序。':'未匹配示例词表，请核对身份与技术资料。'
   return {v,group,note,rule:market.value==='美国'&&add&&!/山梨酸|苯甲酸|香精|防腐|色素|着色/.test(v)?0:add?1:0,missing:add&&!amount}
  })
  const count=rows.filter(v=>v.missing).length
  const hints=categoryHints[type.value]
  area.innerHTML=`<div class="kicker">${esc(market.value)} · ${esc(type.value)}</div><h3>${esc(name.value)}</h3>
   <div class="stat-strip"><div>拆分条目<b>${rows.length}</b></div><div>添加剂线索<b>${rows.filter(v=>v.group==='添加剂线索').length}</b></div><div>用量待补<b>${count}</b></div></div>
   <div class="insight"><b>分类待核实</b><div>${hints}</div>下列条目均需复核。点击条目下方的条款可查看资料。</div>
   <div class="ingredient-list">${rows.map(({v,group,note,rule})=>`<div><b>${esc(v)}</b><span class="grade ${group==='待识别'?'none':''}">${group}</span><p>${note}</p><a href="${rules[rule][1]}" target="_blank" rel="noopener">${rules[rule][0]} ↗</a></div>`).join('')}</div><div class="tools" id="review-actions"></div>`
  const state={sample:p.id,name:name.value.trim(),raw:raw.value,market:market.value,type:type.value}
  const text=[market.value+' · '+type.value,hints,'原始配料表　'+raw.value,...rows.map(x=>x.v+'　'+x.group+'　'+x.note+'　'+rules[x.rule][0]),...rules.map(r=>r.join('　')),'以上为前端词表匹配，未对产品作合规判定。'].join('\n')
  const tools=$('#review-actions')
  attach(tools,()=>({kind:'配方',title:state.name+' · '+state.market,part:p.id,text,state}))
  action(tools,'带入问答',()=>draft(state.name+'在'+state.market+'销售，拟归类为'+state.type+'。配料表为'+state.raw+'。请列出需要核对的资料与标准。'))
 }
 for(const el of [name,market,type,raw])el.oninput=render
 $('#review').onclick=()=>{render();$('#review-sheet').scrollIntoView({block:'nearest'})}
 render()
}
$('#formula').onclick=()=>formulaPage()

const productFormats=[
 ['即食小食','熟制水产品','独立小袋','比较原切和重组形态，对照弹性与碎裂率。','比较小袋与分格包装的携带便利性及开封体验。','口感一致性、失重率与包装完整性','食盐、白砂糖'],
 ['冷冻调理品','冷冻水产品','分份冷冻袋','比较原切与成型方案，记录解冻后的重量和尺寸。','比较单份与家庭装的分取便利性和包装破损率。','冻融稳定性、解冻失水与复热质构','水、玉米淀粉、食盐'],
 ['风味酱料','复合调味料','单份酱包','比较颗粒型和细腻型，记录涂抹性与香气表现。','比较小袋和罐装的分装一致性与残留量。','分层情况、黏度与风味保持','水、植物油、食盐'],
 ['干制零食','干制水产品','防潮小袋','比较薄片和条状两种形态，记录干燥前后的质量变化。','比较不同包装材料的阻湿表现，核对密封完整性。','含水量、色差与咀嚼感','食盐、白砂糖']]
const flavorIdeas=[['原味','突出原料风味，设置不加调味料的感官对照。',''],['香辣','比较辛香强度，记录辣度是否掩盖原料风味。','辣椒、香辛料'],['柠檬','比较酸感与清香，观察与原料鲜味是否协调。','柠檬汁'],['葱香','比较葱香与原料气味的平衡，分开评价前香与余味。','葱、植物油']]
function developPage(seed={}){
 const {action,attach,esc}=Lab
 let p=context.part(seed.sample)||context.p||catalogue.crab.parts.legs
 const st={audience:'年轻消费者',form:0,taste:0,market:'中国大陆',brief:'',priority:'口感体验',...seed}
 context.choose(p)
 Lab.page('develop','水产品研发方案','产业应用')
 studio.insertAdjacentHTML('beforeend',`<div class="design-layout"><section class="sample lab-form"><h3>产品需求</h3>
 <label>研发目标<textarea id="brief" rows="3" maxlength="600" placeholder="例如，面向年轻消费者开发一款柠檬风味即食蟹肉小食"></textarea></label>
 <div id="samples" class="fields"></div>
 <div class="fields"><label>目标客群<select id="audience">${options(['年轻消费者','家庭用户','餐饮渠道','户外人群'])}</select></label>
 <label>销售市场<select id="dev-market">${options(Object.keys(marketIndex))}</select></label>
 <label>产品形态<select id="product-type">${options(productFormats.map(v=>v[0]))}</select></label>
 <label>风味方向<select id="taste">${options(flavorIdeas.map(v=>v[0]))}</select></label></div>
 <label>首要目标<select id="priority">${options(['口感体验','成本控制','携带便利','原料利用'])}</select></label>
 <div class="tools advance"><button class="primary" id="generate">生成研发初案</button><button class="more" id="dev-demo">载入示例</button></div>
 <p class="muted">根据关键词和选项匹配示例模板。变更目标后请重新生成，成品工艺和保质期需另行验证。</p>
 </section><section class="sample" id="proposal"></section></div>`)
 const brief=$('#brief'),form=$('#product-type'),taste=$('#taste'),audience=$('#audience'),market=$('#dev-market'),priority=$('#priority')
 const fillSample=()=>sampleForm($('#samples'),p,v=>{p=v;context.choose(p);render()})
 fillSample()
 brief.value=st.brief;form.selectedIndex=st.form;taste.selectedIndex=st.taste
 audience.value=st.audience;priority.value=st.priority;market.value=st.market
 for(const el of [form,taste,audience,market,priority])el.onchange=render
 function infer(){
  const q=brief.value.trim()
  if(!q)return render()
  const known=Object.values(catalogue).find(v=>q.includes(v.name))||catalogue[/梭子/.test(q)?'swimming':/鱿/.test(q)?'squid':/章鱼/.test(q)?'octopus':/乌贼|墨鱼/.test(q)?'cuttle':/虾/.test(q)?'shrimp':/蟹/.test(q)?'crab':'']
  if(known){
   p=Object.values(known.parts).find(v=>q.includes(v.label))||(known.name===p.species?p:null)||Object.values(known.parts).find(muscle)
   context.choose(p);fillSample()
  }
  const fi=[/即食|小食/,/冷冻|速冻/,/酱料|调味|酱/,/干制|干货/].findIndex(r=>r.test(q))
  if(fi!==-1)form.selectedIndex=fi
  for(const el of [audience,taste,market,priority]){
   const v=[...el.options].find(o=>q.includes(o.value.slice(0,2)))
   if(v)el.value=v.value
  }
  render()
 }
 $('#dev-demo').onclick=()=>{brief.value='面向年轻消费者开发一款柠檬风味即食蟹肉小食，重视携带便利。';infer()}
 $('#generate').onclick=()=>{infer();$('#proposal').scrollIntoView({block:'nearest'})}
 function render(){
  const model=productFormats[form.selectedIndex],flavor=flavorIdeas[taste.selectedIndex],byproduct=seed.byproduct&&p.id==='shrimp-head',base=byproduct?'虾头调味基料':foodBase(p)
  const title=flavor[0]+(byproduct?'虾头':base)+model[0]
  const refs=recommend(p,p.title).slice(0,2)
  const material=byproduct?'仅为候选基料。试制前需核实原料用途、批次、提取工艺及质量规格。':muscle(p)?'以可食肌肉为候选原料，核对规格、批次和分离得率。':'当前图谱部位仅作研究线索，本案以同种可食肌肉为候选原料，不推定该部位可食用。'
  const focus=['比较两组感官记录和仪器指标，核对是否一致。','按相同净含量拆分原料、损耗与包材成本。','对比单手开启、携带和食用后的收纳体验。','记录原料总重、可用部分与副产物去向。'][priority.selectedIndex]
  const pack=['独立小份','多份可分装','大包装分装','轻便小份'][audience.selectedIndex]
  const rows=[
   ['产品定位',market.value+' · '+audience.value+' · '+priority.value+'。'+focus],
   ['原料筛选',p.title+'。'+material],
   ['风味设计',flavor[1]],
   ['候选方案对比','方案 A　'+model[3]+'\n方案 B　'+model[4]],
   ['包装构想',model[2]+' · '+pack+'。验证密封与材料适用性。'],
   ['品质验证',model[5]+'。保留原料对照，记录批间差异。'],
   ['待验证事项','复核配方与目标市场要求，补充试制成本、稳定性数据及专业安全评估。']]
  const query=base+' '+model[0]+' 加工'
  const url='https://patents.google.com/?q='+encodeURIComponent(query)
  const div=$('#proposal')
  div.innerHTML=`<div class="kicker">产品概念 · 待试制</div><h3>${title}</h3>
  ${brief.value.trim()?'<div class="insight">'+esc(brief.value.trim())+'</div>':''}
  ${rows.map(([h,t],i)=>`<div class="check-line"><i>${i+1}</i><div><b>${h}</b><p class="lab-copy">${esc(t)}</p></div></div>`).join('')}
  <details><summary>参考研究与专利检索</summary><a href="${esc(url)}" rel="noopener" target="_blank">检索「${query}」相关专利 ↗</a><p class="muted">资料仅供背景调研，专利命中情况和权利状态需另行核查。</p></details>
  <div class="tools" id="dev-actions"></div>`
  for(const i of refs)action(div.querySelector('details'),papers[i].title+' ↗',()=>evidence(i,false,p),'more')
  const tools=$('#dev-actions')
  const state={byproduct,audience:audience.value,form:form.selectedIndex,taste:taste.selectedIndex,market:market.value,brief:brief.value,priority:priority.value,sample:p.id}
  const raw=[...new Set([base,...model[6].split('、'),...flavor[2].split('、')].filter(Boolean))].join('、')
  const text=['产品概念，仅为前端示例。',brief.value,...rows.map(r=>r.join('　')),'候选配料（未核查）　'+raw,'专利检索入口　'+url].filter(Boolean).join('\n')
  state.recipe={name:title,sample:p.id,market:market.value,type:model[1],raw}
  action(tools,'核查候选配方',()=>formulaPage(state.recipe),'primary')
  attach(tools,()=>({kind:'研发',part:p.id,title,state,text,refs}))
  action(tools,'带入问答',()=>draft('针对'+title+'，'+rows[0][1]+'如何验证'+model[5]+'？'))
 }
 if(seed.brief&&!seed.audience)infer();else render()
}
$('#develop').onclick=()=>developPage()
