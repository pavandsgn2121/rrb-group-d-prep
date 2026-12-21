const {chromium}=require(process.env.TEMP+'/railcheck/node_modules/playwright-core'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1350,height:945}})
 p.setDefaultTimeout(3500)
 const errors=[]
 p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 let nav=t=>p.locator('nav').getByText(t,{exact:true}).click()
 const coverage=await p.evaluate(()=>{
 const bad=[],included=new Set()
 let total=0
 for(let n=0;n<all.length;n++){
 const ids=unitExamIds(n)
 const models=new Set(unitExamIds(n,false).map(examModel))
 if(!ids.every(id=>models.has(examModel(id))))bad.push('pattern'+n)
 if(ids.length<24||new Set(ids).size!==ids.length)bad.push(n)
 for(let id of ids){
 let q=examQuestion(id);if(q.n!==n||!q.q||!q.e||q.choices.length!==4||new Set(q.choices).size!==4||q.q.includes('undefined'))bad.push(id)
 included.add(id);total++
 }
 }
 for(let k=0;k<topics.length;k++){
 let ids=examPool(k,-1)
 if(ids.length>600||!topics[k].items.every(x=>ids.some(id=>examQuestion(id).n===all.indexOf(x))))bad.push('chapter'+k)
 }
 for(let d=0;d<56;d++){
 let rows=planRows(d);if(rows[0].from!=='09:00'||rows.at(-1).to!=='20:00'||rows.reduce((t,r)=>t+r.min,0)!==480||timelineError(timelineFor(d),d%7===6))bad.push('day'+d)
 }
 return [bad.slice(0,10),total,included.size,indices.filter(id=>!included.has(id)).length,valid(data)]
 })
 console.log(coverage)
 assert.deepEqual(coverage,[[],5974,5974,0,true])
 await nav('Timetable')
 assert.equal(await p.locator('.restRow').count(),7)
 await p.screenshot({path:'test-schedule.png',fullPage:true})
 await p.getByText('Edit timeline',{exact:true}).click()
 await p.fill('[name=end0]','09:55')
 assert.equal(await p.locator('#saveSlots').isDisabled(),true)
 await p.fill('[name=begin1]','10:10')
 await p.fill('[name=break0]','Coffee')
 await p.click('#saveSlots')
 await p.reload()
 assert.equal(await p.evaluate(()=>planRows(0)[0].min===55&&planRows(1)[0].min===60&&planRows(0)[0].rest==='Coffee'&&valid(data)),true)
 await p.click('.dayStart button')
 assert.equal(await p.evaluate(()=>data.timer.minutes),55)
 await p.evaluate(()=>{data.timer.since-=3600000;tickStudy()})
 await nav('Exams')
 await p.screenshot({path:'test-exams.png'})
 await p.selectOption('#examSubject','3')
 await p.selectOption('#examConcept','163')
 await p.click('.examStart button')
 await p.waitForSelector('#examView')
 assert.equal(await p.locator('.feedback').count(),0)
 await p.click('.choice')
 await p.getByText('Flag for review').click()
 await p.getByText('Next →',{exact:true}).click()
 await p.reload()
 console.log(await p.evaluate(()=>[data.exam?.ids.length,data.exam?.at,valid(data),data.exam?.flags[0]]))
 await p.getByText('Resume exam',{exact:true}).click()
 await p.evaluate(()=>{examPick('picks',0);examMove(2);examPick('picks',1)})
 await p.click('#examView button')
 await p.click('#submitConcept')
 console.log((await p.innerText('main')).slice(0,245))
 await p.getByText('Review mistakes').click()
 await p.waitForSelector('.wrong')
 await p.setViewportSize({width:375,height:812})
 for(const t of ['Dashboard','Timetable','Syllabus','Exams','Practice','Papers','Mind maps','Study log']){
 await nav(t)
 console.log(t,await p.evaluate(()=>document.body.scrollWidth))
 if(t==='Timetable'){
 await p.click('.rowEdit')
 console.log('editor',await p.evaluate(()=>[dlg.scrollWidth,dlg.clientWidth]))
 await p.keyboard.press('Escape')
 }
 }
 await nav('Exams')
 await p.selectOption('#examSubject','0')
 await p.selectOption('#examConcept','0')
 await p.click('.examStart button')
 await p.evaluate(()=>{data.exam.start-=3600000;examTick()})
 assert.equal(await p.evaluate(()=>!data.exam&&data.examHistory.length===2&&valid(data)),true)
 await p.reload()
 assert.equal(await p.evaluate(()=>data.examHistory.length),2)
 await nav('Exams')
 await p.selectOption('#examChapter','3')
 await p.selectOption('#examLength','all')
 await p.click('.examStart button')
 await p.evaluate(()=>examMove(data.exam.ids.findIndex(id=>id>=6000)))
 await p.reload()
 assert.equal(await p.evaluate(()=>data.exam.ids.length===79&&valid(data)),true)
 await p.getByText('Resume exam',{exact:true}).click()
 assert.ok((await p.innerText('.mockPaper')).includes('RRB Group D'))
 await p.evaluate(()=>{submitExam();go(5);chooseDay(6)})
 await p.getByText('Edit timeline',{exact:true}).click()
 await p.selectOption('#applySlots','kind')
 await p.fill('[name=break2]','Lunch break')
 await p.click('#saveSlots')
 assert.equal(await p.evaluate(()=>planRows(13)[2].rest==='Lunch break'&&planRows(0)[0].rest==='Coffee'&&valid(data)),true)
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
