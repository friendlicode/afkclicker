(()=>{
const el=id=>document.getElementById(id)
const fields=['low','high','fixed','count','budget'].map(el)
const read=()=>fields.map(e=>e.value.trim())
const defaults=read(),history=[]
const sec=t=>String(t/1000),duration=t=>sec(t)+' s'
const native=t=>[Math.floor(t/60000)+' min',Math.floor(t/1000)%60+' s',t%1000+' ms'].filter(x=>!x.startsWith('0 ')).join(' ')
const text=(id,t)=>el(id).textContent=t
let last=null,draft=null
function remember(){
 if(last)history.push(last)
 if(history.length>20)history.shift()
}
function focusOn(id){
 el(id).focus({preventScroll:true})
 el(id).scrollIntoView({block:'start'})
}
function changed(){
 const dirty=read().join('|')!==last?.values.join('|')
 draft=null
 el('pending').hidden=!dirty
 el('result').hidden=el('plan').hidden=dirty
 el('undo').disabled=!dirty&&!history.length
 text('error','')
 fields.forEach(e=>e.removeAttribute('aria-invalid'))
}
function issue(i,t){
 const node=fields[i]
 node.setAttribute('aria-invalid','true')
 text('error',t);node.focus()
}
function draw(plan){
 last=plan
 const {values,waits}=plan
 fields.forEach((e,i)=>e.value=values[i])
 changed()
 const [lo,hi,f,n,b]=values.map((v,i)=>i===3?Number(v):Math.round(Number(v)*1000))
 const g=n-1,min=g*lo,max=g*hi,fixed=g*f,limit=Math.max(fixed,max)
 const times=[0]
 for(const gap of waits)times.push(times.at(-1)+gap)
 const end=times.at(-1)
 text('gaps',n+' clicks · '+g+(g===1?' wait':' waits'))
 text('range',sec(min)+'–'+duration(max))
 text('fitNote','Gaps of '+sec(lo)+'–'+duration(hi)+'. '+(max>b?'Up to '+duration(max-b)+' over your '+duration(b)+' budget.':max===b?'Fits '+duration(b)+' exactly at the longest gaps.':'At least '+duration(b-max)+' spare in your '+duration(b)+' budget.'))
 text('sampleEnd',duration(end))
 text('fixedEnd',duration(fixed))
 text('scale',duration(limit))
 text('summary','Sample ends at '+duration(end)+', '+(end===fixed?'with the fixed plan':duration(Math.abs(end-fixed))+(end<fixed?' before':' after')+' the fixed plan')+'. '+(fixed>b?'Fixed exceeds your budget.':'Fixed fits your budget.'))
 const body=el('times')
 const spacing=()=>Math.min(f,...waits)*el('dots').clientWidth/limit
 function checkSpacing(){
  const crowded=spacing()<14
  el('collision').hidden=!crowded
  if(crowded)el('steps').open=true
 }
 window.onresize=()=>{if(!el('result').hidden)checkSpacing()}
 checkSpacing()
 for(const node of [body,el('dots'),el('ticks')])node.replaceChildren()
 for(const [i,t] of times.entries()){
  for(const [id,when] of [['dots',t],['ticks',i*f]]){
   const dot=document.createElement('i')
   dot.style.left=100*when/limit+'%'
   el(id).append(dot)
  }
  const row=body.insertRow()
  for(const val of [i+1,i?sec(waits[i-1]):'—',sec(t),sec(i*f)])row.insertCell().textContent=val
 }
 text('settings','Left · Single · Stop → After actions → '+n+'. Random minimum '+native(lo)+', maximum '+native(hi)+'. Fixed alternative '+native(f)+'.')
 text('bounds','Planned first to last start · Random '+duration(min)+' to '+duration(max)+' · Fixed '+duration(fixed)+' · Budget '+duration(b)+'. Countdown and system delays excluded.')
 text('sampleList','Illustrative random starts in seconds · '+times.map(sec).join(' · ')+'. The app draws its own waits.')
}
function calculate(fit=false){
 changed()
 const values=read()
 const [lo,hi,f,n,b]=values.map((v,i)=>i===3?Number(v):Math.round(Number(v)*1000))
 const ok=v=>/^(?:\d+|\d*\.\d{1,3})$/.test(v)
 for(const [i,t] of [lo,hi,f].entries()){
  if(i===0&&lo===60000)return issue(0,'Minimum must be at most 59.999 seconds so the maximum can be higher.')
  if(i===1&&fit)continue
  if(!ok(values[i])||t<50||t>60000)return issue(i,['Minimum','Maximum','Fixed gap'][i]+' must be 0.05–60 seconds with up to three decimal places.')
 }
 if(!fit&&hi<=lo)return issue(1,'Maximum must exceed minimum. Increase the maximum or choose Fit maximum.')
 if(!/^\d+$/.test(values[3])||n<2||n>12)return issue(3,'Choose a whole number of clicks from 2 to 12.')
 if(!ok(values[4])||b<1||b>660000)return issue(4,'Enter a budget of 0.001–660 seconds with up to three decimal places.')
 const cap=fit?Math.min(60000,Math.floor(b/(n-1))):hi
 if(cap<=lo)return issue(4,'No random range fits. Reduce the minimum or click count, or allow at least '+duration((lo+1)*(n-1))+'.')
 const prior=read()
 if(fit)values[1]=sec(cap)
 const waits=Array.from({length:n-1},()=>lo+Math.floor(Math.random()*(cap-lo+1)))
 remember();draw({values,waits})
 if(fit&&prior[1]!==values[1]&&prior.join('|')!==history.at(-1)?.values.join('|'))draft=prior
}
el('inputs').oninput=changed
el('inputs').onsubmit=e=>{e.preventDefault();calculate();if(!el('error').textContent)focusOn('result')}
el('fit').onclick=()=>{calculate(true);if(!el('error').textContent)focusOn('result')}
el('again').onclick=()=>calculate()
el('clear').onclick=()=>{
 const prior=el('result').hidden?read():null
 fields.forEach((e,i)=>e.value=defaults[i]);calculate();draft=prior;focusOn('inputs')
}
el('undo').onclick=()=>{
 if(draft){
  const prior=draft
  draw(history.pop())
  fields.forEach((e,i)=>e.value=prior[i]);changed();focusOn('inputs')
 }else{draw(el('result').hidden?last:history.pop());focusOn('result')}
}
el('paper').onclick=()=>{document.body.classList.add('only');window.print()}
window.addEventListener('afterprint',()=>document.body.classList.remove('only'))
el('planner').hidden=false
draw({values:defaults,waits:[1300,2700,1100,1800]})
document.querySelector('nav .get').href='#planner'
})()
