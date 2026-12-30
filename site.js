const $ = s => document.querySelector(s)
const shot = $('#shot')
const descriptions = {
 ready:'Mac settings with one-second interval and three-second countdown',
 windows:'Auto Click controls on Windows',
 sequence:'Sequence editor with per-step locations and delays',
 awake:'Keep Awake timer and power options'
}
if($(".tabs"))$(".tabs").hidden=false
for(const button of document.querySelectorAll('[data-shot]')) button.onclick=()=>{
 for(const b of document.querySelectorAll('[data-shot]')) b.setAttribute('aria-pressed',b===button)
 shot.src=button.dataset.shot+'.png'
 shot.alt='AFK Clicker — '+descriptions[button.dataset.shot]
}
if($('#counter')){
 $('#counter').disabled=$('#reset').disabled=false
 let hits=0
 $('#counter').onclick=()=>$('#counter span').textContent=++hits
 $('#reset').onclick=()=>$('#counter span').textContent=hits=0
}
if($('#play')){
 const demo=$('.demo'), play=$('#play'), dots=demo.querySelectorAll('i'), message=demo.querySelector('span')
 demo.hidden=false
 let timer
 play.onclick=()=>{
  if(timer){clearInterval(timer);timer=null;message.textContent='Simulation stopped';play.textContent='▶ Try again';return}
  dots.forEach(dot=>dot.className='')
  let n=0
  play.textContent='■ Stop demo'
  function tick(){
   dots[n++].className='hit'
   message.textContent=n+' of 3 · simulation'
   if(n===3){
    clearInterval(timer);timer=null;play.textContent='▶ Replay'
    message.textContent='3 of 3 · simulation stopped'
   }
  }
  tick();timer=setInterval(tick,1000)
 }
}
if($('#zip')){
 const input=$('#zip'),result=$('#result')
 input.disabled=false;result.textContent='Waiting for a file.'
 input.onchange=async()=>{
  const next=$('#next-step')
  next.hidden=true
  const file=input.files[0]
  if(!file){result.textContent='Waiting for a file.';return}
  if(!file.size || file.size>2_000_000 || !/\.zip$/i.test(file.name)){
   result.textContent='Choose an original preview ZIP under 2 MB.';return
  }
  result.textContent='Checking on this device…'
  try{
   const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
   const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
   const match=$('[data-hash="'+hash+'"]')
   if(input.files[0]===file && match){
    next.href=match.closest('article').querySelector('a:last-child[href*="#setup"]').href
    next.textContent='Continue to '+match.dataset.name+' setup →'
    next.hidden=false
   }
   if(input.files[0]===file)result.textContent=match ? 'Matches the '+match.dataset.name+' preview ZIP. '+(match.dataset.name==='Windows'?'This build is unsigned.':'Check the system prompt before opening.') : 'No match. Don’t open this file. Check the release version and source.'
  }catch{
   if(input.files[0]===file)result.textContent='Unable to read this file. Compare it manually below.'
  }
 }
}
document.documentElement.classList.add('js-enabled')
function alignTest(){
 const box=$('#test')
 if(location.hash==='#counter' && box){
  const top=Math.max(0,$('#counter').getBoundingClientRect().bottom-box.getBoundingClientRect().top-innerHeight+24)
  window.scrollTo({top:box.getBoundingClientRect().top+scrollY-12+top,behavior:'instant'})
 }
}
window.addEventListener('load',()=>requestAnimationFrame(alignTest))
window.addEventListener('hashchange',alignTest)

// Only canonical production pages. Test tools, missing URLs and previews stay local.
;(() => {
 const canonical = document.querySelector('link[rel="canonical"]')?.href
 if (location.origin !== 'https://afkclicker.com' || !canonical ||
     !canonical.startsWith(location.origin + '/') ||
     navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
 // Insights also reads document.referrer. Skip detailed external referrers.
 if (document.referrer) {
  const ref = new URL(document.referrer)
  if (ref.origin !== location.origin && (ref.pathname !== '/' || ref.search || ref.hash)) return
 }

 window.va = window.va || function (...args) { (window.vaq = window.vaq || []).push(args) }
 window.va('beforeSend', event => ({ ...event, url: canonical }))
 const script = document.createElement('script')
 script.src = '/_vercel/insights/script.js'
 script.async = true
 document.head.append(script)

 function trackLink(event) {
  if (event.defaultPrevented || event.button !== (event.type === 'auxclick' ? 1 : 0)) return
  const link = event.target.closest?.('a[href]')
  if (!link || link.protocol !== 'https:') return
  const { hostname, pathname } = link
  if (hostname === 'github.com') {
   const zip = pathname.match(/^\/friendlicode\/taplark\/releases\/download\/[^/]+\/AFK-Clicker-(macOS|Windows)-[\w.-]+\.zip$/i)
   if (zip) window.va('event', { name: 'Download Click', data: { platform: zip[1] } })
  } else if (hostname === 'apps.microsoft.com' && /^\/(?:[\w-]+\/)?detail\/9NF32S7VC3TH\/?$/i.test(pathname)) {
   window.va('event', { name: 'Store Click', data: { platform: 'Windows', store: 'Microsoft Store' } })
  } else if (hostname === 'apps.apple.com' && /\/id6851342949\/?$/.test(pathname)) {
   window.va('event', { name: 'Store Click', data: { platform: 'macOS', store: 'Mac App Store' } })
  }
 }
 document.addEventListener('click', trackLink)
 document.addEventListener('auxclick', trackLink)
})()
