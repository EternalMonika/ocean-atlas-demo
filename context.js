
// Cross-page context contains catalogue IDs only. Full article snapshots live in chat history.
const context=(()=>{
 const part=id=>entries.find(p=>p.id===id)
 let state={}
 try{state=JSON.parse(sessionStorage.wjScope||'{}')||{}}catch{}
 function set(p,chemical='',method=''){
  if(!['生鲜','冷冻','冻藏','蒸制','水煮','熟制','干制','加热','烹煮'].includes(method)||!p)method=''
  state={id:p?.id,chemical:p?.list.includes(chemical)||chemical==='甲醛'&&p?.species===catalogue.squid.name?chemical:'',method}
  try{sessionStorage.wjScope=JSON.stringify(state)}catch{}
  document.dispatchEvent(new Event('samplechange'))
 }
 set(part(state.id),state.chemical,state.method)
 function choose(p){
  if(state.id!==p.id)set(p)
 }
 function infer(q){
  // A title can mention different organisms from the current sample.
  if(q.startsWith('针对')&&q.includes('《'))q=q.split('《')[0]
  const explicit=q.split('\n取样条件：').at(-1)
  const name=Object.values(catalogue).find(s=>explicit.includes(s.name))
  const s=name||catalogue[/梭子|蒸蟹/.test(q)?'swimming':/河蟹|蟹壳|螯|蟹腿/.test(q)?'crab':/虾头|虾壳|虾仁|对虾|虾加工|虾副产/.test(q)?'shrimp':/章鱼/.test(q)?'octopus':/乌贼/.test(q)?'cuttle':/鱿|大赤/.test(q)?'squid':'']
  const currentPart=part(state.id)
  if(currentPart&&questions(currentPart,levelIndex()).includes(q))return currentPart
  if(!s)return currentPart
  const group=Object.values(s.parts)
  return group.find(v=>explicit.includes(v.label)||v.questions?.includes(q))||
   s.parts[/蟹壳/.test(q)?'shell':/墨汁/.test(q)?'ink':/虾壳/.test(q)?'tail':/虾头/.test(q)?'head':/虾仁/.test(q)?'abdomen':/鱿鱼圈/.test(q)?'mantle':/鱿鱼内脏/.test(q)?'digestive':'']||
   (s.name===currentPart?.species?currentPart:group[0])
 }
 function capture(q){
  const p=infer(q)
  const clean=q.replace(/《[^》]*》/g,'')
  const method=clean.split('\n取样条件：').at(-1).match(/冷冻|冻藏|蒸制|水煮|熟制|干制|生鲜|加热|烹煮/)?.[0]
  set(p,clean.includes('甲醛')?'甲醛':p?.list.find(v=>clean.includes(v))||state.chemical,method||(!q.includes('取样条件：')&&p===part(state.id)?state.method:''))
  return {...state}
 }
 return {set,choose,part,infer,capture,get p(){return part(state.id)},get chemical(){return state.chemical},get method(){return state.method}}
})()
const owner=p=>catalogue[p.id.split('-')[0]]
function navigatePart(p,c=''){
 $('#drawer').close()
 comparing=false;pair=[];query.value='';activeLayer=0
 context.set(p,c||context.chemical,p===context.p?context.method:'')
 explore(owner(p),p)
}
function renderScope(){
 const el=$('#scope'),p=context.p
 el.hidden=!p;el.replaceChildren()
 if(!p)return
 const b=button(el,[p.species,p.label,context.chemical,context.method].filter(Boolean).join(' · '),()=>navigatePart(p))
 b.title='返回部位图谱'
 button(el,'×',()=>context.set(null)).setAttribute('aria-label','清除研究对象')
}
document.addEventListener('samplechange',renderScope)
