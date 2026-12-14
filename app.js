const $=s=>document.querySelector(s),input=$('textarea'),dialog=$('dialog')
let group=0,records=[],current=null
try{records=JSON.parse(projectStorage.oceanDemoChats||'[]')}catch{}
function button(parent,label,action){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=action;parent.append(b);return b
}
function levelIndex(){return levels.indexOf(selectedLevel)}
function cards(){
 $('#cards').replaceChildren()
 for(const [img,title] of examples[levelIndex()].slice(group*3,group*3+3)){
 const b=button($('#cards'),'',()=>{context.set(null);context.capture(title);input.value=title;input.oninput();input.focus()})
 b.className='card'
 b.innerHTML='<img alt="" src="assets/'+img+'.webp"><span>知识库</span><b>'+title+'<i><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></i></b>'
 }}
$('#shuffle').onclick=()=>{group=1-group;cards()}
function popup(title,message){
 $('dialog h2').textContent=title;$('#details').textContent=message;dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
$('#user').onclick=()=>popup('访客体验','此页面仅用于展示交互设计，与原站无隶属关系。聊天内容只保存在当前浏览器。')
$('#plan').onclick=()=>popup('会员计划','前端演示版不提供订阅或支付。')
$('#help').onclick=()=>popup('反馈与帮助','点击示例可填入问题。Enter 发送，Shift + Enter 换行。对话仅保存在当前浏览器中。')
$('#menu').onclick=()=>document.body.classList.add('open')
document.addEventListener('click',e=>{
 if(!e.target.closest('#cite'))toggle(false)
 if(!e.target.closest('#model, #thinking'))closeThinking()
 if(!e.target.closest('#menu,summary'))document.body.classList.remove('open')
})
function toggle(open){
 $('#options').hidden=!open;$('#cite').setAttribute('aria-expanded',String(open))
}
$('#cite').onclick=()=>toggle($('#options').hidden)
$('#options').onclick=e=>{if(e.target.matches('button'))$('#cite span').textContent=e.target.textContent}
const model=$('#model'),thinking=$('#thinking'),levels=[...thinking.querySelectorAll('button')]
const modelName=$('#model-name').textContent
let selectedLevel=levels[0]
function selectLevel(option){
 selectedLevel=option
 input.placeholder=['想了解哪种水产品的营养或食用知识？','请输入产品类型、加工方式或目标市场…','请输入研究对象、实验条件或研究问题…'][levelIndex()]
 group=0
 cards()
 document.dispatchEvent(new Event('levelchange'))
 for(const item of levels)item.setAttribute('aria-checked',String(item===option))
 $('#level').textContent=option.value
 model.dataset.level=levels.indexOf(option)+1
 model.setAttribute('aria-label',modelName+'，思考强度，'+option.value)
}
try{selectedLevel=levels.find(item=>item.value===projectStorage.oceanThinkingLevel)||selectedLevel}catch{}
selectLevel(selectedLevel)
function closeThinking(){
 if(thinking.hidden)return
 thinking.hidden=true
 model.setAttribute('aria-expanded','false')
}
function placeThinking(){
 if(thinking.hidden)return
 const bar=$('.bar').getBoundingClientRect()
 const above=bar.top-8,below=window.innerHeight-bar.bottom-8
 const down=above<thinking.scrollHeight+2 && below>above
 thinking.classList.toggle('below',down)
 thinking.style.maxHeight=Math.max(0,down?below:above)+'px'
}
function openThinking(){
 toggle(false)
 thinking.hidden=false
 model.setAttribute('aria-expanded','true')
 placeThinking()
 selectedLevel.focus({preventScroll:true})
}
model.onclick=()=>thinking.hidden?openThinking():closeThinking()
model.onkeydown=e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openThinking()}
}
for(const item of levels)item.onclick=()=>{
 selectLevel(item)
 try{projectStorage.oceanThinkingLevel=item.value}catch{}
 closeThinking()
 model.focus({preventScroll:true})
}
thinking.onkeydown=e=>{
 if(e.key==='Escape'){
  closeThinking()
  model.focus({preventScroll:true})
  return
 }
 const i=levels.indexOf(e.target)
 const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:levels.length-1}[e.key]
 if(next===undefined)return
 e.preventDefault()
 levels[(next+levels.length)%levels.length].focus()
}
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#model, #thinking'))closeThinking()
})
window.addEventListener('resize',placeThinking)
input.oninput=()=>{
 $('#send').disabled=!input.value.trim()
 const suggest=/含量|如何|多少|加工|温度|冻|变化/.test(input.value)&&!input.value.includes('取样条件：')
 $('#refine').classList.toggle('suggest',suggest)
 $('#refine span').textContent=suggest?'完善问题 · 补充取样条件':'完善问题'
}
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(input.value.trim())$('form').requestSubmit()}
}
function historyList(){
 const list=$('#recent');list.replaceChildren()
 const add=(parent,r)=>button(parent,r[0].q,()=>show(r))
 records.slice(0,4).forEach(r=>add(list,r))
 const all=button(list,'查看全部',()=>{
 popup('历史对话',records.length?'':'暂无历史对话')
 records.forEach(r=>add($('#details'),r))
 })
 all.insertAdjacentHTML('beforeend',' <svg style="width:13px;height:13px;vertical-align:middle" viewBox="0 0 24 24"><path d="M12 4H4v16h16v-8M14 10l7-7m-6 0h6v6"/></svg>')
}
function switchPage(id){
 clearTimeout(hoverTimer)
 closeThinking()
 const exploring=id!=='home'
 const studio=['process','resources','network','papers','molecules','desk','explore','design','analysis','reports','quality','formula','develop','reader','team','vault','forecast'].includes(id)
 const parent=$('#'+id)?.closest('details');if(parent)parent.open=true
 if(id==='home')renderScope()
 document.dispatchEvent(new CustomEvent('labroute',{detail:id}))
 $('#studio').hidden=!studio
 if(!studio)$('#studio').replaceChildren()
 $('#atlas').hidden=!exploring||studio
 $('main').classList.toggle('exploring',exploring)
 document.querySelectorAll('.destination').forEach(el=>{
  if(el.id===id)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
 if(exploring)$('video').pause()
 else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('video').play().catch(()=>{})
}
function show(r){
 if(r?.at(-1)?.scope){const s=r.at(-1).scope;context.set(context.part(s.id),s.chemical,s.method)}
 switchPage('home')
 current=r;dialog.close();$('main').classList.toggle('active',!!r)
 input.value='';input.oninput()
 const thread=$('#thread');thread.replaceChildren()
 for(const item of r||[]){
 const p=document.createElement('p');p.textContent=item.q;thread.append(p,answer(item))
 }
 historyList();window.scrollTo(0,r?document.body.scrollHeight:0)
}
$('#fresh').onclick=()=>{context.set(null);show(null)}
$('#home').onclick=()=>{
 if(!$('.exploring'))return
 switchPage('home')
 window.scrollTo(0,current?document.body.scrollHeight:0)
}
$('form').onsubmit=e=>{
 e.preventDefault()
 if(!input.value.trim())return
 if($('#cite span').textContent==='私有库'){
  const q=input.value.trim()
  input.value='';input.oninput()
  return Knowledge.ask(q)
 }
 current=current||[]
 current.push({demo:3,scope:context.capture(input.value.trim()),q:input.value.trim(),model:modelName,level:selectedLevel.value,mode:$('#cite span').textContent==='引用'?'知识库':$('#cite span').textContent})
 records=[current,...records.filter(r=>r!==current)]
 try{projectStorage.oceanDemoChats=JSON.stringify(records)}catch{}
 show(current);input.focus()
}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)$('video').pause()
historyList()
$('#drawer').onclose=()=>{if($('#drawer').open)return;$('#panel').replaceChildren();$('#panel').oninput=$('#panel').onchange=null}
$('#dismiss').onclick=()=>$('#drawer').close()
$('#drawer').onclick=e=>{if(e.target===$('#drawer')&&e.clientX<e.target.getBoundingClientRect().left)e.target.close()}
$('#references').onclick=()=>listPapers()
renderScope()
