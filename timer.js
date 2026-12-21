const clockBar=document.createElement('section')
clockBar.id='studyClock'
clockBar.hidden=true
main.before(clockBar)
function validClock(d){
 const c=d.timer
 return c==null||!!(d.plan&&Number.isInteger(c.d)&&c.d>=0&&c.d<56&&Number.isInteger(c.i)&&c.i>=0&&c.i<8&&typeof c.title==='string'&&Number.isInteger(c.t)&&c.t>=-1&&c.t<topics.length&&Number.isInteger(c.minutes)&&c.minutes>0&&c.minutes<=120&&Number.isSafeInteger(c.ms)&&c.ms>=0&&c.ms<=c.minutes*60000&&Number.isSafeInteger(c.since)&&c.since>=0&&/^20\d\d-\d\d-\d\d$/.test(c.date))
}
function spent(c){return Math.min(c.minutes*60000,c.ms+(c.since?Math.max(0,Date.now()-c.since):0))}
function hms(sec){return [Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':')}
function daySeconds(){
 let c=data.timer
 return sum(data.logs.filter(x=>x.date===day()))*60+(c&&c.date===day()?Math.floor(spent(c)/1000):0)
}
function startBlock(d,i,lesson){
 if(blocked)return modal('Saving unavailable','<p>Enable browser storage to use a study timer.</p>')
 let c=data.timer
 if(c){
 if(c.d!==d||c.i!==i)return modal('Study timer active','<p>Finish the current block with Stop before starting another.</p>')
 if(!c.since)pauseBlock()
 }else{
 let r=planRows(d)[i]
 if(!r)return
 if(d%7===6&&i===0){
 if(data.activePaper)return resumeMock()
 confirmMock(r.paper,d)
 return
 }
 if(data.activePaper)return modal('Mock in progress','<p>Finish your timed mock before starting a study block.</p>')
 const n=lesson??r.lesson
 data.timer={d,i,t:n==null?-1:topicOf(n),title:r.title,minutes:r.min,ms:0,since:Date.now(),date:day()}
 save();paintClock()
 }
 if(lesson!=null)learn(lesson)
 else document.querySelector('[data-open="'+d+'-'+i+'"]')?.click()
}
let pendingStudyDay=null
function attachMockTimer(x){
 if(pendingStudyDay==null||data.timer)return
 const d=pendingStudyDay
 pendingStudyDay=null
 data.timer={d,i:0,title:'Weekly mock test',t:-1,minutes:x.minutes,ms:0,since:x.start,date:day(),mock:true}
}
function pauseBlock(){
 let c=data.timer;if(!c||c.mock)return
 if(spent(c)>=c.minutes*60000)return closeBlock(true)
 c.ms=spent(c);c.since=c.since?0:Date.now()
 save();paintClock()
}
function stopBlock(){
 if(!data.timer)return
 if(confirm('Stop this block and log the whole minutes studied? The block stays unchecked until completed.'))closeBlock(false)
}
function closeBlock(done){
 let c=data.timer;if(!c)return
 const min=Math.floor(spent(c)/60000)
 if(min)data.logs.push({date:c.date,min,t:c.t,note:c.title+' · Timed study'})
 if(done&&!c.extra){data.blocks??={};data.blocks[blockKey(c.d,c.i)]=true}
 delete data.timer;save()
 if(main.querySelector('.timeRow')||main.querySelector('.studyLogTitle'))render()
 clockBar.hidden=false
 clockBar.innerHTML=`<span role=status><b>${done?'Block complete':'Timer stopped'}</b> · ${min} min logged</span><button class=link onclick="chooseTimerDay(${c.d})">View plan</button><button class=link onclick="clockBar.hidden=true">Dismiss</button>`
}
function chooseTimerDay(d){clockBar.hidden=true;go(5);chooseDay(d)}
function paintClock(){
 let c=data.timer
 clockBar.hidden=!c
 if(!c)return
 clockBar.innerHTML=`<div><b>${esc(c.title)}</b><small>${c.since?'Time left':'Paused'} · Day ${c.d+1}</small></div><strong id=clockDigits></strong>${c.mock?'<button class=link onclick="resumeMock()">Mock</button>':`<button class=outline onclick="pauseBlock()">${c.since?'Pause':'Resume'}</button><button class=link onclick="stopBlock()">Stop</button>`}<small id=clockDay></small>`
 tickStudy()
}
function tickStudy(){
 let c=data.timer
 if(c){
 let left=Math.ceil((c.minutes*60000-spent(c))/1000)
 if(!left&&!c.mock)return closeBlock(true)
 if(!$('#clockDigits'))return paintClock()
 $('#clockDigits').textContent=hms(left)
 $('#clockDay').textContent=hms(daySeconds())+' studied today'
 }
 let el=$('#dayProgress')
 if(el)el.textContent=hms(daySeconds())+' / '+data.plan.budget/60+'h today'
}
function dailyStart(d){
 let i=planRows(d).findIndex((r,i)=>!data.blocks?.[blockKey(d,i)])
 return `<div class="mockFlex between dayStart"><span id=dayProgress>${hms(daySeconds())} / ${data.plan.budget/60}h today</span>${i<0?'<b>Plan complete ✓</b>':data.timer?'':`<button class=primary onclick="startBlock(${d},${i})">Start ${i?'next block':'study day'} ${icon('arrow')}</button>`}</div>`
}
setInterval(tickStudy,1000)
document.addEventListener('visibilitychange',tickStudy)
function startLessonTimer(n,d){
 if(data.timer){if(!data.timer.since)pauseBlock();return learn(n)}
 let rows=planRows(d),i=rows.findIndex(r=>r.lesson!=null&&parent(r.lesson).i===parent(n).i)
 if(i>=0&&topicOf(rows[i].lesson)===topicOf(n))return startBlock(d,i,n)
 if(data.activePaper||blocked)return learn(n)
 data.timer={d,i:7,t:topicOf(n),title:all[n].name,minutes:60,ms:0,since:Date.now(),date:day(),extra:true}
 save();paintClock();learn(n)
}

