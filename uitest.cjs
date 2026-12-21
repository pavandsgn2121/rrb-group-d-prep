const {chromium}=require(process.env.TEMP+'/railcheck/node_modules/playwright-core'),assert=require('assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage({viewport:{width:1320,height:905}});p.setDefaultTimeout(3200)
let errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.screenshot({path:'overview.png'})
console.log(await p.evaluate(()=>[document.querySelector('main').innerText.slice(0,240),all.length,methods.length,valid(data)]))
let nav=async text=>p.locator('nav').getByText(text,{exact:true}).click()
await nav('Timetable')
await p.click('.timeRow input')
await p.getByText('Edit plan').click();await p.selectOption('select[name=budget]','120');await p.click('#planForm button')
await nav('Shortcuts');await p.getByText('Save shortcut',{exact:true}).first().click()
await nav('Mind maps');await p.selectOption('select[aria-label=Subject]','3');await p.click('.branches button:nth-child(2)')
await p.screenshot({path:'map.png'})
await p.click('.branchInfo .primary')
await p.reload()
console.log(await p.evaluate(()=>[data.focus,data.plan,data.blocks,data.marked,valid(data)]))
assert.equal(await p.evaluate(()=>data.plan.budget),120)
assert.equal(await p.evaluate(()=>data.focus),164)
console.log(await p.evaluate(()=>{
let problems=[]
for(const budget of [120,180,240])for(let d=0;d<56;d++){
let rows=planRows(d,{...data.plan,budget})
if(rows.reduce((a,r)=>a+r.min,0)!==budget)problems.push(d)
}
let missing=all.filter(x=>!Array.from({length:56},(_,d)=>planRows(d)).flat().some(r=>r.desc.includes(x.name.replace('Area & volume • ',''))))
return {problems,missing:missing.length}
}))
await p.setViewportSize({width:375,height:812})
for(let i of ['Dashboard','Timetable','Mind maps','Shortcuts','Practice','Syllabus','Papers','Study log']){
await nav(i);console.log(i,await p.evaluate(()=>document.body.scrollWidth))
if(i==='Dashboard')await p.screenshot({path:'mobile.png'})
}
await nav('Timetable');await p.click('.timeRow .timeAction');await p.click('[onclick="choose(0)"]')
await nav('Dashboard');await p.click('.titleRow button');await p.click('form button')
await p.reload()
assert.equal(await p.evaluate(()=>data.logs.length),1)
await p.click('#backup');let dl=p.waitForEvent('download');await p.click('#download');let file=await(await dl).path();await p.keyboard.press('Escape')
await p.click('.timeRow input')
p.on('dialog',d=>d.accept());await p.click('#backup');await p.setInputFiles('input[type=file]',file)
await p.waitForSelector('dialog',{state:'hidden'})
console.log(await p.evaluate(()=>[data.blocks,valid(data)]))
await p.waitForTimeout(480)
await p.evaluate(async()=>{await mirrorQueue;localStorage.removeItem(key)})
await p.reload()
await p.waitForFunction(()=>data.logs.length===1)
assert.equal(await p.evaluate(()=>data.marked[0]&&data.blocks['0-0']&&valid(data)),true)
console.log('Restored study log, timetable and shortcuts from built-in database')
assert.equal(errors.length,0)
}finally{await b.close()}})()
