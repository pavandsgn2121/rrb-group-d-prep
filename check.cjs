const {chromium}=require(process.env.TEMP+'/railcheck/node_modules/playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1366,height:900}})
p.setDefaultTimeout(3000);p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
console.log(await p.innerText('main'))
await p.click('.card');await p.locator('summary').first().click();await p.locator('input').first().check();await p.locator('textarea').first().fill('Test');await p.click('details[open] > button:last-child');await p.click('form button');await p.reload()
await p.click('#backup');const download=p.waitForEvent('download');await p.click('#download');const file=await (await download).path()
await p.keyboard.press('Escape');await p.click('.card');await p.locator('summary').first().click();await p.locator('input').first().uncheck()
p.on('dialog',d=>d.accept());await p.click('#backup');await p.setInputFiles('input[type=file]',file);await p.waitForSelector('.hero')
console.log(await p.innerText('.hero'))
await p.setViewportSize({width:375,height:812});for(let i of [0,1,2]){await p.locator('nav button').nth(i).click();console.log(await p.evaluate(()=>document.body.scrollWidth))}console.log(await p.innerText('main'))
}finally{await b.close()}})()

