const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim()
function edit(f,changes){let s=read(f);for(let [a,b] of changes){if(!s.includes(a))throw Error(a);s=s.replaceAll(a,b)}fs.writeFileSync(f,s)}
edit('expand.cjs',[
["'Which square root is '","'Using the consecutive squares '+s+' and '+(n+1)**2+' as your starting points, which square root is '"],
["'Which group contains a different shape among '","'Groups cycle through the starting shapes '+motifs.slice(r%4).concat(motifs.slice(0,r%4)).join('')+'. Which group contains a different shape among '"],
["'+h*0+2*k","'+(2*k)"],
["if(a.length!==20||new Set(a.map(q=>q.q)).size!==20)console.log","if(a.length!==20||new Set(a.map(q=>q.q)).size!==20)throw Error"],
["let delta=Number.isInteger(v)?1:0.1","let delta=Number.isInteger(v)?1:0.1"],
["add(i,q,opts,why","if(i===16)opts=[v,(v+1)%10,(v+3)%10,(v+9)%10];add(i,q,opts,why"],
["'Positions 2 through 4","'Positions 2 through 4"]])
edit('build.cjs',[["html=html.trimEnd()", "html=html.replace('+k<424','+k<4674').replace('2*t.items.length','22*t.items.length');html=html.trimEnd()"],["const bank='+JSON.stringify(rows)","const guides='+JSON.stringify(read('guides.txt').split(/\\r?\\n/))+';const bank='+JSON.stringify(rows)"]])
edit('practice.js',[
["questions=bank.flatMap(x=>x.questions)","questions=[]"],
["indices=questions.map((_,i)=>i)", "indices=[],sets=bank.map(()=>[]),papers=[]\nfor(const [lo,hi] of [[0,2],[2,22],[22,99]])bank.forEach((row,n)=>row.questions.slice(lo,hi).forEach(q=>{let id=questions.length;questions.push({...q,n});indices.push(id);(q.source?papers:sets[n]).push(id)}))"],
["{let id=all.indexOf(x)*2;return [id,id+1]}","sets[all.indexOf(x)]"],
["t.items.length*2","t.items.length*22"],
["queue=[n*2,n*2+1]","queue=sets[n].slice().sort((a,b)=>Number(data.answers[a]!==undefined)-Number(data.answers[b]!==undefined))"],
["Math.floor(id/2)","questions[id].n"],
["<h2>Practice by topic</h2>",'<section class=panel><h2>Previous-year questions</h2><p>August 2022 · Shift 1 · Adapted from archived papers on Prepp. Wording and choices have been edited for practice.</p><button class=primary onclick="pastQuiz()">Practise all ${papers.length} questions</button><div class="row tabs">${[17,18,22,23].map(d=>\x60<button onclick="pastQuiz(${d})">${d} Aug</button>\x60).join("")}</div></section><h2>Practice by topic</h2>'],
["function mixed()", "function pastQuiz(day){startQuiz(papers.filter(i=>!day||questions[i].source.date===day),'RRB Group D · 2022')}\nfunction mixed()"],
["<h3>${esc(q.q)}</h3>",'<div>${citation(q)}</div><h3 style="white-space:pre-line">${esc(q.q)}</h3>'],
['<article class=panel><b>${esc(q.q)}','<article class=panel>${citation(q)}<b>${esc(q.q)}'],
["${esc(bank[n].lesson)}</p>","${esc(bank[n].lesson)}</p>${studyNotes(n)}"],
["mode==='lesson'?lesson(n)","mode==='lesson'?(pos===0?lesson(n):'<details class=panel><summary>Review lesson · '+all[n].name+'</summary>'+lesson(n)+'</details>')"],
["if(answered)$('#advance').scrollIntoView({block:'nearest'})","if(answered)$('#advance').scrollIntoView({block:'nearest'})"],
["function lesson(n){",read('material.js')+"\nfunction lesson(n){"]
])

