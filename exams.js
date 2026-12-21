let examChapter=0,examUnit=0,examReview=null,examAt=0,examFilter='all'
const extraItems=new Map()
let extendedExam=false
function validExamId(i){
 return Number.isInteger(i)&&((i>=0&&i<4674+3*all.length)||(i>=6000&&i<6000+patternCount()))
}
function validExams(d){
 function ok(e,done){
  if(!e||!Number.isInteger(e.chapter)||!topics[e.chapter]||!Number.isInteger(e.unit)||e.unit< -1||e.unit>=all.length||!Array.isArray(e.ids)||!e.ids.length||e.ids.length>600)return false
  const len=e.ids.length
  return e.ids.every(validExamId)&&new Set(e.ids).size===len&&
   Number.isInteger(e.at)&&e.at>=0&&e.at<len&&Number.isSafeInteger(e.start)&&e.start>0&&e.start<8640000000000000&&Number.isInteger(e.minutes)&&e.minutes>=1&&e.minutes<=720&&
   typeof e.picks==='string'&&e.picks.length===len&&/^[0-3-]+$/.test(e.picks)&&typeof e.flags==='string'&&e.flags.length===len&&/^[01]+$/.test(e.flags)&&
   typeof e.order==='string'&&e.order.length===4*len&&e.ids.every((_,i)=>e.order.slice(4*i,4*i+4).split('').sort().join('')==='0123')&&
   (!done||Number.isSafeInteger(e.end)&&e.end>=e.start&&e.end<=e.start+e.minutes*60000)
 }
 return (d.exam==null||ok(d.exam,false))&&(d.examHistory===undefined||Array.isArray(d.examHistory)&&d.examHistory.every(e=>ok(e,true)))
}
function examQuestion(id){
 if(id>=6000)return examPatterns[id-6000]
 if(id<questions.length)return questions[id]
 if(extraItems.has(id))return extraItems.get(id)
 const n=Math.floor((id-questions.length)/3),kind=(id-questions.length)%3
 let q,choices,e,model
 if(kind===2&&bank[n].table){
  let t=bank[n].table.slice(1,5),right=[2,0,3,1]
  model='Match the columns'
  q='Match each entry to its description.\n\n'+t.map(([x],i)=>'ABCD'[i]+'. '+x).join('\n')+'\n\n'+right.map((j,i)=>(i+1)+'. '+t[j][1]).join('\n')
  choices=['A2 · B4 · C1 · D3','A4 · B2 · C1 · D3','A2 · B1 · C4 · D3','A2 · B4 · C3 · D1']
  e=t.map(([a,b])=>a+' → '+b).join('. ')+'.'
 }else{
  let a=questions[sets[n][kind===0?2:kind===1?8:14]],b=questions[sets[n][kind===0?3:kind===1?11:19]]
  const [x,y]=a.choices,[u,v]=b.choices
  if(kind===0){
   model='Paired problems'
   q='Choose the correct answers to I and II, in that order.\n\nI. '+a.q+'\n\nII. '+b.q
   choices=[x+'  /  '+u,y+'  /  '+u,x+'  /  '+v,y+'  /  '+v].map(s=>s.replace('  /  ','  •  '))
  }else{
   let mask=(n+kind*3)%4
   let labels=['Both I and II','Only II','Only I','Neither I nor II']
   model=kind===1?'Spot the error':'Check both answers'
   q=(kind===1?'Which proposed answers are incorrect?':'Which proposed answers are correct?')+'\n\nI. '+a.q+'\nProposed answer · '+(mask&1?y:x)+'\n\nII. '+b.q+'\nProposed answer · '+(mask&2?v:u)
   let answer=labels[kind===1?3-mask:mask]
   choices=[answer,...labels.filter(s=>s!==answer)]
  }
  e='I. '+x+' — '+a.e+'\nII. '+u+' — '+b.e
 }
 let item={n,q,choices,e,model}
 extraItems.set(id,item)
 return item
}
function examModel(id){
 const q=examQuestion(id)
 if(q.model)return q.model
 if(q.source)return 'Previous-year question'
 if(id<424)return 'Concept check'
 if(bank[q.n].table)return q.q.startsWith('Which entry')?'Identify the term':'Identify the description'
 return 'Application'
}
function unitExamIds(n,full=true){
 let base=questions.length+3*n
 let groups=new Map()
 examPatterns.forEach((q,i)=>{
  if(q.n!==n)return
  if(!groups.has(q.model))groups.set(q.model,[])
  groups.get(q.model).push(i+6000)
 })
 let attempt=(data.examHistory||[]).filter(e=>e.unit===n||e.unit===-1&&e.chapter===topicOf(n)).length
 let variants=[...groups.values()].flatMap(ids=>full?ids:[ids[attempt%ids.length]])
 return [...sets[n],...papers.filter(i=>questions[i].n===n),base,base+1,...(bank[n].table?[base+2]:[]),...variants]
}
function examPool(k,n,full=true){return n===-1?topics[k].items.flatMap(x=>unitExamIds(all.indexOf(x),full)):unitExamIds(n,full)}
function examFor(n){examChapter=topicOf(n);examUnit=n;go(8)}
function chapterExam(k){examChapter=k;examUnit=-1;go(8)}
function examTitle(x){return x.unit===-1?topics[x.chapter].name+' · Full chapter':all[x.unit].name}
function examBanner(){
 let x=data.exam
 return x?`<div class="mockTop mockFlex between"><b>${esc(examTitle(x))}</b><span id=examClock class=mockClock>${hms(remaining(x))}</span><button class=primary onclick="resumeExam()">Resume exam</button></div>`:''
}
function examScore(x){
 let correct=0,wrong=0,blank=0
 for(const p of x.picks){if(p==='-')blank++;else if(p==='0')correct++;else wrong++}
 return {correct,wrong,blank,marks:((3*correct-wrong)/3).toFixed(2)}
}
function examHome(){
 let t=topics[examChapter],ids=examPool(examChapter,examUnit,extendedExam),group=new Map()
 let fullSize=examPool(examChapter,examUnit).length,normalSize=examPool(examChapter,examUnit,false).length
 ids.forEach(id=>group.set(examModel(id),(group.get(examModel(id))||0)+1))
 let history=data.examHistory||[],mins=Math.ceil(ids.length*.9)
 return `<div class="row between titleRow"><h1>Concept exams</h1><small>${history.length} attempts</small></div>
 <p class=muted>Choose one of ${all.length} concepts or test a complete chapter. Both lengths include every question type available for your selection.</p>
 ${examBanner()}<section class="panel examSetup"><div class=examFields>
 <label>Subject<select id=examSubject onchange="chapterExam(topics.findIndex(t=>t.i===+this.value))">${names.map((v,i)=>`<option value="${i}" ${i===t.i?'selected':''}>${esc(v)}</option>`).join('')}</select></label>
 <label>Chapter<select id=examChapter onchange="chapterExam(+this.value)">${topics.map((v,k)=>v.i===t.i?`<option value="${k}" ${k===examChapter?'selected':''}>${esc(v.name)}</option>`:'').join('')}</select></label>
 <label>Concept<select id=examConcept onchange="examUnit=+this.value;render()"><option value="-1" ${examUnit===-1?'selected':''}>Entire chapter · ${t.items.length} concepts</option>${t.items.map(v=>`<option value="${all.indexOf(v)}" ${all.indexOf(v)===examUnit?'selected':''}>${esc(v.name)}</option>`).join('')}</select></label></div>
 ${normalSize===fullSize?'':`<label>Past-paper coverage<select id=examLength onchange="extendedExam=this.value==='all';render()"><option value=types ${extendedExam?'':'selected'}>One per pattern · ${normalSize} questions total</option><option value=all ${extendedExam?'selected':''}>All variations · ${fullSize} questions total</option></select></label>`}
 <div class="examBreakdown"><h2>${esc(examTitle({unit:examUnit,chapter:examChapter}))}</h2>
 ${[...group].map(([model,count])=>`<div><span>${model}</span><b>${count}</b></div>`).join('')}</div>
 <p><b>${ids.length} questions</b> · +1 correct · −⅓ wrong · 0 skipped</p>
 <small>Paired and error-spotting items reuse drills in a different format. Answers appear after submission. The exam clock continues when you leave.</small>
 <div class="mockFlex examStart"><label>Minutes<input type=number id=examTime min=1 max=720 value="${mins}"></label><button class=primary onclick="startExam()">Start exam ${icon('arrow')}</button></div></section>
 <section class="panel section"><h2>Exam history</h2>${history.map((x,i)=>`<div class="row item between"><span><b>${esc(examTitle(x))}</b><small>${new Date(x.start).toLocaleDateString('en-GB')} · ${examScore(x).marks} / ${x.ids.length}</small></span><button class=outline onclick="showExamResult(${i})">Review</button></div>`).join('')||'<p class=muted>Completed exams and their solutions will appear here.</p>'}</section>`
}
function startExam(){
 if(blocked)return modal('Storage unavailable','<p>Enable browser storage before starting an exam.</p>')
 if(data.exam)return modal('Exam in progress','<p>Submit your current exam first.</p><button class=primary onclick="dlg.close();resumeExam()">Resume exam</button>')
 if(data.activePaper)return modal('Mock in progress','<p>Submit the timed paper before starting a concept exam.</p>')
 const input=$('#examTime')
 input.required=true
 if(!input.reportValidity())return
 let ids=shuffle(examPool(examChapter,examUnit,extendedExam)),length=ids.length
 data.exam={chapter:examChapter,unit:examUnit,start:Date.now(),minutes:+input.value,ids,at:0,picks:'-'.repeat(length),flags:'0'.repeat(length),order:ids.map(()=>shuffle([0,1,2,3]).join('')).join('')}
 save();resumeExam()
}
function resumeExam(){
 if(!data.exam)return go(8)
 if(!remaining(data.exam))return submitExam()
 examReview=null;examFilter='all';page=8;render();drawExam()
}
function examMove(i){
 const x=examReview||data.exam
 if(!x||i<0||i>=x.ids.length)return
 if(examReview)examAt=i
 else{if(!remaining(x))return submitExam();x.at=i;save()}
 drawExam()
}
function examPick(field,value){
 let x=data.exam
 if(!x||examReview)return
 if(!remaining(x))return submitExam()
 x[field]=x[field].slice(0,x.at)+value+x[field].slice(x.at+1)
 save();drawExam(false)
}
function drawExam(move=true){
 let x=examReview||data.exam,live=!examReview,i=live?x.at:examAt,id=x.ids[i],q=examQuestion(id),p=x.picks[i],n=x.ids.length,flag=x.flags[i]==='1'
 let order=x.order.slice(i*4,i*4+4).split('').map(Number)
 let visible=[]
 let buttons=x.ids.map((_,j)=>{
 const status=x.picks[j]==='-'?'blank':live||x.picks[j]==='0'?'picked':'incorrect'
 if(examFilter!=='all'&&status!==examFilter&&!(examFilter==='flagged'&&x.flags[j]==='1'))return ''
 visible.push(j)
 return `<button class="${status} ${j===i?'current':''} ${x.flags[j]==='1'?'flagged':''}" onclick="examMove(${j})">${j+1}</button>`
 }).join('')
 const prev=visible.filter(j=>j<i).at(-1),next=visible.find(j=>j>i)
 const scroll=$('.mockNumbers')?.scrollTop||0
 main.innerHTML=`<div class="mockFlex between mockHead" id=examView><b>${esc(examTitle(x))}</b>${live?`<span class=mockClock id=examClock>${hms(remaining(x))}</span><button class=primary onclick="askExam()">Submit</button>`:'<button class=outline onclick="examResult(examReview)">Results</button>'}</div>
 <div class=mockGrid><section class="panel mockPaper"><small>Question ${i+1} of ${n} · ${esc(all[q.n].name)} · ${examModel(id)}</small><h3 class=stem>${esc(q.q)}</h3>${diagram(id)}${q.paper?`<small>RRB Group D · ${mockTitle(q.paper)} · Q${q.no}</small>`:""}
 ${order.map((v,j)=>`<button class="outline choice ${live?(p==v?'selected':''):v===0?'right':p==v?'wrong':''}" ${live?`onclick="examPick('picks',${v})"`:'disabled'} aria-pressed="${p==v}"><b>${'ABCD'[j]}</b><span class=optionText>${esc(q.choices[v])}</span>${p==v?'<small class=pickedLabel>Selected</small>':''}</button>`).join('')}
 ${live?`<div class="mockFlex between mockControls"><button class=outline onclick="examPick('picks','-')">Clear</button><button class=outline onclick="examPick('flags','${flag?'0':'1'}')">${flag?'Unflag':'Flag for review'}</button></div>`:`<div class="feedback ${p==='0'?'right':'wrong'}"><b>${p==='-'?'Skipped':p==='0'?'Correct':'Incorrect'} · ${esc(q.choices[0])}</b><p style="white-space:pre-line">${esc(q.e)}</p>${citation(q)}</div><details><summary>Chapter shortcut</summary>${method(topicOf(q.n))}</details>`}
 <div class="mockFlex between mockControls">${prev==null?'<span></span>':`<button class=outline onclick="examMove(${prev})">Previous</button>`}${next==null?(live?'<button class=primary onclick="askExam()">Submit exam</button>':'<button class=primary onclick="examResult(examReview)">Results</button>'):`<button class=primary onclick="examMove(${next})">Next →</button>`}</div></section>
 <aside class=panel><b>${n-examScore(x).blank} answered · ${examScore(x).blank} skipped</b>
 <select aria-label="Question filter" onchange="examFilter=this.value;drawExam(false)">${Object.entries({all:'All questions',flagged:'Flagged',blank:'Skipped',...(live?{}:{incorrect:'Incorrect',picked:'Correct'})}).map(([v,t])=>`<option value="${v}" ${v===examFilter?'selected':''}>${t}</option>`).join('')}</select>
 <div class=mockNumbers>${buttons||'No matches'}</div><button class=link onclick="go(8)">All exams</button></aside></div>`
 const grid=$('.mockNumbers'),current=grid.querySelector('.current')
 grid.scrollTop=scroll
 if(move){if(current)grid.scrollTop+=current.getBoundingClientRect().top-grid.getBoundingClientRect().top-grid.clientHeight/2;window.scrollTo(0,0)}
}
function askExam(){
 const x=data.exam
 if(!x)return
 modal('Submit exam?',`<p>${examScore(x).blank} unanswered · ${x.flags.replaceAll('0','').length} flagged. Flagged answers count towards your score.</p><button class=primary id=submitConcept onclick="submitExam()">Submit now</button>`)
}
function submitExam(){
 const x=data.exam
 if(!x)return
 x.end=Math.max(x.start,Math.min(Date.now(),x.start+x.minutes*60000))
 x.ids.forEach((id,i)=>{if(id<questions.length&&x.picks[i]!=='-')data.answers[id]=+x.picks[i]})
 data.examHistory??=[];data.examHistory.unshift(x);delete data.exam
 save()
 if($('#submitConcept'))dlg.close()
 if($('#examView')||page===8&&!dlg.open)examResult(x)
 else if($('#examClock'))render()
}
function showExamResult(i){examResult(data.examHistory[i])}
function examResult(x){
 examReview=x;examChapter=x.chapter;examUnit=x.unit
 let s=examScore(x),models=new Map()
 x.ids.forEach((id,i)=>{let name=examModel(id),r=models.get(name)||[0,0];r[1]++;if(x.picks[i]==='0')r[0]++;models.set(name,r)})
 main.innerHTML=`<div class=study><button class=link onclick="go(8)">← All exams</button><section class=panel><small>${esc(examTitle(x))}</small><h1>${s.marks} / ${x.ids.length}</h1>
 <p>${s.correct} correct · ${s.wrong} incorrect · ${s.blank} skipped · ${hms(Math.floor((x.end-x.start)/1000))}</p>
 <div class=examBreakdown><h2>Correct by question type</h2>${[...models].map(([v,a])=>`<div><span>${v}</span><b>${a[0]} / ${a[1]}</b></div>`).join('')}</div>
 <div class="mockFlex mockControls"><button class=primary onclick="reviewExam(false)">Review answers</button>${s.wrong?'<button class=outline onclick="reviewExam(true)">Review mistakes</button>':''}<button class=outline onclick="go(8)">Retake options</button></div></section></div>`
 window.scrollTo(0,0)
}
function reviewExam(wrong){
 examAt=wrong?examReview.picks.search(/[123]/):0
 examFilter=wrong?'incorrect':'all'
 drawExam()
}
function examTick(){
 const x=data.exam
 if(!x)return
 let left=remaining(x)
 if($('#examClock'))$('#examClock').textContent=hms(left)
 if(!left)submitExam()
}
setInterval(examTick,1000)
document.addEventListener('visibilitychange',examTick)
