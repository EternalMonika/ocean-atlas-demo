
// Project-scoped browser storage. Private queries bypass the shared chat history.
const Knowledge=(()=>{
 const {action,esc,attach}=Lab
 const defaults=[
  ['图像','对虾样本','南美白对虾的腹部，关注肌肉弹性与解冻失水。','shrimp-abdomen','assets/shrimp.webp'],
  ['配料表','产品标签','配料表：虾仁、水、食盐、玉米淀粉、复合调味料（酱油、白砂糖）','shrimp-abdomen'],
  ['文献','鱿鱼烹煮研究',papers[10].summary+'\nDOI '+papers[10].doi,'squid-mantle'],
  ['检测报告','品质检测记录','模拟记录 · 大赤鱿外套膜，冻藏 30 天，硬度指数 54.2，持水指数 78.5。仅为流程演示。','squid-mantle'],
  ['表格','品质数据','示例数据 · 按组记录时间、硬度、弹性、持水和色差。','squid-mantle']]
 const pictures=[
  ['对虾',...defaults[0].slice(1)],
  ['河蟹','河蟹样本','中华绒螯蟹的头胸甲，关注蟹壳组成及副产物利用。','crab-shell','assets/crab.webp'],
  ['鱿鱼','鱿鱼样本','美洲大赤鱿外套膜，关注加热后的质构与持水性。','squid-mantle','assets/squid.webp']]
 const types=['文献','配料表','检测报告','图像','图表','表格','笔记']
 const records=()=>Lab.active().docs||[]
 const norm=v=>v.toLowerCase().replace(/\s+/g,'')
 const cap=32000
 function write(docs){
  const group=Lab.active(),old=group.docs
  group.docs=docs
  if(!Lab.persist()){group.docs=old;return false}
  return true
 }
 function add(d){
  if(!d.title.trim()||!d.text.trim()){Lab.notify('请补充资料名称和可检索文字');return false}
  if(d.text.length>cap)return Lab.notify('文字超出 32,000 字，请分段保存。')
  const doc={id:d.id||Date.now().toString(36),title:d.title.trim(),text:d.text.trim(),kind:d.kind,sample:d.sample,enabled:d.enabled??true}
  const duplicate=records().find(v=>v.title===doc.title&&v.text===doc.text&&v.id!==doc.id)
  if(duplicate)return Lab.notify('这份资料已经入库')
  if(write([doc,...records().filter(v=>v.id!==doc.id)])){$('#drawer').close();Lab.notify('已加入「'+Lab.active().name+'」的本地知识库');return true}
 }
 function terms(q){
  const words=norm(q).match(/[a-z0-9.]+|[\u4e00-\u9fff]+/g)||[]
  return [...new Set(words.flatMap(x=>x.length<3||/^[a-z0-9]/.test(x)?[x]:[x,...Array.from({length:x.length-1},(_,i)=>x.slice(i,i+2))]))].filter(x=>!['什么','怎么','多少','哪些','如何','请问','是否','可以','数据','报告','记录'].includes(x)||words.length===1&&x===words[0])
 }
 function search(q,joint=false){
  const candidates=records().filter(d=>d.enabled)
  if(joint)for(const p of papers)candidates.push({pub:p.id,title:p.title,text:p.summary,kind:'公共文献'})
  const keys=terms(q)
  return candidates.map(d=>{
   const title=norm(d.title),body=norm(d.text),hits=keys.filter(k=>title.includes(k)||body.includes(k))
   return {...d,hits,score:hits.reduce((v,k)=>v+Math.min(k.length,8)*(title.includes(k)?2:1),0)}
  }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score)
 }
 function excerpt(d){
  const first=d.hits.map(k=>d.text.toLowerCase().indexOf(k)).find(i=>i>=0)
  const start=Math.max(0,(first||0)-35)
  const snippet=d.text.slice(start,start+170)
  const match=d.hits.find(k=>snippet.toLowerCase().includes(k))
  if(!match)return esc(snippet)
  const j=snippet.toLowerCase().indexOf(match)
  return (start?'…':'')+esc(snippet.slice(0,j))+'<mark>'+esc(snippet.slice(j,j+match.length))+'</mark>'+esc(snippet.slice(j+match.length))+(start+170<d.text.length?'…':'')
 }
 function detail(id,back){
  const d=records().find(i=>i.id===id)
  if(!d)return Lab.notify('当前项目中已无该条记录')
  const el=panel('本地资料')
  el.insertAdjacentHTML('beforeend',`<div class="kicker">${esc(d.kind)} · ${d.enabled?'参与检索':'已停用'}</div><h3>${esc(d.title)}</h3><div class="tools"></div><p class="lab-copy">${esc(d.text)}</p>`)
  const bar=el.querySelector('.tools')
  action(bar,'编辑',()=>editDoc(d))
  if(back)action(bar,'返回结果',back)
  const del=action(bar,'移除',()=>{
   if(del.textContent!=='确认移除'){del.textContent='确认移除';return}
   if(write(records().filter(v=>v.id!==id))){$('#drawer').close();vault()}
  })
 }
 function ask(q,joint=false){
  q=q.trim().slice(0,600)
  const el=panel('资料问答 · 检索演示')
  el.insertAdjacentHTML('beforeend',`<p class="muted">仅在当前浏览器检索「${esc(Lab.active().name)}」，不写入聊天历史。按关键词显示原文片段。</p><input id="kb-question" maxlength="600" aria-label="检索问题" placeholder="输入问题或关键词"><div class="tools kb-scope"></div><div id="kb-hits"></div>`)
  const field=$('#kb-question');field.value=q
  const bar=el.querySelector('.tools')
  for(const [label,mode] of [['仅私有库',false],['联合公共文献',true]]){
   const b=action(bar,label,()=>ask(field.value,mode));b.setAttribute('aria-pressed',String(mode===joint))
  }
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)ask(field.value,joint)}
  const hits=search(q,joint),results=$('#kb-hits')
  results.innerHTML=`<h4>${hits.length?'命中 '+hits.length+' 份资料':'未找到相符资料'}</h4><div class="muted">${hits.length?'按匹配程度展示前 8 项，结果需回到原始材料核对。':'试试更短的关键词，或先导入资料。'}</div>`
  for(const d of hits.slice(0,8)){
   const b=action(results,'',()=>d.pub!=null?evidence(d.pub):detail(d.id,()=>ask(q,joint)),'paper-link')
   b.innerHTML=`<b>${esc(d.title)} ↗</b><small>${esc(d.kind)}　·　${d.pub!=null?'公共':'项目私有'}</small><div class="snippet">${excerpt(d)}</div>`
  }
  action(el,'管理知识库',()=>vault(),'more')
 }
 function editDoc(d={}){
  const el=panel(d.id?'编辑本地资料':'添加文字资料')
  el.insertAdjacentHTML('beforeend',`<label>资料名称<input id="doc-title" maxlength="140"></label><label>类型<select id="doc-type">${options(types)}</select></label><label>内容<textarea id="doc-body" maxlength="${cap}" placeholder="粘贴研究笔记、检验结果或资料片段"></textarea></label>`)
  $('#doc-title').value=d.title||'';$('#doc-body').value=d.text||'';$('#doc-type').value=d.kind||'笔记'
  action(el,'保存到本项目',()=>{if(add({...d,title:$('#doc-title').value,kind:$('#doc-type').value,text:$('#doc-body').value}))vault()},'primary')
 }
 function vault(){
  Lab.page('vault','私有知识库','智能工具')
  studio.insertAdjacentHTML('beforeend',`<div class="sample vault-banner"><div><div class="kicker">项目资料 · 仅本机</div><h3>${esc(Lab.active().name)}</h3><span class="muted" id="doc-count"></span></div><div class="tools" id="vault-tools"></div></div>
  <p class="muted">通过右上角切换或新建项目，分开管理个人与企业资料。示例只加入当前项目。资料仅保存在当前浏览器。没有账号权限或加密保护，清除网站数据会移除记录。请使用脱敏样例。</p>
  <section class="sample"><div class="kb-find"><input id="kb-filter" type="search" placeholder="查找文件名、内容，或输入问题" aria-label="查找私有资料"><button id="kb-ask" class="primary">检索问答</button></div><div id="doc-list"></div></section>`)
  const tools=$('#vault-tools'),field=$('#kb-filter')
  action(tools,'导入文件',()=>reader(null,true),'primary')
  action(tools,'添加笔记',()=>editDoc())
  action(tools,'个人示例',()=>{if(add({kind:'检测报告',title:'大赤鱿冻藏试验 · 演示',text:defaults[3][2]}))fill()})
  action(tools,'企业示例',()=>{if(add({kind:'检测报告',title:'虾仁生产批次对照 · 演示',text:'企业样例 · 虾仁批次 X01 和 X02 分别记录解冻失水、包装及贮藏情况。请核对测量条件和批次记录。'}))fill()})
  function fill(){
   const list=$('#doc-list'),q=norm(field.value)
   const docs=records()
   $('#doc-count').textContent=docs.length+' 份资料 · '+docs.filter(d=>d.enabled).length+' 份参与检索'
   list.replaceChildren()
   for(const d of docs.filter(v=>norm(v.text+v.title).includes(q))){
    const row=document.createElement('div');row.className='doc-row'
    const b=action(row,'',()=>detail(d.id),'doc-title')
    b.innerHTML=`<span class="grade">${esc(d.kind)}</span><div><b>${esc(d.title)}</b><small>${esc(d.text.slice(0,70))}</small></div>`
    const toggle=action(row,d.enabled?'参与检索':'已停用',()=>{if(write(docs.map(v=>v===d?{...v,enabled:!v.enabled}:v)))fill()})
    toggle.setAttribute('aria-pressed',String(d.enabled));list.append(row)
   }
   if(!list.children.length)list.innerHTML='<div class="lab-empty">'+(q?'没有匹配资料':'加入个人示例后可检索“冻藏 30 天的硬度”，企业示例可检索“虾仁批次”。')+'</div>'
  }
  field.oninput=fill
  $('#kb-ask').onclick=()=>ask(field.value||'冻藏')
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#kb-ask').click()}
  fill()
 }
 async function readPDF(file){
  if(location.protocol==='file:')throw Error('本地文件模式无法加载 PDF 模块。请通过演示网址打开，或粘贴文字。')
  const pdf=await import('./assets/pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc=new URL('assets/pdf.worker.min.mjs',location.href).href
  const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false,stopAtErrors:true})
  try{
   const doc=await task.promise,lines=[]
   for(let i=1;i<=Math.min(10,doc.numPages);i++){
    const page=await doc.getPage(i),data=await page.getTextContent()
    const text=data.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').trim()
    if(text)lines.push('第 '+i+' 页\n'+text)
    if(lines.join('\n').length>cap)break
   }
   return lines.join('\n\n')
  }finally{await task.destroy()}
 }
 async function readDocx(file){
  const key='word/document.xml'
  const data=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name===key&&f.originalSize<6000000})
  if(!data[key])throw Error('请检查 DOCX 文件或分段粘贴。')
  const xml=fflate.strFromU8(data[key])
  if(/<!DOCTYPE/i.test(xml))throw Error('不支持该文档格式。')
  const tree=new DOMParser().parseFromString(xml,'application/xml')
  return Array.from(tree.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n')
 }
 let tempUrl,serial=0
 function release(){serial++;if(tempUrl)URL.revokeObjectURL(tempUrl);tempUrl=null}
 document.addEventListener('labroute',release)
 async function reader(saved=null,importing=false){
  Lab.page('reader','多模态识别','智能工具')
  const pageId=serial
  studio.insertAdjacentHTML('beforeend',`<div class="scan-grid"><section class="sample"><div class="kicker">本地识读</div><h3>${importing?'导入项目资料':'选择素材'}</h3>
   <input type="file" id="scan-file" accept=".jpg,.jpeg,.webp,.png,.pdf,.txt,.docx,.csv,.xlsx" hidden>
   <button id="dropfile"><svg viewBox="0 0 24 24"><path d="M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5"/></svg><b>选择或拖入一个文件</b><small>图片、PDF、DOCX、TXT、CSV 或 XLSX</small></button>
   <div class="muted">图片与文档最多 10 MB，表格 2 MB。PDF 读取前 10 页文字层。只在本机处理，确认入库后保存文字。</div>
   <h4>演示样例</h4><div id="scan-demos" class="tools"></div><div id="media"></div><div id="reading" role="status"></div></section>
   <section id="readout" class="sample lab-form"></section></div>`)
  const inputFile=$('#scan-file'),drop=$('#dropfile'),status=$('#reading'),out=$('#readout')
  let request=0
  function picture(index){
   const [,title,text,sample,image]=pictures[index]
   request++;status.textContent=''
   render({kind:'图像',title,text,sample,image,sim:true})
  }
  function demo(i){
   const [kind,title,text,sample,image]=defaults[i]
   request++;status.textContent=''
   render({kind,title,text,sample,image,sim:true,rows:i===4?demoData():null})
  }
  defaults.forEach(([kind],i)=>action($('#scan-demos'),kind,()=>demo(i)))
  drop.onclick=()=>inputFile.click()
  inputFile.onchange=()=>{if(inputFile.files[0])read(inputFile.files[0]);inputFile.value=''}
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
  drop.ondragleave=()=>drop.classList.remove('over')
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');if(e.dataTransfer.files[0])read(e.dataTransfer.files[0])}
  async function read(file){
   const ticket=++request,valid=()=>pageId===serial&&ticket===request
   status.textContent='正在读取…'
   try{
    const ext=file.name.split('.').pop().toLowerCase()
    if(!file.size||file.size>10000000)throw Error('请选择非空且不超过 10 MB 的文件。')
    let d={title:file.name,kind:'文献',text:''}
    if(['jpg','jpeg','webp','png'].includes(ext)){
     const image=await createImageBitmap(file)
     d.info=image.width+' × '+image.height+' 像素';image.close()
     if(!valid())return
     if(tempUrl)URL.revokeObjectURL(tempUrl)
     tempUrl=URL.createObjectURL(file);d.image=tempUrl;d.kind='图像'
    }else if(['xlsx','csv'].includes(ext)){
     d.rows=await LabFiles.parse(file);d.kind='表格'
     d.text=d.rows.map(r=>r.join('　')).join('\n')
     d.info=(d.rows.length-1)+' 行数据 · '+d.rows[0].length+' 列'
    }else if(ext==='txt')d.text=await file.text()
    else if(ext==='pdf')d.text=await readPDF(file)
    else if(ext==='docx')d.text=await readDocx(file)
    else throw Error('暂不支持该文件格式。')
    if(!valid())return
    if(/配料表|配料[:：]/.test(d.text))d.kind='配料表'
    if(/检测报告|检测结果/.test(d.text))d.kind='检测报告'
    status.textContent=d.text.length>cap?'仅展示和保存前 32,000 字。':!d.text&&!d.image?'没有可提取的文字，请粘贴原文。':''
    d.text=d.text.slice(0,cap);render(d)
   }catch(e){if(valid())status.textContent=(/[\u4e00-\u9fa5]/.test(e.message)?e.message:'读取失败，请检查格式、加密状态或文字层。')+' 当前预览未替换。'}
  }
  function render(d){
   const {rows,image,sim}=d
   const suggested=context.infer(d.title+' '+d.text)
   let p=context.part(d.sample)||suggested||Lab.sample()
   const preview=$('#media');preview.replaceChildren()
   if(image){
    if(sim){
     const choices=document.createElement('div');choices.className='tools picture-pick';preview.append(choices)
     pictures.forEach(([label,,,,src],i)=>action(choices,label,()=>picture(i)).setAttribute('aria-pressed',String(image===src)))
    }
    const img=document.createElement('img');img.alt=d.title;img.src=image;preview.prepend(img)
   }else if(rows){
    preview.innerHTML='<div class="grid-scroll"><table class="lab-table">'+rows.slice(0,6).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table></div>'
   }else preview.innerHTML='<div class="insight"><b>文本预览</b><div>'+esc(d.text.slice(0,180))+'</div></div>'
   out.innerHTML=`<div class="kicker">${sim?'预设样例':'文件内容'}　·　${esc(d.info||d.kind)}</div><h3>${esc(d.title)}</h3>
   <label>资料类型<select id="read-type">${options(types)}</select></label><div class="fields" id="samples"></div>
   <div class="muted">${image?'图片仅供预览。示例物种为预设，上传图片请手动确认物种与部位，未运行视觉模型。':'按标题、文本关键词或当前图谱预填样品，请核对。'}</div>
   <label>可检索文字与观察记录<textarea id="scan-text" rows="5" maxlength="${cap}" placeholder="输入图像描述，或粘贴需要核对的标签文字"></textarea></label>
   <div class="tools" id="read-actions"></div>`
   for(const b of document.querySelectorAll('#scan-demos button'))b.setAttribute('aria-pressed',String(!!sim&&b.textContent===d.kind))
   const type=$('#read-type'),body=$('#scan-text'),actions=$('#read-actions')
   type.value=d.kind;body.value=d.text
   function controls(){
    actions.replaceChildren()
    const snap=()=>({title:d.title,kind:type.value,text:body.value,sample:p.id,sim:!!sim,image:sim?image:undefined,tableDemo:!!(rows&&sim)})
    action(actions,'加入私有库',()=>{if(add(snap()))vault()},'primary')
    if(rows)action(actions,'分析表格',()=>{
     const indexes=rows[0].map((_,j)=>j).filter(j=>{
      const vals=rows.slice(1).filter(r=>String(r[j]).trim()).map(r=>Number(r[j])).filter(Number.isFinite)
      return vals.length>=3&&Math.min(...vals)<Math.max(...vals)
     })
     if(!indexes.length)return Lab.notify('需要至少一列含 3 个非恒定数值的指标')
     context.choose(p);analysisPage({source:d.title,rows,sim:!!sim,xi:indexes[0],yi:indexes[1]??indexes[0]})
    })
    if(type.value==='配料表')action(actions,'核查配方',()=>formulaPage({name:d.title,sample:p.id,raw:body.value.slice(0,2600)}))
    if(type.value==='检测报告')action(actions,'品质排查',()=>qualityPage({sample:p.id,notes:body.value.slice(0,800)}))
    if(type.value==='文献')action(actions,'相关文献',()=>comparisonPage(p,recommend(p,body.value).slice(0,2)))
    action(actions,'确认并查看图谱',()=>navigatePart(p))
    action(actions,'带入问答',()=>{context.choose(p);draft('关于'+p.title+'，请结合这份'+type.value+'核对研究条件。\n'+body.value.slice(0,400))})
    attach(actions,()=>({kind:'识别',title:d.title,text:p.title+' · '+type.value+'\n'+body.value,part:p.id,state:snap()}))
   }
   type.onchange=controls;sampleForm($('#samples'),p,v=>{p=v});controls()
  }
  if(saved)render({...saved,rows:saved.tableDemo?demoData():null})
  else if(importing)out.innerHTML='<h3>等待导入</h3><p>请先选择文件，核对识读结果后点击「加入私有库」。</p>'
  else demo(0)
 }
 $('#reader').onclick=()=>reader()
 $('#attach').onclick=()=>reader(null,true)
 $('#vault').onclick=()=>vault()
 $('#fresh').addEventListener('click',()=>{if($('#cite span').textContent==='私有库')$('#cite span').textContent='引用'})
 return {reader,vault,search,ask}
})()

document.addEventListener('projectchange',()=>{
 const id=$('.destination[aria-current="page"]')?.id
 if(['vault','team','forecast','reader'].includes(id))$('#'+id).click()
})
