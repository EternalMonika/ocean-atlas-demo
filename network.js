
const nodeTypes={
 species:['物种','#348be1','M-10 0Q-2-11 7 0Q-2 11-10 0M7 0L12-5V5Z M-5-1v1'],
 part:['部位','#089e99','M0-11Q14-9 0 11Q-14-9 0-11ZM0-4v1'],
 chemical:['成分','#ec913d','M-9 0L-4-9H5L10 0L5 9H-4Z M-5 0L-2-5'],
 target:['指标','#cb688b','M-9 8V0M0 8V-8M9 8V-4'],
 process:['加工','#8768ce','M-4-9H4M-2-9V-3L-9 9H9L2-3V-9M-5 3H5'],
 study:['文献','#587697','M-7-9H7V9H-7ZM-3-4H3M-3 1H2']
}
function networkPage(p=context.p||catalogue.shrimp.parts.head,c=context.chemical){
 const known=p.list.includes(c)||c==='甲醛'&&p.species===catalogue.squid.name
 if(!known)c=p.id==='shrimp-head'?'虾青素':p.list[0]
 context.set(p,c,p===context.p?context.method:'')
 openStudio('network','知识关系图谱','知识探索')
 const s=owner(p),ids=recommend(p,c==='甲醛'?'大赤鱿甲醛':p.id==='squid-mantle'&&context.method==='加热'?'鱿鱼加热':p.title),r=resourceFor(p)
 const method=context.method||'加热'
 studio.insertAdjacentHTML('beforeend',`<div class="net-filter"><div id="samples" class="fields"></div><label>关注成分<select id="focus-mol">${options([...p.list,...(s.id==='squid'?['甲醛']:[])])}</select></label></div>
 <div class="net-layout"><div class="map-box sample"><div class="net-key">${Object.values(nodeTypes).map(([label,tone])=>'<span style="--tone:'+tone+'">'+label+'</span>').join('')}</div>
 <svg id="web" viewBox="0 0 680 515" aria-label="可拖动和缩放的知识网络"><g id="scene"></g></svg>
 <div class="tools net-bar"><span>拖动节点或画布，点选查看关联</span><button class="pill" id="less">−</button><button class="pill" id="plus">＋</button><button class="pill" id="restore">复位</button></div></div>
 <section class="sample" id="node-info" aria-live="polite"></section></div>`)
 sampleForm($('#samples'),p,v=>networkPage(v))
 $('#focus-mol').value=c;$('#focus-mol').onchange=e=>networkPage(p,e.target.value)
 const nodes=[
  ['part',p.label,328,242,p.note,()=>navigatePart(p,c),'进入部位图谱'],
  ['species',s.name,124,134,s.latin+' · '+s.category,()=>navigatePart(p,c),'查看物种'],
  ['chemical',c,494,112,c==='甲醛'?'以该物质为加热研究指标，未标注组织含量。':'部位成分示例，可查询其他物种中的收录记录。',()=>compound(c),conformers[c]?'查看 3D 结构':'查看成分详情'],
  ['target',p.focus,511,350,'当前部位的可选研究指标。连线代表研究方向，不表示已验证的作用关系。',()=>draft('如何研究'+p.title+'的'+p.focus+'？'),'带入问答'],
  ['process',method,304,431,'在模拟页面调整处理时间和温度，查看示意曲线。',()=>processPage(p),'加工模拟'],
  ['study',papers[ids[0]].year+' 年研究',116,322,papers[ids[0]].title,()=>evidence(ids[0]),'查阅文献'],
  ['study',papers[ids[1]].year+' 年资料',321,58,papers[ids[1]].title+'。延伸阅读，仅作研究背景。',()=>evidence(ids[1]),'查阅文献']
 ]
 const links=[[0,1,'所属物种'],[0,2,c==='甲醛'?'研究主题':'成分示例'],[0,3,'关注指标'],[0,4,'模拟条件'],[0,5,'主题文献'],[0,6,'延伸阅读']]
 const other=located(c).find(v=>v.species!==p.species)||located(c).find(v=>v!==p)
 if(other){
  nodes.push(['part',other.label,605,235,other.title+'也收录了'+c+'。',()=>networkPage(other,c),'切换到该部位'])
  links.push([2,7,'同成分'])
 }else if(r){
  nodes.push(['process','开发利用',605,235,r.use+'。'+r.route,()=>resourcePage(r,p),'查看路线'])
  links.push([2,7,'相关方向'])
 }
 const web=$('#web'),scene=$('#scene'),info=$('#node-info')
 let scale=1,x=0,y=0,drag,start=-1
 const transform=()=>scene.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`)
 function zoom(mult){
  const z=Math.min(2.8,Math.max(.68,scale*mult))
  x=340-(340-x)*z/scale;y=258-(258-y)*z/scale;scale=z;transform()
 }
 function place(){
  links.forEach(([a,b],i)=>{
   const edge=scene.children[i],u=nodes[a],v=nodes[b]
   edge.firstChild.setAttribute('d',`M${u[2]} ${u[3]}L${v[2]} ${v[3]}`)
   edge.lastChild.setAttribute('transform',`translate(${(u[2]+v[2])/2+(b===7?25:0)} ${(u[3]+v[3])/2+(b===7?7:2)})`)
  })
  nodes.forEach(([, ,u,v],i)=>scene.children[links.length+i].setAttribute('transform',`translate(${u} ${v})`))
 }
 function pathTo(a,b){
  const queue=[[a]],seen=new Set([a])
  for(const path of queue){
   const k=path.at(-1)
   if(k===b)return path
   for(const l of links)if(l.slice(0,2).includes(k)){
    const v=l[0]===k?l[1]:l[0]
    if(!seen.has(v)){seen.add(v);queue.push([...path,v])}
   }
  }
  return []
 }
 function detail(i){
  const [type,name,,,desc,fn,label]=nodes[i],route=pathTo(start<0?0:start,i)
  links.forEach(([a,b],k)=>scene.children[k].classList.toggle('lit',route.includes(a)&&route.includes(b)))
  nodes.forEach((n,k)=>scene.children[links.length+k].classList.toggle('lit',k===i||k===start))
  info.innerHTML=`<div class="kicker" style="color:${nodeTypes[type][1]}">${nodeTypes[type][0]}</div><h3>${name}</h3><p>${desc}</p>`
  button(info,label+' ↗',fn).className='more'
  info.insertAdjacentHTML('beforeend',`<hr><h4>关联路径</h4><div id="trail">${route.length>1?route.map(k=>nodes[k][1]).join(' → '):start===i?'再选择一个节点查看路径':s.name+' → '+p.label+' → '+c}</div>`)
  button(info,start<0?'设为路径起点':'清除起点',()=>{start=start<0?i:-1;detail(i)}).className='pill'
  info.insertAdjacentHTML('beforeend','<h4>相关研究</h4>')
  button(info,'对比两篇文献 ↗',()=>comparisonPage(p,ids.slice(0,2))).className='more'
  button(info,'带入问答',()=>draft(p.title+'与'+c+'相关的研究有哪些？请核对样品条件。')).className='primary'
  info.insertAdjacentHTML('beforeend','<small class="muted">关系按示例库整理，连线不代表因果。</small>')
 }
 scene.innerHTML=links.map(([a,b,label])=>`<g class="edge"><path/><g><rect x="-34" y="-11" width="68" height="22" rx="11"/><text y="5">${label}</text></g></g>`).join('')+
 nodes.map(([type,name],i)=>`<g class="vertex" data-node="${i}" style="--tone:${nodeTypes[type][1]}" role="button" aria-label="${name}" tabindex="0"><circle class="halo" r="${i?32:42}"/><circle r="${i?24:33}"/><path d="${nodeTypes[type][2]}"/><text y="${i?49:60}">${name}</text></g>`).join('')
 place();detail(0)
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(web.getScreenCTM().inverse())
 web.onpointerdown=e=>{
  const v=e.target.closest('.vertex'),pt=point(e)
  drag={pt,i:v?+v.dataset.node:-1,moved:false}
  web.setPointerCapture(e.pointerId)
 }
 web.onpointermove=e=>{
  if(!drag||!web.hasPointerCapture(e.pointerId))return
  const pt=point(e),dx=pt.x-drag.pt.x,dy=pt.y-drag.pt.y
  if(!drag.moved&&Math.hypot(dx,dy)<5)return
  drag.moved=true;drag.pt=pt
  if(drag.i<0){x+=dx;y+=dy;transform();return}
  const n=nodes[drag.i]
  n[2]=Math.max(56,Math.min(624,n[2]+dx/scale));n[3]=Math.max(40,Math.min(450,n[3]+dy/scale));place()
 }
 web.onpointerup=()=>{if(drag&&!drag.moved&&drag.i>=0)detail(drag.i);drag=null}
 web.onpointercancel=()=>drag=null
 web.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detail(+e.target.dataset.node)}}
 web.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.12:.88)}
 $('#plus').onclick=()=>zoom(1.25);$('#less').onclick=()=>zoom(.8);$('#restore').onclick=()=>networkPage(p,c)
}
$('#network').onclick=()=>networkPage()
