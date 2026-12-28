(()=>{
const get=id=>document.getElementById(id)
const cases=[
 ['window','A saved point is over the test button.','The window closes before the next click.','The target window changed or closed.','Reopen and check the target','Keep the old position','The old spot may now point to something else.','This example uses Fixed position. Current cursor follows the pointer and can click another window. Stop before moving away. Restore the intended window. Check the control underneath each saved point and pick it again before restarting. Even the same window can change its contents.',0],
 ['screen','The point belongs to the original display layout.','A monitor is disconnected during the session.','Display setup changed. Review locations before restarting.','Reuse the original layout','Pick the positions again','Old positions can land on the wrong control.','With the session stopped, finish arranging your displays. Pick each saved position again in the new layout and verify the target before starting.',1],
 ['corner','A session is running with corner stop on.','The pointer reaches a screen corner.','Safety corner reached','Move away and check the target','Change the interval','Timing did not trigger this stop.','Leave corner stop enabled. Move away from the corner, review the target and start a new bounded test only if intended.',0],
 ['held','The example is ready to send a click.','A mouse button stays held as the next action comes due.','Release mouse buttons and modifier keys, then restart.','Wait for automatic retry','Release the held controls','The session ended. Waiting alone will not resume it.','Release all mouse buttons and modifier keys. Check that none are stuck. If a control remains held, stop here and check your input device before retrying.',1],
 ['practice','Practice run begins in Auto Click.','Three simulated actions finish. The real counter stays at zero.','Practice only. No mouse events are sent.','Reinstall AFK Clicker','Check the mode first','Practice deliberately sends no input.','A zero counter during Practice run is expected. For a real test, switch to the regular Start control and set the stop limit first. Mac users need Accessibility access for real clicks.',1],
 ['blocked','A protected app does not accept automated input.','The example system refuses to send the click.','The system could not send the click. Check access and target.','Stop and respect the restriction','Try a faster interval','Faster clicks will not resolve an access restriction.','Stop using automation on a protected or restricted target. Keep system safeguards on. This message alone does not establish a policy block. Ask the app owner what is allowed if you are unsure.',0]
]
let i=0,step=0,done=false,timer
const stop=()=>{clearInterval(timer);get('count').textContent='';get('rehearse').textContent='Start rehearsal'}
const title=()=>get('case').options[i].text
const checks=[
 'Check the location mode. A fixed point is tied to the window there at the start of the run. Current cursor can move to a different window.',
 'Saved locations depend on the display layout. Even the same desk can have a different layout after docking.',
 'Corner stop can end a session before the first click, including during a countdown.',
 'A held mouse button or modifier can change the meaning of the next click.',
 'Practice run simulates three actions. It is useful even before granting Mac click access.',
 'A blocked target is a reason to stop. Do not change security settings or try to bypass its restrictions.'
]
function render(){
 stop()
 const c=cases[i]
 get('case').selectedIndex=i
 get('step').textContent=(step+1)+' / 3'
 get('scene').className=step?c[0]:''
 get('badge').textContent=step?['Window closed','Display changed','Corner reached','Button held','Practice only','Input refused'][i]:'Ready'
 get('story').textContent=step===2?c[3]:c[step+1]
 get('note').textContent=step===2?'Example message from AFK Clicker':step===1?c[2]:'Step through the example to find the stop reason. Then choose what to do next.'
 get('backStep').disabled=step===0
 get('forward').textContent=step===0?'Show what changed →':step===1?'See result →':'Review result →'
 get('clue').hidden=step===2
 get('explain').textContent=checks[i]
 get('advice').textContent=done?'Your next step':step===2?'What would you do?':'What to do'
 get('advice').setAttribute('aria-describedby',done?'why':step===2?'message':'note')
 get('answers').hidden=step!==2||done
 get('plan').hidden=!done
 get('message').textContent='“'+c[3]+'”'
 get('one').textContent=c[4];get('two').textContent=c[5]
 get('feedback').textContent=''
 get('again').hidden=step!==2
 get('trial').hidden=get('goTest').hidden=i===5
 get('setupLink').hidden=get('permitted').hidden=get('platform').hidden=i===5
 get('help').hidden=i!==5
 get('result').textContent=c[4+c[8]]
 get('why').textContent=c[7]
}
function jump(id){
 const el=get(id);el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
}
function reset(n){i=n;step=0;done=false;render()}
get('case').onchange=e=>reset(e.target.selectedIndex)
get('startOver').onclick=()=>{reset(0);jump('case')}
get('again').onclick=()=>{reset(i);jump('case')}
get('backStep').onclick=()=>{step--;done=false;render();if(!step)get('forward').focus()}
get('forward').onclick=()=>{
 if(step<2){step++;render()}
 if(step===2)jump('advice')
}
function answer(n){
 const c=cases[i]
 if(n!==c[8]){get('feedback').textContent=c[6]+' Try the other response.';return}
 done=true;render()
 get('note').textContent='Your plan · '+title()
 jump('advice')
}
get('one').onclick=()=>answer(0)
get('two').onclick=()=>answer(1)
get('rehearse').onclick=()=>{
 if(get('rehearse').textContent==='Stop rehearsal'){stop();get('count').textContent='Stopped. Try again when ready.';return}
 let n=0
 get('count').textContent='0 of 3'
 get('rehearse').textContent='Stop rehearsal'
 timer=setInterval(()=>{
  n++
  get('count').textContent=n+' of 3'
  if(n===3){stop();get('count').textContent='3 of 3 · Limit reached. Simulation only.'}
 },800)
}
window.addEventListener('afterprint',()=>document.body.classList.remove('planOnly'))
get('printPlan').onclick=()=>{
 document.body.classList.add('planOnly')
 const s=get('sheet'),c=cases[i]
 s.replaceChildren()
 const add=(tag,t)=>{const v=document.createElement(tag);v.textContent=t;s.append(v)}
 add('h2','AFK Clicker · '+title())
 add('p',get('stop').textContent)
 add('h3','Example message')
 add('p',c[3]);add('h3',c[4+c[8]]);add('p',c[7])
 if(i!==5){add('h3','Separate desktop test');add('p',get('test-three').nextElementSibling.textContent);add('p','afkclicker.com/#counter · Never test on a sensitive or restricted control.')}
 add('p','More help at afkclicker.com/support.html')
 window.print()
}
render();get('lab').hidden=false
})()
