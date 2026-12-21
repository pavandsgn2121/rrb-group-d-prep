const archiveIds=Object.keys(archive).sort((a,b)=>b.localeCompare(a)),paperTypes={worked:'Worked solutions',sheet:'Marked key',scan:'Unofficial key'}
let mockYear='',mockKind='',mockPage=0,mockSearch='',mockMode='',mockSet=[],mockReview,reviewAt=0,reviewFilter='all',paperRequest=0,clockBusy=false
const mockCSS=document.createElement('style')
mockCSS.textContent=`
.mockTop{background:#ebe8ff;padding:22px;border-radius:18px;margin:15px 0}.mockTop p{margin:7px 0 12px}.mockList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.mockList .panel{display:flex;flex-direction:column;gap:11px}.mockList .panel button{margin-top:auto}.mockList .panel small{line-height:1.5}.mockTag{align-self:flex-start;color:#5947ba;background:#eeeaff;padding:5px 9px;border-radius:8px;font-weight:600;font-size:12px}.mockTag.worked{background:#def6ee;color:#136450}.mockTag.scan{background:#fff2d5;color:#86560e}.mockFlex{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.mockFlex select,.mockFlex input{width:auto;max-width:100%;margin:0}.mockFlex label{margin:0}.mockFlex a,.mockPaper a{color:#5741bd;font-weight:600}.mockHead{position:sticky;top:0;background:#f7f8fc;z-index:3;padding:12px 0}.mockClock{font:bold 21px Consolas,monospace;color:#5741bd}.mockGrid{display:grid;grid-template-columns:minmax(0,1fr) 283px;align-items:start;gap:16px}.mockPaper{font-size:16px;line-height:1.6;overflow-wrap:anywhere}.mockPaper .choice{align-items:center;line-height:1.6}.mockPaper img{display:block;max-width:100%;height:auto;margin:5px 0}.mockPaper .choice.selected{background:#eeebff;border-color:#6352ce}.mockNumbers{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:395px;overflow:auto;padding:3px}.mockNumbers button{font-size:13px;border-radius:7px;padding:9px 2px;background:#f1f2f8;position:relative}.mockNumbers button.picked{background:#d7f3e9;color:#116448}.mockNumbers button.flagged:after{content:'';background:#e49118;position:absolute;top:2px;right:2px;border-radius:50%;height:8px;width:8px}.mockNumbers button.current{outline:2px solid #6b53da}.mockNumbers .incorrect{background:#ffdfdc;color:#92291b}.mockNumbers .removed{color:#999;text-decoration:line-through}.mockPaper iframe{width:100%;height:65vh;border:1px solid #e6e7ef}.mockPaper .mockFlex button{padding:10px}.mockPaper .choice:disabled{color:inherit}.mockControls{margin:14px 0}.mockPaper .right{border:2px solid #228764}.mockPaper .wrong{border:2px solid #cf5b52}.mockPaper .pickedLabel{font-size:12px;margin-left:auto}.mockTop strong{font-size:18px}.mockGrid aside{padding:16px}.mockGrid aside p{margin:10px 0}.mockGrid h3{margin-bottom:10px}.mockSection{font-size:13px;font-weight:600;color:#6750c6;margin-bottom:14px}.mockPaper .stem{white-space:pre-line;margin:14px 0}.mockPaper .stem img{max-width:100%}.mockList h3{font-size:16px}.mockPaper .optionText{min-width:0}.mockTop small{color:#555a70}
@media(max-width:980px){nav button{padding:9px 7px}.mockList{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:780px){.mockGrid,.mockList{grid-template-columns:minmax(0,1fr)}.mockNumbers{grid-template-columns:repeat(8,1fr)}.mockHead h3{font-size:14px}.mockClock{font-size:17px}.mockHead button{padding:8px}.mockPaper{padding:14px}.mockPaper .choice{padding:10px}.mockTop{padding:15px}}@media(max-width:520px){nav button{font-size:11px;padding:8px 1px}.mockNumbers{grid-template-columns:repeat(6,1fr)}.mockHead{gap:6px}.mockHead h3{max-width:140px}}
`
document.head.append(mockCSS)
function validMock(x){
 if(!x||!Object.hasOwn(archive,x.id)||!Number.isSafeInteger(x.start)||x.start<1||x.start>8640000000000000||![90,120].includes(x.minutes)||!Number.isInteger(x.at)||x.at<0||x.at>=100)return false
 return typeof x.picks==='string'&&/^[0-3-]{100}$/.test(x.picks)&&typeof x.flags==='string'&&/^[01]{100}$/.test(x.flags)
}
function validTests(d){return (d.activePaper==null||validMock(d.activePaper))&&(d.history===undefined||Array.isArray(d.history)&&d.history.every(x=>validMock(x)&&Number.isSafeInteger(x.ended)&&x.ended>=x.start&&Number.isInteger(x.good)&&Number.isInteger(x.bad)&&x.good>=0&&x.bad>=0&&x.good+x.bad<=100))}
const mockTitle=k=>new Date(k.slice(0,10)+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+(k[11]==='0'?'':' · Shift '+k[11])
const mockGrade=x=>((3*x.good-x.bad)/3).toFixed(2),remaining=x=>Math.max(0,Math.ceil((x.start+x.minutes*60000-Date.now())/1000))
const printClock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
function mockLibrary(){
 let x=data.activePaper,history=data.history||[]
 return `<div class="mockFlex between"><h1>Previous papers</h1><button class=outline onclick="showHistory()">Attempts (${history.length})</button></div>
 ${x?`<div class="mockTop mockFlex between"><strong>${mockTitle(x.id)}</strong><span class=mockClock id=remaining>${printClock(remaining(x))}</span><button class=primary onclick="resumeMock()">Resume test</button></div>`:''}
 <div class=mockTop><strong>${archiveIds.length} papers · 100 questions each</strong><p>Timed practice with +1 for a correct answer, −⅓ for a wrong answer and 0 for a blank. Unclear or incomplete items are excluded.</p><small>English papers from Career Power, Prepp and Viijeta. Open Review to study without a timer. Scores use the published keys, which may differ from final RRB decisions. Worked solutions are included on labelled papers. Other reviews link to online sources when available.</small></div>
 <div class="mockFlex mockControls"><select aria-label="Exam year" onchange="mockYear=this.value;filterMocks()"><option value="">All years</option>${[...new Set(archiveIds.map(k=>k.slice(0,4)))].map(y=>`<option ${mockYear===y?'selected':''}>${y}</option>`).join('')}</select>
 <select aria-label="Source type" onchange="mockKind=this.value;filterMocks()"><option value="">All answer types</option><option value="steps" ${mockKind==='steps'?'selected':''}>With worked steps</option><option value="cross" ${mockKind==='cross'?'selected':''}>With matched answers</option>${Object.entries(paperTypes).map(([k,v])=>`<option value="${k}" ${mockKind===k?'selected':''}>${v}</option>`).join('')}</select>
 <input type=search value="${esc(mockSearch)}" placeholder="Search date or shift" aria-label="Search date or shift" oninput="mockSearch=this.value;filterMocks()"></div><div id=mockRows>${mockRows()}</div>`
}
function filterMocks(){mockPage=0;$('#mockRows').innerHTML=mockRows()}
function mockRows(){
 let list=archiveIds.filter(k=>k.startsWith(mockYear)&&(!mockKind||archive[k].kind===mockKind||mockKind==='steps'&&(archive[k].notes||archive[k].inline||archive[k].computed)||mockKind==='cross'&&archive[k].checkedCount)&&(mockTitle(k)+' '+k).toLowerCase().includes(mockSearch.trim().toLowerCase()))
 let total=Math.ceil(list.length/12)
 return `<div class="mockFlex between mockControls"><small>${list.length} papers${total?' · Page '+(mockPage+1)+' of '+total:''}</small><div class=row>${mockPage?'<button class=outline onclick="changePage(-1)">← Previous</button>':''}${mockPage+1<total?'<button class=outline onclick="changePage(1)">Next →</button>':''}</div></div><div class=mockList>${list.slice(mockPage*12,mockPage*12+12).map(k=>{
 let a=archive[k],recent=data.history?.find(h=>h.id===k)
 return `<article class=panel><span class="mockTag ${a.kind}">${a.notes?'Steps & shortcuts':paperTypes[a.kind]}</span><h3>${mockTitle(k)}</h3><small>${100-a.skip} scored · 90 min${a.checkedCount?' · '+a.checkedCount+' matched':a.matches?' · '+a.matches+' cross-checked':''}${a.computed?'<br>'+a.computed+' worked methods':''}${recent?'<br>Last score '+mockGrade(recent):''}</small><button class="${data.activePaper?.id===k?'primary':'outline'}" onclick="confirmMock('${k}')">${data.activePaper?.id===k?'Resume':'Start mock'} ${icon('arrow')}</button><button class=link onclick="readPaper('${k}')">Review</button></article>`
 }).join('')}</div>${total?'':'<p>No papers match these filters.</p>'}`
}
function changePage(d){mockPage+=d;$('#mockRows').innerHTML=mockRows();$('#mockRows').scrollIntoView()}
function confirmMock(k,fromPlan=null){
 if(data.exam)return modal('Concept exam in progress','<p>Finish your concept exam first.</p><button class=primary onclick="dlg.close();resumeExam()">Resume exam</button>')
 pendingStudyDay=fromPlan
 if(data.activePaper){
  if(data.activePaper.id===k)return resumeMock()
  return modal('Test in progress','<p>Submit your active paper before starting another one. The clock is still running.</p><button class=primary onclick="dlg.close();resumeMock()">Resume test</button>')
 }
 let a=archive[k]
 modal(mockTitle(k),`<p>${paperTypes[a.kind]} · ${100-a.skip} scored questions. ${a.skip?a.skip+' unclear items excluded. ':''}${a.notes?'Review includes step-by-step methods and shortcuts.':a.kind==='worked'?'Open the worked solution PDF for each question after submission.':a.kind==='scan'?'Use the scanned booklet alongside the answer sheet. These older scans may contain annotations. The key is unofficial.':'The local file includes a marked answer key. Check the review for available online references.'}</p><label>Practice duration<select id=minutes><option value=90>90 minutes</option><option value=120>120 minutes · Extended practice</option></select></label><p>The clock keeps running if you leave. Answers are saved as you go. Flagged answers still count. Time expiry submits automatically.</p><button class=primary onclick="beginMock('${k}',+$('#minutes').value)">Start timer ${icon('arrow')}</button>`)
}
let received=new Map()
function loadPaper(k,qs){received.set(k,qs)}
async function getPaper(k){
 if(!Object.hasOwn(archive,k))throw Error()
 if(received.has(k))return received.get(k)
 const script=document.createElement('script')
 script.src='mock-data/'+k+'.js'
 try{await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script)})
 let a=received.get(k)
 if(a?.length!==100)throw Error()
 for(let id of received.keys())if(id!==k&&id!==data.activePaper?.id)received.delete(id)
 return a
 }finally{script.remove()}
}
function paperError(){if(dlg.open)dlg.close();modal('Paper unavailable','<p>Keep the mock-data folder beside index.html and reopen the paper. Your saved answers are unchanged.</p>')}
async function beginMock(k,minutes){
 if(data.timer&&!data.timer.mock)return modal('Study block active','<p>Stop your study block before starting a separate mock timer.</p>')
 if(data.activePaper||blocked)return blocked?modal('Storage unavailable','<p>Enable browser storage for timed tests.</p>'):resumeMock()
 dlg.close()
 let request=++paperRequest
 try{let qs=await getPaper(k)
 if(request!==paperRequest||data.activePaper)return
 studyPaper=false;data.activePaper={id:k,start:Date.now(),minutes,at:0,picks:'-'.repeat(100),flags:'0'.repeat(100)}
 attachMockTimer(data.activePaper);save();paintClock();mockSet=qs;mockMode='take';displayQuestion()
 }catch(e){console.error(e);paperError()}
}
async function resumeMock(){
 const x=data.activePaper;if(!x)return go(4)
 if(!remaining(x))return finishMock()
 let request=++paperRequest
 try{let qs=await getPaper(x.id);if(data.activePaper!==x||request!==paperRequest)return;mockSet=qs;studyPaper=false;mockMode='take';displayQuestion()}catch{paperError()}
}
function renderParts(a){return a.map(t=>typeof t==='string'?esc(t):`<img alt="Exam figure or printed text" src="${t[0]}" style="width:${Math.min(900,Math.max(30,t[1]*1.1))}px">`).join(' ')}
function jumpMock(i){if(i<0||i>=100)return
 if(mockMode==='take'){if(!remaining(data.activePaper))return finishMock();data.activePaper.at=i;save()}else reviewAt=i
 displayQuestion()
}
function setMock(field,value){
 let x=data.activePaper
 if(!x||mockMode!=='take')return
 if(!remaining(x))return finishMock()
 x[field]=x[field].slice(0,x.at)+value+x[field].slice(x.at+1);save();displayQuestion(false)
}
function displayQuestion(move=true){
 let live=mockMode==='take',x=live?data.activePaper:mockReview,k=x.id,a=archive[k],i=live?x.at:reviewAt,q=mockSet[i],pick=x.picks[i],flag=x.flags[i]==='1',disabled=q.a<0,scan=a.kind==='scan'
 let answered=x.picks.replaceAll('-','').length
 let heading=`<div class="mockFlex between mockHead"><h3>${mockTitle(k)}</h3>${live?`<span class=mockClock id=remaining>${printClock(remaining(x))}</span><button class=primary onclick="askSubmit()">Submit</button>`:`<button class=outline onclick="${studyPaper?'go(4)':'summaryMock()'}">${studyPaper?'Papers':'Results'}</button>`}</div>`
 let stem=disabled&&(live||!q.steps)?'<p>Excluded from scoring because the source is incomplete or the answer is disputed.</p>':`<div class=stem>${renderParts(q.parts[0])}</div>`
 let answers=disabled&&(live||!q.steps)?'':[0,1,2,3].map(j=>`<button class="outline choice ${live?(pick==j?'selected':''):q.a===j?'right':pick==j?'wrong':''}" ${live?'onclick="setMock(\'picks\','+j+')"':'disabled'} aria-pressed="${pick==j}"><b>${'ABCD'[j]}</b><span class=optionText>${renderParts(q.parts[j+1]||[])}</span>${pick==j?'<span class=pickedLabel>Selected</span>':''}</button>`).join('')
 let link=!live&&!disabled?`<div class="feedback ${studyPaper||pick==q.a?'right':'wrong'}"><b>${studyPaper?'Key':pick==='-'?'Unanswered':pick==q.a?'Correct':'Incorrect'} · Answer ${'ABCD'[q.a]}</b><br>${q.sp?`<a target=_blank rel=noopener href="${a.local}#page=${q.sp}">Read explanation · PDF page ${q.sp} ↗</a>`:q.steps?'See the worked method below.':'This file contains a marked key.'}${a.online?`<br><a href="${esc(a.online)}" target=_blank rel=noopener>Look up explanations on Prepp ↗</a><br><small>Match the question text. The order may differ and access may require sign-in.</small>`:''}<br><a target=_blank rel=noopener href="${esc(a.url)}#page=${q.sp||q.page||1}">Check source ↗</a></div>`:''
 let palette=mockSet.map((t,j)=>{
  let choice=x.picks[j],result=t.a<0?'removed':choice==='-'?'blank':live||choice==t.a?'picked':'incorrect'
  if(!live&&reviewFilter!=='all'&&reviewFilter!==result&&!(reviewFilter==='flagged'&&x.flags[j]==='1'))return ''
  return `<button class="${result} ${j===i?'current':''} ${x.flags[j]==='1'?'flagged':''}" onclick="jumpMock(${j})">${j+1}</button>`
 }).join('')
 let body=`<div class=mockSection>QUESTION ${i+1} / 100 ${q.sec?' · '+esc(q.sec):''}</div>${stem}${q.chart?examGraph(q.chart):""}${answers}${link}${live?'':notesFor(k,q)}
 <div class="mockFlex between mockControls">${live&&!disabled?`<button class=outline onclick="setMock('picks','-')">Clear</button><button class=outline onclick="setMock('flags','${flag?'0':'1'}')">${flag?'Unflag':'Flag for review'}</button>`:''}</div><div class="mockFlex between">${i?'<button class=outline onclick="jumpMock('+(i-1)+')">← Previous</button>':'<span></span>'}${i<99?'<button class=primary onclick="jumpMock('+(i+1)+')">Next →</button>':live?'<button class=primary onclick="askSubmit()">Submit test</button>':'<button class=primary onclick="studyPaper?go(4):summaryMock()">Finish review</button>'}</div>`
 let side=`<b>${answered} answered · ${100-a.skip-answered} blank</b><p><small>${live?'Green = answered':'Green = correct · Red = incorrect'}<br>Orange dot = flagged · Grey = blank</small></p>${live?'':`<select aria-label="Filter review" onchange="reviewFilter=this.value;displayQuestion(false)">${Object.entries({all:'All questions',incorrect:'Wrong answers',blank:'Blank answers',picked:'Correct answers',flagged:'Flagged'}).map(([v,s])=>`<option value="${v}" ${v===reviewFilter?'selected':''}>${s}</option>`).join('')}</select>`}<div class=mockNumbers>${palette||'None'}</div><button class=link onclick="go(4)">Back to papers</button>`
 if(studyPaper&&!live)side='<b>Study solutions</b><div class=mockNumbers>'+palette+'</div><button class=link onclick="go(4)">Back to papers</button>'
 const prev=$('.mockNumbers')?.scrollTop||0
 if(scan&&$('#scanBook')&&$('#scanBook').dataset.k===k){$('#mockBody').innerHTML=body;$('#mockSide').innerHTML=side;$('.mockHead').outerHTML=heading}
 else main.innerHTML=heading+`<div class=mockGrid><section class="panel mockPaper">${scan?`<a href="${a.book}" target=_blank rel=noopener>Open scanned booklet ↗</a><iframe id=scanBook data-k="${k}" src="${a.book}" title="Question booklet"></iframe>`:''}<div id=mockBody>${body}</div></section><aside class=panel id=mockSide>${side}</aside></div>`
 if(!live)showWork(k,q.no)
 let grid=$('.mockNumbers'),active=grid.querySelector('.current');grid.scrollTop=prev
 if(active&&move)grid.scrollTop+=active.getBoundingClientRect().top-grid.getBoundingClientRect().top-grid.clientHeight/2
 if(move&&!scan)window.scrollTo(0,0);else if(move&&scan)$('#mockBody').scrollIntoView({block:'nearest'})
}
function askSubmit(){let x=data.activePaper
 modal('Submit test?',`<p>${x.picks.replaceAll('-','').length} answered · ${x.flags.replaceAll('0','').length} flagged. You cannot change answers after submitting.</p><div class=mockFlex><button class=outline onclick="dlg.close()">Keep working</button><button class=primary onclick="finishMock()">Submit now</button></div>`)}
async function finishMock(){
 let x=data.activePaper;if(!x||clockBusy)return
 clockBusy=true
 try{
 let bank=await getPaper(x.id)
 if(data.activePaper!==x)return
 let entry={...x,ended:Math.max(x.start,Math.min(Date.now(),x.start+x.minutes*60000)),good:0,bad:0}
 bank.forEach((q,i)=>{if(q.a>=0&&x.picks[i]!=='-')entry[x.picks[i]==q.a?'good':'bad']++})
 data.history??=[];data.history.unshift(entry);delete data.activePaper;if(data.timer?.mock)closeBlock(true);save()
 if(mockMode==='take'||page===4){dlg.close();mockSet=bank;mockReview=entry;summaryMock()}
 else $('#warning').textContent='Time expired. Your mock result is saved in Previous papers → Attempts.'
 }catch(e){console.error(e);paperError();return}finally{clockBusy=false}
}
function summaryMock(){
 let x=mockReview,a=archive[x.id],count=100-a.skip,attempted=x.good+x.bad
 studyPaper=false;mockMode='results'
 main.innerHTML=`<div class=study><button class=link onclick="go(4)">← Previous papers</button><div class=mockTop><h2>${mockTitle(x.id)}</h2><h1>${mockGrade(x)} / ${count}</h1><p>${x.good} correct · ${x.bad} incorrect · ${count-attempted} blank · ${a.skip} excluded</p><p>${x.good} − ${x.bad}/3 marks · ${attempted?Math.round(100*x.good/attempted):0}% accuracy · ${printClock(Math.floor((x.ended-x.start)/1000))} elapsed</p><div class=mockFlex><button class=primary onclick="openReview(false)">Review paper</button>${x.bad?'<button class=outline onclick="openReview(true)">Review errors</button>':''}<button class=outline onclick="confirmMock('${x.id}')">Retake</button></div></div><section class=panel><h3>${paperTypes[a.kind]}</h3>${a.revised?'<p>Review uses a revised key for Q'+a.revised+'. The history list retains the original score.</p>':''}<p>${a.kind==='worked'?'Select a question in review to see its worked solution.':a.notes?'Open review for question-by-question steps and shortcuts.':a.kind==='scan'?'This is an unofficial answer key.':'Scored against the options marked on the published response sheet.'}${a.matches?' '+a.matches+' marked answers also matched a second archive by question and answer content.':''}</p><div class=mockFlex>${a.local?`<a href="${a.local}#page=${mockSet.find(q=>q.sp)?.sp||1}" target=_blank rel=noopener>Solutions PDF ↗</a>`:''}<a href="${esc(a.url)}" target=_blank rel=noopener>Published key ↗</a></div></section></div>`
 window.scrollTo(0,0)
}
function openReview(errors){mockMode='review';reviewFilter=errors?'incorrect':'all';reviewAt=errors?mockSet.findIndex((q,j)=>q.a>=0&&mockReview.picks[j]!=='-'&&mockReview.picks[j]!=q.a):0;displayQuestion()}
function showHistory(){mockMode='history';main.innerHTML=`<div class=study><button class=link onclick="go(4)">← Previous papers</button><h1>Attempts</h1>${data.history?.map((x,i)=>`<div class="panel mockFlex between"><div><b>${mockTitle(x.id)}</b><p>${new Date(x.ended).toLocaleString()} · ${mockGrade(x)} marks</p></div><button class=outline onclick="pastResult(${i})">Results</button></div>`).join('')||'<p>Complete a timed paper to see results here.</p>'}</div>`}
async function pastResult(i){try{let x=data.history[i],req=++paperRequest,qs=await getPaper(x.id);if(req!==paperRequest)return;mockSet=qs;mockReview=reviseResults(x,qs);summaryMock()}catch{paperError()}}
function tickMock(){
 let x=data.activePaper;if(!x)return
 let s=remaining(x),label=$('#remaining')
 if(label){label.textContent=printClock(s);if(s<=300)label.style.color='#bf432b'}
 if(!s&&!dlg.open)finishMock()
 else if(!s&&mockMode==='take')finishMock()
}
setInterval(tickMock,1000)
document.addEventListener('visibilitychange',tickMock)
