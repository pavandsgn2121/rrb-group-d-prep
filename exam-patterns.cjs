const fs=require('fs'), support=require('./support.json')
const groups=[
 ['Check the differences',86,'Number series'],
 ['Filter by the first',85,'Letter shifts'],
 ['Compare the first unequal',119,'Odd letter cluster'],
 ['Write only the decoded',94,'Operator substitution'],
 ['Apply the annual factor',57,'Compound growth'],
 ['Mark only fixed',105,'Fixed positions'],
 ['Choose the TV',19,'Weighted price changes'],
 ['Use new mean',24,'Change in group size'],
 ['Check by multiplying each',24,'Arithmetic mean'],
 ['Compute only the two',25,'Income and expenditure'],
 ['Compute ',19,'Reverse percentage'],
 ['Test the ratio',81,'Multiplicative analogy'],
 ['Multiply retained',59,'Successive discounts'],
 ['Use ',60,'Markup and discount'],
 ['Square the mean',32,'Mean proportional'],
 ['Compare differences',81,'Additive analogy']
]
let out=[],seen=new Set()
for(let k of Object.keys(support.solved).sort()){
 const file=fs.readFileSync('mock-data/'+k+'.js','utf8')
 const rows=JSON.parse(file.slice(file.indexOf('['),-1))
 for(const [number,[steps,hint]] of Object.entries(support.solved[k])){
  const item=rows[number-1]
  let [,n,model]=groups.find(([prefix])=>hint.startsWith(prefix))
  const [stem,...choices]=item.parts.map(part=>part.join(' ').trim())
  if(n===86){
   model=steps.includes('constant')?'Constant gaps':steps.includes('two-step')?'Alternating gaps':steps.includes('multiplied')?'Geometric series':'Changing gaps'
   if(!stem.trim().endsWith('?')){n=65;model+=' · missing term'}
  }
  if(n===85&&steps.includes('suffix')){n=87;model='Letter and number shifts'}
  if(n===57&&/depreciat/i.test(stem))model='Depreciation'
  if(n===105&&/ascending|alphabetical/i.test(stem)&&!/reverse/i.test(stem)){n=104;model='Alphabetical positions'}
  if(n===105&&/digits/i.test(stem)){n=86;model='Digit positions'}
  if(n===32&&hint.startsWith('Square'))model='Mean proportional'
  if(!choices[item.a]||choices.some(x=>x.includes('[object'))||new Set(choices).size!==4)throw Error(k+number)
  const right=choices.splice(item.a,1)[0]
  const key=(stem+' '+[right,...choices].sort().join('|')).toLowerCase().replace(/\s+/g,'')
  if(seen.has(key))continue
  seen.add(key)
  out.push({q:stem,choices:[right,...choices],n,model,e:steps+'\nShortcut · '+hint,paper:k,no:+number})
 }
}
fs.writeFileSync('exam-patterns.json',JSON.stringify(out).replaceAll('<','\\u003c'))
console.log('Distinct worked questions',out.length,'patterns',new Set(out.map(q=>q.model)).size)

