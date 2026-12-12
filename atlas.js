(() => {
 // Each marker joins a point on the animal to its label, in plate coordinates.
 const catalogue = {
  crustacean:{
   name:'中华绒螯蟹', latin:'Eriocheir sinensis', category:'甲壳类', draw:specimenArt.crab,
   parts:{
    shell:{
     label:'头胸甲', name:'头胸甲', english:'Carapace', marker:[412,243,380,76],
     note:'覆盖头胸部的硬壳，保护鳃和内脏。图中透过背甲展示了雌蟹的部分器官。',
     chemicals:'几丁质、碳酸钙、蛋白质',
     questions:['河蟹的头胸甲为什么这么硬？','蟹壳加热后为什么会变红？','蟹壳中的几丁质有哪些用途？']
    },
    claw:{
     label:'螯足', name:'螯足肌肉', english:'Cheliped muscle', marker:[195,115,100,60],
     note:'螯足位于步足前方，末端呈钳状。蟹钳内的肌肉控制螯指开合。',
     chemicals:'精氨酸、甘氨酸、丙氨酸',
     questions:['河蟹螯肉的甜味来自哪些氨基酸？','河蟹的螯肉和腿肉口感有何不同？','蒸制时间如何影响蟹螯肉的弹性？']
    },
    liver:{
     label:'肝胰腺', name:'肝胰腺', english:'Hepatopancreas', marker:[302,306,250,531],
     note:'位于头胸甲下，参与消化和脂质储存。蒸熟后，肝胰腺是蟹黄的一部分。',
     chemicals:'油酸、棕榈酸、亚油酸',
     questions:['河蟹的肝胰腺和卵巢有什么区别？','肝胰腺里的脂质如何影响蟹黄风味？','饲料能改变蟹肝胰腺的脂肪酸组成吗？']
    },
    legs:{
     label:'步足', name:'步足肌肉', english:'Walking leg muscle', marker:[594,324,688,178],
     note:'螯足后方的四对步足支撑身体并带动河蟹移动。蟹腿肉中的多种游离氨基酸参与呈味。',
     chemicals:'甘氨酸、丙氨酸、谷氨酸',
     questions:['蟹腿肉的鲜甜味主要来自哪些物质？','冷冻会改变蟹腿肉的弹性吗？','河蟹腿肉和躯干肉哪种更鲜甜？']
    },
    ovary:{
     label:'卵巢', name:'卵巢', english:'Ovary', marker:[407,358,510,531],
     note:'雌蟹的生殖器官，成熟后呈橙红色。它与肝胰腺共同构成通常所说的蟹黄。',
     chemicals:'DHA、EPA、花生四烯酸',
     questions:['雌蟹卵巢成熟时为什么变橙红？','雌蟹卵巢成熟后 DHA 会增加吗？','蟹卵巢和肝胰腺的脂肪酸有何不同？']
    }
   }
  },
  cephalopod:{
   name:'美洲大赤鱿', latin:'Dosidicus gigas', category:'头足类', draw:specimenArt.squid,
   parts:{
    mantle:{
     label:'外套膜', name:'外套膜肌肉', english:'Mantle muscle', marker:[522,147,665,87],
     note:'包裹内脏的筒状肌肉，收缩时推动水流喷出。常见的鱿鱼圈就切自这个部位。',
     chemicals:'牛磺酸、肌氨酸、胶原蛋白',
     questions:['哪些蛋白质影响鱿鱼外套膜的弹性？','鱿鱼圈为什么加热太久会变硬？','冻藏如何影响鱿鱼外套膜的持水性？']
    },
    fin:{
     label:'鳍', name:'鳍肌', english:'Fin muscle', marker:[388,109,224,65],
     note:'外套膜末端两侧的鳍帮助鱿鱼调整游动方向。鳍肌胶原蛋白中的氨基酸包括以下几种。',
     chemicals:'甘氨酸、脯氨酸、羟脯氨酸',
     questions:['鱿鱼鳍和外套膜的胶原蛋白一样吗？','鱿鱼鳍和鱿鱼筒为何口感不同？','如何估算鱿鱼鳍的胶原蛋白含量？']
    },
    digestive:{
     label:'消化腺', name:'消化腺', english:'Digestive gland', marker:[468,222,630,345],
     note:'位于外套膜内，参与食物消化和脂质储存。图中以透视方式显示它与墨囊的位置。',
     chemicals:'DHA、EPA、油酸',
     questions:['大赤鱿消化腺含哪些不饱和脂肪酸？','大赤鱿消化腺比肌肉含更多脂质吗？','食物如何影响大赤鱿消化腺的脂质？']
    },
    ink:{
     label:'墨囊', name:'墨囊', english:'Ink sac', marker:[440,208,211,198],
     note:'储存墨汁的囊状器官。受到威胁时，鱿鱼能经漏斗将墨汁喷出，干扰捕食者。',
     chemicals:'黑色素、牛磺酸、谷氨酸',
     questions:['鱿鱼墨汁为什么呈黑色？','鱿鱼墨汁的游离氨基酸有何作用？','鱿鱼墨汁的颜色在加热后会变化吗？']
    },
    arms:{
     label:'头腕部', name:'头腕部', english:'Head and arms', marker:[354,437,521,505],
     note:'包括头部、八条腕和两条较长的触腕。腕上的吸盘帮助抓握猎物，腕肌中含有多种结构蛋白。',
     chemicals:'胶原蛋白、肌动蛋白、肌球蛋白',
     questions:['鱿鱼的腕和触腕有什么区别？','鱿鱼腕肌的胶原蛋白如何影响口感？','为什么鱿鱼须和鱿鱼圈的口感不同？']
    }
   }
  }
 }
 const drawing=$('#drawing'), labels=$('#labels')
 let species, selected, hoverTimer
 function callout([key,{label,marker:[x,y,bx,by]}]){
  const side=Math.sign(bx-x), w=label.length*19+36
  const end=bx-side*(w/2), elbow=end-side*23
  return `<g data-part="${key}" class="callout" transform="translate(${bx} ${by})">
   <path class="leader" d="M${x-bx} ${y-by}L${elbow-bx} 0H${end-bx}"/>
   <g transform="translate(${x-bx} ${y-by})"><circle class="halo" r="13"/><circle class="spot" r="6"/></g>
   <rect x="${-w/2}" y="-20" width="${w}" height="40" rx="20"/>
   <text y="6" text-anchor="middle">${label}</text>
  </g>`
 }
 function select(key){
  clearTimeout(hoverTimer)
  if(key===selected)return
  selected=key
  const part=species.parts[key]
  drawing.querySelectorAll('[data-part]').forEach(g=>{
   const on=g.dataset.part===key
   g.classList.toggle('chosen',on)
   if(g.hasAttribute('role'))g.setAttribute('aria-pressed',String(on))
  })
  $('#part-name').textContent=part.name
  $('#english').textContent=part.english
  $('#description').textContent=part.note
  $('#chemicals').textContent=part.chemicals+'等'
  const list=$('#suggestions')
  list.replaceChildren()
  for(const question of part.questions){
   const item=button(list,question,()=>{
    show(null)
    input.value=question
    input.oninput()
    input.focus({preventScroll:true})
    input.setSelectionRange(question.length,question.length)
    input.scrollIntoView({block:'center'})
   })
   item.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>')
  }
 }
 function explore(id){
  clearTimeout(hoverTimer)
  switchPage(id)
  window.scrollTo(0,0)
  if(species===catalogue[id])return
  species=catalogue[id]
  selected=null
  $('#category').textContent=species.category+' · 部位图谱'
  $('#species').textContent=species.name
  $('#latin').textContent=species.latin
  drawing.innerHTML=`<svg class="plate" viewBox="0 0 760 620" role="group" aria-label="${species.name}部位图">
   ${specimenArt.defs}
   <g class="scale" aria-hidden="true"><circle cx="380" cy="310" r="280"/><circle cx="380" cy="310" r="247" stroke-dasharray="2 7"/>
    <path d="M380 21v18m0 542v18M91 310h18m542 0h18"/>
   </g>
   <g class="animal">${species.draw()}</g>
   <g class="annotations" aria-hidden="true">${Object.entries(species.parts).map(callout).join('')}</g>
  </svg>`
  drawing.querySelectorAll('.animal [data-part]').forEach(g=>{
   const key=g.dataset.part
   g.setAttribute('role','button')
   g.setAttribute('tabindex','0')
   g.setAttribute('aria-label',species.parts[key].label)
   g.addEventListener('focus',()=>select(key))
   g.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){
     event.preventDefault(); select(key); $('#suggestions button').focus()
    }
   })
  })
  for(const g of drawing.querySelectorAll('[data-part]')){
   // Avoid switching questions when the pointer quickly crosses another part on its way to the bubble.
   g.addEventListener('pointerenter',event=>{
    if(event.pointerType==='touch')return
    clearTimeout(hoverTimer)
    hoverTimer=setTimeout(()=>select(g.dataset.part),105)
   })
   g.addEventListener('pointerleave',()=>clearTimeout(hoverTimer))
   g.addEventListener('click',()=>select(g.dataset.part))
  }
  select(Object.keys(species.parts)[0])
 }
 labels.onclick=()=>{
  const hidden=drawing.classList.toggle('unlabelled')
  labels.setAttribute('aria-pressed',String(!hidden))
  $('#labels span').textContent=hidden?'显示标注':'隐藏标注'
 }
 for(const id of Object.keys(catalogue))$('#'+id).onclick=()=>explore(id)
})()
