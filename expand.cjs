module.exports=(rows,read)=>{
function add(i,q,opts,e,source){
let choices=opts.map(String)
if(choices.length!==4||new Set(choices).size!==4||choices.some(x=>!x||/NaN|undefined|Infinity/.test(x)))throw Error([i,q,opts])
rows[i].questions.push({q,choices,e,source})
}
const labels=read('syllabus.txt').split(/\r?\n/).filter(l=>l.includes('|')).flatMap(l=>l.split('|')[1].split(/,(?! )/));const cycle=(a,j)=>[0,1,3,6].map(d=>a[(j+d)%a.length])
for(let l of read('pairs.txt').split(/\r?\n/)){
let i=Number(l.split(' ')[0]),pairs=l.slice(l.indexOf(' ')+1).split('|').map(x=>x.split('='))
rows[i].table=pairs
pairs.forEach(([a,b],j)=>{
let options=cycle(pairs,j),[x,y]=options[1]
add(i,'Which entry matches this clue? '+b,options.map(p=>p[0]),a+' matches “'+b+'”. Compare '+x+' — '+y+'.')
let other=cycle(pairs,(j+3)%10)[0]
add(i,labels[i]+' · Choose the correct association for '+a+'.',options.map(p=>p[1]),a+' → '+b+'. Keep this separate from '+other[0]+' → '+other[1]+'.')
})
}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
for(let r=0;r<20;r++){
let n=3+r,k=3+r%5,m=n+2,b=r%2,h=2*n,s=n*n,c=s*n
function num(i,q,v,why,u=''){
let delta=Number.isInteger(v)?1:0.1
let opts=[v,v+(b?delta:-delta),v+3*delta,v>3*delta?v-(b?2:3)*delta:v+2*delta].map(a=>+a.toFixed(4)+u)
if(i===16)opts=[v,(v+1)%10,(v+3)%10,(v+9)%10];add(i,q,opts,why+' = '+opts[0]+'.')
}
function two(i,a,z){num(i,...(b?a:z))}
two(0,[n+' × (12 − 5) + 18 ÷ 3',7*n+6,'Brackets give 7. Multiply before adding the quotient, giving '+n+' × 7 + 6'],['('+h+' + 4) ÷ 2 × 3',3*m,'Work left to right after the bracket. '+(h+4)+' ÷ 2 gives '+m+', then '+m+' × 3'])
num(1,'Round both inputs to the nearest ten before '+(b?'multiplying ':'adding ')+(10*n+1)+' and '+(10*k-2)+'.',b?100*n*k:10*(n+k),'Rounded calculation: '+10*n+(b?' × ':' + ')+10*k)
two(2,['√'+(s*100)+' ?',10*n,'The factor pairs give √('+s+' × 100) → '+n+' × 10'],['√'+(s/100)+' ?',n/10,'Write as √('+s+'/100) → '+n+'/10'])
two(3,[5*k+'% of '+(20*n)+'?',n*k,20*n+' × '+5*k+' ÷ 100'],[n+' is what percentage of '+(20*n)+'?',5,n+' ÷ '+20*n+' × 100','%'])
two(4,['('+n+'/3) × (6/'+k+') as a number rounded to four decimals if needed?',h/k,'Cancel 6 against 3 to get '+h+' / '+k],['('+n+'/4) + ('+m+'/4) ?', (n+m)/4,'Add the numerators, then divide '+(n+m)+' by 4'])
two(5,['Reciprocal of 1/'+n+'?',n,'Invert the fraction to obtain '+n+'/1'],['Reciprocal of 2/'+n+'?',n/2,'Swap numerator and denominator to obtain '+n+'/2'])
two(6,[n/10+' × 0.3 ?',n*3/100,'Two decimal places in the product give '+3*n+' / 100'],[n/10+' ÷ 0.02 ?',5*n,'Multiply both numbers by 100 and divide '+10*n+' by 2'])
if(n===6)num(7,'Simplify √1152.',24,'Factor 1152 as 576 × 2. The square root of 576 is 24. Product','√2');else two(7,['Simplify √'+s*2+'.',n,'Factor out the perfect square '+s+'. Its square root is '+n+', leaving √2. Product','√2'],['Find x if 2^'+n+' × 2³ = 2^x.',n+3,'Add the exponents '+n+' + 3'])
let tab='Sales table (A, B)\nMonday   '+n+'   '+h+'\nTuesday   '+m+'   '+(h+5)+'\n'
two(8,[tab+'Total for B?',2*h+5,'Read down column B and add '+h+' + '+(h+5)],[tab+'Tuesday total?',m+h+5,'Read across Tuesday and add '+m+' + '+(h+5)])
two(9,['Pie total '+36*n+'. How many units in a 50° sector?',5*n,36*n+' × 50 / 360'],['Pie total 3600. Angle for '+n*100+' units?',n*10,100*n+' / 3600 × 360','°'])
let line='Line graph points (hour, distance in km): (0, 0), (2, '+h+'), (5, '+(h+3*k)+'). '
two(10,[line+'Speed over the final three hours in km/h?',k,'Subtract '+h+' from '+(h+3*k)+' and divide '+3*k+' by 3'],[line+'Average speed for the whole trip in km/h?',(h+3*k)/5,'Divide total distance '+(h+3*k)+' by 5 hours'])
let bars='Zero-based bars A and B are '+n+' and '+m+' divisions tall. One division represents '+k+' tickets. '
two(11,[bars+'Total tickets?',(n+m)*k,'Add the heights before scaling: '+(n+m)+' × '+k],[bars+'Tickets represented by B?',m*k,m+' × '+k])
two(12,[(50+n)+' × '+(50-n)+'?',2500-s,'Use (50+x)(50−x) → 2500 − '+s],['If x+y='+n+' and xy=2, find x²+y².',s-4,'Square the sum and remove twice the product: '+s+' − 4'])
two(13,['2x + 7 = '+(h+7)+'. Find x.',n,'Subtract 7 then divide '+h+' by 2'],['x+y='+h+', x−y=2. Find x.',n+1,'Adding cancels y. Divide '+(h+2)+' by 2'])
num(14,'For x² − '+(n+m)+'x + '+n*m+' = 0, find the '+(b?'larger':'smaller')+' root.',b?m:n,'Factors (x−'+n+')(x−'+m+') give roots '+n+' and '+m+'. Selected root')
num(15,'P(x)=x²+'+k+'x−2. '+(b?'Find P('+n+').':'Remainder when divided by x−'+n+'?'),s+k*n-2,'Substitute '+n+' into P using the remainder theorem: '+s+' + '+k*n+' − 2')
let base=b?3:2,cycleD=b?[3,9,7,1]:[2,4,8,6]
num(16,'Units digit of '+base+'^'+n+'?',cycleD[(n-1)%4],'The repeating digits are '+cycleD.join(', ')+'. Position '+((n-1)%4+1)+' in this cycle')
two(17,['−2x < −'+h+'. Smallest integer solution?',n+1,'Division by −2 reverses the sign. x > '+n+', so take '+n+' + 1'],['3x + 2 ≤ '+(3*n+2)+'. Largest integer solution?',n,'Subtract two and divide by three. Upper bound '+3*n+' ÷ 3'])
num(18,'f(x)=2x+1 and g(x)=x². Find '+(b?'f(g(':'g(f(')+n+')).',b?2*s+1:(h+1)**2,b?'First square '+n+', then compute 2 × '+s+' + 1':'First double and add one, then square '+(h+1))
num(19,'An item priced at ₹'+100*n+' changes by '+(b?'+':'−')+5*k+'%. New price in rupees?',n*(100+(b?5:-5)*k),'Each percent is ₹'+n+'. Multiply by the remaining percentage '+(100+(b?5:-5)*k))
num(20,(b?'LCM':'HCF')+' of '+(2*n)+' and '+(3*n)+'?',b?6*n:n,'Factor out '+n+'. For 2 and 3 the '+(b?'LCM is 6':'HCF is 1')+', so multiply '+n+' by '+(b?6:1))
num(21,'Remainder of '+(n*9+k)+' divided by 9?',k,'Remove '+n+' complete groups of 9: '+(n*9+k)+' − '+9*n)
two(22,['−'+n+' − (−'+m+')?',2,'Subtracting a negative adds: '+m+' − '+n],['(−'+n+') × (−'+k+')?',n*k,'Two negative factors give a positive product: '+n+' × '+k])
add(23,'Using the consecutive squares '+s+' and '+(n+1)**2+' as your starting points, which square root is '+(b?'irrational':'rational')+'?',(b?[s+1,s,(n+1)**2,(n+2)**2]:[s,s+1,s+2,s+3]).map(x=>'√'+x),'Consecutive perfect squares here are '+s+' and '+(n+1)**2+'. Values strictly between them have irrational square roots. √'+s+' equals '+n+'.')
num(24,n+' students average 50 marks. One more scores '+(51+n)+'. New mean?',51,'New total '+(51*(n+1))+' divided by '+(n+1))
num(25,'Mean daily spend over '+n+' days is ₹'+10*k+'. Earlier days total ₹'+(n-1)*10*k+'. Final day in rupees?',10*k,'Required total '+n*10*k+' minus '+(n-1)*10*k)
num(26,'Readings '+(n-4)+'°C, '+n+'°C and '+(n+7)+'°C. Mean in °C?',n+1,'Signed sum '+(3*n+3)+' divided by 3')
num(27,'Simplify '+n*k+':'+(n+1)*k+'. What is the first term?',n,'Consecutive integers share no common factor. Divide both terms by '+k+'. First term '+n*k+' ÷ '+k)
two(28,[n+' workers take 12 days. Time in days for '+h+' identical workers?',6,'Fixed workload means inverse proportion: '+n+' × 12 / '+h],[n+' pens cost ₹'+n*k+'. Price of '+m+' pens in rupees?',m*k,'Each costs ₹'+k+'. Multiply '+m+' × '+k])
num(29,'a:b = '+(n+1)+':'+(n-1)+'. Find (a+b)/(a−b).',n,'Add the ratio terms and divide by their difference: '+h+' / 2')
if(n===5)num(30,'Fourth proportional to 2, 25, 6?',75,'Cross multiply: 25 × 6 ÷ 2');else two(30,['Third proportional to 1 and '+n+'?',s,'Solve 1:'+n+' = '+n+':x. Cross multiply '+n+' × '+n],['Fourth proportional to 2, '+n+', 6?',3*n,'Cross multiply and divide: '+n+' × 6 / 2'])
num(31,'Ages are 2:3. The gap is '+n+' years. Older age in '+k+' years?',3*n+k,'One part is '+n+'. Add elapsed years to three parts: '+3*n+' + '+k)
num(32,'Positive mean proportional between '+k+' and '+k*s+'?',k*n,'Take √('+k+' × '+k*s+'), or '+k+' × '+n)
num(33,'Dilute '+n+' L of '+k*10+'% juice to '+k*5+'%. Litres of water to add?',n,'Halving concentration doubles the final volume. Subtract initial volume: '+h+' − '+n)
let geom=[
['square side '+n,'perimeter',4*n,'4 × '+n,'area',s,n+'²'],
['rectangle '+n+' by '+m,'area',n*m,n+' × '+m,'perimeter',2*(n+m),'2 × '+(n+m)],
['circle radius '+n,'area divided by π',s,n+'²','circumference divided by π',h,'2 × '+n],
['right triangle legs '+3*n+' and '+4*n,'area',6*s,'½ × '+3*n+' × '+4*n,'perimeter',12*n,'3:4:5 triangle gives perimeter 12 × '+n],
['rhombus diagonals '+6*n+' and '+8*n,'area',24*s,'½ × '+6*n+' × '+8*n,'perimeter',20*n,'Half-diagonals form a 3:4:5 triangle. Four sides of '+5*n],
['trapezium with parallel sides '+n+' and '+m+' and height '+k,'area',(n+1)*k,'Mean width × height: '+(n+1)+' × '+k,'mean width',n+1,(n+m)+' ÷ 2'],
['parallelogram base '+n+', adjacent side '+m+', height '+n,'perimeter',2*(n+m),'2 × '+(n+m),'area',s,n+' × '+n],
['right cone radius '+3*n+', height '+4*n,'volume divided by π',12*c,9*s+' × '+4*n+' / 3','curved area divided by π',15*s,'Slant height is '+5*n+'. Multiply '+3*n+' × '+5*n],
['cylinder radius '+n+', height '+k,'volume divided by π',s*k,s+' × '+k,'total area divided by π',h*(n+k),h+' × '+(n+k)],
['cube edge '+n,'volume',c,n+'³','total area',6*s,'6 × '+s],
['cuboid dimensions '+n+', '+m+', 2','volume',2*n*m,n+' × '+m+' × 2','total area',2*(n*m+h+2*m),'2 × ('+n*m+' + '+h+' + '+2*m+')'],
['sphere radius '+3*n,'volume divided by π',36*c,'4 × '+27*c+' / 3','surface area divided by π',36*s,'4 × '+9*s],
['right prism with square base side '+n+' and height '+k,'volume',s*k,s+' × '+k,'lateral area',4*n*k,'Base perimeter × height: '+4*n+' × '+k],
['square pyramid base edge '+n+' and height '+3*k,'volume',s*k,s+' × '+3*k+' / 3','base area',s,n+'²'],
['tetrahedron base area '+3*n+' and vertical height '+k,'volume',n*k,3*n+' × '+k+' / 3','volume of a prism with identical base and height',3*n*k,3*n+' × '+k]]
geom.forEach(([shape,...v],j)=>{let [name,a,rule]=v.slice(3*b);num(34+j,'For a '+shape+', find the '+name+' in consistent units.',a,rule)})
num(49,'A takes '+3*n+' days and B takes '+6*n+' days. Days together?',h,'In '+6*n+' days they could finish three jobs. Divide '+6*n+' by 3')
num(50,'Divide ₹'+(n+k)*10+' for work hours '+n+':'+k+' at equal rates. First share in rupees?',10*n,'There are '+(n+k)+' parts worth ₹10 each. First share '+n+' × 10')
num(51,'Inlet fills in '+n+' h. Outlet drains in '+h+' h. Hours to fill with both open?',h,'In '+h+' hours the inlet fills twice and the outlet drains once. Time for one net fill')
num(52,'Speeds '+(50+n)+' and 30 km/h '+(b?'approaching head-on':'in the same direction')+'. Relative speed in km/h?',(b?80:20)+n,(50+n)+(b?' + ':' − ')+'30')
num(53,'Travel at '+3*n+' and '+6*n+' km/h for equal '+(b?'distances':'times')+'. Average in km/h?',b?4*n:4.5*n,b?'Use the harmonic mean: 2 × '+3*n+' × '+6*n+' / '+9*n:'Equal durations give the arithmetic mean: '+9*n+' / 2')
num(54,'Downstream '+(h+k)+' and upstream '+h+' km/h. Find '+(b?'current':'boat speed in still water')+' in km/h.',b?k/2:h+k/2,'Take half the '+(b?'difference '+k:'sum '+(2*h+k)))
num(55,'Train length '+10*n+' m, speed 36 km/h. Seconds to pass '+(b?'a 120 m platform':'a pole')+'?',n+(b?12:0),'Convert speed to 10 m/s. Distance '+(10*n+(b?120:0))+' divided by 10')
num(56,'Simple interest in rupees on ₹'+100*n+' at '+k+'% for 3 years?',3*n*k,n+' × '+k+' × 3')
num(57,'₹'+100*n+' at 10% compounded annually for two years. Find '+(b?'interest':'maturity amount')+' in rupees.',n*(b?21:121),'Growth factor 1.1² gives 121% of principal. '+(b?'Remove principal to get 21%. ':'')+n+' × '+(b?21:121))
num(58,'Annual CI minus SI after two years on ₹'+10000*n+' at '+k+'% in rupees?',n*k*k,'Interest on interest: '+10000*n+' × ('+k+'/100)²')
num(59,'₹'+100*n+' marked price, '+k*5+'% off. Find '+(b?'discount':'selling price')+' in rupees.',n*(b?k*5:100-k*5),'Each percentage point is ₹'+n+'. Multiply by '+(b?k*5:100-k*5))
num(60,'Paid ₹'+80*n+' after 20% discount. Original price in rupees?',100*n,'Recover full price: '+80*n+' ÷ 0.8')
num(61,'A invests ₹'+100*n+' for 6 months. B invests ₹500 for 12 months. Split ₹'+(n+10)*20+'. A gets how many rupees?',n*20,'Capital-month ratio reduces to '+n+':10. A gets '+n+' × 20')
num(62,'Cost ₹'+100*n+', resale gain 20%, then loss 10%. Final rupees?',108*n,100*n+' × 1.20 × 0.90')
num(63,'A trader buys at ₹'+10*n+'/kg and supplies '+(b?800:900)+' g for the full kg price. Profit in rupees?',b?h:n,'Missing weight as kg × cost per kg: '+(b?'0.2':'0.1')+' × '+10*n)
num(64,'Equal masses costing ₹'+n+' and ₹'+(n+10)+' per kg are mixed. Selling price per kg in rupees for 20% profit?',1.2*(n+5),'Mean cost '+(n+5)+' × 1.20')
num(65,[n,n+k,'?',n+3*k,n+4*k].join(', '),n+2*k,'Keep adding '+k+'. Missing term '+n+' + '+(2*k))
num(66,'Identify the error in this arithmetic progression: '+[n,n+k,n+2*k,n+3*k+1,n+4*k].join(', '),n+3*k+1,'The common step is '+k+'. The fourth term should be '+(n+3*k)+'. The printed value one higher')
if(n===5)num(67,'25, 51, 103, 207, ?',415,'Double then add one: 207 × 2 + 1');else num(67,[n,h+1,4*n+3,8*n+7,'?'].join(', '),16*n+15,'Double and add one each time: '+(8*n+7)+' × 2 + 1')
num(68,'Two interior angles are '+n+'° and 65°. Find the '+(b?'exterior angle at the third vertex':'remaining interior angle')+'.',b?n+65:115-n,b?'Sum the remote angles: '+n+' + 65':'Subtract their sum from 180: 180 − '+(n+65),'°')
num(69,'Similar triangles have corresponding lengths 1:'+n+'. Larger to smaller '+(b?'area':'perimeter')+' factor?',b?s:n,b?'Square the length scale: '+n+'²':'Perimeters scale directly with length. Scale')
num(70,'A parallelogram has angle '+(n+40)+'°. Find an '+(b?'adjacent':'opposite')+' angle.',b?140-n:n+40,b?'Supplementary angles give 180 − '+(n+40):'Opposite angles agree. Copy the given angle','°')
num(71,'Distance from centre to external point '+5*n+', radius '+3*n+'. Tangent length?',4*n,'Use the perpendicular radius. √('+25*s+' − '+9*s+')')
num(72,'Radius '+5*n+' and centre-to-chord distance '+4*n+'. Full chord?',6*n,'Half the chord is √('+25*s+' − '+16*s+'). Double '+3*n)
num(73,'Points (0,0) and ('+3*n+','+4*n+'). Find '+(b?'distance':'midpoint y-coordinate')+'.',b?5*n:h,b?'√('+9*s+' + '+16*s+')':4*n+' / 2')
num(74,'tan θ = '+n+'. Find sec²θ.',s+1,'Use 1 + tan²θ: 1 + '+s)
num(75,'Right triangle with legs '+3*n+' opposite and '+4*n+' adjacent. Find '+h+(b?' sin θ.':' cos θ.'),h*(b?0.6:0.8),'Hypotenuse '+5*n+'. Multiply '+h+' by '+(b?'3/5':'4/5'))
num(76,'Observer eye height 1.5 m. A tower '+n+' m away subtends a 45° elevation to its top on level ground. Height in metres?',n+1.5,'tan 45° is 1. Add eye height: '+n+' + 1.5')
num(77,(b?'Minimum':'Maximum')+' of '+n+' + '+k+' cos θ?',b?n-k:n+k,'Use cosine '+(b?'−1':'1')+'. Compute '+n+(b?' − ':' + ')+k)
num(78,'Arc subtends '+k+' radians at radius '+n+'. Arc length?',n*k,'Multiply radius by radians: '+n+' × '+k)
num(79,'A bag holds '+n+' red and '+(25-n)+' blue balls. Probability of randomly drawing '+(b?'red':'blue')+' as a percentage?',4*(b?n:25-n),'Divide favourable count '+(b?n:25-n)+' by 25 and multiply by 100','%')
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',letter=x=>abc[(x+260)%26],shift=(str,d)=>[...str].map(c=>letter(abc.indexOf(c)+d)).join(''),word=abc.slice(r,r+4),chars=(i,q,a,e)=>add(i,q,[0,1,-1,2].map(d=>shift(a,d)),e)
chars(80,'AB : '+shift('AB',k)+' :: '+word+' : ?',shift(word,k),'Move each letter forward '+k+' places, wrapping after Z.')
num(81,'2 maps to '+(4+k)+', 3 to '+(9+k)+' and 4 to '+(16+k)+'. What does '+(n+3)+' map to?',(n+3)**2+k,'Square the number and add '+k+'. Thus '+(n+3)**2+' + '+k)
const arrows=[...'↑↗→↘↓↙←↖'],arr=x=>arrows[(x+80)%8]
add(84,arr(r)+' becomes '+arr(r+k)+'. With the same rotation, '+arr(r+2)+' becomes …',[0,1,2,3].map(d=>arr(r+2+k+d)),'Count '+k+' clockwise eighth-turns from the first arrow. Repeat from '+arr(r+2)+' to reach '+arr(r+2+k)+'.')
chars(85,seq(4,j=>letter(r+j*k)).join(', ')+', ?',letter(r+4*k),'Move forward '+k+' letters per step with wraparound.')
num(86,[n,n+2,n+6,n+12,'?'].join(', '),n+20,'The increases are 2, 4, 6, then 8. Add 8 to '+(n+12))
chars(87,seq(4,j=>letter(r+j*k)+(n+2*j)).join(', ')+', ?',letter(r+4*k)+(n+8),'Letters advance '+k+' positions and numbers increase by two.')
let months='January February March April May June July August September October November December'.split(' '),step=b?2:1,start=Math.floor(r/2)
add(88,seq(4,j=>months[(start+j*step)%12]).join(' → ')+' → ?',[0,1,2,3].map(d=>months[(start+4*step+d)%12]),'Move '+step+' month(s) per step, returning to January after December.')
chars(89,'Move '+word+' '+k+' letters '+(b?'back':'forward')+'.',shift(word,b?-k:k),'Apply the same shift to every position. The first letter becomes '+shift(word[0],b?-k:k)+'.')
let reverse=x=>[...x].reverse().join(''),swap=x=>x[1]+x[0]+x[3]+x[2]
add(90,'WXYZ → '+(b?'ZYXW':'XWZY')+'. Encode '+word+'.',[b?reverse(word):swap(word),b?swap(word):reverse(word),word,word.slice(1)+word[0]],b?'The model reverses the order of all four letters. Read from the right.':'The model exchanges the two letters in each consecutive pair.')
let [A,B,C,D]=word,code=[A,B,C,D].map(x=>x.toLowerCase()+'o')
add(91,'“green bus” = '+code[0]+' '+code[1]+'. “fast bus” = '+code[2]+' '+code[1]+'. “fast train” = '+code[2]+' '+code[3]+'. Code for '+(b?'train':'green')+'?',b?code.slice().reverse():code,'The shared bus code is '+code[1]+', and fast is '+code[2]+'. Elimination leaves green as '+code[0]+' and train as '+code[3]+'.')
num(92,'Add the A=1 alphabet ranks of '+word+'.',4*r+10,'Four consecutive ranks from '+(r+1)+' through '+(r+4)+' sum to 4 × '+r+' + 10')
function person(i,q,who,e){add(i,q,[who,...[...word].filter(x=>x!==who)],e)}
person(93,A+' finished ahead of '+B+', who beat '+C+'. '+D+' beat '+A+'. Who came '+(b?'second':'third')+'?',b?A:B,'Read the clues from fastest to slowest: '+D+A+B+C+'.')
num(94,'● + ● = '+h+'. ▲ + ● = '+(n+k)+'. Find ▲ × ●.',n*k,'Halve the first total to get '+n+'. The triangle is '+k+'. Multiply '+k+' × '+n)
person(95,A+' > '+B+', '+D+' > '+A+' and '+B+' > '+C+'. Which is '+(b?'greatest':'least')+'?',b?D:C,'Chain every sign in the same direction: '+D+' > '+A+' > '+B+' > '+C+'.')
person(96,'Clockwise around a table: '+[...word].join(', ')+'. Who is opposite '+(b?B:A)+'?',b?D:C,'Four seats put opposite partners two slots apart: '+A+' faces '+C+' and '+B+' faces '+D+'.')
person(97,'Four consecutive slots. '+A+' is last. '+D+' immediately follows '+B+'. '+C+' is first. Who takes slot '+(b?2:3)+'?',b?B:D,'Fill the two ends first. Only the middle slots remain for '+B+' then '+D+'.')
person(98,'Rows shown west to east: '+word+' / 1234. Who is across from the seat immediately east of '+(b?'2':'1')+'?',b?C:B,'East is right. Move one column before matching the letter above it.')
two(99,['Smaller angle at '+(1+Math.floor(r/2))+':00?',Math.min(30*(1+Math.floor(r/2)),360-30*(1+Math.floor(r/2))),'Each hour is 30°. Compare the clockwise arc '+30*(1+Math.floor(r/2))+'° with its complement to 360°. Smaller angle','°'],['After '+n+' days, how many weekday positions ahead modulo 7?',n%7,'Discard whole weeks. Remainder of '+n+' divided by 7'])
num(100,'Walk '+(3*n+5)+' m east, '+4*n+' m north and 5 m west. Direct distance in metres?',5*n,'Net legs '+3*n+' and '+4*n+' form a scaled 3–4–5 triangle. Multiply 5 × '+n)
let rels=['maternal grandfather','maternal grandmother','paternal grandfather','paternal grandmother'],p=r%4
for(let i of [101,102,103]){
let u=i===101?p:i===102?(p+1)%4:(p+2)%4,v=u%2?'mother':'father',w=u<2?'mother':'father'
add(i,i===101?A+' is '+B+'’s '+v+'. '+B+' is '+C+'’s '+w+'. How is '+A+' related to '+C+'?':i===102?'X+Y means X is Y’s father. X−Y means X is Y’s mother. Decode '+A+(u%2?'−':'+')+B+(u<2?'−':'+')+C+'. What is '+A+' to '+C+'?':C+' says “'+A+' is the '+v+' of my '+w+'.” What relation does this describe?', [rels[u],...rels.filter((_,x)=>x!==u)],'Trace two generations upward through the '+w+'. Her or his '+v+' is the '+rels[u]+'.')
}
let words=[A+'IN',A+'IT',A+'IR',A+'IS']
add(104,'Which comes '+(b?'last':'first')+' in dictionary order? '+words.join(', '),b?[words[1],words[0],...words.slice(2)]:words,'The first two letters tie. Compare the third letters in order N, R, S, T.')
num(105,'In a line of '+(30+n)+', a person is '+k+' from the left. Rank from the right?',31+n-k,'Count the person once: '+(30+n)+' + 1 − '+k)
let matrix=word+' / '+shift(word,4),col=r%4
person(108,'Grid rows '+matrix+'. Columns start at 1. Read row 1, column '+(col+1)+'.',word[col],'The first row is '+word+'. Count from its left edge to position '+(col+1)+'.')
num(110,'Of '+(50+n)+' pupils, '+(20+n)+' play chess, 20 swim and '+k+' do both. How many '+(b?'do neither':'do at least one')+'?',b?10+k:40+n-k,'Union is '+(20+n)+' + 20 − '+k+' = '+(40+n-k)+(b?'. Subtract this from '+(50+n):'. Count the overlap only once. Total'))
add(111,'All '+A+' are '+B+'. '+(b?'No ':'All ')+B+' are '+C+'. What follows?',[ (b?'No ':'All ')+A+' are '+C,(b?'Some ':'No ')+A+' are '+C,'All '+C+' are '+B,'Some '+B+' are outside '+A],A+' is a subset of '+B+'. Therefore it inherits the '+(b?'exclusion from ':'inclusion in ')+C+'.')
num(112,'Rows [2,3,6], [3,4,12], ['+n+','+k+',?]. Find the final entry.',n*k,'The last column is the product of the first two: '+n+' × '+k)
let angles=[r%8,Math.floor(r/8)+1,3],pattern=angles.map(arr).join(''),reflected=angles.slice().reverse().map(x=>arr(-x)).join('')
add(113,'A mirror stands to the right of '+pattern+'. Which is the reflection?',[0,1,2,3].map(d=>arr(-3+d)+reflected.slice(1)),'Reverse the sequence and swap left and right components. The final ↘ becomes the initial ↙. Result: '+reflected+'.')
let line2=seq(6,j=>arr(r+j*k)).join('')
add(114,'Trace three consecutive arrows in '+line2+' from left to right. Which run occurs intact?',[0,1,2,3].map(d=>arr(r+k+d)+line2.slice(2,4)),'Positions 2 through 4 read '+line2.slice(1,4)+'. Check the preceding direction as well as the final two arrows.')
let sym=[...'●◆■▲○◇□△'],start2=r%8,jump=Math.floor(r/8)+1
add(115,seq(3,j=>sym[(start2+j*jump)%8]).join('')+' follows a repeating three-symbol cycle. What is symbol 8?',[0,1,2,3].map(d=>sym[(start2+jump+d)%8]),'Six positions complete two cycles. Position 8 repeats the second symbol.')
num(116,'A cube painted on every face is cut into '+n+' equal parts along each edge. Small cubes with exactly '+(b?'two':'one')+' painted faces?',b?12*(n-2):6*(n-2)**2,b?'Each of 12 edges contributes '+(n-2)+' cubes after excluding corners. Multiply 12 × '+(n-2):'Each face has an interior grid of side '+(n-2)+'. Multiply 6 × '+(n-2)**2)
num(117,'A sheet is folded in half '+(r%3+1)+' times. Make '+n+' distinct through-holes away from folds and edges. Holes after opening?',n*2**(r%3+1),'Each fold doubles layers. Multiply '+n+' by '+2**(r%3+1))
num(118,'How many rectangles including squares in a 1 × '+n+' grid?',n*(n+1)/2,'Choose two of '+(n+1)+' vertical boundaries. Multiply '+n+' × '+(n+1)+' and halve')
add(119,'Which pair breaks the +2 alphabet rule? Start letters '+word+'.',[...word].map((x,j)=>x+shift(x,j?2:3)),A+' advances three positions. Each other pair advances two.')
add(120,'Which is not divisible by '+n+'?',[h+1,h,3*n,4*n],'The multiples have factors 2, 3 and 4. '+(h+1)+' has remainder one.')
let motifs=[...'▲■◆●'],len=2+Math.floor(r/4)
add(123,'Groups cycle through the starting shapes '+motifs.slice(r%4).concat(motifs.slice(0,r%4)).join('')+'. Which group contains a different shape among '+len+' symbols?', [0,1,2,3].map(j=>motifs[(r+j)%4].repeat(len-1)+motifs[(r+(j||1))%4]),'Only the group beginning with '+motifs[r%4]+' changes shape at its last position.')
}
let tips=read('tips.txt').split(/\r?\n/);if(tips.length!==212)throw Error(tips.length);rows.forEach((x,i)=>x.tip=tips[i]);const urls={17:'https://prepp.in/paper/rrb-group-d-question-paper-17-aug-2022-shift-1-672202955c0351df05a24f73',18:'https://prepp.in/paper/rrb-group-d-question-paper-18-aug-2022-shift-1-6728a6e75e7a763043947570',22:'https://prepp.in/paper/rrb-group-d-question-paper-22-aug-2022-shift-1-679205e4efa925672363338b',23:'https://prepp.in/paper/rrb-group-d-question-paper-23-aug-2022-shift-1-679104fb0c568b70a28dda51'}
function past(i,date,no,q,opts,e){add(i,q,opts,e,{date,no,url:urls[date]})}
past(43,17,1,'One square face of a cube has perimeter 24 cm. What is the cube’s volume in cm³?',[216,144,36,512],'Divide the perimeter by four to get the edge of 6 cm. Cubing 6 gives 216 cm³.')
past(95,17,3,'P < Q < F = R > M = B. Test I: R > P and II: F < B.',['I alone','II alone','Both','Neither'],'R equals F and lies above Q and P. B equals M, which is below F, so II is false.')
past(182,17,4,'Across lithium to fluorine, what happens to nuclear charge and atomic radius?',['Charge rises, radius falls','Both rise','Both fall','Charge falls, radius rises'],'Each successive proton adds positive charge. Electrons enter the same main shell and feel greater effective attraction, pulling the cloud inward.')
past(184,18,1,'Consider two changes to a substance: I, removal of oxygen and II, addition of hydrogen. Which count as reduction under the classical definitions?',['Both I and II','Only I','Only II','Neither'],'Removal of oxygen and gain of hydrogen are both classical indicators of reduction. In the electron model reduction is gain of electrons.')
past(74,22,3,'Evaluate 2(sec²A − tan²A) + 4(cosec²A − cot²A) where defined.',[6,2,4,8],'Each bracket equals 1 by the Pythagorean identities, so the value is 2 + 4.')
past(172,22,4,'For an ohmic wire at constant temperature, which factor does not determine its resistance?',['Current through it','Material','Length','Cross-sectional area'],'R = ρL/A. At fixed temperature the material determines resistivity, while the dimensions supply L and A.')
past(172,22,6,'A conductor draws 2.5 mA under 5 volts. Calculate its resistance in ohms.',[2000,2,200,12500],'Convert milliamperes first. 2.5 mA is 0.0025 A. Divide 5 by 0.0025 to obtain 2000 Ω.')
past(0,23,1,'Compute 12 ÷ 3 × (7 + 8 − 3).',[48,36,4,12],'The bracket is 12. Division and multiplication share priority, so compute 12 ÷ 3 first, then multiply 4 by 12.')
past(38,23,4,'A rhombus has diagonals of 15 cm and 12 cm. Find its area in cm².',[90,180,54,45],'The diagonals split it into four right triangles. Half the product 15 × 12 gives 90 cm².')
past(100,23,5,'From L travel 125 m south, 70 m east, 80 m north, 115 m west and 45 m north. Where is the finish relative to L?',['45 m west','45 m east','90 m west','45 m north'],'Northward travel totals 125 m and cancels the southward leg. West exceeds east by 115 − 70 = 45 m.')
rows.forEach((x,i)=>{
let a=x.questions.slice(0,22)
if(a.length!==22||new Set(a.map(q=>q.q)).size!==22)throw Error('CHECK',i,a.length,new Set(a.map(q=>q.q)).size)
})
}
