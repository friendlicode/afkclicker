(()=>{
const el=id=>document.getElementById(id)
const options=[
 [['Store product ID','9N621DM2LVHQ','XPFM2K6GPV72CR','Another ID'],['Listing title','OP Auto Clicker - Auto Tap','OP Auto Clicker','Another title'],['Publisher and website','Both match','One or both differ']],
 [['Download path','OP site → SourceForge','Other or unclear source'],['Digital signature','Valid, signer confirmed','Unsigned or unknown','Invalid or wrong signer'],['SHA-256 against trusted build','Exact match','Different hash','No trusted reference']]
]
let type=0,fields=[[0,0,0],[0,0,0]],warning=0,undo=[]
const active=()=>fields[type]
function remember(){
 undo.push(JSON.stringify({type,fields,warning}))
 if(undo.length>24)undo.shift()
}
function verdict(type,[a,b,c],warning){
 if(warning===2)return ['Stop here','Keep protections on. Don’t open this copy or switch download routes to get around a restriction.',2]
 if(!type){
  if(a===3||b===3||c===2||(a&&b&&a!==b))return ['Check the listing again','The details don’t line up with the two listings we saw. Leave it unopened and revisit the links below.',2]
 }else{
  if(c===2)return ['The files differ','Don’t open this file. Recheck the version and reference source. A mismatch alone doesn’t explain the difference.',2]
  if(b===3||a===2)return ['Leave it unopened','The origin or signer is uncertain. Confirm the exact release with its publisher before going further.',2]
  if(b===2)return ['Publisher unverified','A matching filename or hash can’t identify an unsigned publisher. Leave the file closed.',1]
  if(c===3)return ['No reference to compare','You can’t establish a byte match without a trusted reference for the same build. Leave the file closed.',1]
 }
 if(!a||!b||!c||!warning)return ['More details needed','Start with the source. If you can’t verify a detail, keep the download closed and check the references below.',1]
 return type?['Checks agree','The source, signer and hash agree based on these answers. That doesn’t rule out harmful behavior. Follow your device policy. ',0]:['Listing details agree','These details match the listing linked from OP’s '+(a===1?'homepage':'Downloads page')+'. If OP suits you and is permitted, you can stay with it.',0]
}
function draw(){
 const [title,why,level]=verdict(type,active(),warning)
 const values=active()
 el('verdict').textContent=title
 el('reason').textContent=why
 el('decision').dataset.level=level
 el('progress').textContent=[...values,warning].filter(Boolean).length+' of 4 answered'
 el('evidence').replaceChildren()
 for(let k=0;k<4;k++){
  const s=el(k===3?'warning':'f'+k),line=document.createElement('li')
  line.textContent=(k===3?'Warning':options[type][k][0])+' · '+s.selectedOptions[0].textContent
  el('evidence').append(line)
 }
 el('compare').hidden=level===2
 el('switch').hidden=level!==0
 el('undo').disabled=!undo.length
}
function render(){
 el('store').setAttribute('aria-pressed',type===0)
 el('file').setAttribute('aria-pressed',type===1)
 el('tip').textContent=type?'Check for the orphamielautoclicker project and confirm the expected signer independently.':'Look for Auto Clicker and www.opautoclicker.com in the listing. Compare the title and ID below.'
 el('fields').replaceChildren()
 options[type].forEach(([name,...list],k)=>{
  const label=document.createElement('label'),s=document.createElement('select')
  s.id='f'+k
  for(const text of ['Not sure',...list])s.add(new Option(text))
  s.selectedIndex=active()[k]
  s.onchange=()=>{remember();active()[k]=s.selectedIndex;draw()}
  label.append(name,s);el('fields').append(label)
 })
 el('warning').selectedIndex=warning
 draw()
}
el('warning').onchange=e=>{remember();warning=e.target.selectedIndex;draw()}
for(const [id,n] of [['store',0],['file',1]])el(id).onclick=()=>{if(type!==n){remember();type=n;render()}}
el('clear').onclick=()=>{remember();type=0;fields=[[0,0,0],[0,0,0]];warning=0;render()}
el('undo').onclick=()=>{
 const prev=JSON.parse(undo.pop())
 type=prev.type;fields=prev.fields;warning=prev.warning;render()
 showResult()
}
function showResult(){
 el('decision').focus({preventScroll:true})
 el('decision').scrollIntoView({block:'start'})
}
for(const [id,n,vals,w,scenario] of [
 ['good',0,[1,1,1],1,'The homepage opens 9N621DM2LVHQ, titled OP Auto Clicker - Auto Tap. The publisher is Auto Clicker, the website is www.opautoclicker.com and no warning appears.'],
 ['bad',1,[1,1,2],1,'Imagine you confirmed the SourceForge project and signer. The hash differs from a trusted copy of the same build. Windows shows no warning.'],
 ['blocked',0,[2,2,1],2,'The Downloads link opens XPFM2K6GPV72CR, titled OP Auto Clicker. The publisher and website match, but Windows blocks it.']
])el(id).onclick=()=>{
 const [title,why]=verdict(n,vals,w)
 el('exampleTitle').textContent=title
 el('scenario').textContent=scenario
 el('explain').textContent=why
 el('alert').hidden=el('decision').dataset.level!=='2'
 el('sample').showModal()
}
el('return').onclick=()=>{el('sample').close();showResult()}
el('paper').onclick=()=>{
 const s=el('sheet')
 s.replaceChildren()
 const add=(tag,t)=>{const node=document.createElement(tag);node.textContent=t;s.append(node)}
 add('h2','OP Auto Clicker · '+(type?'Windows file':'Microsoft Store'))
 add('p','AFK Clicker comparison · December 29, 2026 · Based on your selections only.')
 for(const li of el('evidence').children)add('p',li.textContent)
 add('h3',el('verdict').textContent);add('p',el('reason').textContent)
 add('h3','Check before opening')
 add('p',type?'Confirm the SourceForge project orphamielautoclicker from OP’s own site. Check the signer against a trusted source for this release and compare the exact build’s SHA-256. No OP file was scanned.':'Homepage → 9N621DM2LVHQ · OP Auto Clicker - Auto Tap. Downloads → XPFM2K6GPV72CR · OP Auto Clicker. Both listings name Auto Clicker with www.opautoclicker.com.')
 add('p','Leave uncertain files closed. Stop at any warning or restriction. No result guarantees safety. See www.opautoclicker.com and www.opautoclicker.com/downloads.html.')
 document.body.classList.add('printCheck');window.print()
}
window.addEventListener('afterprint',()=>document.body.classList.remove('printCheck'))
document.querySelector('nav .get').href='#check'
render();el('check').hidden=false
el('examples').hidden=typeof el('sample').showModal!=='function'
})()
