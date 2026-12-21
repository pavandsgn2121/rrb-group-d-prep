let loadedWork=null,workPromise=null,workId='',studyPaper=false
function receiveWork(k,images){if(workId===k)loadedWork=images}
function loadWork(k){
 if(k===workId&&workPromise)return workPromise
 workId=k;loadedWork=null
 const el=document.createElement('script')
 el.src='mock-data/solutions/'+k+'.js'
 workPromise=new Promise(resolve=>{
 el.onload=el.onerror=()=>{el.remove();resolve()}
 document.head.append(el)
 })
 return workPromise
}
function showWork(k,n){
 const el=$('#workedSteps')
 if(!el||mockMode!=='review'||!archive[k].inline)return
 loadWork(k).then(()=>{
 if(workId!==k||!el.isConnected||mockMode!=='review')return
 const clips=loadedWork?.[n]
 if(!clips?.length){el.textContent='Use the linked PDF for this explanation.';return}
 el.innerHTML='<h3>Worked solution</h3>'+clips.map((src,i)=>`<img loading=lazy alt="Solution to question ${n}, part ${i+1}" src="${src}">`).join('')
 })
}
function notesFor(k,q){
 let n=q.no,p=archive[k],calculation=support.solved[k]?.[n],cross=support.matches[k],second=cross?.[1]?.[n]
 let steps=q.steps||calculation?.[0],hint=q.fast||calculation?.[1],topic=support.methods[support.tips[k]?.[n]]
 let proof=q.checked||(calculation?'Result matches calculation or pattern':p.kind==='scan'?'Unofficial archive key':p.kind==='worked'?'Published solution key':'Published answer')
 let explain=steps?`<h3>How to solve</h3><ol>${steps.split(/(?<=\.)\s+(?=[A-Z0-9₹])/).map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>`:''
 return `<section class=solutionNotes><div class=proof>${q.a<0?'Excluded from score':esc(proof)}${second?` · <a target=_blank rel=noopener href="${esc(cross[0])}">Also matches Viijeta Q${second} ↗</a>`:''}</div>
 ${explain}${p.inline&&q.sp?'<div id=workedSteps>Opening local solution…</div>':''}
 ${hint||topic?`<div class=quickRule><b>${hint?'Shortcut':'Topic tip'}</b><p>${esc(hint||topic)}</p></div>`:''}
 ${q.ref?`<a href="${esc(q.ref)}" target=_blank rel=noopener>Reference · ${esc(new URL(q.ref).hostname)} ↗</a>`:''}
 ${!steps&&!q.sp?'<small>No local step-by-step solution for this item yet.</small>':''}</section>`
}
async function readPaper(k,i=0){
 if(data.activePaper)return modal('Mock in progress','<p>Submit your timed paper before opening the answer library.</p><button class=primary onclick="dlg.close();resumeMock()">Resume test</button>')
 let req=++paperRequest
 try{
 let qs=await getPaper(k)
 if(req!==paperRequest||data.activePaper)return
 mockSet=qs;mockReview={id:k,picks:'-'.repeat(100),flags:'0'.repeat(100)}
 studyPaper=true;reviewFilter='all';reviewAt=i;mockMode='review';displayQuestion()
 }catch(e){console.error(e);paperError()}
}
function readDaily(d){
 let keys=archiveIds.filter(k=>archive[k].kind==='worked'&&!archive[k].skip).slice(8)
 let offset=Math.floor(d/7)*6+d%7
 readPaper(keys[Math.floor(offset/3)%keys.length],(offset%3)*30)
}
function reviseResults(x,qs){
 if(!archive[x.id].revised)return x
 let score={...x,good:0,bad:0}
 qs.forEach((q,i)=>{if(q.a>=0&&x.picks[i]!=='-')score[x.picks[i]==q.a?'good':'bad']++})
 return score
}
function examGraph(rows){
 const colours=['#195d4c','#6790b2','#a26b31']
 const values=rows.map((v,i)=>'ABCDEF'[i]+' '+v.join(', ')).join('. ')
 return '<figure class="examGraph"><figcaption>Phone sales in lakh units · Reconstructed graph</figcaption><svg viewBox="0 0 382 215" role="img" aria-label="Brands X, Y, Z. '+values+'">'+
 colours.map((c,i)=>'<rect x="'+(120+i*58)+'" y="3" height="10" width="10" fill="'+c+'"/><text x="'+(134+i*58)+'" y="13">'+'XYZ'[i]+'</text>').join('')+
 [0,6,12,18,24,30,36].map(n=>'<path d="M24 '+(188-n*4.3)+'H377" stroke="#dce4e2"/><text text-anchor="end" x="20" y="'+(192-n*4.3)+'">'+n+'</text>').join('')+
 rows.map((row,i)=>row.map((v,j)=>{
 const x=31+59*i+16*j
 return '<rect x="'+x+'" y="'+(188-v*4.3)+'" height="'+v*4.3+'" width="14" fill="'+colours[j]+'"/><text x="'+(x+7)+'" text-anchor="middle" y="'+(184-v*4.3)+'">'+v+'</text>'
 }).join('')+'<text x="'+(54+i*59)+'" y="207" text-anchor="middle">'+'ABCDEF'[i]+'</text>').join('')+'</svg></figure>'
}
