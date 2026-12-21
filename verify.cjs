const assert=require('node:assert/strict')
const {chromium}=require(process.env.TEMP+'/railcheck/node_modules/playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:375,height:812}})
p.setDefaultTimeout(10000);p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
console.log(await p.innerText('nav'))
await p.click('.hero .primary');
await p.click('[onclick="choose(2)"]');await p.click('#advance');await p.click('[onclick="choose(0)"]');await p.click('#advance')
await p.evaluate(()=>{while(pos<queue.length){choose(0);advance()}});await p.check('.lesson input');await p.reload()
await p.locator('nav').getByText('Practice').click()
console.log(await p.innerText('.lesson'))
await p.click('#backup');const download=p.waitForEvent('download');await p.click('#download');const file=await (await download).path()
await p.keyboard.press('Escape');await p.click('.lesson .outline');await p.click('[onclick="choose(0)"]');await p.click('#advance')
assert.equal(await p.evaluate(()=>missed().length),0)
p.on('dialog',d=>d.accept());await p.click('#backup');await p.setInputFiles('input[type=file]',file);await p.waitForSelector('.hero')
assert.equal(await p.evaluate(()=>missed().length),1)
console.log(await p.evaluate(()=>{
let bad=[],overflow=[]
for(let i=0;i<all.length;i++){
learn(i);if(document.body.scrollWidth>375)overflow.push(i)
for(let j=0;j<22;j++){
if(document.querySelectorAll('.choice').length!==4)bad.push(i)
choose(0);if(!document.querySelector('.right'))bad.push(i)
advance()
}
}
for(let i=0;i<topics.length;i++){startTopic(i);if(queue.length!==topics[i].items.length*22)bad.push(i)}
pastQuiz();for(let j=0;j<10;j++){if(!document.querySelector("main a"))bad.push("source");choose(0);advance()}return {guides:guides.length,bad,overflow,correct:Object.keys(data.answers).length,valid:valid(data)}
}))
}finally{await b.close()}})()

