function citation(q){
let s=q.source
return s?`<p><a href="${s.url}" target=_blank rel=noopener>Prepp · ${s.date} August 2022 · Shift 1 · Q${s.no} ↗</a><br><small>Adapted previous-year question</small></p>`:''
}
function studyNotes(n){
let row=bank[n],t=parent(n)
return `<h3>How to approach ${esc(t.name)}</h3><p>${esc(guides[topics.indexOf(t)])}</p>
${row.table?`<h3>Reference guide</h3><dl>${row.table.map(([term,meaning])=>`<dt style="font-weight:650">${esc(term)}</dt><dd style="margin:3px 0 12px">${esc(meaning)}</dd>`).join('')}</dl>`:''}
<h3>Worked examples</h3>${row.questions.slice(0,2).map((q,j)=>`<details><summary>Example ${j+1} · ${esc(q.q)}</summary>${diagram(n*2+j)}<p>${esc(q.e)}<br><b>Answer · ${esc(q.choices[0])}</b></p></details>`).join('')}
<p><small>20 drills and 2 example questions. Unanswered questions appear first.</small></p>
<div class=row><button class=primary onclick="document.querySelector('progress').scrollIntoView()">Jump to practice ↓</button><button class=outline onclick="startQuiz(sets[${n}].slice(2),all[${n}].name)">Quiz only · 20</button></div>`
}
