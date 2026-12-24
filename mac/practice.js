(() => {
 const lab = document.querySelector('#practice')
 const stage = lab.querySelector('#stage')
 const marks = [...lab.querySelectorAll('.mark')]
 const notice = lab.querySelector('#notice')
 const first = 'Get the Mac ZIP at afkclicker.com/mac/ and verify it at afkclicker.com/trust/#zip. Open the ZIP and move AFK Clicker to Applications. Open it there and choose Practice run for three simulated actions.'
 const plans = {
  allow: ['Test three real clicks',
   first,
   'Choose Enable Auto Click → Open Settings. Only if you trust it, turn on AFK Clicker in Privacy & Security → Accessibility.',
   'Select single left click, Current cursor, every 1 second. Set Start to Countdown (3 seconds) and Stop to After actions (3). Check your emergency shortcut in Settings.',
   'Reset Clicks at afkclicker.com/mac/#test. Start in the app and point at Clicks during the countdown. Expect 3. If it keeps going, stop from the menu bar or use Control + Shift + Option + X (default).'],
  skip: ['Keep access off',
   'Leave AFK Clicker off in Accessibility. Reset Clicks at afkclicker.com/mac/#test.',
   first,
   'Watch for three simulated actions. Your pointer should send no clicks. The Clicks target should stay at zero after a reset.',
   'Keep using Practice run or choose Keep Awake in the menu bar. Neither needs click access. You can decide about real clicks later.'],
  stuck: ['Already allowed it?',
   'Open Settings from Enable Auto Click. Check that AFK Clicker from Applications is on in Privacy & Security → Accessibility. Leave other apps alone.',
   'Quit AFK Clicker and reopen that same copy. Choose Practice run to rehearse three actions. Practice alone cannot confirm permission.',
   'Still seeing Enable Auto Click? Leave real clicks off and visit afkclicker.com/support.html. If it clears, follow the limited test at afkclicker.com/mac/#test.'],
  revoke: ['Turn access off',
   'Stop AFK Clicker from the menu bar. The default emergency shortcut is Control + Shift + Option + X.',
   'Open System Settings → Privacy & Security → Accessibility. Switch AFK Clicker off. Quit and reopen it from Applications.',
   'Check that Auto Click asks for access again. Leave it off. You can still use Practice run for three simulated actions or choose Keep Awake.']
 }
 const key='afk-mac-plan'
 const valid = path => Object.hasOwn(plans,path)
 let timer, current
 const checks = new Map()
 const button = (id,label,main=false) => '<button data-path="'+id+'"'+(main?' class="primary"':'')+'>'+label+'</button>'
 function show(title,body,actions,focus=true) {
  notice.textContent=''
  stage.innerHTML='<h2 tabindex="-1">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div>'
  if(focus) {
   stage.firstChild.focus({preventScroll:true})
   if(stage.getBoundingClientRect().bottom>innerHeight-12 || lab.getBoundingClientRect().top<0)
    stage.scrollIntoView({block:stage.offsetHeight>innerHeight-60?'start':'center',behavior:'instant'})
  }
 }
 function paint(count) {
  marks.forEach((m,i)=>m.classList.toggle('done',i<count))
  lab.querySelector('#pointer').style.transform='translateX('+118*Math.max(0,count-1)+'px)'
 }
 function render(path,focus=true) {
  clearInterval(timer)
  current=path
  if(path==='start') checks.clear()
  try {
   if(valid(path)) sessionStorage.setItem(key,path)
   else if(path==='start') sessionStorage.removeItem(key)
  } catch {}
  lab.classList.toggle('result',!!plans[path])
  if(path==='start') {
   paint(0)
   show('Try three clicks','<p>Watch a practice run, then pick a permission setting for your printable Mac checklist.</p>',button('play','▶  Run simulation',true)+button('choose','Skip to permission choices'),focus)
  } else if(path==='play') {
   let count=0
   paint(0)
   show('Simulating clicks…','<p>One per second. Only the dots move. The Clicks target stays unchanged.</p>',button('start','Cancel'),focus)
   notice.textContent='0 of 3'
   timer=setInterval(()=>{
    paint(++count)
    notice.textContent=count+' of 3'
    if(count===3) render('choose',document.activeElement===stage.firstChild || stage.contains(document.activeElement))
   },1000)
  } else if(path==='choose') {
   const ran=marks[2].classList.contains('done')
   show(ran?'3 of 3 · Stopped':'Choose your setup','<p>Accessibility lets an app control your Mac. What would you like to do? This page can’t change access.</p>',button('allow','Try real clicks')+button('skip','Leave access off')+button('stuck','Already allowed')+button('revoke','Revoke access')+button('play',ran?'Replay simulation':'Run simulation'),focus)
  } else {
   const [title,...items]=plans[path]
   const saved=checks.get(path) || new Set()
   checks.set(path,saved)
   show(title,'<p class="planbrand">AFK Clicker · Mac · Preview 2</p><ol>'+items.map((x,i)=>'<li><label><input type="checkbox" '+(saved.has(i)?'checked':'')+'><span>'+x+'</span></label></li>').join('')+'</ol><p class="progress" role="status"></p>',
    button('print','Print or save PDF',true)+button('copy','Copy plan')+button('choose','Change choice')+
    (path==='allow'?'<a href="#test">Go to target ↓</a>':path==='stuck'?'<a href="../support.html">Support</a>':'')+
    '<a href="#download">Back to download ↑</a>'+button('start','Start over'),focus)
   const update=()=>{
    stage.querySelector('.progress').textContent=saved.size===items.length?'Checklist complete.':saved.size+' of '+items.length+' steps checked'
   }
   stage.querySelectorAll('input').forEach((box,i)=>box.onchange=()=>{
    if(box.checked) saved.add(i)
    else saved.delete(i)
    update()
   })
   update()
  }
 }
 lab.addEventListener('click',async event=>{
  const path=event.target.dataset.path
  if(!path) return
  if(path==='print') {window.print();return}
  if(path==='copy') {
   const choice=current
   const [title,...items]=plans[choice]
   try {
    await navigator.clipboard.writeText([title,...items.map((x,i)=>(i+1)+'. '+x),'AFK Clicker · https://afkclicker.com/mac/'].join('\n'))
    if(choice===current) notice.textContent='Checklist copied.'
   } catch {
    if(choice===current) notice.textContent='Copy unavailable. Select the steps above or use Print or save PDF.'
   }
   if(choice===current) notice.scrollIntoView({block:'nearest',behavior:'instant'})
   return
  }
  render(path)
 })
 let previous
 try {previous=sessionStorage.getItem(key)} catch {}
 render(valid(previous)?previous:'start',false)
})()
