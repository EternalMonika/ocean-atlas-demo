
let activeLayer=0
const inner=p=>['liver','ovary','ink','digestive','bone'].includes(p.key)
const muscle=p=>['claw','legs','fin','arms','mantle','abdomen'].includes(p.key)
const flavour=['甘氨酸','丙氨酸','精氨酸','谷氨酸','游离氨基酸']
const layerDefs=[
 ['全部部位',()=>true,''],
 ['外部形态',p=>!inner(p),'隐藏内部器官，查看外部结构'],
 ['内部组织',inner,'透视显示已标注的内部组织'],
 ['肌肉分布',muscle,'突出含肌肉的取样区域，轮廓为示意'],
 ['营养成分',p=>p.list.some(c=>!['几丁质','黑色素','碳酸钙'].includes(c)),'点击部位查看成分示例，颜色不代表含量'],
 ['风味物质',p=>p.list.some(c=>flavour.includes(c)),'突出含呈味氨基酸示例的部位，未标注不代表不含'],
 ['副产物利用',resourceFor,'仅突出收录了开发案例的部位']
]
function layerInfo(p){
 const area=$('#layer-note')
 area.replaceChildren()
 if(!activeLayer)return
 const [,test,tip]=layerDefs[activeLayer]
 const any=Object.values(species.parts).some(test)
 const info=activeLayer===4?p.list.filter(c=>!['几丁质','黑色素','碳酸钙'].includes(c)).join('、'):activeLayer===5?p.list.filter(c=>flavour.includes(c)).join('、'):activeLayer===6?resourceFor(p)?.use:''
 area.textContent=any?tip:'此物种暂无对应条目，可切换物种或返回全部部位。'
 if(info)button(area,p.label+' · '+info+' ↗',()=>activeLayer===6?resourcePage(resourceFor(p),p):compound(info.split('、')[0]))
}
function applyLayer(i){
 clearTimeout(hoverTimer)
 activeLayer=i
 const test=layerDefs[i][1]
 const first=Object.values(species.parts).find(test)
 drawing.dataset.layer=i
 for(const g of drawing.querySelectorAll('[data-part]')){
  const p=species.parts[g.dataset.part]
  const off=!test(p)
  g.classList.toggle('outside',off)
  g.classList.toggle('conceal',off&&(i===1||g.classList.contains('callout')))
  if(g.hasAttribute('role')){
   g.setAttribute('tabindex',off?'-1':'0')
   g.setAttribute('aria-hidden',String(off))
  }
 }
 ;[...$('#layers').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
 if(!test(selected)&&first)selectPart(first)
 $('.readout').hidden=comparing||!first
 layerInfo(selected)
 $('figcaption').hidden=!!i
}
layerDefs.forEach(([title],i)=>button($('#layers'),title,()=>{
 if(comparing){comparing=false;pair=[];renderComparison()}
 query.value='';search();applyLayer(i)
}))
