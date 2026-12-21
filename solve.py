from pathlib import Path
import json, re, collections
import math,ast,operator
def fmt(x):
 return str(round(x,5)).replace('.0','') if x==int(x) else str(round(x,5))
def calculate(ex):
 # Only numeric literals and arithmetic operations are supported.
 ops={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}
 if not re.fullmatch(r'[\d. +*/()\-]{3,105}',ex):raise ValueError()
 def run(t):
  if isinstance(t,ast.Constant) and type(t.value) in (int,float):return t.value
  if isinstance(t,ast.BinOp) and type(t.op) in ops:return ops[type(t.op)](run(t.left),run(t.right))
  if isinstance(t,ast.UnaryOp) and isinstance(t.op,ast.USub):return -run(t.operand)
  raise ValueError()
 return run(ast.parse(ex.strip(),mode='eval').body)
def solve(f,a):
 s=f[0].replace('−','-').replace('–','-')
 low=s.lower()
 ans=f[a+1]
 ns=[float(x) for x in re.findall(r'\d+(?:\.\d+)?',re.sub(r'(?<=\d),(?=\d{3}\b)','',s))]
 def numeric(x,steps,hint):
  z=ans.lower().replace(',','').replace('−','-')
  nums=re.findall(r'-?\d+(?:\.\d+)?',z)
  if len(nums)!=1:return
  b=float(nums[0])
  if 'decrease' in z:b=-abs(b)
  if abs(x-b)<0.0001:return [steps,hint]
 if 'series' in low:
  tail=re.split(r'(?:\?|:)\s*(?=[A-Z\d-])',s)
  m=re.search(r'(?:\?|:)\s*((?:[\dA-Z?-]+[, ]+){3,}[\dA-Z?-]+)\s*\.?$',s)
  if m and m[1].count('?')==1:
   cells=re.split('[, ]+',m[1]);idx=cells.index('?')
   if all(re.fullmatch(r'-?\d+|\?',x) for x in cells):
    valid=[]
    for opt in f[1:]:
     if not re.fullmatch('-?\\d+',opt):continue
     seq=[int(opt if x=='?' else x) for x in cells]
     d=[y-x for x,y in zip(seq,seq[1:])]
     dd=[y-x for x,y in zip(d,d[1:])]
     if len(d)<4:continue
     if len(set(dd))==1:rule='The gaps change by '+str(dd[0])+' each time.' if dd[0] else 'The gap stays constant.'
     elif d[2:]==d[:-2]:rule='The changes repeat in a two-step cycle.'
     elif all(x and y*seq[0]==x*seq[1] for x,y in zip(seq,seq[1:])):rule='Every term is multiplied by '+fmt(seq[1]/seq[0])+'.'
     else:continue
     valid.append([opt,'Compare neighbouring terms. '+rule+' The full gap list is '+', '.join(map(str,d))+'. The completed row is '+', '.join(map(str,seq))+'.','Check the differences on both sides of the gap, then try alternating steps.'])
    if len(valid)==1 and valid[0][0]==ans:return valid[0][1:]
   elif all(re.fullmatch('[A-Z]+[0-9]*|\\?',x) for x in cells):
    good=[]
    for opt in f[1:]:
     try:
      z=[re.fullmatch('([A-Z]+)([0-9]*)',opt if x=='?' else x).groups() for x in cells]
      if len(set((len(x),bool(y)) for x,y in z))!=1:continue
      shifts=[]
      for col in zip(*[x[0] for x in z]):
       dif={(ord(y)-ord(x)+13)%26-13 for x,y in zip(col,col[1:])}
       if len(dif)!=1:raise ValueError()
       shifts.append(dif.pop())
      if z[0][1]:
       dif={int(y[1])-int(x[1]) for x,y in zip(z,z[1:])}
       if len(dif)!=1:continue
       shifts.append(dif.pop())
      good.append([opt,'Read each letter position vertically, with Z followed by A. The shifts from left to right are '+', '.join(f'{v:+}' for v in shifts)+(' including the numeric suffix.' if z[0][1] else '.')+' Applying these gives '+', '.join(opt if x=='?' else x for x in cells)+'.','Filter by the first changing column, then verify the remaining columns.'])
     except (ValueError,AttributeError):pass
    if len(good)==1 and good[0][0]==ans:return good[0][1:]
 if 'three of the following' in low and all(re.fullmatch('[A-Z]{3,6}',x) for x in f[1:]):
  def gap(x):return tuple((ord(b)-ord(a)+13)%26-13 for a,b in zip(x,x[1:]))
  c=collections.Counter(gap(x) for x in f[1:])
  if max(c.values())==3 and c[gap(ans)]==1:
   return ['Convert each letter jump into a signed step, wrapping at Z. '+' · '.join(x+' '+str(gap(x)) for x in f[1:])+'. Only '+ans+' has a different sequence of jumps.','Compare the first unequal jump across the four options.']
 if 'remain unchanged' in low and 'arrang' in low:
  m=re.search(r'(?:number|word)\s+[‘“\x27"]?([A-Z]{3,}|\d{4,})',s)
  if m:
   w=m[1];v=''.join(sorted(w,reverse='descending' in low or 'reverse' in low))
   slots=[str(i+1) for i,(x,y) in enumerate(zip(w,v)) if x==y]
   word=['zero','one','two','three','four','five','six','seven','eight','nine','ten'][len(slots)]
   if ans.lower().strip('.') in [str(len(slots)),word]+(['none'] if not slots else []):
    return [f'Write the original sequence {w}. Sorting as requested gives {v}. Compare corresponding positions from the left. The matching positions are '+(', '.join(slots) or 'none')+f', giving {len(slots)} in all.','Mark only fixed slots. Repeated characters still count separately at each matching position.']
 if 'stands for' in low and 'equation' in low:
  pairs=dict(re.findall(r'([A-D])[’‘\x27]?\s*stands for\s*[‘’\x27]?([÷×x+\-])',s))
  m=re.search(r'(\d+[\d.A-D ()]+)\s*=\s*\?',s)
  if m and len(pairs)==4:
   exp=m[1].translate(str.maketrans(pairs)).strip()
   val=calculate(exp.replace('÷','/').replace('×','*').replace('x','*'))
   return numeric(val,'Replace the letters using '+', '.join(k+' → '+v for k,v in pairs.items())+'. This gives '+exp+'. Evaluate multiplication and division left to right before addition and subtraction to get '+fmt(val)+'.','Write only the decoded expression. Do not reorder its numbers.')
 if 'is related to' in low and 'same logic' in low and len(ns)>=5:
  m=re.match(r'(\d+) is related to (\d+).*?(\d+) is related to (\d+).*?(\d+) related',s)
  if m:
   x,y,z,v,w=map(int,m.groups())
   if y/x==v/z:return numeric(w*y/x,f'Divide {y} by {x} to get {fmt(y/x)}. Check {z} × {fmt(y/x)} = {v}. Multiply {w} by the same factor to obtain {fmt(w*y/x)}.','Test the ratio before trying powers or digit operations.')
   if y-x==v-z:return numeric(w+y-x,f'The first difference is {y} − {x} = {y-x}. Check {v} − {z} gives the same result. Add {y-x} to {w} to get {w+y-x}.','Compare differences before trying complex patterns.')
 if 'average age of' in low and 'teacher' in low and 'included' in low:
  n,b,c=ns[:3];r=(n+1)*c-n*b
  return numeric(r,f'The students total {n:g} × {b:g} = {n*b:g} years. Including the teacher gives {n+1:g} × {c:g} = {(n+1)*c:g}. Subtract the two totals to obtain {r:g} years.',f'Use new mean + old count × change in mean = {c:g} + {n:g} × ({c:g}−{b:g}).')
 if 'arithmetic mean of the observations' in low and low.endswith(('is:', 'is?', 'is.')):
  return numeric(sum(ns)/len(ns),f'There are {len(ns)} observations. Adding them gives {sum(ns):g}. Divide by the count to get {sum(ns):g} ÷ {len(ns)} = {fmt(sum(ns)/len(ns))}.','Check by multiplying each candidate mean by the number of observations.')
 if 'of a number is added to' in low and 'same number' in low:
  p,b,t=ns[:3];x=b*100/(100-p);r=x*t/100
  return numeric(r,f'Let the number be x. Removing {p:g}% from both sides leaves {100-p:g}% of x = {b:g}. Hence x = {fmt(x)}. Taking {t:g}% of it gives {fmt(r)}.',f'Compute {b:g} × {t:g}/{100-p:g} directly.')
 if 'two banks' in low and 'difference' in low and 'simple interest' in low:
  x,y,p,t=ns[:4];r=p*t*abs(x-y)/100
  return numeric(r,f'Both loans have principal ₹{p:g} and duration {t:g} years. The rate gap is {abs(x-y):g} percentage points. Use simple interest on the gap, giving {p:g} × {abs(x-y):g} × {t:g}/100 = ₹{r:g}.','Subtract the rates first when principal and time are identical.')
 if 'compounded annually' in low and ('amount on a sum' in low or 'depreciates' in low) and len(ns)>=3:
  p,r,t=ns[:3];r*=(-1 if 'depreciates' in low else 1);factor=1+r/100
  if t>10:return
  return numeric(p*factor**t,f'One year multiplies the value by {fmt(factor)}. After one year the amount is {fmt(p*factor)}. For {t:g} years use {p:g} × {fmt(factor)}^{t:g} = {fmt(p*factor**t)}.','Apply the annual factor once per year. The final amount includes the original principal.')
 if 'income of raman' in low and 'saves' in low:
  p,r,i,e=ns[:4];ex=p*(100-r)/100;di=p*i/100*(-1 if 'income decreases' in low else 1);de=ex*e/100*(-1 if 'expenditure decreases' in low else 1)
  return numeric(di-de,f'Original spending is {100-r:g}% of {p:g} = {ex:g}. Income changes by {di:g} and spending changes by {de:g}. Savings change by income change minus spending change, {di:g} − ({de:g}) = {di-de:g}.','Compute only the two changes. The income and expenditure percentages have different bases.')
 if 'washing machine' in low and 'total cost' in low:
  gap,u,v,m,n=ns[:5];w=100-gap if 'less than' in low else 100+gap
  x=w*m+n*100;y=w*m*(1+u/100*(-1 if 'machine decreases' in low else 1))+n*(100+v*(-1 if 'tv decreases' in low else 1))
  return numeric((y-x)*100/x,f'Take a TV as 100 and a washing machine as {w:g}. The old total is {m:g} × {w:g} + {n:g} × 100 = {x:g}. Apply each price change separately to get {y:g}. Divide the change {y-x:g} by {x:g} and multiply by 100 for {fmt((y-x)*100/x)}%.','Choose the TV as the 100-unit base and weight the prices by quantity.')
 if 'marked up by' in low and 'discount of' in low and 'profit percentage' in low:
  u,v=ns[1:3];r=u-v-u*v/100
  return numeric(r,f'Choose cost 100. Marked price becomes {100+u:g}. Discount is {v:g}% of {100+u:g} = {(100+u)*v/100:g}. Selling price is {100+r:g}, so profit on 100 is {r:g}%.',f'Use {u:g} − {v:g} − {u:g}×{v:g}/100.')
 if 'marked price of a cooker' in low and len(ns)==9:
  factors=[math.prod(1-r/100 for r in rates)*100 for rates in [ns[:2],ns[2:4],ns[4:6],ns[6:9]]]
  winner=['I','II','III','IV'][factors.index(min(factors))]
  if ans==winner and 'low' in low:return ['Start all four shops at ₹100. For each discount multiply by the fraction retained. Shops I through IV charge ₹'+', ₹'.join(map(fmt,factors))+'. The smallest payment is at '+winner+'.','Multiply retained fractions instead of adding discount rates.']
 if 'mean proportional' in low and len(ns)==2 and 'X' in s:
  x,y=ns
  return numeric(y*y/x,f'The square of a mean proportional equals the product of the extremes. Thus {x:g}X = {y:g}² = {y*y:g}. Divide by {x:g} to get X = {fmt(y*y/x)}.','Square the mean and divide by the known extreme.')
def audit_calculations():
 support=json.loads(Path('support.json').read_text(encoding='utf8'))
 total=0
 for k,solutions in support['solved'].items():
  raw=Path('mock-data',k+'.js').read_text(encoding='utf8')
  rows=json.loads(raw[raw.index('['):-1])
  for number,stored in solutions.items():
   q=rows[int(number)-1]
   fields=[' '.join(part) for part in q['parts']]
   if solve(fields,q['a'])!=stored:raise ValueError((k,number))
   total+=1
 print('Reproduced',total,'worked calculations and patterns')
if __name__=='__main__':audit_calculations()
