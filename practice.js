data.answers??={}
const skin=document.createElement('style')
skin.textContent=`
.unit{border-bottom:1px solid #eeeef5;padding:3px 0}.unit label{flex:1}.learn{color:#604cd6}.study{max-width:800px;margin:auto}.study .panel{margin:15px 0}.study h2{margin:12px 0}.study p,.study h3{line-height:1.65}.study .lesson{background:#eeecff;border-color:#dad5ff}.study .lesson p{font-size:17px}.study .row{flex-wrap:wrap}.study a{color:#5944bd;font-weight:600}.choice{justify-content:start;text-align:left;margin:10px 0;width:100%;line-height:1.5;padding:13px;font-weight:500;font-size:16px}.choice:disabled{cursor:default}.choice b{color:#6352ce;background:#eeecff;border-radius:7px;padding:3px 9px}.right,.right:hover{background:#e4f8ef;color:#12654c;border-color:#80ccb0}.wrong,.wrong:hover{background:#fff0ed;color:#933927;border-color:#efb4aa}.feedback{padding:14px;line-height:1.6;border-radius:12px;margin:14px 0}.study .number{font-size:26px;display:block}.study select{max-width:100%}.study progress{width:100%;accent-color:#6352ce}.study .primary{margin:5px 0}input[type=checkbox]{flex-shrink:0}
@media(max-width:840px){.wrap{height:auto;flex-wrap:wrap;padding:12px 0 6px}nav{order:3;width:100%;justify-content:space-between;gap:0}}@media(max-width:520px){nav button{flex-direction:column;font-size:12px;gap:4px}.unit button{padding:8px}.hero .row{gap:2px}.hero button{padding:12px 9px}.study .panel{padding:14px}.study .lesson p{font-size:16px}summary{font-size:14px}}
`
document.head.append(skin)
const pib=id=>'https://www.pib.gov.in/PressReleasePage.aspx?PRID='+id
const budgetURL='https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc202621775901.pdf'
const refs=[
[['UN climate conference','https://unfccc.int/cop30/about-cop30'],['Budget speech',budgetURL]],
[['Renewable Energy Ministry',pib(2351419)]],
[['Nobel committee','https://www.nobelprize.org/uploads/2025/10/press-peaceprize2025.pdf'],['Padma awards',pib(2218547)]],
[['Sports Ministry',pib(2126865)]],[['Defence Ministry',pib(2121234)]],[['Booker Prizes','https://thebookerprizes.com/the-booker-library/books/heart-lamp']],
[['United Nations','https://www.un.org/sites/un2.un.org/files/2025/12/wwd2026_factsheet_english.pdf']],
[['Government review',pib(2212168)]],[['Rail bridges',pib(2133723)],['Station scheme',pib(2286165)]]]
const parent=n=>topics.find(t=>t.items.includes(all[n])),questions=[],indices=[],sets=bank.map(()=>[]),papers=[]
for(const [lo,hi] of [[0,2],[2,22],[22,99]])bank.forEach((row,n)=>row.questions.slice(lo,hi).forEach(q=>{let id=questions.length;questions.push({...q,n});indices.push(id);(q.source?papers:sets[n]).push(id)}))
const idsFor=t=>t.items.flatMap(x=>sets[all.indexOf(x)])
const missed=()=>indices.filter(i=>data.answers[i]>0)
let queue=[],pos=0,results={},order=[],mode='',unit=0,quizTitle='',filter=-1
function shuffle(arr){
let copy=[...arr]
for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
return copy
}
function practiceHome(){
let done=Object.keys(data.answers).length,errors=missed(),list=topics.map((t,k)=>({t,k})).filter(({t})=>filter<0||t.i===filter)
return `<div class=study><h1>Practice</h1><div class="panel lesson"><div class="row between"><div><b class=number>${done} / ${indices.length}</b>Attempted</div><div><b class=number>${done-errors.length}</b>Correct</div><div><b class=number>${errors.length}</b>To review</div></div><p>Based on your latest answer to each question. Your syllabus checklist is separate.</p><div class=row><button class=primary onclick="mixed()">Mixed quiz · 10 questions</button>${errors.length?'<button class=outline onclick="startQuiz(missed(),\'Review mistakes\')">Retry mistakes</button>':''}</div></div>
<section class=panel><h2>Concept exams</h2><p>Test every question type in one concept or cover an entire chapter.</p><button class=primary onclick="go(8)">Choose a concept →</button></section><section class=panel><h2>Timed previous papers</h2><p>Attempt a complete paper with a countdown, question navigator and saved results.</p><button class=primary onclick="go(4)">Browse ${archiveIds.length} papers →</button></section><section class=panel><h2>Short previous-year quiz</h2><p>August 2022 · Shift 1 · Adapted from archived papers on Prepp. Wording and choices have been edited for practice.</p><button class=primary onclick="pastQuiz()">Practise all ${papers.length} questions</button><div class="row tabs">${[17,18,22,23].map(d=>`<button onclick="pastQuiz(${d})">${d} Aug</button>`).join("")}</div></section><h2>Practice by topic</h2><label>Subject<select onchange="filter=+this.value;render()"><option value="-1">All subjects</option>${subs.map((s,i)=>`<option value="${i}" ${filter===i?'selected':''}>${s.title}</option>`).join('')}</select></label><div class=panel>${list.map(({t,k})=>`<div class="item row between"><div><b>${t.name}</b><small>${names[t.i]} · ${idsFor(t).filter(i=>data.answers[i]===0).length} / ${t.items.length*22} correct</small></div><div class=row><button class=link onclick="go(1,${t.i},${t.j})">Lessons</button><button class=outline onclick="startTopic(${k})">Quiz ${icon('go')}</button></div></div>`).join('')}</div></div>`
}
function pastQuiz(day){startQuiz(papers.filter(i=>!day||questions[i].source.date===day),'RRB Group D · 2022')}
function mixed(){
let fresh=shuffle(indices.filter(i=>data.answers[i]===undefined))
startQuiz([...fresh,...shuffle(indices.filter(i=>data.answers[i]!==undefined))].slice(0,10),'Mixed quiz')
}
function startTopic(k){startQuiz(idsFor(topics[k]),topics[k].name)}
function startQuiz(ids,title){mode='quiz';quizTitle=title;queue=shuffle(ids);begin()}
function learn(n){data.focus=n;save();unit=n;mode='lesson';queue=sets[n].slice().sort((a,b)=>Number(data.answers[a]!==undefined)-Number(data.answers[b]!==undefined));begin()}
function begin(){pos=0;results={};order=queue.map(()=>shuffle([0,1,2,3]));draw()}
function backLink(){
let t=parent(unit)
return mode==='lesson'?`<button class=link onclick="go(1,${t.i},${t.j})">← ${t.name}</button>`:'<button class=link onclick="go(3)">← Practice</button>'
}
function citation(q){
let s=q.source
return s?`<p><a href="${s.url}" target=_blank rel=noopener>Prepp · ${s.date} August 2022 · Shift 1 · Q${s.no} ↗</a><br><small>Adapted previous-year question</small></p>`:''
}
function studyNotes(n){
let row=bank[n],t=parent(n)
return `<h3>Key idea in practice</h3><p>${esc(row.tip)}</p><h3>How to approach ${esc(t.name)}</h3><p>${esc(guides[topics.indexOf(t)])}</p>
${row.table?`<h3>Reference guide</h3><dl>${row.table.map(([term,meaning])=>`<dt style="font-weight:650">${esc(term)}</dt><dd style="margin:3px 0 12px">${esc(meaning)}</dd>`).join('')}</dl>`:''}
<details><summary>Fast method · ${methods[topics.indexOf(t)][0]}</summary>${method(topics.indexOf(t))}</details><h3>Worked examples</h3>${row.questions.slice(0,2).map((q,j)=>`<details><summary>Example ${j+1} · ${esc(q.q)}</summary>${diagram(n*2+j)}<p>${esc(q.e)}<br><b>Answer · ${esc(q.choices[0])}</b></p></details>`).join('')}
<p><small>20 drills and 2 example questions. Unanswered questions appear first.</small></p>
<div class=row><button class=primary onclick="document.querySelector('progress').scrollIntoView()">Jump to practice ↓</button><button class=outline onclick="startQuiz(sets[${n}].slice(2),all[${n}].name)">Quiz only · 20</button><button class=outline onclick="examFor(${n})">Timed concept exam</button></div>`
}
function lesson(n){
let links=refs[n-130]|| (all[n].name==='Portfolios'?[['Budget speech',budgetURL]]:[])
return `<section class="panel lesson"><div class=eyebrow>${names[parent(n).i].toUpperCase()} · STUDY GUIDE</div><h2>${all[n].name}</h2><p>${esc(bank[n].lesson)}</p>${studyNotes(n)}${links.map(([title,url])=>`<a target=_blank rel=noopener href="${url}">${title} ↗</a>`).join(' · ')}</section>`
}
function draw(){
let id=queue[pos],n=questions[id].n,q=questions[id],t=parent(n),pick=results[id],answered=pick!==undefined
main.innerHTML=`<div class=study>${backLink()}${mode==='lesson'?(pos===0?lesson(n):'<details class=panel><summary>Review lesson · '+all[n].name+'</summary>'+lesson(n)+'</details>'):`<h2>${quizTitle}</h2><small>${t.name} · ${all[n].name}</small>`}<section class=panel><div class="row between"><b class=eyebrow>QUESTION ${pos+1} OF ${queue.length}</b><small>${Object.values(results).filter(x=>x===0).length} correct</small></div><progress value="${pos+Number(answered)}" max="${queue.length}"></progress><div>${citation(q)}</div><h3 style="white-space:pre-line">${esc(q.q)}</h3>${diagram(id)}
${order[pos].map((v,i)=>`<button class="outline choice ${answered?v===0?'right':v===pick?'wrong':'':''}" ${answered?'disabled':''} onclick="choose(${v})"><b>${'ABCD'[i]}</b>${esc(q.choices[v])}${answered&&v===pick?' • Your choice':''}</button>`).join('')}
${answered?`<div role=status class="feedback ${pick===0?'right':'wrong'}"><strong>${pick===0?'Correct':'Correct answer'} · ${esc(q.choices[0])}</strong><br>${esc(q.e)}</div><button class=primary id=advance onclick="advance()">${pos+1===queue.length?'See results':'Next question'} ${icon('arrow')}</button>`:''}</section></div>`
if(answered)$('#advance').focus({preventScroll:true})
if(answered)$('#advance').scrollIntoView({block:'nearest'})
else window.scrollTo(0,0)
}
function choose(v){
let id=queue[pos]
if(results[id]!==undefined)return
results[id]=v;data.answers[id]=v;save();draw()
}
function advance(){
if(++pos<queue.length)return draw()
let errors=queue.filter(id=>results[id]!==0),t=parent(unit)
main.innerHTML=`<div class=study>${backLink()}<div class="panel lesson"><div class=eyebrow>${mode==='lesson'?all[unit].name:quizTitle}</div><h2>${queue.length-errors.length} / ${queue.length} correct</h2><p>${errors.length?'Review the explanations below and try the missed questions again.':'You got every question right.'}</p><div class=row>${errors.length?'<button class=primary onclick="retry()">Retry missed</button>':''}<button class=outline onclick="begin()">Try again</button></div>
${mode==='lesson'?`<label class=row><input type=checkbox ${data.done[all[unit].id]?'checked':''} onchange="markUnit(this.checked)">Mark this subtopic complete</label><div class=row>${unit+1<all.length?'<button class=primary onclick="learn(unit+1)">Next lesson →</button>':''}<button class=outline onclick="go(1,${t.i},${t.j})">Back to syllabus</button></div>`:''}</div>
<h2>Answer review</h2>${queue.map(id=>{let q=questions[id];return `<article class=panel>${citation(q)}<b>${esc(q.q)}</b>${results[id]?`<p class=danger>Your choice · ${esc(q.choices[results[id]])}</p>`:''}<p><strong>Answer · ${esc(q.choices[0])}</strong><br>${esc(q.e)}</p><button class=link onclick="learn(${questions[id].n})">Study lesson →</button></article>`}).join('')}</div>`
window.scrollTo(0,0)
}
function markUnit(value){let id=all[unit].id;if(value)data.done[id]=true;else delete data.done[id];save()}
function retry(){queue=queue.filter(i=>results[i]!==0);begin()}
render()
function diagram(id){
let label='',drawing=''
switch(id){
case 16: case 17:
return '<table style="width:100%;text-align:center;background:#f5f4ff;padding:10px"><tr><th>Day</th><th>Adult</th><th>Child</th></tr><tr><td>Mon</td><td>20</td><td>15</td></tr><tr><td>Tue</td><td>30</td><td>10</td></tr></table>'
case 18:
label='Quarter sector of a pie chart'
drawing='<circle cx="140" cy="65" r="55" fill="#dfdbfc"/><path d="M140 65V10A55 55 0 0 1 195 65Z" fill="#6651d9"/><text x="163" y="48" fill="white">90°</text><text x="121" y="89">480 total</text>';break
case 20:case 21:{
label='Line graph'
let pts=id===20?[[40,95,'9 am',40],[240,25,'Noon',70]]:[[40,95,'Jan',30],[140,25,'Feb',50],[240,60,'Mar',40]]
drawing='<path d="M24 8V105H265" stroke="#aaa" fill="none"/><polyline points="'+pts.map(([x,y])=>x+','+y).join(' ')+'" fill="none" stroke="#6352ce" stroke-width="3"/>'+pts.map(([x,y,name,v])=>`<circle cx="${x}" cy="${y}" r="4"/><text x="${x}" y="${y-10}">${v}</text><text x="${x}" y="122">${name}</text>`).join('');break}
case 22:case 23:{
label='Bar graph starting at zero'
let v=id===22?[40,25]:[24,36,60],step=id===22?5:12
drawing=Array.from({length:1+Math.max(...v)/step},(_,i)=>`<text x="21" y="${109-i*step*1.5}">${i*step}</text><path d="M40 ${105-i*step*1.5}h220" stroke="#d6d6e5"/>`).join('')+v.map((a,i)=>`<rect x="${66+i*66}" y="${105-a*1.5}" width="38" height="${a*1.5}" fill="#6352ce"/><text x="${85+i*66}" y="122">${'ABC'[i]}</text>`).join('');break}
case 216:case 217:label='Two rows and three columns';drawing=['A','B','C','D','E','F'].map((c,i)=>`<rect x="${65+i%3*50}" y="${15+Math.floor(i/3)*50}" width="50" height="50" stroke="#6352ce" fill="white"/><text x="${90+i%3*50}" y="${45+Math.floor(i/3)*50}">${c}</text>`).join('');break
case 236:case 237: label='Two by two grid';drawing='<path d="M90 15H190V115H90ZM140 15V115M90 65H190" fill="none" stroke="#6352ce" stroke-width="3"/>';break
default:return ''
}
return `<svg viewBox="0 0 280 130" style="display:block;width:100%;height:150px;background:#fafaff;border-radius:10px" text-anchor="middle" fill="#222447" font-size="12" role="img" aria-label="${label}">${drawing}</svg>`
}