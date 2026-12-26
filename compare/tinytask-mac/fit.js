(() => {
 const by=id=>document.getElementById(id)
 const labels=['Left click A','Left click B','Right click A','Type text','Drag an item','Record my actions','Use a .rec file']
 const reason=['','','','AFK Clicker can’t type text.','AFK Clicker can’t drag an item.','Recording requires a capture tool.','AFK Clicker cannot import a .rec file.']
 const presets=[[0,1,0],[0,3,1],[6]]
 const icons=['M5 3l14 10-7 1-4 6z','M5 3l14 10-7 1-4 6z','M5 3l14 10-7 1-4 6z','M5 5h14v3M12 5v14M9 19h6','M3 12h18m-4-4 4 4-4 4M7 8l-4 4 4 4','M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0','M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 17h5']
 const storage='mac-fit-v1'
 let steps=presets[0].slice(),delay=1000,undo=[],timer=null
 try{
  const x=JSON.parse(sessionStorage.getItem(storage))
  if(x&&Array.isArray(x.s)&&x.s.length<=5&&x.s.every(i=>Number.isInteger(i)&&i>=0&&i<labels.length)&&[500,1000,2000].includes(x.d)){
   steps=x.s;delay=x.d
  }
 }catch{}
 function stop(){
  clearTimeout(timer);timer=null
  by('playFlow').textContent='Preview one cycle'
  by('track').querySelectorAll('span').forEach(n=>n.classList.remove('on'))
 }
 function edit(s,d=delay,focus){
  undo.push([steps.slice(),delay]);if(undo.length>25)undo.shift()
  steps=s;delay=d;render(focus)
 }
 function render(focus){
  stop()
  try{sessionStorage.setItem(storage,JSON.stringify({s:steps,d:delay}))}catch{}
  const length=steps.length,bad=steps.filter(i=>i>2),file=steps.includes(6),ok=length>0&&!bad.length
  const seconds=delay/1000,span=(length-1)*seconds
  const title=!length?'Add a step':file?'Keep the original file':steps.includes(5)?'You need a recorder':bad.length?'A different tool fits':'Rebuild by hand'
  const message=!length?'Add your first example to see which tool fits.':file?'A new recorder may also use a different format. Confirm file support with the original publisher.':bad.length?'AFK Clicker can’t perform the flagged steps. Consider a Mac recorder if you want to replay the full task.':'Use one sequence in AFK Clicker for Mac. Each letter is a fixed target. The preview sends no clicks.'
  by('badge').textContent=!length?'Empty workflow':ok?'Click-only plan':bad.length+' of '+length+' steps flagged'
  by('verdict').textContent=title
  by('why').textContent=message
  by('jump').textContent=title+' ↓'
  by('notice').textContent=title+'. '+by('badge').textContent
  by('undo').disabled=!undo.length
  by('add').disabled=length>=5
  by('add').textContent=length>=5?'5-step limit':'＋ Add step'
  by('delay').value=String(delay)
  by('delay').disabled=!ok||length<2
  document.querySelectorAll('[data-set]').forEach((b,i)=>b.setAttribute('aria-pressed',String(steps.join()===presets[i].join()&&delay===1000)))
  by('steps').innerHTML=steps.map((x,i)=>'<div class="item '+(x>2?'flag':'')+'"><span class="num">'+(i+1)+'</span><div class="pick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[x]+'"/></svg><select id="step'+i+'" aria-label="Step '+(i+1)+'" '+(x>2?'aria-describedby="reason'+i+'"':'')+'>'+labels.map((label,j)=>'<option value="'+j+'" '+(x===j?'selected':'')+'>'+label+'</option>').join('')+'</select></div><button aria-label="Remove step '+(i+1)+'" data-remove="'+i+'">×</button>'+(x>2?'<p id="reason'+i+'">'+reason[x]+'</p>':'')+'</div>').join('')||'<p>Choose Add step to start again.</p>'
  by('steps').querySelectorAll('select').forEach((e,i)=>e.onchange=()=>edit(steps.map((x,j)=>i===j?Number(e.value):x),delay,'step'+i))
  by('steps').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>edit(steps.filter((x,j)=>j!==i),delay,length===1?'add':'step'+Math.min(i,length-2)))
  by('track').innerHTML=steps.map((x,i)=>'<span class="'+(x>2?'warn':'')+'"><strong>'+(x>2?'!':x===1?'B':'A')+'</strong>'+(x<3?'<small>'+(x===2?'Right':'Left')+'</small>':'')+'<small>'+(ok?i*seconds+' s':x>2?'Review':'Click')+'</small></span>').join('')
  by('playFlow').hidden=!ok
  by('feedback').textContent=ok?length+' click'+(length===1?'':'s')+' · '+span+' s from first to last · Stop after 1 cycle':!length?'No plan yet.':steps.map((x,i)=>x>2?'Step '+(i+1)+' · '+labels[x]:'').filter(Boolean).join(' / ')
  by('destination').innerHTML=ok?'<a href="'+by('setup').querySelector('a').href+'" target="_blank" rel="noopener">Mac ZIP and permissions ↗</a><a href="#setup">Use my plan ↓</a>':file?'<a href="https://www.tinytask.net/">Check TinyTask’s PC edition ↗</a>':length?'<a href="https://www.macrorecorder.com/">Explore Macro Recorder ↗</a>':''
  by('returnNote').hidden=!ok
  by('printPlan').disabled=!length
  by('paper').classList.toggle('planned',length>0)
  by('paper').innerHTML='<h2>TinyTask for Mac · '+title+'</h2><p>'+message+'</p><ol>'+steps.map((x,i)=>'<li>'+labels[x]+' — '+(reason[x]||(ok?'Single · Fixed position · '+(i===length-1?'final action, wait field 1 s':delay===500?'wait 0 s 500 ms':'wait '+seconds+' s 0 ms'):'manual click only'))+'</li>').join('')+'</ol><p>'+(ok?'Use macOS 13 or later. Get the signed preview from https://afkclicker.com/mac/ and check the ZIP at https://afkclicker.com/trust/#zip. Open the ZIP and move AFK Clicker to Applications. Choose Practice run for three independent simulated actions. Review Accessibility in the Mac guide before sending real clicks. The guide’s optional three-click test is separate from this plan.</p><p>Auto Click → Interval → Sequence. Use Add step or Remove step to keep '+length+' step(s). Use Pick location for each. The same letter means the same point. The final wait field is unused because the cycle stops on the last click. Stop → After cycles → Full cycles 1. Choose Countdown 3 seconds. Recheck every target before starting. Use harmless test targets only. The default emergency stop is Control + Shift + Option + X.':file?'Review https://www.tinytask.net/ before switching. No file conversion was performed.':'Check https://www.macrorecorder.com/ for Mac capture, supported actions, permissions and pricing. No recording was made.')+'</p><p>https://afkclicker.com/compare/tinytask-mac/ · December 26, 2026</p>'
  if(focus)by(focus).focus({preventScroll:false})
 }
 document.querySelectorAll('[data-set]').forEach((b,i)=>b.onclick=()=>edit(presets[i].slice(),1000))
 by('resetFlow').onclick=()=>{undo=[];steps=presets[0].slice();delay=1000;render();by('notice').textContent='Initial sample restored.'}
 by('add').onclick=()=>{if(steps.length<5)edit([...steps,0],delay,'step'+steps.length)}
 by('undo').onclick=()=>{if(undo.length){[steps,delay]=undo.pop();render(undo.length?'undo':'resetFlow')}}
 by('delay').onchange=e=>edit(steps.slice(),Number(e.target.value))
 by('printPlan').onclick=()=>{stop();render();window.print()}
 by('playFlow').onclick=()=>{
  if(timer!==null){stop();by('feedback').textContent='Stopped. Restart from step 1.';return}
  stop();let i=0
  function tick(){
   by('track').children[i].classList.add('on')
   by('feedback').textContent='Step '+(i+1)+' · '+labels[steps[i]]
   if(++i===steps.length){
    timer=null;by('feedback').textContent='Complete · '+i+' of '+i+' · Last step — '+labels[steps[i-1]]+' · Stopped after one cycle.'
    by('playFlow').textContent='Replay one cycle'
   }else{by('playFlow').textContent='Stop preview';timer=setTimeout(tick,delay)}
  }
  tick()
 }
 render();by('lab').hidden=false
})()
