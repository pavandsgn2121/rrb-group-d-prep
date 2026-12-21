const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim()
let rows=[]
read('syllabus.txt').split(/\r?\n\r?\n/).forEach((s,i)=>{
let labels=s.split(/\r?\n/).slice(1).flatMap(l=>l.split('|')[1].split(/,(?! )/))
let lines=read(['math','reason','gk','science'][i]+'.txt').split(/\r?\n/)
if(labels.length!==lines.length)throw Error(i)
lines.forEach((l,j)=>{
let [lesson,...rest]=l.split('|')
if(rest.length!==6||!lesson)throw Error(l)
let questions=[0,3].map(k=>{
let [q,a,e]=rest.slice(k,k+3),choices=a.split(';')
if(!q||!e||choices.length!==4||new Set(choices).size!==4||choices.includes(''))throw Error(l)
return {q,choices,e}
})
rows.push({lesson,questions})
})
})
if(new Set(rows.flatMap(r=>r.questions.map(q=>q.q))).size!==424)throw Error('duplicate')
require('./expand.cjs')(rows,read)
let html=read('index.html').split('<!--lessons-->')[0]
if(!html.includes('practiceHome')){
html=html.replace('const valid=d=>d&&','const valid=d=>d&&(d.answers===undefined||(d.answers&&typeof d.answers==="object"&&!Array.isArray(d.answers)&&Object.entries(d.answers).every(([k,v])=>/^(0|[1-9]\\d*)$/.test(k)&&+k<424&&[0,1,2,3].includes(v))))&&')
.replace("'Study log'].map","'Study log','Practice'].map").replace("'book','clock'][i]","'book','clock','brain'][i]").replace('home,syllabus,log]','home,syllabus,log,practiceHome]')
.replace('function go(p,i=subject,j){','function go(p,i=subject,j){data.answers??={};')
.replace('function syllabus()', 'function syllabus()')
.replace('<h1>Syllabus</h1>','<h1>Syllabus</h1><p class=muted>Open a topic to study each lesson or try a topic quiz. Tick a box when you finish your revision.</p>')
.replace('${t.items.map(x=>`<label class=row>', '<button class=link onclick="startTopic(${k})">Practice topic · ${2*t.items.length} questions ${icon("arrow")}</button>${t.items.map(x=>`<div class="row between unit"><label class=row>')
.replace('${x.name}</label>', '${x.name}</label><button class="outline learn" onclick="learn(${all.indexOf(x)})">Study ${icon("go")}</button></div>')
.replace('Start studying\'} ${icon(\'arrow\')}</button>', 'Start studying\'} ${icon(\'arrow\')}</button><button class="link" onclick="go(3)">Practice</button>')
.split('\nrender()\r')[0].split('\nrender()\n')[0]
}
html=html.replace(/const archive=.+?;\n(?=let data=)/s,'').replace('let data=', 'const archive='+JSON.stringify(JSON.parse(read('catalog.json')))+';\nlet data=')
html=html.replace('+k<424','+k<4674').replace('{2*t.items.length','{22*t.items.length');html=html.trimEnd()+'\n<!--lessons-->\nconst guides='+JSON.stringify(read('guides.txt').split(/\r?\n/))+';const bank='+JSON.stringify(rows)+'\n'+read('mock.js')+'\nconst support='+read('support.json')+';\n'+read('solutions.js')+'\nconst methods='+JSON.stringify(read('methods.txt').split(/\r?\n/).map(l=>l.split('|')))+';\n'+read('schedule.js')+'\n'+'const examPatterns='+read('exam-patterns.json')+';function patternCount(){return '+JSON.parse(read('exam-patterns.json')).length+'}\n'+read('exams.js')+'\n'+read('study.js')+'\n'+read('timer.js')+'\n'+read('practice.js')+'\nconst theme=document.createElement("style");theme.textContent='+JSON.stringify(read('minimal.css'))+';document.head.append(theme);recoverStudy().then(paintClock);'+'\n</script></html>'
fs.writeFileSync('index.html',html)
console.log('Built',rows.length)