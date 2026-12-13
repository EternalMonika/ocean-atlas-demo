
// Numeric helpers operate on complete cases for the variables in the current view.
const LabStats=(()=>{
 const sum=x=>x.reduce((a,b)=>a+b,0)
 const mean=x=>sum(x)/x.length
 const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
 function stats(x){
  const m=mean(x),d=x.map(v=>v-m)
  return {m,sd:Math.sqrt(dot(d,d)/(x.length-1)),min:Math.min(...x),max:Math.max(...x)}
 }
 const transpose=m=>m[0].map((_,i)=>m.map(r=>r[i]))
 const scale=x=>{const {m,sd}=stats(x);return x.map(v=>(v-m)/sd)}
 const corr=(x,y)=>dot(scale(x),scale(y))/(x.length-1)
 // Jacobi eigendecomposition of the sample correlation matrix.
 function pca(data){
  const z=transpose(data).map(scale),a=z.map(x=>z.map(y=>dot(x,y)/(x.length-1)))
  const n=a.length,v=a.map((r,i)=>r.map((_,j)=>Number(i===j)))
  for(let step=0;step<50*n*n;step++){
   let p=0,q=1
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>Math.abs(a[p][q])){p=i;q=j}
   if(Math.abs(a[p][q])<1e-10)break
   const theta=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(theta),s=Math.sin(theta)
   const rotate=r=>{const x=r[p],y=r[q];r[p]=c*x-s*y;r[q]=s*x+c*y}
   a.forEach(rotate);v.forEach(rotate)
   for(let k=0;k<n;k++){
    const x=a[p][k],y=a[q][k]
    a[p][k]=c*x-s*y;a[q][k]=s*x+c*y
   }
  }
  const idx=a.map((r,i)=>i).sort((i,j)=>a[j][j]-a[i][i]).slice(0,2)
  const axes=idx.map(i=>v.map(r=>r[i]))
  return {values:idx.map(i=>100*a[i][i]/n),scores:transpose(z).map(r=>axes.map(axis=>dot(r,axis))),axes}
 }
 function clusters(data,k){
  const z=transpose(transpose(data).map(scale))
  const dist=(a,b)=>sum(a.map((v,i)=>(v-b[i])**2))
  let means=[z[0]],labels=[]
  while(means.length<k){
   const d=z.map(r=>Math.min(...means.map(m=>dist(r,m))))
   if(Math.max(...d)<1e-12)throw Error('不同样本数不足，请减少聚类数。')
   means.push(z[d.indexOf(Math.max(...d))])
  }
  for(let i=0;i<80;i++){
   const next=z.map(r=>{const d=means.map(m=>dist(r,m));return d.indexOf(Math.min(...d))})
   if(next.every((v,j)=>labels[j]===v))break
   labels=next
   means=means.map((m,l)=>{
    const rows=z.filter((_,j)=>labels[j]===l)
    return rows.length?transpose(rows).map(mean):m
   })
  }
  return labels
 }
 function permutation(a,b){
  const data=a.concat(b),n=data.length,total=sum(data),k=a.length
  const diff=Math.abs(mean(a)-mean(b))
  let count=0,trials=0
  function score(s){
   if(Math.abs(s/k-(total-s)/(n-k))>=diff-1e-10)count++
   trials++
  }
  if(n<=16){
   function walk(start,left,s){
    if(!left)return score(s)
    for(let i=start;i<=n-left;i++)walk(i+1,left-1,s+data[i])
   }
   walk(0,k,0)
  }else{
   let seed=4867
   count=1;trials=1
   for(let i=0;i<4999;i++){
    let s=0
    for(let j=0;j<k;j++){
     seed=(seed*16807)%2147483647
     const l=j+Math.floor(seed/2147483647*(n-j))
     ;[data[j],data[l]]=[data[l],data[j]];s+=data[j]
    }
    score(s)
   }
  }
  return {p:count/trials,diff,exhaustive:n<=16}
 }
 return {mean,stats,transpose,pca,clusters,permutation,corr}
})()
const demoData=()=>{
 const rows=[['组别','时间点','硬度指数','弹性指数','持水指数','色差指数']]
 for(let i=0;i<24;i++){
  const k=Math.floor(i/8),j=i%8
  rows.push(['ABC'[k],k*15,+(42+6*k+Math.cos(j*3+k)*4+j*.75).toFixed(2),+(78-4*k+Math.sin(i)*6).toFixed(2),+(83-3*k+j*.63+Math.sin(i*4)).toFixed(2),+(6+k*4+Math.sin(i*2)*3).toFixed(2)])
 }
 return rows
}
function analysisPage(seed={}){
 const {action,esc,attach}=Lab,{mean,stats,transpose,corr,pca,clusters,permutation}=LabStats
 const p=Lab.sample()
 context.choose(p)
 let state={rows:demoData(),source:'示例数据 · 品质指标',sim:true,mode:0,gi:0,xi:2,yi:3,k:3,...seed}
 Lab.page('analysis','数据分析')
 studio.insertAdjacentHTML('beforeend',`<div class="sample file-bar"><div><b id="file-title"></b><small id="dimensions"></small></div><div class="tools"><input type="file" id="local-file" accept=".csv,.xlsx" hidden><button class="primary" id="import-file">导入数据</button><button class="pill" id="demo-data">示例数据</button><button class="pill" id="view-data">查看数据</button></div></div>
 <div class="muted" id="file-note">支持 UTF-8 CSV 和 XLSX 首张工作表，首行为列名，最多 2 MB、1000 行和 26 列。数据在浏览器内计算。</div><div id="file-error" role="alert"></div>
 <div id="methods" class="tools"></div><div class="analysis-layout"><section class="sample" id="result"></section><section class="sample" id="config"></section></div>`)
 const modes=['描述统计','相关热力图','主成分分析','聚类分析','线性回归','显著性检验']
 const {xlsx,dl}=LabFiles
 const num=v=>String(v??'').trim()===''?NaN:Number(v)
 const fmt=v=>Number.isFinite(v)?String(+v.toFixed(3)):'—'
 const table=rows=>'<div class="grid-scroll"><table class="lab-table">'+rows.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table></div>'
 const colors=['#087cd8','#10a7a1','#ef993b','#875ed0','#dc6674']
 const columns=rows=>rows[0].map((_,i)=>i).filter(i=>{
  const data=rows.slice(1).map(r=>num(r[i])).filter(Number.isFinite)
  return data.length>=3&&data.every(v=>Math.abs(v)<1e60)&&Math.min(...data)<Math.max(...data)
 })
 $('#import-file').onclick=()=>$('#local-file').click()
 $('#local-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  const error=$('#file-error')
  try{
   const rows=await LabFiles.parse(file)
   if(!error.isConnected)return
   const ix=columns(rows)
   if(new Set(rows[0]).size!==rows[0].length)throw Error('存在重名列，请使用不同的表头名称。')
   if(!ix.length)throw Error('至少需要一列含 3 个以上非恒定数值的指标。')
   state={rows,source:file.name,sim:false,mode:0,gi:0,xi:ix[0],yi:ix[1]??ix[0],k:2}
   error.textContent='';update()
  }catch(ex){error.textContent='导入失败。'+(ex.message.startsWith('请')||/[\u4e00-\u9fa5]/.test(ex.message)?ex.message:'请检查文件格式与工作表。')+' 已保留原数据。'}
 }
 $('#demo-data').onclick=()=>analysisPage()
 $('#view-data').onclick=()=>{
  const el=panel('数据预览')
  el.insertAdjacentHTML('beforeend','<p>前 20 行 · '+(state.sim?'模拟数据':'本地导入')+'</p>'+table(state.rows.slice(0,21)))
  action(el,'下载完整 Excel',()=>xlsx('数据表',state.rows),'primary')
 }
 modes.forEach((mode,i)=>action($('#methods'),mode,()=>{state.mode=i;update()}))
 function update(){
  const {mode,rows,source,sim,gi,xi,yi,k}=state
  const head=rows[0],all=rows.slice(1),ix=columns(rows)
  $('#file-title').textContent=source
  $('#dimensions').textContent=all.length+' 个样本 · '+head.length+' 列　'+(sim?'模拟值，非实测数据':'本地文件，未上传')
  ;[...$('#methods').children].forEach((v,i)=>v.setAttribute('aria-pressed',String(i===mode)))
  const div=$('#result'),config=$('#config')
  div.innerHTML='<div class="kicker">'+(sim?'模拟数据':'本地数据')+'</div><h3>'+modes[mode]+'</h3>'
  config.innerHTML='<h3>分析设置</h3>'
  const control=(label,key,opts)=>{
   const wrap=document.createElement('label');wrap.textContent=label
   const select=document.createElement('select');select.id='field-'+key
   opts.forEach(([v,n])=>select.add(new Option(n,v)))
   select.value=state[key];select.onchange=()=>{state[key]=+select.value;update()}
   wrap.append(select);config.append(wrap)
  }
  if([0,3,4].includes(mode))control(mode===0?'重点指标':'横轴 X','xi',ix.map(i=>[i,head[i]]))
  if(mode>=3)control(mode===5?'检测指标':'纵轴 Y','yi',ix.map(i=>[i,head[i]]))
  if(mode===3)control('聚类数 K','k',[2,3,4,5].map(v=>[v,v]))
  if(mode===5)control('分组列','gi',head.map((v,i)=>[i,v]))
  if(mode>=1&&mode<=3){
   const keys=state.vars||ix.slice(0,Math.min(8,ix.length))
   const flags=document.createElement('div');flags.className='flags';flags.textContent='参与计算的变量（2–12 项）'
   for(const i of ix){
    const l=document.createElement('label');l.innerHTML='<input type="checkbox">'+esc(head[i]);flags.append(l)
    const c=l.firstChild;c.checked=keys.includes(i)
    c.onchange=()=>{state.vars=c.checked?[...keys,i]:keys.filter(v=>v!==i);update()}
   }
   config.append(flags)
  }
  let summary='',details='',exportRows=[],n=all.length
  const actions=document.createElement('div');actions.className='tools'
  function chart(pts,xName,yName,trend,legend=[]){
   const [xx,yy]=transpose(pts.concat(trend||[])),lo=Math.min(...xx),hi=Math.max(...xx),bottom=Math.min(...yy),top=Math.max(...yy)
   const X=v=>86+(v-lo)/(hi-lo||1)*490,Y=v=>270-(v-bottom)/(top-bottom||1)*216
   let svg='<svg class="scatter" viewBox="0 0 620 335" role="img" aria-label="'+esc(xName+' 和 '+yName)+'">'
   for(let j=0;j<5;j++){
    const y=270-j*54
    svg+=`<path d="M78 ${y}H590" stroke="#dcebf6"/><text x="67" y="${y+5}" text-anchor="end">${fmt(bottom+(top-bottom)*j/4)}</text><text x="${86+j*122.5}" y="294" text-anchor="middle">${fmt(lo+(hi-lo)*j/4)}</text>`
   }
   if(trend)svg+=`<path d="M${X(trend[0][0])} ${Y(trend[0][1])}L${X(trend[1][0])} ${Y(trend[1][1])}" stroke="#e99339" stroke-width="3"/>`
   pts.forEach(([x,y,g],j)=>{svg+=`<circle cx="${X(x)}" cy="${Y(y)}" r="6" stroke="white" fill="${colors[g||0]}" opacity=".87"><title>${j+1} · (${fmt(x)}, ${fmt(y)})</title></circle>`})
   svg+=`<text x="78" y="26">${esc(yName.slice(0,34))}</text><text x="330" y="324" text-anchor="middle">${esc(xName.slice(0,34))}</text></svg>`
   div.insertAdjacentHTML('beforeend',svg+'<div class="net-key">'+legend.map((s,i)=>'<span style="--tone:'+colors[i]+'">'+esc(s)+'</span>').join('')+'</div>')
  }
  try{
   const vars=state.vars||ix.slice(0,8)
   const matrix=all.map(r=>vars.map(i=>num(r[i])))
   const data=matrix.filter(r=>r.every(Number.isFinite))
   const names=vars.map(i=>head[i])
   if(mode>=1&&mode<=3){
    if(vars.length<2||vars.length>12)throw Error('请选择 2–12 个数值变量。')
    if(data.length<3||transpose(data).some(x=>Math.min(...x)===Math.max(...x)))throw Error('完整样本不足或筛选后存在常量列。')
    n=data.length
   }
   if(mode===0){
    const x=all.map(r=>num(r[xi])).filter(Number.isFinite),s=stats(x);n=x.length
    exportRows=[['指标','有效数','均值','标准差','最小值','最大值'],...ix.map(i=>{
     const vals=all.map(r=>num(r[i])).filter(Number.isFinite),{m,sd,min,max}=stats(vals)
     return [head[i],vals.length,...[m,sd,min,max].map(fmt)]
    })]
    chart(x.map((v,i)=>[i+1,v]),'有效样本序号',head[xi])
    summary=head[xi]+' 的均值为 '+fmt(s.m)+'，样本标准差为 '+fmt(s.sd)+'，范围 '+fmt(s.min)+' 至 '+fmt(s.max)+'。'
    details='各列分别排除非数值与空值，恒定列未纳入。'
    div.insertAdjacentHTML('beforeend',table(exportRows))
   }else if(mode===1){
    const cols=transpose(data),heat=cols.map(x=>cols.map(y=>corr(x,y)))
    let best=[0,1]
    heat.forEach((r,i)=>r.forEach((v,j)=>{if(i<j&&Math.abs(v)>Math.abs(heat[best[0]][best[1]]))best=[i,j]}))
    const [a,b]=best
    exportRows=[['Pearson r',...names],...heat.map((r,i)=>[names[i],...r.map(fmt)])]
    div.insertAdjacentHTML('beforeend','<div class="grid-scroll"><table class="lab-table heat">'+exportRows.map((r,i)=>'<tr>'+r.map((v,j)=>!i||!j?'<th>'+esc(v)+'</th>':'<td style="background:rgba('+(v<0?'227,141,60':'27,136,218')+','+(.10+.45*Math.abs(v))+')">'+v+'</td>').join('')+'</tr>').join('')+'</table></div>')
    summary='绝对相关系数最大的一组为 '+names[a]+' 与 '+names[b]+'，r = '+fmt(heat[a][b])+'。'
    details='Pearson 相关系数。蓝色为正，橙色为负，颜色越深相关越强。相关不代表因果。'
   }else if(mode===2){
    const {scores,values,axes}=pca(data)
    chart(scores,'PC1 · '+fmt(values[0])+'%','PC2 · '+fmt(values[1])+'%')
    exportRows=[['原始数据行','PC1','PC2'],...scores.map((r,i)=>[matrix.indexOf(data[i])+1,...r.map(fmt)])]
    div.insertAdjacentHTML('beforeend',table([['变量','PC1 系数','PC2 系数'],...names.map((v,i)=>[v,fmt(axes[0][i]),fmt(axes[1][i])])]))
    summary='前两个主成分累计解释 '+fmt(values[0]+values[1])+'% 的标准化方差。'
    details='按列中心化和标准化，使用相关矩阵分解。点为样本得分，图中远近反映投影后的相似程度。'
   }else if(mode===3||mode===4){
    if(xi===yi)throw Error('请为横轴和纵轴选择不同的变量。')
    const valid=all.filter((r,i)=>Number.isFinite(num(r[xi]))&&Number.isFinite(num(r[yi]))&&(mode===4||matrix[i].every(Number.isFinite)))
    n=valid.length
    if(n<3)throw Error('至少需要 3 个完整样本。')
    const [x,y]=[xi,yi].map(j=>valid.map(r=>num(r[j])))
    if(Math.min(...x)===Math.max(...x)||Math.min(...y)===Math.max(...y))throw Error('坐标轴数据为常量，请更换变量。')
    if(mode===3){
     const labels=clusters(valid.map(r=>vars.map(i=>num(r[i]))),k)
     const sizes=Array.from({length:k},(_,i)=>'第 '+(i+1)+' 类 · '+labels.filter(v=>v===i).length+' 份')
     chart(x.map((v,i)=>[v,y[i],labels[i]]),head[xi],head[yi],null,sizes)
     summary='K-means 聚类结果为 '+sizes.join('，')+'。'
     details='在选中变量的标准化空间分组，固定最远点初始化。坐标轴仅用于展示。'
     exportRows=[['原始数据行',head[xi],head[yi],'簇'],...valid.map((r,i)=>[all.indexOf(r)+1,x[i],y[i],labels[i]+1])]
    }else{
     const r=corr(x,y),slope=r*stats(y).sd/stats(x).sd,offset=mean(y)-slope*mean(x)
     chart(x.map((v,i)=>[v,y[i]]),head[xi],head[yi],[Math.min(...x),Math.max(...x)].map(v=>[v,v*slope+offset]))
     summary=head[yi]+' = '+fmt(slope)+' × '+head[xi]+(offset<0?' − ':' + ')+fmt(Math.abs(offset))+'，R² = '+fmt(r*r)+'。'
     details='一元最小二乘拟合。拟合优度仅适用于当前样本，未进行外部验证。'
     exportRows=[[head[xi],head[yi],'拟合值','残差'],...x.map((v,i)=>[v,y[i],fmt(v*slope+offset),fmt(y[i]-v*slope-offset)])]
    }
   }else{
    const groups=[...new Set(all.map(r=>r[gi]).filter(Boolean))]
    if(groups.length<2||groups.length>40||gi===yi)throw Error('请指定与检测指标不同的分组列，需含 2–40 个组别。')
    const choices=groups.map((s,i)=>[i,s])
    if(state.a==null||state.a>=groups.length)state.a=0
    if(state.b==null||state.b>=groups.length)state.b=1
    control('组 A','a',choices);control('组 B','b',choices)
    const ids=[groups[state.a],groups[state.b]]
    const samples=ids.map(g=>all.filter(r=>r[gi]===g).map(r=>num(r[yi])).filter(Number.isFinite))
    if(state.a===state.b||samples.some(s=>s.length<2))throw Error('请选择两个不同的组，每组至少有两个有效值。')
    n=samples[0].length+samples[1].length
    const {p:prob,diff,exhaustive}=permutation(...samples)
    exportRows=[['分组','有效数','均值','标准差','双侧 p 值'],...samples.map((s,i)=>[ids[i],s.length,fmt(mean(s)),fmt(stats(s).sd),prob.toPrecision(4)])]
    div.insertAdjacentHTML('beforeend',table(exportRows))
    summary=head[yi]+' 两组均值差的绝对值为 '+fmt(diff)+'，双侧 p = '+prob.toPrecision(4)+'。按 α = 0.05，'+(prob<.05?'差异达到显著水平。':'暂未发现显著差异。')
    details=(exhaustive?'穷举标签置换':'固定种子的 4999 次随机置换')+'，假定样本独立、零假设下标签可交换。仅比较所选两组，未校正多重比较。'
   }
   const note=(sim?'模拟数据，仅演示分析流程。':'本地导入，需核实单位与取样设计。')+'采用 '+n+' / '+all.length+' 行。'
   const text=[source,note,summary,details,...(mode>=1&&mode<=3?['计算变量　'+names.join('、')]:[]),...(state.plan?[state.plan.question,state.plan.process+'模拟分组　'+state.plan.temps+' ℃，时间点 '+state.plan.times+(state.plan.process==='冻藏'?' 天':' 分钟')+'，每组 '+state.plan.reps+' 份。']:[]),...exportRows.slice(0,11).map(r=>r.join('　')),exportRows.length>11?'仅列前 10 行结果，完整数据请在分析页导出。':''].join('\n')
   div.insertAdjacentHTML('beforeend',`<div class="insight"><b>结果解读</b><div>${esc(summary)}</div>${esc(details)}</div><div class="muted">${note}</div>`)
   div.append(actions)
   attach(actions,()=>({kind:'数据',title:source+' · '+modes[mode],text,part:p.id,refs:state.refs||[],state:JSON.parse(JSON.stringify(state))}))
   action(actions,'试做预测',()=>forecastPage({sample:p.id,source,rows,sim,xi,yi,custom:true}))
   action(actions,'导出结果',()=>xlsx(modes[mode],exportRows))
   action(actions,'复制解读',async()=>{try{await navigator.clipboard.writeText(summary+' '+note);Lab.notify('已复制解读')}catch{const el=panel('结果解读');el.insertAdjacentHTML('beforeend','<textarea></textarea>');el.lastChild.value=summary+' '+note;el.lastChild.select()}})
  }catch(e){div.insertAdjacentHTML('beforeend','<div class="insight" role="alert">'+esc(e.message)+'</div>')}
  config.insertAdjacentHTML('beforeend','<p class="muted">缺失或非数值记录按所选变量过滤。保存到项目会在本浏览器保留数据副本。</p>')
  if(state.plan)action(config,'返回实验方案',()=>designPage(state.plan))
 }
 update()
}
$('#analysis').onclick=()=>analysisPage()
