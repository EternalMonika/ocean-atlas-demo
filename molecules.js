
const casNumber={"牛磺酸": "107-35-7", "DHA": "6217-54-5", "EPA": "10417-94-4", "虾青素": "472-61-7", "甘氨酸": "56-40-6", "丙氨酸": "56-41-7", "谷氨酸": "56-86-0", "精氨酸": "74-79-3", "油酸": "112-80-1", "棕榈酸": "57-10-3", "亚油酸": "60-33-3", "花生四烯酸": "506-32-1", "肌氨酸": "107-97-1", "脯氨酸": "147-85-3", "羟脯氨酸": "51-35-4", "甲醛": "50-00-0"}
const elementStyle={C:['#364e6d','碳'],O:['#ef5258','氧'],N:['#087edb','氮'],H:['#e1edf8','氢'],S:['#efad24','硫']}
const located=c=>entries.filter(p=>p.list.includes(c))
function drawModel(canvas,m,interactive=false){
 const ctx=canvas.getContext('2d')
 let yaw=.25,pitch=-.34,zoom=1,hydrogen=m.atoms.length<=24
 const mid=[1,2,3].map(i=>m.atoms.reduce((s,a)=>s+a[i],0)/m.atoms.length)
 const xyz=m.atoms.map(([e,x,y,z])=>[x-mid[0],y-mid[1],z-mid[2],e])
 const radius=Math.max(...xyz.map(([x,y,z])=>Math.hypot(x,y,z)))
 function draw(){
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  const scale=zoom*Math.min(.44*w,.63*h)/(radius+.55)
  const coords=xyz.map(([x,y,z,e])=>{
   const u=z*Math.cos(yaw)-x*Math.sin(yaw)
   return [w/2+scale*(x*Math.cos(yaw)+z*Math.sin(yaw)),h/2+scale*(y*Math.cos(pitch)-u*Math.sin(pitch)),y*Math.sin(pitch)+u*Math.cos(pitch),e]
  })
  const r=Math.min(h*.087,scale*(m.atoms.length>40?.37:.32))
  const items=[]
  coords.forEach(([x,y,z,e])=>{
   if(!hydrogen&&e==='H')return
   items.push([z,()=>{
    const d=r*(e==='H'?.65:1)
    const g=ctx.createRadialGradient(x-d*.32,y-d*.4,0,x,y,d)
    g.addColorStop(0,'white');g.addColorStop(.55,elementStyle[e][0]);g.addColorStop(1,e==='H'?'#a4bcd3':'#1a3956')
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,d,0,Math.PI*2);ctx.fill()
   }])
  })
  for(const [a,b,n] of m.bonds){
   const [x,y,z,e]=coords[a],[X,Y,Z,E]=coords[b]
   if(!hydrogen&&(e==='H'||E==='H'))continue
   const angle=Math.atan2(Y-y,X-x)
   items.push([(z+Z)/2-.12,()=>{
    ctx.lineWidth=r*(n===1?.46:.26);ctx.strokeStyle='#819bb5';ctx.lineCap='round'
    for(let j=0;j<n;j++){
     const d=(j-(n-1)/2)*r*.55,dx=d*Math.sin(angle),dy=-d*Math.cos(angle)
     ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(X+dx,Y+dy);ctx.stroke()
    }
   }])
  }
  items.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint())
 }
 draw()
 if(!interactive)return
 let prev
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);prev=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)||!prev)return
  yaw+=(e.clientX-prev[0])*.014;pitch-=(e.clientY-prev[1])*.014;prev=[e.clientX,e.clientY];draw()
 }
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();yaw+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;pitch+=e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0;draw()
 }
 const change=v=>{zoom=Math.min(2.4,Math.max(.55,zoom*v));draw()}
 canvas.onwheel=e=>{e.preventDefault();change(e.deltaY>0?.9:1.1)}
 const controls=$('#mol-controls')
 for(const [name,fn] of [['−',()=>change(.85)],['＋',()=>change(1.16)],['复位',()=>{yaw=.25;pitch=-.34;zoom=1;draw()}]])button(controls,name,fn).className='pill'
 const hb=button(controls,'氢原子',()=>{hydrogen=!hydrogen;hb.setAttribute('aria-pressed',String(hydrogen));draw()})
 hb.className='pill';hb.setAttribute('aria-pressed',String(hydrogen))
}
const formulaHTML=m=>m.formula.replace(/\d+/g,n=>'<sub>'+n+'</sub>')
function compound(c){
 const m=conformers[c],hits=located(c)
 const p=hits.includes(context.p)||c==='甲醛'&&context.p?.species===catalogue.squid.name?context.p:hits[0]||catalogue.squid.parts.mantle
 context.set(p,c,p===context.p?context.method:'')
 const panelBody=panel(c)
 if(m){
  panelBody.insertAdjacentHTML('beforeend',`<div class="muted">${m.name}　·　${formulaHTML(m)}　·　${m.weight} g/mol<br>CAS　${casNumber[c]}</div>
   <canvas id="mol" tabindex="0" aria-label="拖动或使用方向键旋转分子" width="880" height="570"></canvas>
   <div class="elements">${[...new Set(m.atoms.map(a=>a[0]))].map(e=>'<span style="--tone:'+elementStyle[e][0]+'">'+e+' '+elementStyle[e][1]+'</span>').join('')}</div>
   <div id="mol-controls" class="tools"></div>
   <small class="muted">拖动旋转，滚轮缩放。球棍图展示一种计算构象。<br><a href="https://pubchem.ncbi.nlm.nih.gov/compound/${m.cid}" target="_blank" rel="noopener">结构来源　PubChem CID ${m.cid} ↗</a></small>`)
  drawModel($('#mol'),m,true)
 }else panelBody.insertAdjacentHTML('beforeend','<p>该条目为物质类别、大分子或无机成分，本库未提供单分子构象。</p>')
 panelBody.insertAdjacentHTML('beforeend','<h4>'+(hits.length?'收录部位 · '+hits.length:'加工研究示例')+'</h4><div class="tools" id="locations"></div>')
 for(const v of hits)button($('#locations'),v.species+' · '+v.label,()=>navigatePart(v,c)).className='pill'
 if(hits.length)button(panelBody,'在图谱中反查',()=>{navigatePart(p,c);query.value=c;search()}).className='more'
 else panelBody.insertAdjacentHTML('beforeend','<p>此处关联大赤鱿加热研究，不标注组织实测含量。</p>')
 button(panelBody,'查看知识关系图谱',()=>networkPage(p,c)).className='more'
 button(panelBody,'查看主题文献',()=>evidence(topic(p.title+c))).className='more'
 Lab.attach(panelBody,()=>({kind:'物质',title:c,chemical:c,part:p.id,text:(m?m.name+' · '+m.formula+' · PubChem CID '+m.cid+'\n':'')+'关联部位　'+(hits.map(v=>v.title).join('、')||'加工研究示例')}),false)
 button(panelBody,'带入问答',()=>draft(c==='甲醛'?'大赤鱿加热研究能否解释特定样品的甲醛含量？':p.title+'中的'+c+'有哪些研究依据？')).className='primary'
}
function moleculePage(){
 openStudio('molecules','化学物质库','知识探索')
 studio.insertAdjacentHTML('beforeend','<div class="tools"><input id="find-mol" type="search" aria-label="检索物质" placeholder="搜索中文名、英文名、分子式或 CID"><span class="muted" id="mcount"></span></div><div id="gallery"></div>')
 const group=$('#gallery'),field=$('#find-mol')
 function fill(){
  group.replaceChildren()
  const terms=[...new Set([...Object.keys(conformers),...entries.flatMap(p=>p.list)])]
  for(const c of terms){
   const m=conformers[c]
   if(![c,m?.name,m?.formula,m?.cid,({DHA:'二十二碳六烯酸',EPA:'二十碳五烯酸',几丁质:'甲壳素 chitin'})[c]].join(' ').toLowerCase().includes(field.value.trim().toLowerCase()))continue
   const b=button(group,'',()=>compound(c))
   b.innerHTML=(m?'<canvas width="400" height="205"></canvas>':'')+'<b>'+c+'</b><small>'+(m?formulaHTML(m)+'　·　3D':located(c).length+' 个收录部位')+'</small>'
   if(m)drawModel(b.firstChild,m)
  }
  $('#mcount').textContent=group.childElementCount?'共 '+group.childElementCount+' 项，点选查看结构与部位':'暂无匹配，试试 DHA 或牛磺酸'
 }
 field.oninput=fill;fill()
}
$('#molecules').onclick=moleculePage
