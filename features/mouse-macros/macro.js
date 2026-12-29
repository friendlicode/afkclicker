(()=>{
const find=id=>document.getElementById(id)
const names=['','Single','Double','Triple','Type text','Drag'], waits=[0.5,1,1.5,2,3]
const defaults=()=>({active:0,plans:[[1,1,2,1.5,1,1,2],[1,1,2,1,1,1,2]]})
const key='afk-macro-v1'
let state=defaults(),history=[],running=false,timer
function valid(s){
 return [0,1].includes(s.active)&&Array.isArray(s.plans)&&s.plans.length===2&&s.plans.every(p=>Array.isArray(p)&&p.length===7&&p.every((v,i)=>i===6?[1,2,3].includes(v):i%2?waits.includes(v):[1,2,3,4,5].includes(v)))
}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved&&valid(saved))state={active:saved.active,plans:saved.plans}
}catch{}
const letter=i=>'AB'[i]
const action=n=>names[n]+(n<4?' click':'')
const units=v=>Math.floor(v)+' s + '+(v%1)*1000+' ms'
const options=(list,fmt)=>list.map(v=>'<option value="'+v+'">'+fmt(v)+'</option>').join('')
for(let i=0;i<3;i++){
 const title='Step '+(i+1)
 find('rows').insertAdjacentHTML('beforeend','<div class="step"><b>'+ (i+1)+'</b><label>Action<select aria-label="'+title+' action" id="s'+i+'">'+options([1,2,3],action)+'<optgroup label="Needs a recorder">'+options([4,5],action)+'</optgroup>'+'</select></label><label>Wait after<select aria-label="'+title+' wait after" id="w'+i+'">'+options(waits,v=>v+' s')+'</select></label><span class="warning" id="warn'+i+'" hidden></span></div>')
}
function measure(p){
 let time=0, clicks=0, events=[]
 for(let i=0;i<p[6]*3;i++){
  const k=i%3*2
  if(p[k]>3)return {issue:'Step '+(k/2+1)+' · '+names[p[k]]}
  clicks+=p[k]
  events.push({time,n:p[k]})
  time+=p[k+1]
 }
 return {events,clicks,span:events[events.length-1].time}
}
const summary=m=>m.issue?m.issue+' needs a recorder':m.clicks+' clicks · '+m.events.length+' actions · '+m.span+' s'
function stop(){
 clearTimeout(timer)
 running=false
 document.querySelectorAll('.beat').forEach(el=>el.classList.remove('lit'))
}
function draw(msg=''){
 if(running){stop();msg='Preview stopped. '+msg}
 const a=state.active,b=1-a,p=state.plans[a],ms=state.plans.map(measure),m=ms[a],other=ms[b]
 try{
  localStorage.setItem(key,JSON.stringify(state))
  find('storage').textContent='Both presets autosave in this browser. Only menu choices are stored.'
 }catch{find('storage').textContent='Storage unavailable. Print both presets before leaving.'}
 for(let i=0;i<2;i++)find('ab'[i]).setAttribute('aria-pressed',a===i)
 for(let i=0;i<3;i++){find('s'+i).value=p[i*2];find('w'+i).value=p[i*2+1]
  const warn=find('warn'+i)
  warn.hidden=p[i*2]<4
  warn.textContent=warn.hidden?'':action(p[i*2])+' needs a recorder. Choose a click to preview.'
  find('s'+i).setAttribute('aria-describedby',warn.id)}
 find('cycles').value=p[6]
 find('copy').textContent='Copy '+letter(a)+' over '+letter(b)
 find('undo').disabled=!history.length
 find('tracks').innerHTML=ms.map((t,i)=>'<div class="track '+(a===i?'chosen':'')+'"><div class="line"><b>Preset '+letter(i)+'</b><span>'+state.plans[i][6]+' cycle'+(state.plans[i][6]===1?'':'s')+'</span></div><div class="beats" aria-hidden="true">'+(t.events||[]).map(e=>'<span class="beat">'+'•'.repeat(e.n)+'<small>'+e.time+'</small></span>').join('')+'</div>'+summary(t)+'</div>').join('')
 const diff=m.span-other.span,gap=m.clicks-other.clicks
 find('delta').textContent=m.issue?'This preset needs a recorder.':other.issue?'Only '+letter(a)+' fits AFK Clicker.':(diff?letter(diff<0?a:b)+' reaches the last action '+Math.abs(diff)+' s sooner.':'Both reach the last action at the same time.')+(gap?' '+letter(gap>0?a:b)+' has '+Math.abs(gap)+' more click'+(Math.abs(gap)===1?'':'s')+'.':' Same click count.')
 find('reason').textContent=m.issue?'Choose click actions only if they meet your needs. AFK Clicker can’t type or drag.':'Dots show clicks per action. Numbers show when each action starts, in seconds.'
 find('runMacro').disabled=!!m.issue
 find('runMacro').textContent='Preview '+letter(a)
 find('next').href=m.issue?'#recorder':'#setup'
 find('next').textContent=m.issue?'Explore recording tools ↓':'Use preset '+letter(a)+' on desktop ↓'
 find('status').textContent=msg
 find('paper').innerHTML='<h2>My mouse macros · AFK Clicker</h2>'+ms.map((t,i)=>{
 const q=state.plans[i]
 return '<h3>Preset '+letter(i)+' · '+q[6]+(q[6]===1?' cycle':' cycles')+' · '+summary(t)+'</h3><p>'+[0,2,4].map(k=>action(q[k])+' → '+units(q[k+1])).join(' / ')+'</p><p>'+(t.issue?'Unsupported. Use a recorder for text or dragging.':'Stop → After cycles → Full cycles → '+q[6]+'. Test one cycle first.')+'</p>'
 }).join('')+(ms.every(t=>t.issue)?'<p>Neither plan fits AFK Clicker. Look for a recorder with the actions you need.</p>':'<p>Times show the span between first and last action starts. Skip the final wait at the end. Real timing can vary.</p><p>Visit afkclicker.com/mac/ or afkclicker.com/windows/ for the free preview. Mac requires macOS 13+. The Windows x64 ZIP is unsigned. Keep protections on. Verify at afkclicker.com/trust/ and stop if blocked.</p><p>Do a Practice run and separate three-click counter test first. For click-only presets choose Auto Click → Sequence, all three steps Left and Current cursor, countdown 3 s. Set After cycles before starting. Keep the cursor on a harmless target. Check emergency stop in Settings. Use Presets → name → Save current. Enter only supported plans by hand. After testing, set Full cycles to the planned count. Save A and B separately after entering each version’s settings.</p>')
}
function edit(fn,msg){
 history.push(JSON.stringify(state))
 if(history.length>30)history.shift()
 fn(state.plans[state.active])
 draw(msg)
}
for(let i=0;i<2;i++)find('ab'[i]).onclick=()=>{state.active=i;draw('Editing preset '+letter(i)+'.')}
;['s0','w0','s1','w1','s2','w2','cycles'].forEach((id,i)=>find(id).onchange=e=>{
 const v=Number(e.target.value)
 edit(p=>p[i]=v,'')
 find('status').textContent='Preset '+letter(state.active)+' · '+summary(measure(state.plans[state.active]))
})
find('copy').onclick=()=>edit(p=>state.plans[1-state.active]=p.slice(),'Copied. Undo to restore the previous preset.')
find('reset').onclick=()=>edit(()=>state=defaults(),'Both presets reset. Undo to restore.')
find('undo').onclick=()=>{state=JSON.parse(history.pop());draw('Restored previous settings.');if(!history.length)find('ab'[state.active]).focus()}
find('print').onclick=()=>{if(running)draw();window.print()}
find('runMacro').onclick=()=>{
 if(running){draw();return}
 const m=measure(state.plans[state.active])
 if(m.issue)return
 find('runMacro').textContent='Stop preview'
 const blocks=document.querySelectorAll('.chosen .beat')
 function pulse(i){
  const e=m.events[i], next=m.events[i+1]
  blocks[i].classList.add('lit')
  find('status').textContent='Action '+(i+1)+' of '+blocks.length+' · '+action(e.n)+' at '+e.time+' s'+(next?'':' · Done')
  if(next)timer=setTimeout(()=>pulse(i+1),(next.time-e.time)*1000)
  else {running=false;find('runMacro').textContent='Preview '+letter(state.active)}
 }
 stop()
 running=true
 pulse(0)
}
draw()
find('checker').hidden=false
})()
