const fs=require('fs'),cat=require('./catalog.json')
const support=require('./support.json')
let inline=0,steps=0,cross=0,tips=0
let problems=[],hash=new Map(),dups=[],unique=new Map(),same=[],errs=[],count=0
for(let [id,v]of Object.entries(cat)){
if(v.kind!=='sheet'&&!fs.existsSync(v.local||v.book||''))errs.push([id,'Missing booklet'])
if(v.inline){
 const raw=fs.readFileSync('mock-data/solutions/'+id+'.js','utf8')
 if(!raw.startsWith('receiveWork("'+id+'",'))errs.push([id,'Invalid solution pack'])
 const pack=JSON.parse(raw.slice(raw.indexOf('{'),-1))
 if(Object.keys(pack).length!==v.inline)errs.push([id,'Solution count'])
 for(let i=1;i<=100;i++){
  if(!pack[i]?.length||pack[i].some(x=>!x.startsWith('data:image/jpeg;base64,/9j/')))errs.push([id,i,'Missing solution image'])
  else inline++
 }
}
let f=fs.readFileSync('mock-data/'+id+'.js','utf8'),qs=JSON.parse(f.slice(f.indexOf('['),-1))
if(qs.length!==100||qs.filter(q=>q.a===-1).length!==v.skip)errs.push(id)
const key=qs.map(q=>q.parts[0].map(a=>typeof a=='string'?a:a[0].slice(-90)).join('')).slice(0,15).join('')
if(key&&hash.has(key))dups.push([id,hash.get(key)])
hash.set(key,id)
for(let [i,q]of qs.entries()){
if(q.steps||support.solved[id]?.[q.no]){
 const pair=q.steps?[q.steps,q.fast]:support.solved[id][q.no]
 if(pair.length!==2||pair.some(s=>!s||s.length<15))errs.push([id,i,'Method missing'])
 else steps++
}
if(support.matches[id]?.[1]?.[q.no])cross++
if(support.methods[support.tips[id]?.[q.no]])tips++
if(q.no!==i+1||!Number.isInteger(q.a)||q.a< -1||q.a>3)errs.push([id,i+1])
if(q.a<0)continue
count++
if(v.kind==='worked'&&!q.sp)errs.push([id,i+1])
if(v.kind!=='sheet')continue
if(q.parts.length!==5||q.parts.some(p=>!p.length))errs.push([id,i+1])
if(new Set(q.parts.slice(1).map(a=>JSON.stringify(a))).size!==4)same.push([id,i+1])
for(let a of q.parts.flat())if(typeof a=='string'&&/Participant (?:Name|ID)|www\.|\.com|Options shown|ID :|green color|Answer Key|Chosen Option|Prepp|Section :|Test Date/i.test(a))problems.push([id,i+1,a.slice(0,40)])
}
}
console.log({papers:Object.keys(cat).length,scored:count,inline,steps,cross,tips,errors:errs.length,duplicatePapers:dups.length,duplicateOptions:same.length,metadataWarnings:problems.length})
if(errs.length||dups.length||same.length||problems.length){
 console.error(errs.slice(0,3),dups.slice(0,3),same.slice(0,3),problems.slice(0,3))
 process.exitCode=1
}
