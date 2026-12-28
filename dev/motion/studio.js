'use strict'
const $=s=>document.querySelector(s), frame=$('#stage')
const curves={
 'Arrival':[.16,1,.3,1],'Lift':[.22,1,.36,1],'Media':[.23,1,.32,1],
 'Corner':[.2,.8,.2,1],'Ease':[.25,.1,.25,1],'Ease out':[0,0,.58,1],
 'Ease in':[.42,0,1,1],'Ease in-out':[.42,0,.58,1],'Linear':[0,0,1,1]
}
const curve=name=>'cubic-bezier('+curves[name].join(',')+')'
const defs={
 hold:['Character hold',300,120,500,[120,200,300],40],
 waveStep:['Character stagger',35,30,100],tick:['Digit interval',30,30,80,null,10],
 repeat:['Repeat on leave and blur',true,false],
 link:['Link color',340,300,800],dim:['Sibling dimming',550,400,900],dimDelay:['Dimming delay',0,0,300],
 navCurve:['Link easing','Arrival','Arrival'],
 lift:['Card lift',140,240,600],liftCurve:['Lift easing','Lift','Lift'],edge:['Border and fill',120,160,500],
 glowCurve:['Shadow easing','Ease','Lift'],entry:['Card entrance',250,300,800],
 dissolve:['Image dissolve',450,450,1200,[300,450,600]],imageCurve:['Photo easing','Arrival','Arrival'],
 imageDelay:['Photo delay',0,0,300],arrows:['Arrows and dots',300,300,650],
 peers:['Sibling dimming',400,300,800],peerDelay:['Dimming delay',50,0,250],peerCurve:['Peer easing','Ease in-out','Ease'],
 frame:['Partner frame',450,400,850],frameCurve:['Frame easing','Media','Media'],caption:['Caption',300,300,800],
 words:['Title reveal',800,800,1500],wordStep:['Word stagger',80,80,200],wordDelay:['Title delay',0,0,500],wordCurve:['Title easing','Arrival','Arrival'],
 travel:['Carousel travel',1400,760,1900,[760,1000,1400],150],trackCurve:['Track easing','Arrival','Arrival'],travelDelay:['Slide delay',0,0,350],
 manual:['Manual dissolve',800,450,1500,[450,600,800]],footerCurve:['Image easing','Ease','Arrival'],yearDelay:['Selection delay',0,0,400],
 unfold:['Open rows',440,440,950],fold:['Close rows',240,240,800],rowDelay:['Open delay',60,60,300],
 rowStep:['Opening stagger',50,50,150],reverse:['Closing stagger',20,20,120],menuCurve:['Menu easing','Arrival','Arrival'],
 enter:['Story opening',500,500,1100],storyCurve:['Opening easing','Arrival','Arrival'],scrim:['Backdrop',300,300,800],
 exit:['Story closing',0,300,600,[0,250,300,350]],exitCurve:['Closing easing','Ease in','Ease in'],
 copyDelay:['First line delay',200,200,600],copyStep:['Text stagger',100,100,300],invite:['Invitation',800,600,1300],inviteAt:['Invitation delay',800,650,1300],
 bounceAt:['Arrow cue delay',900,1100,1800],bar:['Reading bar',300,0,600],
 zoom:['Media opening',400,400,1000],mediaCurve:['Opening easing','Arrival','Arrival'],mediaScrim:['Backdrop',300,300,700],
 mediaDelay:['Scale delay',0,0,350],mediaExit:['Media closing',0,250,600,[0,250,300,350]],mediaOutCurve:['Closing easing','Ease in','Ease in'],turn:['Close icon',300,300,750]
}
const fixtures='Local preview photos replace unavailable images.'
const scenes={
 nav:['Navigation','Navigation & binary wave','Move across the links or focus them with Tab. Leave a settled label to compare the second wave.','Focus Projects','hold waveStep tick repeat link dim dimDelay navCurve','Links stay inside this preview.'],
 projects:['Projects','Cards & gallery','Hover a tile. Use arrows or dots to change the photo, then click the image to read the story.','Next photo','lift liftCurve edge glowCurve entry dissolve imageCurve imageDelay arrows',fixtures],
 partners:['Collaboration','Partner reveal','Hover MTEC for its frame, caption and corner. Replay the title to compare the word sequence.','Replay title','peers peerDelay peerCurve frame frameCurve caption words wordStep wordDelay wordCurve','Tape drift and wheel behavior are unchanged.'],
 press:['Press','Press carousel','Use both arrows, including the wrap from the first to last slide. Click a clip to inspect the video overlay.','Next slide','travel trackCurve travelDelay lift liftCurve mediaExit mediaOutCurve zoom mediaCurve','Local stills and a sample video stand in for Vimeo.'],
 footer:['Footer','Manual image change','Select different years. The automatic sequence retains its original four-second interval and 800 ms fade.','Next year','manual footerCurve yearDelay','Only the 2018 image is original to its year. Other images are stand-ins.'],
 mobile:['Mobile menu','Mobile disclosure','Toggle Menu and Close, or press Escape. Try reversing midway through the opening.','Toggle menu','unfold fold rowDelay rowStep reverse menuCurve','The visibility cutoff follows the final row.'],
 story:['Story','Story dialog','Close with the X, Escape or backdrop. Click the card to reopen. Restart to replay the text sequence.','Open / close','exit exitCurve enter storyCurve scrim copyDelay copyStep invite inviteAt bounceAt bar','Closing motion is experimental. Set 0 ms for instant dismissal.'],
 media:['Fullscreen','Fullscreen photograph','Click the story photograph to enlarge it. Zoom, pan or change images. Escape returns to the story.','Toggle photo','mediaExit mediaOutCurve zoom mediaCurve mediaScrim mediaDelay turn','The close frame stays fixed. The same timing controls apply to Press video.']
}
const preset=i=>Object.fromEntries(Object.entries(defs).map(([k,d])=>[k,d[i]]))
const orig=preset(1),proposed=preset(2)
// Owner selection relative to the 7C.2 proposal. PREFERRED.json stores the full submission.
const preferred={...proposed,hold:200,repeat:true,peers:400,travel:1400,manual:800}
const presets={original:orig,proposal:proposed,preferred}
let scene='nav',chosen='preferred',params={...preferred},mix=null,ready=false,activeCurve
const keys=()=>scenes[scene][4].split(' ')
const resolved=()=>Object.fromEntries(Object.entries(params).map(([key,v])=>[key,typeof v==='string'?curve(v):v]))
function drawChart(){
 const k=activeCurve
 $('#which').textContent=defs[k][0]
 $('#key').replaceChildren()
 ;[orig,proposed,params].forEach((set,i)=>{
  const [a,b,c,d]=curves[set[k]]
  $('#curve'+(i+1)).setAttribute('d','M4 97C'+[4+288*a,97-92*b,4+288*c,97-92*d,292,5].join(' '))
  const line=document.createElement('div')
  line.textContent=['Original','Proposed','Selected'][i]+' · '+set[k]+' ('+[a,b,c,d].join(', ')+')'
  $('#key').append(line)
 })
}
function update(restart=false){
 for(const el of document.querySelectorAll('#presets button'))el.setAttribute('aria-pressed',el.id===chosen)
 $('#custom').disabled=!mix
 $('#status').textContent={original:'Live A',proposal:'Live B',preferred:'Saved',custom:'Edited'}[chosen]
 for(const el of document.querySelectorAll('[data-quick]'))el.setAttribute('aria-pressed',params[el.dataset.quick]===Number(el.value))
 drawChart()
 if(ready)frame.contentWindow.show(scene,resolved(),restart)
}
function change(k,v){
 params[k]=v;mix={...params};chosen='custom'
 if(typeof v==='string')activeCurve=k
 update()
}
function controls(){
 const wrap=$('#params');wrap.replaceChildren()
 activeCurve=keys().find(k=>typeof params[k]==='string')
 for(const k of keys()){
  const [label,,,max,quick,min=0]=defs[k], box=document.createElement('div')
  box.className='field'
  const head=document.createElement('div');head.className='row'
  const text=document.createElement('label');text.htmlFor=k;text.textContent=label;head.append(text);box.append(head)
  const v=params[k]
  if(typeof v==='string'){
   const sel=document.createElement('select');sel.id=k
   for(const name of Object.keys(curves))sel.add(new Option(name,name))
   sel.value=v;sel.onchange=()=>change(k,sel.value);sel.onfocus=()=>{activeCurve=k;drawChart()}
   head.append(sel)
  }else if(typeof v==='boolean'){
   const input=document.createElement('input');input.type='checkbox';input.id=k;input.checked=v
   input.onchange=()=>change(k,input.checked);head.append(input)
  }else{
   const unit=document.createElement('span');unit.className='unit'
   const n=document.createElement('input'),r=document.createElement('input')
   n.type='number';r.type='range';r.id=k;n.setAttribute('aria-label',label+' in milliseconds')
   for(const e of [n,r]){e.min=min;e.max=max;e.step=1;e.value=v}
   function move(x){if(!Number.isFinite(x))x=params[k];n.value=r.value=Math.round(Math.max(min,Math.min(max,x)));change(k,Number(n.value))}
   r.oninput=()=>move(r.valueAsNumber);n.onchange=()=>move(n.valueAsNumber)
   n.onkeydown=e=>{if(e.key==='Enter')n.blur()}
   unit.append(n,' ms');head.append(unit);box.append(r)
   if(quick){
    const row=document.createElement('div');row.className='quick'
    for(const val of quick){
     const b=document.createElement('button');b.value=val;b.dataset.quick=k;b.textContent=val?val+' ms':'Instant'
     b.onclick=()=>move(val);row.append(b)
    }
    box.append(row)
   }
  }
  wrap.append(box)
 }
}
function resize(){
 const {clientWidth:w,clientHeight:h}=$('#space')
 const phone=scene==='mobile'
 const W=phone?390:(scene==='nav'?1280:Math.min(1440,Math.max(1080,w)))
 const H=phone?844:Math.min(1050,Math.max(760,Math.round(h*W/Math.max(1,w))))
 const scale=Math.min(1,w/W,h/H)
 Object.assign($('#mount').style,{width:W*scale+'px',height:H*scale+'px'})
 Object.assign(frame.style,{width:W+'px',height:H+'px',transform:'scale('+scale+')'})
 $('#size').textContent=W+' × '+H+' · '+Math.round(100*scale)+'%'
}
function select(id){
 scene=id
 const [name,title,guide,action,,note]=scenes[id]
 document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===id))
 $('h1').textContent=title;$('#guide').textContent=guide;$('#action').textContent=action;$('#note').textContent=note
 $('#number').textContent='0'+(Object.keys(scenes).indexOf(id)+1)+' / 08'
 controls();$('.settings').scrollTop=0;resize();update()
}
for(const [id,[name]] of Object.entries(scenes)){
 const tab=document.createElement('button');tab.textContent=name;tab.dataset.id=id;tab.onclick=()=>select(id);$('nav').append(tab)
}
for(const el of document.querySelectorAll('#presets button'))el.onclick=()=>{
 chosen=el.id;params={...(chosen==='custom'?mix:presets[chosen])}
 controls();update()
}
$('#reset').onclick=()=>{mix=null;chosen='original';params={...orig};controls();update(true)}
$('#replay').onclick=()=>update(true)
$('#action').onclick=()=>{if(ready)frame.contentWindow.action()}
$('#copy').onclick=async()=>{
 const data=JSON.stringify({stage:'7C.2',preset:chosen==='preferred'?'custom':chosen,units:'ms',parameters:resolved()},null,2)
 $('textarea').value=data
 try{await navigator.clipboard.writeText(data);$('#feedback').textContent='Copied to clipboard.'}
 catch{$('#feedback').textContent='Select the text and copy with Ctrl+C or Command+C.'}
 $('dialog').showModal();$('textarea').select()
}
const mq=matchMedia('(prefers-reduced-motion: reduce)')
function motion(){ $('#reduced').hidden=!mq.matches }
mq.addEventListener('change',motion);motion()
window.readyStage=()=>{ready=true;update()}
new ResizeObserver(resize).observe($('#space'))
select(scene)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&ready&&!$('dialog').open){
  const w=frame.contentWindow
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))
 }
})
if(location.protocol==='file:'){
 $('#guide').textContent='Start node serve.cjs in this folder and open localhost on port 4722. The comparison needs a shared local origin.'
}else if(window.motionStage)frame.srcdoc=window.motionStage
else frame.src='stage.html'
