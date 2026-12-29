(() => {
 const el = id => document.getElementById(id)
 const key = 'afk.windows.preview2.check'
 const screens = {
  system: ['Which Windows PC?', 'Open Settings → System → About. Check Windows specifications and System type. Look for a 64-bit OS and an x64-based processor.', [
   ['Windows 11 · x64','policy'],['Windows 10 22H2 · x64','policy'],['Arm, 32-bit or another version','other'],['I’m not sure','unknown']
  ]],
  policy: ['Can you use unsigned apps?', 'The Windows ZIP has no verified publisher. A matching ZIP checksum only confirms the bytes.',[
   ['Allowed, no warnings','runtime'],['Blocked or a signature is required','blocked'],['I need to check','blocked']
  ]],
  runtime: ['Is WebView2 available?', 'The Microsoft Edge WebView2 Runtime displays the app. Having the Edge browser or a loader DLL alone doesn’t confirm the runtime.',[
   ['Runtime confirmed','folder'],['Missing or unsure','missing']
  ]],
  folder: ['Fix this sample folder', 'Imagine you copied the EXE out of a matching ZIP. The loader is missing. Which step restores the complete folder?',[
   ['Open just the EXE','retry'],['Extract All from the original ZIP','ready'],['Install the runtime again','retry']
  ]],
  other: ['Wait for a matching build','Preview 2 targets Windows 11 or Windows 10 22H2 with a 64-bit OS and x64 processor. There is no dedicated Arm64 or 32-bit package. Leave this ZIP unopened.'],
  unknown: ['Check both lines on your PC','In Settings → System → About, read the version under Windows specifications and the OS and processor under System type. If either is unclear, pause here and ask the device owner.'],
  blocked: ['Leave the app closed','Keep Windows protections on. Don’t run as administrator or dismiss a warning to proceed. Ask your administrator which apps your device policy allows.'],
  missing: ['Check with Microsoft first','Confirm the Microsoft Edge WebView2 Runtime with your administrator. If it’s missing and installation is allowed, use Microsoft’s WebView2 Runtime download. Look for the Runtime section. Come back once confirmed.'],
  retry: ['The loader is still missing','The EXE needs WebView2Loader.dll beside it. The runtime is a separate requirement. Don’t open a lone EXE. Use Extract All on a matching Windows ZIP. Never download an individual DLL. Stop if blocked or files are still missing.'],
  ready: ['Sample folder solved','Extract All keeps the loader beside the EXE. Verify your real ZIP separately. If files are still missing, the check fails or Windows warns you, stop.']
 }
 const sample = ok => '<div class="folder"><strong>AFK-Clicker-Windows-x64</strong><span>AFKClicker.exe</span><span class="'+(ok?'':'absent')+'">WebView2Loader.dll '+(ok?'':'· missing')+'</span>'+(ok?'<span>Readme.txt</span><span>Notices.txt</span>':'')+'</div>'
 const options = () => screens[current][2] || []
 let current='system', history=[]
 function select(i) {
  const choice=options()[i]
  history.push([current,choice[0]])
  current=choice[1]
 }
 try {
  const saved=JSON.parse(sessionStorage.getItem(key))
  if (Array.isArray(saved) && saved.length<=4) for(const i of saved){
   if(!Number.isInteger(i)||!options()[i])break
   select(i)
  }
 } catch {}
 const goBack = () => {current=history.pop()[0];render(true)}
 function render(move) {
  try {sessionStorage.setItem(key,JSON.stringify(history.map(([k,text])=>screens[k][2].findIndex(c=>c[0]===text))))} catch {}
  const [title,desc]=screens[current]
  const ready=current==='ready', retry=current==='retry', end=!options().length
  const step=Math.min(4,history.length+(end?0:1))
  el('step').textContent='PC setup · '+step+' of 4'
  Array.from(el('meter').children).forEach((v,i)=>v.classList.toggle('filled',i<step))
  el('again').hidden=el('back').hidden=!history.length
  el('print').hidden=!end
  el('fast').textContent=history.length&&!ready?'Setup ↑':'Download ↓'
  el('fast').href=history.length&&!ready?'#setup':'#package'
  el('offer').hidden=history.length>0&&!ready
  if(el('store'))el('store').hidden=el('offer').hidden
  el('hold').hidden=!el('offer').hidden
  const panel=el('panel')
  panel.innerHTML='<h2 tabindex="-1" id="question">'+title+'</h2><p>'+desc+'</p>'
  if(current==='system')panel.insertAdjacentHTML('beforeend','<a class="follow" href="#guide">ZIP already verified? Extract and practice ↓</a>')
  if(current==='folder'||ready||retry)panel.insertAdjacentHTML('beforeend',sample(ready))
  if(current==='missing')panel.insertAdjacentHTML('beforeend','<a class="primary" href="https://developer.microsoft.com/en-us/microsoft-edge/webview2/">Microsoft WebView2 ↗</a>')
  if(ready)panel.insertAdjacentHTML('beforeend','<a class="primary" href="#package">Get the unsigned ZIP ↓</a><a class="follow" href="#guide">Already verified? Extract and practice</a>')
  if(retry)panel.insertAdjacentHTML('beforeend','<p class="paper">Verify the original ZIP at https://afkclicker.com/trust/#zip. Keep Windows protections on. The missing file is shown as an example.</p>')
  if(retry)panel.insertAdjacentHTML('beforeend','<button class="primary" id="retry">Try the folder again</button>')
  if(retry)el('retry').onclick=goBack
  options().forEach(([label],i)=>{
   const b=document.createElement('button')
   b.className='answer';b.textContent=label
   b.onclick=()=>{select(i);render(true)}
   panel.append(b)
  })
  document.body.classList.toggle('has-plan',end)
  if(end){
   const paper='<div class="paper"><p>AFK Clicker · Windows ZIP preview 2 · Unsigned, no verified publisher. Client testing pending.</p><p>Your setup answers · '+history.filter(([k])=>k!=='folder').map(([k,label])=>label).join(' • ')+'</p><p>Setup guide · https://afkclicker.com/windows/#setup</p></div>'
   panel.insertAdjacentHTML('afterbegin',paper)
   if(ready)panel.insertAdjacentHTML('beforeend','<div class="paper"><p>Only if allowed, get the x64 ZIP at https://afkclicker.com/windows/ and compare it at https://afkclicker.com/trust/#zip. If it matches the Windows preview, use Extract All. Keep the four files together. Open AFKClicker.exe as a standard user only if allowed. Leave protections on.</p><p>Choose Practice run for three simulated actions. Confirm the emergency stop in Settings (default Ctrl + Shift + Alt + X). For an optional real test reset Clicks at https://afkclicker.com/windows/#counter. Choose Current cursor, Left, Single, 1 second, Countdown 3 seconds and After actions 3. Start and point at Clicks before the countdown ends. Expect 3. If it goes over, stop immediately. Recheck limits and target before retrying.</p></div>')
   if(current==='missing')panel.insertAdjacentHTML('beforeend','<p class="paper">https://developer.microsoft.com/en-us/microsoft-edge/webview2/</p>')
  }
  if(move){el('question').focus({preventScroll:true});el('setup').scrollIntoView({block:'start'})}
 }
 el('back').onclick=goBack
 el('again').onclick=()=>{current='system';history=[];render(true)}
 el('print').onclick=()=>window.print()
 render(false)
 el('workshop').hidden=false
 el('plain').hidden=true
})()
