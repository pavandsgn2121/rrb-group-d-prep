function defaultTimeline(mock){
 const starts=mock?[540,645,720,840,885,975,1050,1140]:[540,615,690,810,885,975,1050,1140]
 const rests=['Short break','Short break','Lunch','Short break','Tea & snack','Short break','Dinner','']
 return starts.map((a,i)=>({a,b:a+(mock&&i===0?90:mock&&i===3?30:60),rest:rests[i]}))
}
function timelineError(slots,mock){
 if(!Array.isArray(slots)||slots.length!==8)return 'Eight study blocks are required.'
 let total=0
 for(const [i,s] of slots.entries()){
  if(!s||!Number.isInteger(s.a)||!Number.isInteger(s.b)||s.a<540||s.b>1200||s.b<=s.a)return 'Use times between 9 AM and 8 PM, with each end after its start.'
  if(s.b-s.a>120)return 'Keep each block within two hours.'
  if(mock&&!i&&s.b-s.a!==90)return 'The weekly mock takes 90 minutes.'
  if(typeof s.rest!=='string'||s.rest.length>45)return 'Use a shorter break name.'
  if(i&&s.a<=slots[i-1].b)return 'Allow a break between blocks '+i+' and '+(i+1)+'.'
  total+=s.b-s.a
 }
 if(total!==480)return (total>480?'Remove ':'Add ')+Math.abs(total-480)+' study minutes to reach 8 hours.'
 return ''
}
function validTimelines(p){
 if(!p?.timelines)return true
 return typeof p.timelines==='object'&&!Array.isArray(p.timelines)&&Object.entries(p.timelines).every(([k,v])=>
 (['study','mock'].includes(k)||/^(?:[0-9]|[1-4][0-9]|5[0-5])$/.test(k))&&!timelineError(v,k==='mock'||+k%7===6))
}
function dayKind(d){return d%7===6?'mock':'study'}
function timelineFor(d,p=data.plan){
 return p.timelines?.[d]??p.timelines?.[dayKind(d)]??defaultTimeline(d%7===6)
}
function planRows(d,p=data.plan){
 let rows=baseRows(d,p)
 if(p.budget!==480)return rows
 let slots=timelineFor(d,p)
 return rows.map((r,i)=>({...r,from:clockText(slots[i].a),to:clockText(slots[i].b),min:slots[i].b-slots[i].a,rest:slots[i].rest}))
}
function ampm(s){
 let [h,m]=s.split(':')
 return (+h%12||12)+':'+m+(+h<12?' AM':' PM')
}
function breakRow(rows,i){
 if(!i)return ''
 let prev=rows[i-1],r=rows[i],gap=readMinutes(r.from)-readMinutes(prev.to)
 if(!gap)return ''
 return `<div class="restRow"><time>${ampm(prev.to)} – ${ampm(r.from)}</time><span>${esc(prev.rest||'Break')}</span><small>${gap} min</small></div>`
}
function editTimeline(d,focus=0){
 if(data.timer)return modal('Timer active','<p>Finish your study block before changing the schedule.</p>')
 const mock=d%7===6,rows=planRows(d)
 modal('Edit timeline',`<form id=slotsForm>
 <label>Apply changes to<select id=applySlots><option value=day>${formatDate(planDate(d))} only</option><option value=kind>All ${mock?'weekly mock':'regular study'} days</option></select></label>
 <p class=muted>Change start and end times to adjust breaks. The day must include 8 study hours between 9 AM and 8 PM.</p>
 <div id=slotEditor></div><div class=slotFoot><b id=slotTotal></b><small id=slotError role=alert></small>
 <div class="row between"><button type=button class=link id=resetSlots>Reset times</button><button class=primary id=saveSlots>Save timeline</button></div></div></form>`)
 function fill(slots){
  $('#slotEditor').innerHTML=slots.map((s,i)=>`<section class=slotEdit><b>${i+1}. ${esc(rows[i].title)}</b><div class=slotPair>
  <label>Start<input type=time name="begin${i}" required min="09:00" max="20:00" value="${clockText(s.a)}"></label><label>End<input type=time name="end${i}" required min="09:00" max="20:00" value="${clockText(s.b)}"></label></div>
  ${i<7?`<div class=slotBreak><input maxlength=45 name="break${i}" aria-label="Break after block ${i+1}" value="${esc(s.rest)}"><small id="gap${i}"></small></div>`:''}</section>`).join('')
  check()
 }
 const form=$('#slotsForm')
 function check(){
  let f=new FormData(form)
  let slots=rows.map((r,i)=>({a:readMinutes(f.get('begin'+i)),b:readMinutes(f.get('end'+i)),rest:f.get('break'+i)?.trim()||'Break'}))
  let total=slots.reduce((m,s)=>m+s.b-s.a,0)
  for(let i=0;i<7;i++){
   let gap=slots[i+1].a-slots[i].b
   $('#gap'+i).textContent=gap>0?gap+' min':'Check times'
  }
  $('#slotTotal').textContent=Number.isFinite(total)&&total>0?duration(total)+' study · '+(slots[7].b-slots[0].a-total)+' min breaks':'Check times'
  let err=timelineError(slots,mock)
  $('#slotError').textContent=err
  $('#saveSlots').disabled=!!err
  return err?null:slots
 }
 form.oninput=check
 $('#resetSlots').onclick=()=>fill(defaultTimeline(mock))
 form.onsubmit=e=>{
  e.preventDefault()
  const slots=check();if(!slots)return
  let t=data.plan.timelines??={}
  if($('#applySlots').value==='kind'){
   const kind=dayKind(d)
   let overrides=Object.keys(t).filter(k=>Number.isInteger(+k)&&dayKind(+k)===kind)
   if(overrides.length&&!confirm('Replace individual changes on '+overrides.length+' day(s) with these times?'))return
   for(let k of overrides)delete t[k]
   t[kind]=slots
  }else t[d]=slots
  save();dlg.close();render()
 }
 fill(timelineFor(d))
 if(focus)form.elements['begin'+focus].scrollIntoView({block:'center'})
}
function switchBudget(){
 let shorter=$('#planForm select').value!=='480'
 $('#shortSchedule').hidden=!shorter
 $('#longSchedule').hidden=shorter
}
