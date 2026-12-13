
// Browser-only exchange formats. No file contents leave the device.
const LabFiles=(()=>{
 const esc=x=>String(x??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
 const dl=(name,data,type)=>{
  const a=document.createElement('a')
  a.download=name.replace(/[\\/:*?"<>|]/g,'_')
  a.href=URL.createObjectURL(new Blob([data],{type}));a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const ns='http://schemas.openxmlformats.org/'
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const rel=(file,kind)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/${kind}" Target="${file}"/></Relationships>`
 function office(name,word,files){
  const type=word?'wordprocessingml.document':'spreadsheetml.sheet'
  const mime='application/vnd.openxmlformats-officedocument.'+type
  const root=word?'word/document.xml':'xl/workbook.xml'
  files['_rels/.rels']=rel(root,'officeDocument')
  files['[Content_Types].xml']=`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/${root}" ContentType="${mime}.main+xml"/>${word?'':'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}</Types>`
  const items=Object.fromEntries(Object.entries(files).map(([path,s])=>[path,fflate.strToU8(xml+s)]))
  dl(name+(word?'.docx':'.xlsx'),fflate.zipSync(items,{level:4}),mime)
 }
 function doc(title,sections){
  const line=(str,size,color,bold=false)=>`<w:p><w:pPr><w:spacing w:after="140" w:line="360"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="微软雅黑"/><w:color w:val="${color}"/><w:sz w:val="${size}"/>${bold?'<w:b/>':''}</w:rPr><w:t xml:space="preserve">${esc(str)}</w:t></w:r></w:p>`
  let body=line('文基智能    /    科研助手      ·      前端演示',20,'1179BD')+line(title,36,'123653',true)
  for(const [h,txt] of sections){
   body+=line(h,26,'0573BA',true)
   const parts=txt.split('\n')
   for(let i=0;i<parts.length;i++){
    if(!/^组别　温度 /.test(parts[i])){body+=line(parts[i],21,'274760');continue}
    body+='<w:tbl><w:tblPr><w:tblW w:w="9200" w:type="dxa"/></w:tblPr><w:tblGrid>'+('<w:gridCol w:w="2300"/>').repeat(4)+'</w:tblGrid>'
    let k=0
    do{
     const fill=k===0?'DBEEFD':k%2?'F3F9FD':'FFFFFF'
     body+='<w:tr>'+parts[i].split('　').map(x=>'<w:tc><w:tcPr><w:tcW w:w="2300" w:type="dxa"/><w:shd w:fill="'+fill+'"/></w:tcPr>'+line(x,20,'204D72',k===0)+'</w:tc>').join('')+'</w:tr>'
     k++;i++
    }while(i<parts.length&&/^(对照|[A-E][0-9]+)　/.test(parts[i])&&parts[i].split('　').length===4)
    i--;body+='</w:tbl>'
   }
  }
  office(title,true,{'word/document.xml':`<w:document xmlns:w="${ns}wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:bottom="1300" w:left="1350" w:right="1350"/></w:sectPr></w:body></w:document>`})
 }
 function xlsx(name,rows){
  const cols=rows[0].map((_,i)=>`<col min="${i+1}" max="${i+1}" width="22" customWidth="1"/>`).join('')
  const body=rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>{
   const addr=String.fromCharCode(j+65)+(i+1)
   return typeof v==='number'?`<c r="${addr}"><v>${v}</v></c>`:`<c r="${addr}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`
  }).join('')+'</row>').join('')
  office(name,false,{
   'xl/workbook.xml':`<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets><sheet name="研究数据" sheetId="1" r:id="rId1"/></sheets></workbook>`,
   'xl/_rels/workbook.xml.rels':rel('worksheets/sheet1.xml','worksheet'),
   'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}spreadsheetml/2006/main"><cols>${cols}</cols><sheetData>${body}</sheetData></worksheet>`
  })
 }
 function parseBook(buf){
  let bytes=0
  const parts=fflate.unzipSync(buf,{filter:f=>{
   if(!/^xl\/(sharedStrings|workbook|worksheets\/sheet\d+)\.xml$/.test(f.name)&&f.name!=='xl/_rels/workbook.xml.rels')return false
   if((bytes+=f.originalSize)>8000000)throw Error('解压后数据过大，请精简工作表。')
   return true
  }})
  function read(name){
   const content=fflate.strFromU8(parts[name])
   if(/<!DOCTYPE/i.test(content))throw Error('不支持此工作簿格式。')
   return new DOMParser().parseFromString(content,'application/xml')
  }
  const list=(el,tag)=>Array.from(el.getElementsByTagNameNS('*',tag))
  const sheet=list(read('xl/workbook.xml'),'sheet')[0]
  const id=sheet.getAttributeNS(ns+'officeDocument/2006/relationships','id')
  const path=list(read('xl/_rels/workbook.xml.rels'),'Relationship').find(r=>r.getAttribute('Id')===id).getAttribute('Target')
  const shared=parts['xl/sharedStrings.xml']?list(read('xl/sharedStrings.xml'),'si').map(t=>t.textContent):[]
  const data=read(path.startsWith('/')?path.slice(1):'xl/'+path)
  return list(data,'row').map(row=>{
   const cells=[]
   for(const c of list(row,'c')){
    const ref=c.getAttribute('r'),type=c.getAttribute('t')
    const col=ref?[...ref.replace(/\d/g,'')].reduce((n,l)=>n*26+l.charCodeAt(0)-64,0)-1:cells.length
    const value=list(c,'v')[0]?.textContent||''
    if(col>25&&c.textContent)throw Error('请精简为 26 列以内。')
    if(col<=25)cells[col]=type==='s'?shared[value]:type==='inlineStr'?c.textContent:value
   }
   return cells
  })
 }
 function csv(text){
  const sep=text.split(/\r?\n/)[0].includes('\t')?'\t':','
  const rows=[];let row=[],s='',quoted=false
  for(let i=0;i<text.length;i++){
   const ch=text[i]
   if(ch==='"'){
    if(quoted&&text[i+1]==='"'){s+='"';i++}else quoted=!quoted
   }else if(!quoted&&(ch===sep||ch==='\n'||ch==='\r')){
    row.push(s);s=''
    if(ch!==sep){rows.push(row);row=[];if(ch==='\r'&&text[i+1]==='\n')i++}
   }else s+=ch
  }
  if(quoted)throw Error('CSV 引号未闭合。')
  rows.push([...row,s]);return rows
 }
 async function parse(file){
  if(file.size>2000000)throw Error('文件超过 2 MB，请按工作表拆分。')
  if(!/\.(xlsx|csv)$/i.test(file.name))throw Error('请选择 CSV 或 XLSX 文件。')
  const data=/\.xlsx$/i.test(file.name)?parseBook(new Uint8Array(await file.arrayBuffer())):csv(await file.text())
  const rows=data.filter(r=>r.some(v=>String(v??'').trim()!==''))
  if(rows.length<4||rows.length>1001)throw Error('请提供表头及 3–1000 行数据。')
  const width=rows[0].length
  if(width>26||rows.some(r=>r.length>width))throw Error('请检查列数与表头，最多支持 26 列。')
  return rows.map((row,i)=>Array.from({length:width},(_,j)=>String(row[j]??'').trim()||(i?'':'变量'+(j+1))))
 }
 return {esc,doc,xlsx,parse,dl}
})()
