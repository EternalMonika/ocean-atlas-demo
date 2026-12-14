
// Keep the walkthrough in a separate tab session, even on reload.
const caseId=['research','product','quality','knowledge'].find(k=>new URLSearchParams(location.search).get('case')===k)
const caseKey='wenji.case.v1.'+caseId
function caseStore(id){
 let values={}
 try{values=JSON.parse(sessionStorage.getItem(id)||'{}')}catch{}
 return new Proxy({
  getItem:key=>values[key]??null,
  setItem(key,value){
   values[key]=value
   try{sessionStorage.setItem(id,JSON.stringify(values))}catch{if(typeof Lab!=='undefined')Lab.notify('仅在本页保留进度，刷新前请下载报告')}
  }
 },{
  get:(o,k)=>o[k]??values[k],
  set(o,k,v){o.setItem(k,v);return true}
 })
}
const projectStorage=caseId?caseStore(caseKey):(()=>{try{return localStorage}catch{return caseStore('wenji.fallback')}})()
const scopeStorage=caseId?projectStorage:(()=>{try{return sessionStorage}catch{return {}}})()
