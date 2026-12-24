(() => {
 const el=id=>document.getElementById(id)
 const ui=el('studio'), run=el('run'), stop=el('stop'), pointer=el('pointer')
 const buttons=[...document.querySelectorAll('[data-n]')]
 const waits=[el('waitA'),el('waitB')]
 const savedKey='two-point-v1'
 let order='AB',cycles=2,moved=false,shift=false,mode='idle',schedule=[],timer,index=0,until,left
 const sec=ms=>String(ms/1000)
 const valid=n=>Number.isInteger(n)&&n>=250&&n<=5000
 const ms=name=>el('wait'+name).valueAsNumber
 const save=()=>{
  try{sessionStorage.setItem(savedKey,JSON.stringify({order,cycles,moved,shift,a:ms('A'),b:ms('B')}))}catch{}
 }
 try{
  const v=JSON.parse(sessionStorage.getItem(savedKey))
  if(v&&['AB','BA'].includes(v.order)&&[1,2,3].includes(v.cycles)&&valid(v.a)&&valid(v.b)){
   order=v.order;cycles=v.cycles;moved=v.moved===true;shift=v.shift===true
   waits[0].value=v.a;waits[1].value=v.b
  }
 }catch{}
 function msg(text,bad=false){
  el('feedback').textContent=text
  el('feedback').className=bad?'problem':''
 }
 function lock(busy){
  for(const item of [...waits,...buttons,el('swap'),el('move')])item.disabled=busy
  stop.hidden=!busy
 }
 function mark(name,hit=false){
  pointer.classList.toggle('atB',name==='B')
  for(const key of 'AB')ui.querySelector('.spot.'+key.toLowerCase()).classList.toggle('hit',hit&&key===name)
 }
 function update(){
  clearTimeout(timer)
  mode='idle';index=0;lock(false)
  run.textContent='▶ Run preview'
  const last=el('row'+order[1])
  if(el('rows').lastElementChild!==last)el('rows').append(last)
  buttons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===cycles))
  ui.classList.toggle('reversed',order==='BA')
  ui.classList.toggle('moved',moved)
  ui.classList.toggle('shift',shift)
  el('line').setAttribute('d',shift?'M120 130 Q250 0 380 144':'M120 130 C180 5 320 195 380 70')
  el('arrow').style.translate=shift?'0 -31px':''
  el('move').textContent=moved?'Reselect B':shift?'Move B back':'Move window B'
  el('phase').textContent=moved?'B moved':'Ready'
  mark(order[0])
  el('timeline').replaceChildren()
  schedule=[]
  for(const input of waits)input.setAttribute('aria-invalid',!valid(input.valueAsNumber))
  const invalid=waits.find(x=>!valid(x.valueAsNumber))
  el('planLinks').hidden=!!invalid||moved
  el('limit').textContent=cycles
  if(invalid){
   el('total').textContent='Check the wait after '+invalid.id.slice(-1)
   el('steps').textContent='Fix the highlighted wait before using this plan.'
   el('timing').textContent=''
   el('planStatus').textContent='Incomplete plan'
   msg('Enter a whole number from 250 to 5,000 ms. Your other settings are unchanged.',true)
   return false
  }
  let time=0
  for(const key of order.repeat(cycles)){
   schedule.push({key,time})
   time+=ms(key)
  }
  for(const step of schedule){
   const node=document.createElement('span')
   node.innerHTML='<b class="'+step.key.toLowerCase()+'">'+step.key+'</b>'+sec(step.time)
   el('timeline').append(node)
  }
  const duration=sec(schedule.at(-1).time)
  el('total').textContent=schedule.length+' clicks · '+duration+' s from first to last'
  el('steps').replaceChildren()
  ;[...order].forEach((k,i)=>{
   const step=document.createElement('div')
   step.textContent='Step '+(i+1)+' · Target '+k+' · Wait '+Math.floor(ms(k)/1000)+' s '+ms(k)%1000+' ms'
   el('steps').append(step)
  })
  el('timing').textContent='Stop after '+cycles+(cycles===1?' cycle':' cycles')+' · '+schedule.length+' actions · about '+duration+' seconds from the first click.'
  el('planStatus').textContent=moved?'Target B has moved. Reselect it before using this plan.':''
  if(moved)msg('Preview blocked. Reselect B at its new position. On desktop, check both spots before Start.',true)
  else msg(cycles===1?'One pass. The final wait is skipped.':'The first click starts at 0 s. No wait follows the last click.')
  save()
  return true
 }
 function tick(){
  const step=schedule[index]
  mark(step.key,true)
  el('timeline').children[index].classList.add('lit')
  el('phase').textContent=step.key+' · '+(index+1)+' of '+schedule.length
  index++
  if(index===schedule.length){
   mode='done';lock(false)
   run.textContent='▶ Replay'
   el('phase').textContent='Complete'
   msg('Finished '+schedule.map(x=>x.key).join(' → ')+'. Stopped on '+step.key+'. Your plan is ready.')
   return
  }
  const wait=schedule[index].time-step.time
  until=performance.now()+wait
  timer=setTimeout(tick,wait)
 }
 function reveal(){
  const bar=el('field').parentElement
  if(compact.matches && bar.offsetHeight+106>innerHeight){
   run.scrollIntoView({block:'end',behavior:'instant'})
   return
  }
  if(bar.getBoundingClientRect().top<0||bar.getBoundingClientRect().bottom>innerHeight)
   bar.scrollIntoView({block:'start',behavior:'instant'})
 }
 const compact=matchMedia('(max-width:790px)')
 function positionControls(){
  const editor=ui.querySelector('.editor'), row=ui.querySelector('.runrow')
  if(compact.matches)editor.prepend(row)
  else editor.append(row)
 }
 compact.addEventListener('change',positionControls)
 positionControls()
 run.onclick=()=>{
  if(mode==='playing'){
   clearTimeout(timer);left=Math.max(0,until-performance.now());mode='paused'
   run.textContent='Resume';el('phase').textContent='Paused';msg('Paused after click '+index+'. Resume or stop to change the plan.');return
  }
  if(mode==='paused'){
   mode='playing';run.textContent='Pause';el('phase').textContent='Playing';msg('Simulation resumed.');until=performance.now()+left;timer=setTimeout(tick,left);reveal();return
  }
  if(!update()){
   const bad=waits.find(x=>!valid(x.valueAsNumber))
   bad.focus({preventScroll:true})
   bad.scrollIntoView({block:'center',behavior:'instant'})
   return
  }
  if(moved){
   msg('Run blocked. Reselect B at its new position. Both waits are saved.',true)
   el('move').focus();reveal();return
  }
  mode='playing';lock(true);run.textContent='Pause'
  msg('Browser simulation only. No desktop input is sent.')
  reveal();tick()
 }
 stop.onclick=()=>{
  const count=index
  update();msg('Stopped after '+count+' of '+schedule.length+' clicks. Run again to start from the beginning.')
  run.focus({preventScroll:true})
 }
 el('move').onclick=()=>{
  if(moved){moved=false;shift=!shift;update();if(schedule.length)msg('B reselected. Run the preview to check both targets.')}
  else{moved=true;update()}
 }
 el('swap').onclick=()=>{order=order==='AB'?'BA':'AB';update()}
 buttons.forEach(b=>b.onclick=()=>{cycles=+b.dataset.n;update()})
 waits.forEach(input=>input.oninput=update)
 el('resetPlan').onclick=()=>{
  waits[0].value=750;waits[1].value=1250
  order='AB';cycles=2;shift=false;moved=false;update()
 }
 el('print').onclick=()=>window.print()
 ui.hidden=el('tip').hidden=false
 update()
})()
