
function forecastPage(seed={}){
 const {action,esc,attach}=Lab
 let p=context.part(seed.sample)||Lab.sample()
 context.choose(p)
 Lab.page('forecast','品质预测','智能工具')
 studio.insertAdjacentHTML('beforeend','<div id="model-tabs" class="tools"></div><div id="prediction"></div>')
 const root=$('#prediction')
 let local=seed.custom?seed:null
 const specs=[
  ['加热与质构','硬度指数','heat','加热温度',30,120,80,'℃','time','加热时间',0,60,15,'分钟',(t,x)=>30+53*(1-Math.exp(-((t/95)**2)*x/27))],
  ['贮藏与持水','持水指数','cold','贮藏温度',-30,10,-18,'℃','days','贮藏时间',0,120,30,'天',(t,x)=>93*Math.exp(-(.003+.012*((t+30)/30)**2)*x)],
  ['风味与感官','感官指数','aroma','香气指数',0,100,55,'分','taste','滋味指数',0,100,63,'分',(t,x)=>Math.max(0,91-.007*(x-67)**2-.006*(t-57)**2)],
  ['原料与得率','得率指数','solids','原料干物质',5,60,30,'%','loss','加工损失指数',0,100,20,'分',(t,x)=>(32+t)*(1-x/120)]
 ]
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
 const fixed=x=>Number.isFinite(x)?Number(x.toPrecision(4)):'—'
 const curves=$('#model-tabs')
 const base=action(curves,'参数模拟',()=>mode(false)),actual=action(curves,'本地数据试算',()=>mode(true))
 function mode(custom){
  base.setAttribute('aria-pressed',String(!custom));actual.setAttribute('aria-pressed',String(custom))
  if(custom)fitPage();else scenarios()
 }
 function layout(note){
  root.innerHTML=`<p class="muted">${note}</p><div class="design-layout forecast-grid"><section class="sample lab-form" id="predict-input"></section><section class="sample" id="predict-result"></section></div>`
  return [$('#predict-input'),$('#predict-result')]
 }
 function scenarios(){
  const [controls,out]=layout('虚构函数与示意范围，未使用物种实测数据。物种和部位仅作记录，不可用于工艺决策、保质期或安全判断。')
  let metric=seed.metric??0,baseline=seed.baseline||null
  const values={...seed}
  controls.innerHTML=`<h3>预测条件</h3><div class="fields" id="samples"></div>
   <label>预测方向<select id="metric">${options(specs.map(s=>s[0]))}</select></label><div id="knobs"></div>
   <div class="tools" id="baseline"></div><div class="muted" id="anchor"></div>`
  sampleForm($('#samples'),p,v=>{p=v;context.choose(p);baseline=null;render()})
  const field=$('#metric');field.selectedIndex=metric
  field.onchange=()=>{metric=field.selectedIndex;baseline=null;knobs()}
  function knobs(){
   const spec=specs[metric],knobs=$('#knobs');knobs.replaceChildren()
   for(const offset of [2,8]){
    const [key,title,min,max,initial,unit]=spec.slice(offset)
    values[key]=clamp(Number(values[key]??initial),min,max)
    knobs.insertAdjacentHTML('beforeend',`<label>${title}<output id="show-${key}"></output><input id="slide-${key}" type="range" min="${min}" max="${max}" value="${values[key]}"></label>`)
    $('#slide-'+key).oninput=e=>{values[key]=Number(e.target.value);render()}
   }
   render()
  }
  function render(){
   const [label,name,key,tName,,,td,tu,key2,xName,lo,hi,xd,xu,fn]=specs[metric]
   const t=values[key],x=values[key2],y=fn(t,x)
   const band=v=>[Math.max(0,v-6),Math.min(100,v+6)]
   const bounds=band(y),anchor=$('#baseline');anchor.replaceChildren()
   $('#show-'+key).textContent=t+' '+tu;$('#show-'+key2).textContent=x+' '+xu
   action(anchor,baseline?'更新基准':'设为基准',()=>{baseline={t,x};render()})
   action(anchor,'重置',()=>{baseline=null;values[key]=td;values[key2]=xd;knobs()})
   const diff=baseline?y-fn(baseline.t,baseline.x):0
   $('#anchor').textContent=baseline?'基准为 '+baseline.t+' '+tu+'、'+baseline.x+' '+xu+'，橙线表示基准曲线。':'设为基准后，调节任意参数即可对比两组结果。'
   const X=v=>48+464*(v-lo)/(hi-lo),Y=v=>244-v*2.2
   const series=Array.from({length:61},(_,i)=>lo+(hi-lo)*i/60)
   const line=(a,side)=>series.map(v=>[X(v),Y(side==null?fn(a,v):band(fn(a,v))[side])])
   const point=(a,b,col)=>`<circle cx="${X(b)}" cy="${Y(fn(a,b))}" r="6" fill="${col}" stroke="white" stroke-width="2"/>`
   let svg='<svg class="pred-chart" viewBox="0 0 548 296" role="img" aria-label="'+name+'变化示意">'
   for(const v of [0,25,50,75,100])svg+=`<path d="M48 ${Y(v)}H512" stroke="#d9e7f4"/><text x="36" y="${Y(v)+4}" text-anchor="end">${v}</text><text x="${48+4.64*v}" y="265" text-anchor="middle">${lo+(hi-lo)*v/100}</text>`
   svg+=`<polygon points="${line(t,0).concat(line(t,1).reverse()).join(' ')}" fill="#d7edff"/>
    <polyline stroke="#0882e2" stroke-width="3" points="${line(t).join(' ')}"/>
    ${baseline?'<polyline stroke="#ea9237" stroke-dasharray="5 5" stroke-width="2.5" points="'+line(baseline.t).join(' ')+'"/>'+point(baseline.t,baseline.x,'#ea9237'):''}
    <path stroke="#597a98" stroke-dasharray="4 4" d="M${X(x)} 244V${Y(y)}"/>${point(t,x,'#087bd5')}
    <text x="275" y="291" text-anchor="middle">${xName}（${xu}）</text></svg>`
   out.innerHTML=`<div class="kicker">模拟结果 · ${p.label}</div><h3>${name}变化</h3>
    <div class="stat-strip"><div>当前值<b>${y.toFixed(1)}</b></div><div>示意范围<b>${bounds.map(v=>v.toFixed(1)).join('–')}</b></div><div>较基准<b>${baseline?(diff>0?'+':'')+diff.toFixed(1):'—'}</b></div></div>
    ${svg}<div class="muted">横轴变化时固定${tName}。蓝色带为示意值上下各 6 分，限制在 0–100 之间，不代表统计置信区间。所有指数均无实际量纲。</div>
    <div class="tools" id="forecast-actions"></div>`
   const state={sample:p.id,metric,baseline,[key]:t,[key2]:x}
   const text=[p.title+' · 虚构函数演示，未使用实测样品。',tName+' '+t+tu+'，'+xName+' '+x+xu,name+' '+y.toFixed(1)+'，示意范围 '+bounds.map(v=>v.toFixed(1)).join('–')+'，非统计置信区间。',baseline?$('#anchor').textContent+' 差值 '+diff.toFixed(1):''].join('\n')
   const tools=$('#forecast-actions')
   attach(tools,()=>({kind:'预测',title:p.title+' · '+label,text,state,part:p.id}))
   action(tools,'导出曲线',()=>LabFiles.xlsx('模拟曲线',[[xName+'（'+xu+'）',tName+'（'+tu+'）',name+'（模拟）','示意下界','示意上界'],...series.map(v=>[v,t,fn(t,v),...band(fn(t,v))])]))
   action(tools,'带入问答',()=>draft('针对'+p.title+'的'+name+'，如何通过实验核对'+tName+'与'+xName+'的影响？'))
  }
  knobs()
 }
 function fitPage(){
  const [controls,out]=layout('在浏览器中进行一元线性回归。按原始顺序留出末尾 20% 的有效行（向上取整），用其余行拟合。仅用于演示，不作为独立验证。')
  controls.innerHTML=`<h3>选择数据</h3><div class="tools" id="pick-data"></div><input id="fit-file" type="file" accept=".csv,.xlsx" hidden>
   <p class="muted">请使用含表头的 CSV 或 XLSX 文件。至少需要 10 行有效数值，两列变量，最多 2 MB。</p>
   <div id="fit-fields"></div><div id="fit-error" role="alert"></div>`
  const field=$('#fit-file'),error=$('#fit-error'),container=$('#fit-fields')
  action($('#pick-data'),'导入表格',()=>field.click(),'primary')
  action($('#pick-data'),'示例数据',()=>loadData({source:'模拟数据 · 品质指标',sim:true,rows:demoData(),xi:2,yi:4}))
  field.onchange=async()=>{
   const file=field.files[0];if(!file)return
   field.value=''
   try{
    const rows=await LabFiles.parse(file)
    if(field.isConnected)loadData({rows,source:file.name,sim:false})
   }catch(e){if(field.isConnected)error.textContent='无法读取。请检查文件格式、大小与表头。'}
  }
  function loadData(s){
   local=s
   const {rows,sim,source}=s,header=rows[0]
   const num=x=>String(x??'').trim()===''?NaN:Number(x)
   const valid=x=>Number.isFinite(x)&&Math.abs(x)<1e50
   const cols=header.map((_,j)=>j).filter(j=>rows.slice(1).filter(r=>valid(num(r[j]))).length>=10)
   error.textContent=''
   container.innerHTML='<div class="insight">'+esc(source)+'</div>'
   if(cols.length<2||new Set(header).size!==header.length){out.textContent='请导入两列名称不同、各有至少 10 行有效数值的表格。';return}
   const a=cols.includes(s.xi)?s.xi:cols[0],b=cols.includes(s.yi)&&s.yi!==a?s.yi:cols.find(i=>i!==a)
   let xi=a,yi=b
   function selector(label,value,cb){
    const row=document.createElement('label'),el=document.createElement('select')
    row.textContent=label;row.append(el);container.append(row)
    cols.forEach(i=>el.add(new Option(header[i],i)))
    el.value=value;el.onchange=()=>{cb(+el.value);recalc()}
   }
   selector('输入变量 X',xi,i=>xi=i);selector('目标指标 Y',yi,i=>yi=i)
   container.insertAdjacentHTML('beforeend','<label>待试算的 X<input id="target-x" type="number" step="any"></label><p class="muted">仅允许在训练集的取值范围内试算。加入项目会在浏览器中保存表格副本。</p>')
   const target=$('#target-x')
   function recalc(initial){
    target.disabled=true
    const pairs=rows.slice(1).map(r=>[num(r[xi]),num(r[yi])]).filter(r=>r.every(valid))
    if(xi===yi||pairs.length<10){out.textContent='需要两列不同变量和至少 10 行成对数值。';return}
    const n=Math.floor(.8*pairs.length),hold=pairs.slice(n),train=pairs.slice(0,n)
    const [xx,yy]=LabStats.transpose(train),{mean}=LabStats,mx=mean(xx),my=mean(yy)
    const lo=Math.min(...xx),hi=Math.max(...xx)
    if(lo===hi||Math.min(...yy)===Math.max(...yy)){out.textContent='训练段存在常量列，请重新选择变量。';return}
    const slope=mean(train.map(([x,y])=>(x-mx)*(y-my)))/mean(xx.map(x=>(x-mx)**2))
    const predict=x=>my+slope*(x-mx)
    const errors=hold.map(([x,y])=>predict(x)-y)
    const mae=mean(errors.map(Math.abs)),rmse=Math.sqrt(mean(errors.map(v=>v*v))),naive=mean(hold.map(([,y])=>Math.abs(y-my)))
    if(![mae,rmse,slope].every(Number.isFinite)){out.textContent='数值尺度超出试算范围。';return}
    target.disabled=false;target.min=lo;target.max=hi;target.value=initial??mx
    function render(){
     const x=target.valueAsNumber
     if(!Number.isFinite(x)||x<lo||x>hi){out.textContent='请输入 '+lo+' 至 '+hi+' 之间的数值，不支持外推。';return}
     const label=sim?'模拟数据':'本地数据'
     const compared=mae<naive?'低于':mae>naive?'高于':'等于'
     const note='留出集平均绝对误差为 '+fixed(mae)+'，'+compared+'直接使用训练均值的误差 '+fixed(naive)+'。仅反映本次顺序划分。'
     out.innerHTML=`<div class="kicker">${label} · 一元回归</div><h3>${esc(header[yi])}</h3><div class="stat-strip"><div>试算结果<b>${fixed(predict(x))}</b></div><div>MAE<b>${fixed(mae)}</b></div><div>RMSE<b>${fixed(rmse)}</b></div></div>
      <p class="muted">训练 ${n} 行 · 留出 ${hold.length} 行 · 忽略 ${rows.length-1-pairs.length} 行<br>X 范围 ${lo} 至 ${hi}　·　Y = ${fixed(slope)} × X + (${fixed(my-slope*mx)})</p>
      <div class="insight">${note}</div><h4>留出数据核对</h4><div class="grid-scroll"><table class="lab-table"><tr><th>X</th><th>原始 Y</th><th>预测 Y</th><th>绝对误差</th></tr>${hold.map(([v,y],i)=>'<tr><td>'+fixed(v)+'</td><td>'+fixed(y)+'</td><td>'+fixed(predict(v))+'</td><td>'+fixed(Math.abs(errors[i]))+'</td></tr>').join('')}</table></div>
      <div class="tools advance" id="forecast-actions"></div>`
     local={rows,source,sim,sample:p.id,xi,yi,x,custom:true}
     const text=[label+' · '+source,'顺序划分，训练 '+n+' 行，留出 '+hold.length+' 行。',header[xi]+' = '+x+'，'+header[yi]+' 试算值 '+fixed(predict(x)),note,'RMSE '+fixed(rmse)+'。未做独立验证。'].join('\n')
     attach($('#forecast-actions'),()=>({kind:'预测',title:source+' · 回归试算',part:p.id,state:local,text}))
     action($('#forecast-actions'),'导出核对表',()=>LabFiles.xlsx('回归试算',[[header[xi],header[yi],'预测值','绝对误差'],...hold.map(([v,y],i)=>[v,y,predict(v),Math.abs(errors[i])])]))
    }
    target.oninput=render;render()
   }
   recalc(s.x)
  }
  loadData(local||{rows:demoData(),sim:true,source:'示例数据 · 品质指标',xi:2,yi:4})
 }
 mode(!!seed.custom)
}
$('#forecast').onclick=()=>forecastPage()
