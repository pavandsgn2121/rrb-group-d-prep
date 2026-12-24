Object.assign(paths,{
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m4 0h2m-8 4h2',
 bolt:'M13 2L4 14h7l-1 8 10-13h-8z',
 map:'M3 9h6v6H3zM15 3h6v5h-6zM15 16h6v5h-6zM9 12h3V5.5h3M12 12v6.5h3',
 paper:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h6',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1',
 bookmark:'M6 3h12v18l-6-4-6 4z'
})
const pages=[
 [0,'Dashboard','grid'],[5,'Timetable','calendar'],[1,'Syllabus','book'],[6,'Shortcuts','bolt'],[7,'Mind maps','map'],[3,'Practice','target'],[8,'Exams','book'],[4,'Papers','paper'],[2,'Study log','clock']
]
const formatDate=(iso,opts={weekday:'long',day:'numeric',month:'long'})=>new Date(iso+'T12:00').toLocaleDateString('en-GB',opts)
const topicOf=n=>topics.indexOf(parent(n))
function validPlan(d){
 const p=d.plan
 if(p!==undefined&&(!p||!/^20\d\d-\d\d-\d\d$/.test(String(p.start))||isNaN(Date.parse(p.start))||![120,180,240,480].includes(p.budget)||![p.am,p.pm].every(s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s))))return false
 return validTimelines(p)&&validExams(d)&&validClock(d)&&['blocks','marked'].every(k=>d[k]===undefined||d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k])&&Object.entries(d[k]).every(([key,val])=>/^\d{1,2}(-\d)?$/.test(key)&&val===true))&&(!d.focus||Number.isInteger(d.focus)&&!!all[d.focus])
}
function initPlan(){if(data.plan?.version!==3){data.plan={start:data.plan?.start||day(),budget:480,am:'09:00',pm:'14:45',version:3};if(!initiallyEmpty)save()}}
let chosenDay=null,methodFilter=-1,onlySaved=false,mapTopic=0,mapFocus=0,scheduleView='month'
const todayIndex=()=>Math.round((Date.parse(day())-Date.parse(data.plan.start))/86400000)
const clampDay=d=>Math.min(55,Math.max(0,d))
const planDate=d=>new Date(Date.parse(data.plan.start)+86400000*d).toISOString().slice(0,10)
function readMinutes(s){let [h,m]=s.split(':').map(Number);return h*60+m}
function clockText(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function baseRows(d,p=data.plan){
 const rows=[],w=Math.floor(d/7),j=w*6+d%7
 let time=readMinutes(p.am)
 function add(min,title,desc,act){
  rows.push({from:clockText(time),to:clockText(time+min),min,title,desc,act});time+=min+(p.budget===480?10:5)
 }
 if(d%7===6){
  const paper=archiveIds.filter(k=>!archive[k].skip&&archive[k].kind==='worked').at(w)
  add(90,'Weekly mock test',mockTitle(paper),"data.activePaper?resumeMock():confirmMock('"+paper+"')")
  rows[0].paper=paper
  if(p.budget===480){
   add(60,'Check the answer key','Compare methods for each flagged answer','go(4);showHistory()')
   add(60,'Error review','Redo missed questions without the key','go(4);showHistory()')
   add(30,'Formula recall','Rebuild a chapter map from memory','openMap('+w+')')
   time=readMinutes(p.pm)
   add(60,'Mathematics','Timed set and corrections','subjectSet(0)')
   add(60,'Reasoning','Timed set and corrections','subjectSet(1)')
   add(60,'General Science','Recall and check concepts','subjectSet(3)')
   add(60,'General Awareness','Weekly revision quiz','subjectSet(2)')
   return rows
  }
  if(p.budget>=180)add(30,'Check the answer key','Rework wrong and flagged answers','go(4);showHistory()')
  time=readMinutes(p.pm)
  add(p.budget===120?30:60,'Error review','Recall the rule behind each mistake','go(4);showHistory()')
  if(p.budget===240)add(60,'Extra practice','Solve two more sets without notes','mixed()')
  return rows
 }
 let minutes={120:[30,25,25,15,15,10],180:[45,35,35,20,30,15],240:[60,45,45,30,40,20],480:[60,60,60,60,60,60]}[p.budget]
 let pick=[],dailyIds=[]
 ;[0,1,3,2].forEach((i,slot)=>{
  if(slot===2&&p.budget!==480)time=readMinutes(p.pm)
  let pool=subs[i].items,first=Math.ceil(pool.length*j/48),end=Math.ceil(pool.length*(j+1)/48);if(first===end){first--;end=first}
  let batch=pool.slice(first,Math.max(first+1,end)),n=all.indexOf(batch.find(x=>!data.done[x.id])||batch[0])
  pick.push(n);dailyIds.push(...batch.flatMap(x=>sets[all.indexOf(x)].slice(2)))
  add(minutes[slot],(first===end?'Review · ':'')+names[i],batch.map(x=>x.name.replace('Area & volume • ','')).join(' + '),'learn('+n+')');rows.at(-1).lesson=n
 })
 if(p.budget===480)time=readMinutes(p.pm)
 const units=dailyIds
 add(minutes[4],'Daily practice',(p.budget===480?40:10)+' questions from today’s study blocks',"startQuiz(shuffle(["+units+"]).slice(0,"+(p.budget===480?40:10)+"),'Daily practice')")
 add(minutes[5],'Recall & revision',topics[topicOf(pick[j%4])].name+' · Explain each branch from memory','openMap('+topicOf(pick[j%4])+')')
 if(p.budget===480){
 add(60,'Past questions','Review the next 30 questions with solutions','readDaily('+d+')')
 add(60,'Error notebook','Retry mistakes or take a new mixed set',"startQuiz(shuffle(missed().length?missed():indices).slice(0,30),'Error review')")
 }
 return rows
}
function subjectSet(i){startQuiz(shuffle(subs[i].topics.flatMap(idsFor)).slice(0,35),names[i])}
function blockKey(d,i){
 // The two-hour mock day omits the key check. Keep error review in slot 2.
 return d+'-'+(d%7===6&&data.plan.budget===120&&i===1?2:i)
}
function timeline(d,compact=false){
 const rows=planRows(d)
 return rows.map((r,i)=>{let key=blockKey(d,i),done=data.blocks?.[key]
 return `${breakRow(rows,i)}<div class="timeRow ${done?'finished':''}"><input aria-label="Complete ${esc(r.title)}" type=checkbox ${done?'checked':''} onchange="toggleBlock('${key}',this.checked)"><time>${ampm(r.from)} – ${ampm(r.to)}</time><button data-open="${d}-${i}" class=timeAction onclick="${r.act}"><span><b>${esc(r.title)}</b><small>${esc(r.desc)}</small></span>${icon('go')}</button><button class="outline startTimer" onclick="startBlock(${d},${i})">${data.timer?.d===d&&data.timer.i===i?'Open':done?'Redo':'Start'}</button>${!compact&&data.plan.budget===480?`<button class="link rowEdit" aria-label="Edit times for ${esc(r.title)}" onclick="editTimeline(${d},${i})">Edit</button>`:''}</div>`}).join('')
}
function toggleBlock(id,on){data.blocks??={};if(on)data.blocks[id]=true;else delete data.blocks[id];save();let y=scrollY;render();window.scrollTo(0,y)}
function chooseDay(d){chosenDay=clampDay(d);render()}
function monthCalendar(d){
 let first=new Date(planDate(d)+'T12:00');first.setDate(1);let start=(first.getDay()+6)%7,count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
 let cells=Array.from({length:Math.ceil((start+count)/7)*7},(_,i)=>{let date=new Date(first);date.setDate(i-start+1);let iso=date.toISOString().slice(0,10),idx=Math.round((Date.parse(iso)-Date.parse(data.plan.start))/86400000);return {date,idx,inMonth:date.getMonth()===first.getMonth()}})
 return `<section class=monthPanel><div class=monthHead><div><div class=eyebrow>PREPARATION MONTH</div><h2>${first.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><small>Every study block, rest day and weekly mock in one place</small></div><div class=monthActions><button class=outline onclick="chooseDay(Math.max(0,Math.min(55,todayIndex())))">Today</button><button class=outline onclick="editPlan()">Edit plan</button></div></div><div class=monthLegend><span><i class="dot studyDot"></i> Study day</span><span><i class="dot mockDot"></i> Mock day</span><span><i class="dot doneDot"></i> Completed</span></div><div class=monthWeekdays>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<span>${x}</span>`).join('')}</div><div class=monthGrid>${cells.map(c=>{let valid=c.idx>=0&&c.idx<56,rows=valid?planRows(c.idx):[],done=valid?rows.filter((_,i)=>data.blocks?.[blockKey(c.idx,i)]).length:0,mock=valid&&c.idx%7===6;return `<button class="monthCell ${c.inMonth?'':'outside'} ${c.idx===d?'selected':''} ${mock?'isMock':''}" ${valid?`onclick="chooseDay(${c.idx})"`:''}><span class=monthNumber>${c.date.getDate()}</span>${valid?`<span class=monthType>${mock?'Mock':'Study'}</span><span class=monthProgress><b>${done}</b>/${rows.length}</span>${done===rows.length?'<span class=monthCheck>✓</span>':''}`:''}</button>`}).join('')}</div></section>`
}
function timetable(){
 let d=chosenDay??clampDay(todayIndex()),w=Math.floor(d/7),slots=planRows(d)
 return `<div class=scheduleShell><div class=scheduleTop><div class=crumb>OPERATIONS <span>›</span> <b>Schedule</b></div><div class=scheduleTitle><div><h1>Study schedule</h1><p>${formatDate(planDate(0),{month:'short',day:'numeric'})} – ${formatDate(planDate(55),{month:'short',day:'numeric',year:'numeric'})} · ${data.plan.budget/60} study hours daily</p></div><div class=scheduleControls><button class=iconButton onclick="chooseDay(todayIndex())">‹</button><button class=outline onclick="chooseDay(todayIndex())">Today</button><button class=iconButton onclick="chooseDay(todayIndex())">›</button><button class=primary onclick="editPlan()">+ Edit schedule</button></div></div><div class=scheduleTabs><button class=active>Month</button><select aria-label=Week onchange="chooseDay(+this.value*7+${d%7})">${Array.from({length:8},(_,x)=>`<option value="${x}" ${w===x?'selected':''}>Week ${x+1}</option>`).join('')}</select></div></div>${monthCalendar(d)}
 <p class=muted>8 weeks · ${data.plan.budget/60} hours a day · ${formatDate(planDate(0),{month:'short',day:'numeric'})} – ${formatDate(planDate(55),{month:'short',day:'numeric',year:'numeric'})}</p>
 <div class=panel><div class="row between"><select aria-label="Week" class=compact onchange="chooseDay(+this.value*7+${d%7})">${Array.from({length:8},(_,x)=>`<option value="${x}" ${w===x?'selected':''}>Week ${x+1}</option>`).join('')}</select><button class=link onclick="chooseDay(todayIndex())">Today</button></div>
 <div class=week>${Array.from({length:7},(_,i)=>{let x=w*7+i,date=planDate(x),rows=planRows(x);return `<button class="${x===d?'selectedDay':''}" onclick="chooseDay(${x})"><small>${formatDate(date,{weekday:'short'})}</small>${+date.slice(-2)}<span>${rows.filter((_,s)=>data.blocks?.[blockKey(x,s)]).length}/${rows.length}</span></button>`}).join('')}</div>
 <div class="row between section"><h2>${formatDate(planDate(d))}</h2><small>${d%7===6?'Mock and review':'Study day'} · ${slots.length} blocks</small>${data.plan.budget===480?`<button class=outline onclick="editTimeline(${d})">Edit timeline</button>`:''}</div>${dailyStart(d)}${timeline(d)}</div>
 </div><p class=muted>Breaks do not count towards study time. Start runs the timer and logs studied minutes. Select a title to preview without timing.</p><button class=outline onclick="session()">+ Log a session</button>`
}
function editPlan(){
 if(data.timer)return modal('Timer active','<p>Stop your current block before editing the schedule.</p>')
 let p=data.plan
 modal('Edit your timetable',`<form id=planForm><label>Start date<input required type=date min="2000-01-01" max="2099-12-01" value="${p.start}" name=start></label><label>Study time per day<select name=budget onchange="switchBudget()">${[120,180,240,480].map(n=>`<option ${n===p.budget?'selected':''} value="${n}">${n/60} hours</option>`).join('')}</select></label><p id=longSchedule>Use Edit timeline to change individual study periods and breaks.</p><div id=shortSchedule><label>First session<input name=am required type=time value="${p.am}"></label><label>Second session<input name=pm required type=time value="${p.pm}"></label></div><p>Completed blocks stay attached to the same plan day when dates change.</p><p role=alert class=danger></p><button class=primary>Save plan</button></form>`)
 switchBudget()
 $('#planForm').onsubmit=e=>{e.preventDefault();let next=Object.fromEntries(new FormData(e.target));next.budget=+next.budget
 for(let d of [0,6]){
 let rows=planRows(d,next)
 if(rows.some((x,i)=>x.to>'23:59'||i&&x.from<rows[i-1].to)){$('#planForm .danger').textContent='Choose non-overlapping sessions that finish before midnight.';return}}
 next.timelines=p.timelines;next.version=3;data.plan=next;chosenDay=null;save();dlg.close();render()}
}
function dashboard(){
 let a={items:all},d=clampDay(todayIndex()),dateLabel=todayIndex()===d?'Today’s plan':todayIndex()<0?'First study day':'Final study day'
 let days=Array.from({length:7},(_,i)=>day(i-6)),mins=days.map(t=>sum(data.logs.filter(l=>l.date===t))),total=mins.reduce((x,y)=>x+y,0),hits=Object.values(data.answers).filter(v=>v===0).length,tried=Object.keys(data.answers).length
 let next=Number.isInteger(data.focus)&&!data.done[all[data.focus]?.id]?data.focus:all.findIndex(x=>!data.done[x.id])
 let x=data.activePaper
 return `<div class="row between titleRow"><div><div class=eyebrow>${formatDate(day(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div><h1>Study overview</h1></div><button class=outline onclick="session()">${icon('plus')} Log study</button></div>
 ${x?`<div class="mockFlex between mockTop">${mockTitle(x.id)} <span class=mockClock id=remaining>${printClock(remaining(x))}</span><button class=primary onclick="resumeMock()">Resume test</button></div>`:''}
 ${examBanner()}<div class="panel statsRow"><section><small>Syllabus covered</small><strong>${pct(a)}%</strong>${track(a)}<small>${count(a)} of ${all.length} subtopics</small></section>
 <section><small>Practice accuracy</small><strong>${tried?Math.round(hits/tried*100)+'%':'—'}</strong><small>${hits} correct of ${tried} tried</small></section>
 <section><small>Study time</small><strong>${duration(total)}</strong><small>Last 7 days</small></section>
 <section><small>Mock tests</small><strong>${data.history?.length||0}</strong><button class=link onclick="go(4)">View papers →</button></section></div>
 <div class=homeGrid><div><section class="panel hero"><div class=eyebrow>${next<0?'Syllabus complete':names[parent(next).i]+' / '+parent(next).name}</div><h2>${next<0?'Review your progress':all[next].name}</h2><button class=primary onclick="${next<0?'go(1)':'startLessonTimer('+next+','+d+')'}">${next<0?'Review syllabus':data.focus!=null?'Continue studying':'Start studying'} ${icon('arrow')}</button></section>
 <section class=panel><div class="row between"><h2>${dateLabel}</h2><button class=link onclick="go(5)">Full week →</button></div>${dailyStart(d)}${timeline(d,true)}</section></div>
 <div><section class=panel><div class="row between"><h2>Subjects</h2><button class=link onclick="go(1)">Syllabus →</button></div>
 ${subs.map(s=>`<button class="card subjectLine" onclick="go(1,${s.i})"><span class="row between"><span>${names[s.i]}</span><small>${count(s)} / ${s.items.length}</small></span>${track(s)}</button>`).join('')}</section>
 <section class=panel><div class="row between"><h2>Study time</h2><button class=link onclick="go(2)">Log →</button></div><small>Minutes per day</small><div class=chart>${days.map((v,i)=>`<div title="${v} · ${mins[i]} minutes"><small>${mins[i]||0}</small><div class=bar><div style="height:${mins[i]*100/Math.max(1,...mins)}%"></div></div><small>${formatDate(v,{weekday:'short'})}</small></div>`).join('')}</div></section>
 <section class=panel><h2>Quick revision</h2><button class=link onclick="go(8)">Concept exams →</button><div class="row tabs"><button class=outline onclick="go(6)">${icon('bolt')} Shortcuts</button><button class=outline onclick="go(7)">${icon('map')} Mind maps</button></div></section></div></div>`
}
function method(k){
 let [title,how,example,limit,id,label]=methods[k]
 return `<div class=method><h3>${esc(title)}</h3><p>${esc(how)}</p><div class=worked>${esc(example)}</div><p class=muted>${esc(limit)}</p><div class=mockFlex><button class=outline onclick="startQuiz(shuffle(idsFor(topics[${k}])).slice(0,5),topics[${k}].name)">Try 5 questions</button><button class=link onclick="openMap(${k})">Mind map</button><button class=link onclick="pinMethod(${k},this)">${data.marked?.[k]?'Saved ✓':'Save shortcut'}</button></div>
 ${id?`<p><a target=_blank rel=noopener href="https://www.youtube.com/watch?v=${id}">YouTube · ${esc(label)} ↗</a></p>`:''}</div>`
}
function pinMethod(k,btn){data.marked??={};if(data.marked[k])delete data.marked[k];else data.marked[k]=true;save();btn.textContent=data.marked[k]?'Saved ✓':'Save shortcut';if(onlySaved&&page===6)render()}
function shortcuts(){
 let list=topics.map((t,k)=>k).filter(k=>(methodFilter<0||topics[k].i===methodFilter)&&(!onlySaved||data.marked?.[k]))
 return `<h1>Shortcuts</h1><p class=muted>One fast method per chapter, with a solved example and a check for common mistakes. Selected lessons link to exam coaching videos.</p><div class="mockFlex mockControls"><select aria-label="Subject" onchange="methodFilter=+this.value;render()"><option value=-1>All subjects</option>${names.map((n,i)=>`<option value="${i}" ${methodFilter===i?'selected':''}>${n}</option>`).join('')}</select><button class="${onlySaved?'active':'outline'}" onclick="onlySaved=!onlySaved;render()">${icon('bookmark')} Saved only</button></div>
 <section class=panel>${list.map((k,j)=>`<details ${j===0?'open':''}><summary>${topics[k].name} <span class=muted> · ${methods[k][0]}</span></summary>${method(k)}</details>`).join('')||'No saved shortcuts for this selection.'}</section>`
}
function openMap(k,n=0){mapTopic=k;mapFocus=n;go(7);let a=$('.branches .active');if(a) $('.tree').scrollTop=Math.max(0,a.getBoundingClientRect().top-$('.tree').getBoundingClientRect().top-120)}
function selectBranch(i){
 let old=$('.tree').scrollTop;mapFocus=i;render();$('.tree').scrollTop=old
 if(innerWidth<740)$('.branchInfo').scrollIntoView({block:'nearest'})
}
function mapPage(){
 let t=topics[mapTopic],n=all.indexOf(t.items[mapFocus]),x=bank[n]
 return `<h1>Mind maps</h1><p class=muted>Choose a chapter, then follow a branch to recall the concept and test yourself.</p>
 <div class="mockFlex mockControls"><select aria-label="Subject" onchange="openMap(topics.findIndex(t=>t.i===+this.value))">${names.map((s,i)=>`<option value=${i} ${t.i===i?'selected':''}>${s}</option>`).join('')}</select>
 <select aria-label="Chapter" onchange="openMap(+this.value)">${topics.map((s,k)=>s.i===t.i?`<option value=${k} ${k===mapTopic?'selected':''}>${s.name}</option>`:'').join('')}</select></div>
 <div class="mapGrid panel"><div class=tree><div class=rootNode>${t.name}</div><div class=branches>${t.items.map((s,i)=>`<button aria-pressed="${i===mapFocus}" class="${i===mapFocus?'active':''}" onclick="selectBranch(${i})">${s.name.replace('Area & volume • ','')}${data.done[s.id]?' ✓':''}</button>`).join('')}</div></div>
 <div class=branchInfo><div class=eyebrow>Branch ${mapFocus+1} of ${t.items.length}</div><h2>${all[n].name}</h2><p>${esc(x.lesson)}</p><div class=worked>${esc(x.tip)}</div><details><summary>Check recall</summary><p>${esc(x.questions[0].q)}</p><details><summary>Show answer</summary><p>${esc(x.questions[0].choices[0])} · ${esc(x.questions[0].e)}</p></details></details><div class="mockFlex mockControls"><button class=primary onclick="learn(${n})">Study lesson</button><button class=outline onclick="startTopic(${mapTopic})">Chapter quiz</button><button class=outline onclick="examFor(${n})">Concept exam</button></div></div></div>
 <section class="panel section"><h2>Fast method</h2>${method(mapTopic)}</section>`
}
let mirrorQueue=Promise.resolve(),mirrorTimer,dbConnection
function appDatabase(){
 if(!dbConnection)dbConnection=new Promise((resolve,reject)=>{
 let req=indexedDB.open('RailPrepLocal',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('study')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 })
 return dbConnection
}
function mirrorStudy(){
 if(!window.indexedDB)return
 clearTimeout(mirrorTimer)
 mirrorTimer=setTimeout(()=>{mirrorQueue=mirrorQueue.then(async()=>{
 let db=await appDatabase(),tx=db.transaction('study','readwrite')
 tx.objectStore('study').put(JSON.stringify(data),key)
 await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=reject})
 }).catch(()=>{})},200)
}
async function recoverStudy(){
 if(blocked||!initiallyEmpty)return
 try{
 let db=await appDatabase(),req=db.transaction('study').objectStore('study').get(key)
 let stored=await new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=reject})
 if(stored&&localStorage.getItem(key)===null){
 let d=JSON.parse(stored)
 if(valid(d)){data=d;data.answers??={};render()}
 }
 }catch{}
 initiallyEmpty=false
 save()
}
