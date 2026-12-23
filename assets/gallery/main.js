const q=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const shapes={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M19 5l-1.4 1.4"/>',moon:'<path d="M21 13A9 9 0 0 1 11 3a8 8 0 0 0 10 10Z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',play:'<path fill="currentColor" stroke="none" d="M6 4.8Q6 2 8.5 3.5L20 10.6Q22 12 20 13.4L8.5 20.5Q6 22 6 19Z"/>',pause:'<path stroke-width="5" d="M8 6v12m8-12v12"/>',reset:'<path d="M4 5v6h6M4.4 10a8 8 0 1 1 1.2 6" stroke-width="2.3"/>',expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',close:'<path d="M5 5l14 14M5 19L19 5"/>',power:'<path d="M12 2v9m-5-6a9 9 0 1 0 10 0"/>',up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m4 12 5 5L20 6"/>',plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>'}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>'}
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 q('#theme').setAttribute('aria-checked',dark)
 try{localStorage.setItem('leng-night',dark)}catch{}
}
try{theme(localStorage.getItem('leng-night')==='true')}catch{}
q('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'))
function choose(group,fn){
 const buttons=all('button',group)
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(c=>c.setAttribute('aria-pressed',b===c));fn(i,b)})
}
choose(q('.swatches'),(_,b)=>q('.machine').dataset.finish=b.getAttribute('aria-label').toLowerCase())
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),pad=x=>String(x).padStart(2,'0')
function rotateInput(el,fn){
 let last=0, value=0
 const pos=e=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*180/Math.PI}
 el.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId)
  last=pos(e);value=+el.value
 }
 el.onpointermove=e=>{
  if(!el.hasPointerCapture(e.pointerId))return
  const a=pos(e),diff=(a-last+540)%360-180
  last=a;value=clamp(value+diff*(el.max-el.min)/280,+el.min,+el.max)
  if(+el.value!==Math.round(value)){el.value=Math.round(value);fn(+el.value)}
 }
 el.oninput=()=>fn(+el.value)
 fn(+el.value)
}
const fonts=['0e11111111110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e']
const screen=q('#digits'),startButton=q('#start')
let duration=25,left=1500,end=0,loop
function timerDisplay(){
 const remaining=pad(Math.floor(left/60))+':'+pad(left%60)
 let svg=''
 Array.from(remaining).forEach((digit,i)=>{
  const colon=digit===':'
  for(let y=0;y<7;y++)for(let x=0;x<(colon?1:5);x++){
   const lit=colon?y===2||y===4:parseInt(fonts[digit].slice(y*2,y*2+2),16)&(16>>x)
   svg+='<circle cx="'+([7,91,168,196,280][i]+x*13.2)+'" cy="'+(8+y*13.8)+'" r="5.38" fill="'+(lit?colon?'#ff6028':'#faf9ef':'#ffffff0b')+'"/>'
  }
 })
 screen.innerHTML=svg;screen.setAttribute('aria-label',remaining+' remaining')
 q('#run').textContent=end?'RUNNING':!left?'DONE':left===duration*60?'READY':'PAUSED'
 q('.tickbar').style.setProperty('--progress',left/(duration*60)*100+'%')
 startButton.innerHTML=icon(end?'pause':'play')
 startButton.setAttribute('aria-label',end?'Pause timer':'Start timer')
}
function stopTimer(){clearInterval(loop);end=0}
function tick(){
 const next=Math.max(0,Math.ceil((end-Date.now())/1000))
 if(!next)stopTimer()
 if(next!==left){left=next;timerDisplay()}
}
startButton.onclick=()=>{
 if(end){tick();stopTimer()}
 else{if(!left)left=duration*60;end=Date.now()+left*1000;loop=setInterval(tick,160)}
 timerDisplay()
}
q('#reset').onclick=()=>{stopTimer();left=duration*60;timerDisplay()}
rotateInput(q('.adjust input'),n=>{
 duration=n;q('.adjust').style.setProperty('--deg',(n-1)*280/59-140+'deg');q('#reset').click()
})
const list=[]
const gallery=q('#gallery'),dialog=q('dialog')
function item(name,category,caption,html){
 const a=document.createElement('article')
 a.dataset.type=category
 a.innerHTML='<div class="surface"><div class="unit">'+html+'</div></div><button class="info" aria-label="Inspect '+name+'">'+name+icon('expand')+'</button>'
 gallery.append(a);list.push(a)
 q('.info',a).onclick=()=>{
  const unit=q('.unit',a)
  q('h3',dialog).textContent=name;q('p',dialog).textContent=caption
  q('.enlarged').append(unit);dialog.onclose=()=>q('.surface',a).append(unit)
  dialog.showModal()
 }
 return q('.unit',a)
}
q('.dialoghead button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
choose(q('.filters'),(i,b)=>list.forEach(a=>a.hidden=i>0&&a.dataset.type!==b.textContent))
const rotary=item('Precision dial','Controls','Drag around the center or use the arrow keys. The index turns while light stays fixed on the brushed metal.','<div class="rotary"><div class="ring"></div><div class="grip"><div class="brushed"></div><b></b></div><output></output><input aria-label="Precision dial" type="range" min="0" max="100" value="68"></div>')
for(let i=0;i<=50;i++)q('.ring',rotary).innerHTML+='<i style="transform:rotate('+(i/50*280-140)+'deg)"></i>'
rotateInput(q('input',rotary),n=>{
 rotary.style.setProperty('--deg',n*2.8-140+'deg')
 q('output',rotary).textContent=pad(n)
 all('i',rotary).forEach((mark,i)=>mark.classList.toggle('lit',i*2<=n))
})
const flip=item('Flip clock','Displays','Local time, down to the minute. Press the clock to change between 12 and 24 hours.','<button class="flip" aria-label="Clock format"><b></b><i></i><b></b><small></small></button>')
let am=false
function updateClock(){
 const d=new Date(),h=d.getHours(),values=[pad(am?h%12||12:h),pad(d.getMinutes())]
 all('b',flip).forEach((b,i)=>{if(b.textContent!==values[i]){b.textContent=values[i];if(!matchMedia('(prefers-reduced-motion:reduce)').matches)b.animate([{transform:'perspective(180px) rotateX(-50deg)'},{transform:'none'}],300)}})
 q('small',flip).textContent=am?(h>=12?'PM':'AM'):'24H'
 q('button',flip).setAttribute('aria-label',values.join(':')+' '+q('small',flip).textContent+', switch clock format')
}
q('button',flip).onclick=()=>{am=!am;updateClock()};updateClock();setInterval(updateClock,2000)
const sw=item('Power switch','Controls','Slide or press the ribbed cap. Its position, the recessed indicator and the power mark all reflect the same state.','<button class="power" role="switch" aria-label="Power" aria-checked="true"><i></i><b></b>'+icon('power')+'</button>')
const power=q('.power',sw)
const setPower=state=>power.setAttribute('aria-checked',state)
let swipe=null
power.onpointerdown=e=>{swipe=e.clientX;power.setPointerCapture(e.pointerId)}
power.onclick=e=>{setPower(e.detail&&swipe!==null&&Math.abs(e.clientX-swipe)>10?e.clientX>swipe:power.getAttribute('aria-checked')!=='true');swipe=null}
const fader=item('Channel faders','Controls','Drag each cap along its own rail. The polished edge, the handle and its shadow travel together.', '<div class="faders">'+[34,70,49].map((v,i)=>'<div><b><i></i></b><input type="range" aria-label="Channel '+(i+1)+'" value="'+v+'"><output></output></div>').join('')+'</div>')
all('input',fader).forEach(input=>{
 input.oninput=()=>{input.parentNode.style.setProperty('--p',input.value+'%');input.nextElementSibling.textContent=pad(input.value)}
 input.oninput()
})
const colors={Citron:'#f8cd17',Clay:'#ff7253',Pool:'#89c0ee',Violet:'#7a68de',Lichen:'#9ed1ac'}
const picker=item('Pigment selector','Pickers','Pick a lacquered cap. A narrow dark collar registers the selection, and the same pigment fills the sample window.','<div class="pigment"><output></output><div>'+Object.entries(colors).map(([name,hex])=>'<button style="--chip:'+hex+'" aria-label="'+name+'"><i></i></button>').join('')+'</div></div>')
choose(picker,(_,b)=>{
 const name=b.getAttribute('aria-label')
 picker.style.setProperty('--tint',colors[name]);q('output',picker).textContent=name+'   '+colors[name].toUpperCase()
})
q('button',picker).click()
const pixels=item('Pixel matrix','Displays','Draw across the dot grid or use the arrow keys and Space. Select the circle to clear, or the heart to restore the pattern.','<div class="matrix"><canvas width="594" height="330" tabindex="0" role="application" aria-label="Pixel drawing grid"></canvas><div><button aria-label="Clear pixels">○</button><button aria-label="Restore heart">♥</button></div></div>')
const px=q('canvas',pixels),pc=px.getContext('2d')
let grid=[],cursor=[13,7],drawValue=1,showCursor=false
function paintGrid(){
 pc.clearRect(0,0,594,330)
 grid.forEach((v,i)=>{
 const x=i%27,y=Math.floor(i/27)
 pc.beginPath();pc.arc(11+22*x,11+22*y,7.6,0,Math.PI*2)
 pc.fillStyle=v?'#ff6131':'#323438';pc.shadowBlur=v?11:0;pc.shadowColor='#ff4519';pc.fill()
 })
 pc.shadowBlur=0;pc.strokeStyle='#fff';pc.lineWidth=2
 if(showCursor)pc.strokeRect(cursor[0]*22+1,cursor[1]*22+1,20,20)
}
const [clearGrid,heart]=all('button',pixels)
clearGrid.onclick=()=>{grid=Array(405).fill(0);paintGrid()}
heart.onclick=()=>{
 grid=Array.from({length:405},(_,i)=>{
 const x=i%27-13,y=Math.floor(i/27)
 return +(Math.abs(x)<=[-1,-1,4,5,6,6,6,5,4,3,2,1,0,-1,-1][y]&&!(y===2&&Math.abs(x)<2||y===3&&!x))
 });paintGrid()
}
heart.click()
function plot(e,start=false){
 const r=px.getBoundingClientRect()
 cursor=[clamp(Math.floor((e.clientX-r.left)*27/r.width),0,26),clamp(Math.floor((e.clientY-r.top)*15/r.height),0,14)]
 const idx=cursor[0]+27*cursor[1]
 if(start)drawValue=1-grid[idx]
 grid[idx]=drawValue;showCursor=false;paintGrid()
}
px.onpointerdown=e=>{px.setPointerCapture(e.pointerId);plot(e,true)}
px.onpointermove=e=>{if(px.hasPointerCapture(e.pointerId))plot(e)}
px.onkeydown=e=>{
 if(!e.key.startsWith('Arrow')&&e.key!==' ')return
 e.preventDefault();showCursor=true
 if(e.key===' '){const i=cursor[0]+cursor[1]*27;grid[i]=1-grid[i]}
 else{const k=['ArrowUp','ArrowDown'].includes(e.key)?1:0;cursor[k]=clamp(cursor[k]+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1),0,k?14:26)}
 paintGrid()
}
px.onblur=()=>{showCursor=false;paintGrid()}
px.onfocus=()=>{showCursor=true;paintGrid()}
const xy=item('Position pad','Controls','Drag the ball or move it with the arrow keys. The two coordinates share a single point of contact.','<div class="xy"><div class="trackpad"><b></b><input type="range" min="0" max="100" value="65" aria-label="Position, arrows adjust X and Y"></div><output></output></div>')
let coordinates=[65,32]
const xyInput=q('input',xy)
function position(){
 const [x,y]=coordinates
 xy.style.setProperty('--x',x+'%');xy.style.setProperty('--y',y+'%')
 const text='X '+pad(x)+'   Y '+pad(100-y)
 q('output',xy).textContent=text;xyInput.value=x;xyInput.setAttribute('aria-valuetext',text)
}
function place(e){
 const r=xyInput.getBoundingClientRect()
 coordinates=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>clamp(Math.round(n*100),0,100))
 position()
}
xyInput.onpointerdown=e=>{e.preventDefault();xyInput.setPointerCapture(e.pointerId);xyInput.focus({preventScroll:true});place(e)}
xyInput.onpointermove=e=>{if(xyInput.hasPointerCapture(e.pointerId))place(e)}
xyInput.oninput=()=>{coordinates[0]=+xyInput.value;position()}
xyInput.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 const k=['ArrowLeft','ArrowRight'].includes(e.key)?0:1
 coordinates[k]=clamp(coordinates[k]+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)*(e.shiftKey?10:1),0,100);position()
}
position()
const tally=item('Mechanical counter','Displays','Advance or reverse the counter one click at a time. Press the number window to reset to zero.','<div class="tally"><button aria-label="Reset count"></button><div><button aria-label="Subtract one">'+icon('minus')+'</button><button aria-label="Add one">'+icon('plus')+'</button></div></div>')
const [zero,sub,add]=all('button',tally)
let count=41
function countTo(n){
 count=clamp(n,0,999);sub.disabled=!count;add.disabled=count===999
 zero.innerHTML=[...String(count).padStart(3,'0')].map(x=>'<b>'+x+'</b>').join('')
 zero.setAttribute('aria-label',count+', reset count')
}
zero.onclick=()=>countTo(0);sub.onclick=()=>countTo(count-1);add.onclick=()=>countTo(count+1);countTo(count)
const datePanel=item('Date wheel','Pickers','Move through the calendar with the two keys. Tap the paper window to return to today.','<div class="dateBox"><button aria-label="Today"></button><div><button aria-label="Previous day">'+icon('up')+'</button><button aria-label="Next day">'+icon('down')+'</button></div></div>')
const [today,prevDay,nextDay]=all('button',datePanel)
let date=new Date()
function printDay(){
 today.innerHTML=date.toLocaleString('en-US',{month:'short'})+' '+date.getFullYear()+'<b>'+pad(date.getDate())+'</b>'+date.toLocaleString('en-US',{weekday:'short'})
 today.setAttribute('aria-label',date.toDateString()+', return to today')
}
today.onclick=()=>{date=new Date();printDay()}
prevDay.onclick=()=>{date.setDate(date.getDate()-1);printDay()}
nextDay.onclick=()=>{date.setDate(date.getDate()+1);printDay()}
printDay()
Object.assign(shapes,{
 sunrise:'<path d="M2 20h20M6 17a6 6 0 0 1 12 0M3 10l2 2m14 0 2-2M12 8V2m-3 3 3-3 3 3"/>',
 sunset:'<path d="M2 20h20M6 17a6 6 0 0 1 12 0M3 10l2 2m14 0 2-2M12 8V2M9 5l3 3 3-3"/>',
 dices:'<rect x="3" y="9" width="12" height="12" rx="2"/><path d="m9 6 4-4 9 9-4 4M6 12h.1M9 15h.1M12 18h.1"/>',
 'rotate-ccw':shapes.reset,'chevron-up':shapes.up,'chevron-down':shapes.down,
 'chevron-left':'<path d="m15 6-6 6 6 6"/>','chevron-right':'<path d="m9 6 6 6-6 6"/>',
 'undo-2':'<path d="M3 10h12a5 5 0 0 1 0 10h-4M9 4l-6 6 6 6"/>'
})
all('[data-symbol]').forEach(el=>el.outerHTML=icon(el.dataset.symbol))
const studies=[
 ['Form & light','Turn the object, switch its finish and drag the light. Watch where the highlight moves as the surface curves.'],
 ['Daylight','Drag the red hand around the dial to change the sky in 15-minute steps.'],
 ['Pattern press','Rotate each tile with a tap. Try another stamp, change the pigment or shuffle the arrangement.'],
 ['Motion','Move the two handles or choose a preset. Preview the curve to feel how quickly the slider settles.'],
 ['Slide puzzle','Collect all three rings. Use the pad or swipe the board to slide until you hit an obstacle.']
]
const keys=item('Keypad','Controls','Try a six-digit sequence. The last key stays illuminated until the next press. Use C to clear and the backspace key to erase.','<div class="calc"><output aria-live="polite"></output><div>'+[... '123456789C0⌫'].map(k=>'<button aria-label="'+(k==='C'?'Clear':k==='⌫'?'Backspace':k)+'">'+k+'</button>').join('')+'</div></div>')
let pin=''
function keypress(k){
 pin=k==='C'?'':k==='⌫'?pin.slice(0,-1):(pin.length<6?pin:'')+k
 q('output',keys).textContent=pin.padEnd(6,'·')
 all('button',keys).forEach(b=>b.classList.toggle('pressed',b.textContent===k&&pin.length>0))
}
keypress('')
all('button',keys).forEach(b=>b.onclick=()=>keypress(b.textContent))
keys.onkeydown=e=>{if(/^[0-9]$/.test(e.key)||['Backspace','Delete'].includes(e.key)){e.preventDefault();keypress(e.key==='Backspace'?'⌫':e.key==='Delete'?'C':e.key)}}
const meter=item('Charge gauge','Displays','Tap the gauge to charge or pause. When full, press it again to start a new cycle.','<button class="meter"><span><i></i> <output></output></span><b>'+('<i></i>'.repeat(18))+'</b></button>')
let pct=61,charge
function meterUpdate(){
 q('output',meter).textContent=pct+'%'
 all('b i',meter).forEach((i,n)=>i.classList.toggle('full',n<Math.round(pct*.18)))
 q('button',meter).classList.toggle('charging',!!charge)
 q('button',meter).setAttribute('aria-label',pct+'%, '+(charge?'pause charging':'charge'))
}
q('button',meter).onclick=()=>{
 if(charge){clearInterval(charge);charge=null}
 else{
 if(pct===100)pct=0
 charge=setInterval(()=>{pct++;if(pct===100){clearInterval(charge);charge=null}meterUpdate()},110)
 }
 meterUpdate()
}
meterUpdate()
const bank=item('Shape keys','Pickers','Choose a shape. Each key presses into a shared frame, with one illuminated recess to mark the active choice.','<div class="selector">'+['Disc','Triangle','Square'].map(s=>'<button aria-label="'+s+'"><b></b></button>').join('')+'</div>')
choose(bank,(_,b)=>{bank.dataset.selection=b.getAttribute('aria-label')})
q('button',bank).click()
