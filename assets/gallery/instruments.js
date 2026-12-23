// Native, offline controls shared by the ten instruments.
;(()=>{
const {sin,cos,PI,round,sqrt,hypot,min,max,abs,floor}=Math, tau=2*PI
const original=all('.experiment')
const banks=[[],[],studies.map(([name,hint],i)=>({name,hint,root:original[i]}))]
const menus=q('#banks'),tabs=q('#labtabs'),host=q('#examples'),remember=[0,0,0]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let active,visible=false
new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(host)
function add(collection,name,hint,style,markup,build){
 const root=document.createElement('div')
 root.className='experiment rig '+style
 root.hidden=true
 root.innerHTML='<div class="bench">'+markup+'</div>'
 host.append(root)
 banks[collection].push({name,hint,root,build})
}
function switchBank(b){
 const group=banks[b]
 tabs.replaceChildren()
 for(const item of group){
  const button=document.createElement('button')
  button.textContent=item.name;tabs.append(button)
 }
 choose(tabs,i=>{
  if(active)active.root.hidden=true
  remember[b]=i
  active=group[i];active.root.hidden=false
  q('#instructions').textContent=active.hint
  if(active.build){
   const r=active.root
   active.build(s=>q(s,r),s=>all(s,r),r)
   active.build=null
  }
 })
 tabs.children[remember[b]].click()
}
function animate(r,fn,fps=40){
 let last=0
 function frame(now){
  requestAnimationFrame(frame)
  if(!visible||r.hidden){last=0;return}
  if(now-last<1000/fps)return
  fn(last?min(.06,(now-last)/1000):0)
  last=now
 }
 requestAnimationFrame(frame)
}
const screen=(label,size=780)=>`<canvas class="scene" aria-label="${label}" role="img" width="${size}" height="${size}"></canvas>`
const panel=(html,style='')=>`<div class="housing ${style}">${html}</div>`
const options=(cls,labels)=>`<div class="options ${cls}">${labels.map(x=>'<button>'+x+'</button>').join('')}</div>`
const caps=(cls,pairs)=>`<div class="caps ${cls}">${pairs.map(([name,hue])=>`<button aria-label="${name}" style="--chip:${hue}"><i></i></button>`).join('')}</div>`
const slider=(key,name,lo,hi,value)=>`<label class="slider"><span>${name}<output></output></span><input aria-label="${name}" class="${key}" type="range" min="${lo}" max="${hi}" value="${value}"></label>`
function range(el,fn,suffix=''){
 function update(){
  const v=Number(el.value)
  el.style.setProperty('--p',(v-el.min)/(el.max-el.min)*100+'%')
  el.parentElement.querySelector('output').textContent=v+suffix
  if(fn)fn(v)
 }
 el.addEventListener('input',update);update()
}
function buttons(box,fn,start=0){
 choose(box,fn)
 box.children[start].click()
}
function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function download(canvas,name){
 const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=name+'.png';a.click()
}
function touch(el,fn,done=()=>{}){
 const move=(e,start)=>{const r=el.getBoundingClientRect();fn(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1),start)}
 el.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});move(e,true)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e,false)}
 el.onlostpointercapture=done
}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function gradient(g,...colors){colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
function polygon(c,pts,color){
 c.fillStyle=color;c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()
}
const shell=content=>panel(screen(content),'frame')
// A terraced solid viewed from four corners. Reuse the height field while turning.
add(0,'Terrain table','Raise the waterline, shape the peaks and rotate the model. Switch landscapes to start with a new landform.','terrain',
 shell('Isometric terrain model')+panel(options('land',['Alpine','Crater','Isles'])+slider('sea','Waterline',0,70,25)+slider('rise','Height',25,125,86)+'<div class="row"><button class="action turn">Rotate</button><button class="action newmap">Regrow</button></div>','controls'),($,many,r)=>{
 const c=$('canvas').getContext('2d'),n=56
 let seed=4,rot=0,form=0,terrain=[]
 function generate(){
  const rand=rng(++seed),a=rand()*6,b=rand()*6
  terrain=Array.from({length:n*n},(_,i)=>{
   const x=(i%n-27.5)/28,y=(floor(i/n)-27.5)/28
   const rough=.11*sin(x*8+a)*cos(y*7+b)+.045*cos(y*19+b+x*11)+.022*sin(x*36+y*19)+rand()*.032
   const d=hypot(x,y)
   const v=[.96-.58*d-.37*abs(y+.48*x+.19*sin(7*x+a))+.09*cos(7*x+b),
    .18+.54*Math.exp(-27*(d-.53)**2)+.15*x,
    .09+.46*(.5+.5*cos(7*x+2*y+a)*sin(7*y+b))-.16*d][form]
   return max(0,v+rough)
  })
  draw()
 }
 function draw(){
  if(!terrain.length)return
  const water=+$('.sea').value/100,elev=+$('.rise').value*2.65
  c.clearRect(0,0,780,780)
  c.save();c.translate(390,499);c.scale(1,.45)
  circle(c,0,0,387,gradient(c.createRadialGradient(0,0,50,0,0,387),'#22332d69','#25332f2b','#23393100'));c.restore()
  const dx=6.42,dy=3.34
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let u=i,v=j
   for(let k=0;k<rot;k++)[u,v]=[v,n-1-u]
   const h=terrain[u+n*v],x=390+(i-j)*dx,z=215+(i+j)*dy
   const damp=h<water,t=h-water
   const y=z-(damp?0:round(t*elev/7)*7)
   const hue=damp?(h<water-.13?'#32859d':h<water-.055?'#57afb8':'#87d1c5'):
     t<.04?'#e5d19a':t<.14?'#a6bf65':t<.24?'#72994f':t<.34?'#42765a':t<.43?'#597265':t<.54?'#989d91':'#f6f8f4'
   const bottom=z+36
   polygon(c,[[x-dx-.35,y],[x+dx+.35,y],[x+dx+.35,bottom],[x,bottom+dy],[x-dx-.35,bottom]],hue)
   polygon(c,[[x,y],[x+dx+.35,y],[x+dx+.35,bottom],[x,bottom+dy]],'#10232966')
   polygon(c,[[x-dx-.35,y],[x,y],[x,bottom+dy],[x-dx-.35,bottom]],'#14272223')
   polygon(c,[[x-dx-.7,y],[x,y-dy-.4],[x+dx+.7,y],[x,y+dy+.5]],hue)
   if(damp&&((u*37+v*17)%79<2)){c.fillStyle='#e8ffff9e';c.fillRect(x-4,y,8,1.6)}
  }
 }
 many('input').forEach(i=>range(i,draw,'%'))
 buttons($('.land'),i=>{form=i;generate()})
 $('.turn').onclick=()=>{rot=(rot+1)%4;draw()}
 $('.newmap').onclick=generate
})
add(0,'Orbit pen','Choose a gear pair and move the pen along the arm. Save the finished drawing as a PNG.','orbitpen',
 shell('Luminous gear drawing')+panel(options('gears',['17:6','31:14','9:4'])+slider('reach','Pen offset',10,130,78)+caps('nibs',[['Iris','#a797ff'],['Mint','#67ffd8'],['Ember','#ff6228'],['Lemon','#f9e661']])+'<button class="action">Save drawing</button>','controls'),$=>{
 const paper=$('canvas'),c=paper.getContext('2d')
 let gear=0,tone=0
 function draw(){
  const [p,b]=[[17,6],[31,14],[9,4]][gear],k=+$('.reach').value/100
  const hue=[248,158,6,45][tone]
  c.fillStyle='#0c0d11';c.fillRect(0,0,780,780)
  for(let x=30;x<780;x+=24)for(let y=30;y<780;y+=24)circle(c,x,y,1.25,'#ffffff25')
  c.globalCompositeOperation='lighter'
  for(let n=0;n<13;n++){
   const a=k-n*.016,r=344/(1+k),d=n*.00185
   c.beginPath()
   for(let i=0;i<=2700;i++){
    const t=tau*i/2700
    c.lineTo(390+r*(sin(b*t+d)+a*sin((b-p)*t)),390-r*(cos(b*t+d)+a*cos((b-p)*t)))
   }
   c.lineWidth=n===0?2.6:1.3
   c.strokeStyle=`hsla(${hue+n*2} 93% ${n?60:78}% / ${n ? .43 : .9})`;c.stroke()
  }
  c.globalCompositeOperation='source-over'
 }
 range($('.reach'),draw,'%')
 buttons($('.gears'),i=>{gear=i;draw()})
 buttons($('.nibs'),i=>{tone=i;draw()})
 $('.action').onclick=()=>download(paper,'leng-orbit')
})
// Three independent ink plates. Dots are clipped in plate space, then overprinted.
add(0,'Ink mixer','Slide the three ink plates into registration or pull them apart to find new colors. Save a print on paper.','inks',
 shell('Three-color halftone print')+panel(options('prints',['Bloom','Arch','Disc'])+['Cyan','Pink','Yellow'].map((x,i)=>slider('ink'+i,x,-80,80,[12,-8,0][i])).join('')+'<button class="action">Save print</button>','controls'),($,many)=>{
 const paper=$('canvas'),c=paper.getContext('2d'),inks=['#00aad6','#ff3479','#ffcf1c']
 let form=0
 function draw(){
  c.fillStyle='#fff5df';c.fillRect(0,0,780,780)
  for(let i=0;i<3;i++){
   c.save();c.globalCompositeOperation='multiply'
   const a=(i+.5)*tau/3,offset=+$('.ink'+i).value
   c.translate(390+offset*sin(a),390-offset*cos(a));c.rotate(form===1?0:a)
   c.beginPath()
   if(form===0){
    for(let j=0;j<4;j++){
     c.rotate(PI/2);c.moveTo(0,0);c.bezierCurveTo(-230,-325,230,-470,0,0)
    }
   }else if(form===1){
    c.translate((i-1)*115,(i-1)*60);c.arc(0,-86,153,PI,tau);c.lineTo(153,210);c.lineTo(-153,210)
   }else c.arc(0,-115,195,0,tau)
   c.clip()
   c.rotate(.36*i)
   c.fillStyle=inks[i];c.globalAlpha=.36;c.fillRect(-540,-540,1080,1080);c.globalAlpha=1
   c.beginPath()
   for(let y=-460;y<=460;y+=10)for(let x=-460;x<=460;x+=10){
    const rad=4.6+1.95*sin(.009*y+i)
    c.moveTo(x+rad,y);c.arc(x,y,rad,0,tau)
   }
   c.fill();c.restore()
  }
  const rand=rng(405)
  for(let i=0;i<27000;i++){c.fillStyle=i%2?'#fff9e522':'#35221410';c.fillRect(rand()*780,rand()*780,2,2)}
  c.fillStyle='#2b2825'
  for(const x of [43,737])for(const y of [43,737]){c.fillRect(x-10,y,21,1.8);c.fillRect(x,y-10,1.8,21)}
 }
 many('input').forEach(i=>range(i,draw))
 buttons($('.prints'),i=>{form=i;draw()})
 $('.action').onclick=()=>download(paper,'leng-print')
})
add(0,'Label maker','Type a short name, load a tape color and choose a finish. Press Cut to feed a new label and save it.','tapemaker',
 panel('<div class="reel"><b></b></div><div class="reel"><b></b></div><div class="tapeHead"></div><div class="tapeSlot"><canvas aria-label="Label preview" width="1200" height="310"></canvas></div>','cartridge')+
 panel('<input class="caption" aria-label="Label text" value="LENG" maxlength="12" placeholder="Type here">'+options('fonts',['Raised','Stencil','Pixel'])+caps('rolls',[['Orange tape','#ff5714'],['Graphite tape','#28292d'],['Blue tape','#2961d1'],['Lime tape','#d6fc61']])+'<button class="action">Cut &amp; save</button>','controls'),$=>{
 let font=0,roll=0
 const tape=$('canvas'),c=tape.getContext('2d')
 function draw(){
  const color=['#f45215','#222328','#1c58bd','#d6fc61'][roll],print=roll===3?'#202124':'#fffbee'
  $('.cartridge').style.setProperty('--tape',color)
  const str=$('.caption').value.trim().toUpperCase()
  $('.action').disabled=!str;tape.setAttribute('aria-label','Label preview '+str)
  c.fillStyle=color;c.fillRect(0,0,1200,310)
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,310),'#ffffff24','#ffffff00','#00000015');c.fillRect(0,0,1200,310)
  for(let i=0;i<310;i+=6){c.fillStyle='#1111';c.fillRect(0,i,1200,1)}
  c.textAlign='center';c.textBaseline='middle';c.font=font===1?'800 210px "Oxanium",sans-serif':'600 190px "IBM Plex Mono",monospace'
  c.save();c.translate(600,165);c.scale(min(1,1040/max(c.measureText(str).width,1)),1)
  if(font===0){
   c.shadowColor='#0009';c.shadowBlur=8;c.shadowOffsetY=10;c.lineWidth=10;c.strokeStyle=color;c.strokeText(str,0,0)
   c.shadowColor='#fff9';c.shadowOffsetY=-7;c.strokeText(str,0,0)
  }
  c.shadowBlur=0;c.shadowColor='transparent';c.fillStyle=print;c.fillText(str,0,0);c.restore()
  if(font===1){c.fillStyle=color;c.fillRect(30,155,1140,10)}
  if(font===2){
   const data=c.getImageData(0,0,1200,310).data
   c.fillStyle=color;c.fillRect(0,0,1200,310)
   for(let y=12;y<310;y+=14)for(let x=12;x<1200;x+=14){
    let j=(y*1200+x)*4
    if(roll===3?data[j]<120:data[j+1]>175)circle(c,x,y,5.7,print)
   }
  }
 }
 document.fonts.load('600 190px "IBM Plex Mono"').then(draw)
 $('.caption').oninput=draw
 buttons($('.fonts'),i=>{font=i;draw()})
 buttons($('.rolls'),i=>{roll=i;draw()})
 $('.action').onclick=()=>{
  if(!reduced.matches)tape.animate([{transform:'translateY(0)'},{transform:'translateY(105%)',offset:.48},{transform:'translateY(-100%)',offset:.49},{transform:'translateY(0)'}],{duration:600,easing:'ease-in-out'})
  download(tape,'leng-label')
 }
})
add(0,'Flipbook','Draw on any of eight frames. Copy a frame forward to change one detail, then play the loop.','flipbook',
 shell('Editable LED frame')+panel('<div class="film">'+Array.from({length:8},(_,i)=>`<button aria-label="Frame ${i+1}"><canvas width="72" height="72"></canvas></button>`).join('')+'</div>'+slider('fps','Speed',1,15,7)+'<div class="row"><button class="action copy">Copy next</button><button class="action wipe">Clear</button></div><button class="action loop"></button>','controls'),($,many,r)=>{
 const grid=$('.scene'),c=grid.getContext('2d'),cells=many('.film button'),n=12
 const frames=cells.map((_,i)=>Array.from({length:144},(_,j)=>hypot(j%12-5.5,(floor(j/12)-2-7*(i/4-1)**2)*(i===0?1.5:1))<2.3))
 let f=0,playing=false,t=0,ink,last=-1
 function draw(){
  c.fillStyle='#131518';c.fillRect(0,0,780,780)
  cells.forEach((cell,i)=>{
   cell.setAttribute('aria-pressed',i===f)
   const ctx=cell.firstChild.getContext('2d');ctx.clearRect(0,0,72,72)
   frames[i].forEach((on,j)=>{
    const x=j%n,y=floor(j/n)
    if(on){ctx.fillStyle='#ff6928';ctx.fillRect(x*6,y*6,5,5)}
    if(i!==f)return
    const X=38+x*64,Y=38+y*64
    if(on){circle(c,X,Y,37,gradient(c.createRadialGradient(X,Y,8,X,Y,37),'#ff6224','#ff531300'))}
    circle(c,X,Y,23,on?'#ff6221':'#2c2e31');circle(c,X-3,Y-4,17,on?'#ff9b42':'#303236')
   })
  })
 }
 function play(v){playing=v;t=0;$('.loop').innerHTML=icon(v?'pause':'play')+(v?'Pause':'Play loop')}
 buttons($('.film'),i=>{play(false);f=i;draw()})
 range($('.fps'),null,' fps')
 $('.loop').onclick=()=>play(!playing)
 $('.copy').onclick=()=>{play(false);const prev=frames[f];f=(f+1)%8;frames[f]=prev.slice();draw()}
 $('.wipe').onclick=()=>{play(false);frames[f].fill(false);draw()}
 touch(grid,(x,y,start)=>{
  const j=min(11,floor(x*n))+n*min(11,floor(y*n))
  if(start){play(false);ink=!frames[f][j]}else if(last===j)return
  if(!start){
   const dx=j%n-last%n,dy=floor(j/n)-floor(last/n),steps=max(abs(dx),abs(dy))
   for(let i=1;i<steps;i++)frames[f][last+round(i*dx/steps)+n*round(i*dy/steps)]=ink
  }
  last=j;frames[f][j]=ink;draw()
 })
 animate(r,dt=>{if(playing&&(t+=dt)>=1/+$('.fps').value){t-=1/+$('.fps').value;f=(f+1)%8;draw()}},60)
})
// Draw the coast once. Moving the lens changes the crop of the same negative.
add(1,'Pocket camera','Zoom in, drag the viewfinder to frame the coast and choose a film stock. Press the shutter to save a postcard.','camera',
 shell('Coastal viewfinder')+panel(options('filmstock',['Day','Heat','Mono'])+slider('zoom','Zoom',100,270,115)+slider('expose','Exposure',-50,50,0)+'<div class="cameraFoot"><span class="finder"></span><button class="shutter" aria-label="Shutter"></button></div>','controls'),$=>{
 const lens=$('canvas'),c=lens.getContext('2d'),negative=document.createElement('canvas'),s=negative.getContext('2d')
 negative.width=negative.height=1560;s.scale(2,2)
 function coast(){
  const rand=rng(39)
  s.fillStyle=gradient(s.createLinearGradient(0,0,0,442),'#4477a1','#93c6d1','#ffe4bf')
  s.fillRect(0,0,780,450)
  circle(s,279,239,91,'#fff0bc')
  for(let i=0;i<36;i++){s.fillStyle='#fff2d83d';s.fillRect(rand()*780,100+rand()*245,20+rand()*145,1+rand()*6)}
  for(let i=0;i<3;i++){
   const pts=[[0,452]]
   for(let x=0;x<=780;x+=4)pts.push([x,373+i*27+23*sin((x+i*80)/85)+9*sin(x/21)+rand()*4])
   polygon(s,[...pts,[780,452]],['#889da7','#66879a','#456a7e'][i])
  }
  s.fillStyle=gradient(s.createLinearGradient(0,434,0,780),'#72bbbf','#266e89','#0d4057');s.fillRect(0,434,780,346)
  for(let i=0;i<960;i++){
   const x=rand()*780,y=434+rand()**1.5*345
   s.fillStyle=abs(x-265)<rand()*(y-300)*.32?'#ffe3a7a8':i%2?'#ecfff561':'#0f425937'
   s.fillRect(x,y,3+rand()*45,1+(y-434)/149)
  }
  for(let i=0;i<3;i++){
   s.save();s.translate(134+i*52,162-24*i+18*sin(i*7))
   polygon(s,[[0,0],[11,3],[17,9],[22,3],[39,-3],[17,13]],'#233747');s.restore()
  }
  polygon(s,[[150,573],[242,573],[230,585],[161,585]],'#142431')
  polygon(s,[[202,452],[202,566],[153,566]],'#fff6d4')
  polygon(s,[[207,479],[237,566],[207,566]],'#ff552c')
  s.fillStyle='#1a3542';s.fillRect(202,449,3,126)
  polygon(s,[[359,545],[445,493],[493,418],[520,396],[644,392],[722,367],[780,372],[780,535]],'#263843')
  polygon(s,[[405,525],[481,460],[512,397],[780,355],[780,402],[676,416],[558,441]],'#cf7954')
  for(let j=0;j<3;j++)polygon(s,[[457+j*65,523],[534+j*67,423],[596+j*73,405],[551+j*71,518]],['#874944','#643938','#422e34'][j])
  polygon(s,[[502,400],[576,371],[650,378],[740,333],[780,327],[780,379],[686,405]],'#858448')
  s.save();s.translate(582,385)
  for(let i=0;i<5;i++){
   const w=37-i*3,y=-i*36
   polygon(s,[[-w,y],[w,y],[w-3,y-37],[3-w,y-37]],i%2?'#eb4828':'#fff5d4')
  }
  polygon(s,[[6,0],[37,0],[22,-180],[5,-180]],'#38182b50')
  s.fillStyle='#20313e';s.fillRect(-30,-187,60,10);s.fillRect(-18,-215,36,30);s.fillRect(-7,-30,14,30);s.fillRect(-4,-242,5,19)
  s.fillStyle='#ffdca1';s.fillRect(-14,-212,15,20)
  polygon(s,[[-26,-215],[0,-236],[26,-215]],'#d34123')
  s.restore()
  polygon(s,[[191,780],[396,704],[455,697],[577,628],[665,623],[780,558],[780,780]],'#1a3940')
  for(let j=0;j<200;j++){
   const x=rand()*620+220,y=814-.38*(x-210)+rand()*146
   circle(s,x,y,rand()*32,['#182e36','#28504a','#416250','#c98542'][j%4])
  }
  for(let i=0;i<82000;i++){s.fillStyle=i%2?'#06172512':'#fff6d31f';s.fillRect(rand()*780,rand()*780,1.25,1.25)}
 }
 coast()
 let stock=0,x=0,y=0,sx,sy
 function draw(){
  const scale=$('.zoom').value/100,limit=390*(scale-1)
  x=clamp(x,-limit,limit);y=clamp(y,-limit,limit)
  c.filter=['none','sepia(55%) saturate(185%) hue-rotate(-20deg)','grayscale(100%) contrast(120%)'][stock]
  c.drawImage(negative,-limit+x,-limit+y,780*scale,780*scale);c.filter='none'
  const exp=+$('.expose').value
  c.fillStyle=exp>0?`rgba(255,239,200,${exp/115})`:`rgba(2,8,22,${-exp/85})`;c.fillRect(0,0,780,780)
 }
 touch(lens,(u,v,start)=>{if(start){sx=x-u*780;sy=y-v*780}x=sx+u*780;y=sy+v*780;draw()})
 range($('.zoom'),draw,'%');range($('.expose'),draw)
 buttons($('.filmstock'),i=>{stock=i;draw()})
 $('.shutter').onclick=()=>{
  const photo=document.createElement('canvas');photo.width=852;photo.height=918
  const ctx=photo.getContext('2d')
  ctx.fillStyle='#fffcf4';ctx.fillRect(0,0,852,918);ctx.drawImage(lens,36,36);ctx.fillStyle='#262626';ctx.font='700 32px "IBM Plex Sans",sans-serif';ctx.fillText('leng',37,877)
  ctx.font='500 20px "IBM Plex Mono",monospace';ctx.fillText(['DAY','HEAT','MONO'][stock],742,877)
  if(!reduced.matches)lens.animate([{opacity:0},{opacity:1}],{duration:320})
  download(photo,'leng-coast')
 }
})
add(1,'Ring system','Tilt the rings and shift the light across the planet. Pause the two moons to study their orbits.','planet',
 shell('Banded planet, rings and two moons')+panel(caps('worlds',[['Ochre','#e7aa63'],['Mist','#91d0e5'],['Rose','#ed859c']])+slider('tilt','Axis tilt',-50,50,-25)+slider('lightpos','Light',-100,100,-47)+'<button class="action moons"></button>','controls'),($,many,r)=>{
 const c=$('canvas').getContext('2d'),sky=document.createElement('canvas'),s=sky.getContext('2d')
 sky.width=sky.height=780
 s.fillStyle=gradient(s.createRadialGradient(250,375,64,390,390,520),'#2c303a','#10121c','#090912');s.fillRect(0,0,780,780)
 const rand=rng(789)
 for(let i=0;i<520;i++)circle(s,rand()*780,rand()*780,.4+rand()**3*2,`rgba(240,245,255,${rand()*.9})`)
 let hue=30,t=2.3,run=!reduced.matches
 function draw(){
  const light=+$('.lightpos').value/115
  c.drawImage(sky,0,0);c.save();c.translate(390,390);c.rotate(+$('.tilt').value*PI/180)
  function rings(front){
   for(let i=218;i<=346;i+=2){
    if((i>277&&i<291)||i===316||i===234)continue
    c.beginPath();c.ellipse(0,0,i,i*.29,0,front?0:PI,front?PI:tau)
    c.strokeStyle=`hsla(${hue} 45% ${73+12*sin(i*4)}% / ${.44+.25*sin(i*.17)+.14*cos(i*4.4)})`;c.lineWidth=2.6;c.stroke()
   }
  }
  function moon(front,a,rad,R){
   if((sin(a)>0)!==front)return
   const x=cos(a)*R,y=sin(a)*R*.74
   circle(c,x,y,rad,gradient(c.createRadialGradient(x+light*rad,y-rad*.5,1,x,y,rad*1.2),'#fff','#9c9da0','#191922'))
  }
  rings(false);moon(false,t,21,361);moon(false,4-1.6*t,11,300)
  c.save();c.beginPath();c.arc(0,0,172,0,tau);c.clip()
  for(let i=-173;i<174;i+=2){
   const shade=68+11*sin(i*.126)+4*cos(i*.61)+3*sin(i*2)+6*sin(i*.059)
   c.fillStyle=`hsl(${hue+7*sin(i*.09)} 62% ${shade}%)`;c.fillRect(-172,i,344,3)
  }
  circle(c,0,0,175,gradient(c.createRadialGradient(light*170,-95,4,light*160,-70,260),'#fff4','#fff0','#1d142420','#0b0e1ace','#090b1499'))
  c.beginPath();c.ellipse(0,26,270,68,0,0,PI);c.strokeStyle='#20152960';c.lineWidth=29;c.stroke();c.restore()
  rings(true);moon(true,t,21,361);moon(true,4-1.6*t,11,300);c.restore()
 }
 function toggle(){ $('.moons').innerHTML=icon(run?'pause':'play')+(run?'Pause orbit':'Start orbit') }
 $('.moons').onclick=()=>{run=!run;toggle()};toggle()
 many('input').forEach((i,j)=>range(i,draw,j?'':'°'));buttons($('.worlds'),i=>{hue=[30,194,348][i];draw()})
 animate(r,dt=>{if(run){t+=dt*.35;draw()}},30)
})
add(1,'Magnetic field','Drag the poles across the plate. Reverse one pole and watch the filings turn along the field.','magnetic',
 shell('Field of iron filings with two draggable poles')+panel('<div class="polarity"><i>N</i><b></b><i>S</i></div>'+options('poles',['Attract','Repel'])+slider('strength','Right pole',10,200,100)+'<button class="action">Center poles</button>','controls'),$=>{
 const c=$('canvas').getContext('2d'),p=[[211,262],[569,518]]
 let same=false,index=0
 function draw(){
  const k=(same?1:-1)*$('.strength').value/100
  c.fillStyle='#16181d';c.fillRect(0,0,780,780);c.lineCap='round'
  const rand=rng(24)
  for(let i=7;i<780;i+=14)for(let j=7;j<780;j+=14){
   const x=i+rand()*6,y=j+rand()*6
   let u=0,v=0
   p.forEach(([a,b],n)=>{
    const factor=(n?k:1)/max(1,hypot(x-a,y-b))**3
    u+=factor*(x-a);v+=factor*(y-b)
   })
   const d=min(1,24000*hypot(u,v)),a=Math.atan2(v,u),len=3+4*d
   c.lineWidth=2+d
   c.strokeStyle=`hsla(${same||hypot(x-p[0][0],y-p[0][1])<hypot(x-p[1][0],y-p[1][1])?20:190} 75% 81% / ${.22+.78*d})`
   c.beginPath();c.moveTo(x-len*cos(a),y-len*sin(a));c.lineTo(x+len*cos(a),y+len*sin(a));c.stroke()
  }
  p.forEach(([x,y],i)=>{
   const north=!i||same
   circle(c,x,y+7,55,'#0009');circle(c,x,y,52,gradient(c.createLinearGradient(x,y-52,x,y+52),'#e2e4e5','#38393e','#a5a7a8'))
   circle(c,x,y,47,'#1b1c1e');circle(c,x,y,43,gradient(c.createLinearGradient(x,y-43,x,y+43),...(north?['#ff9651','#fa4617']:['#56d5fa','#046fd5'])))
   c.font='600 40px "IBM Plex Mono",monospace';c.textAlign='center';c.fillStyle='white';c.fillText(north?'N':'S',x,y+14)
  })
 }
 touch($('canvas'),(x,y,start)=>{
  x=clamp(x*780,56,724);y=clamp(y*780,56,724)
  if(start)index=Number(hypot(x-p[1][0],y-p[1][1])<hypot(x-p[0][0],y-p[0][1]))
  const [a,b]=p[1-index]
  if(hypot(x-a,y-b)>=115){p[index]=[x,y];draw()}
 })
 document.fonts.load('600 40px "IBM Plex Mono"').then(draw)
 buttons($('.poles'),i=>{same=i;$('.polarity i:last-child').textContent=i?'N':'S';$('.polarity').classList.toggle('same',!!i);draw()})
 range($('.strength'),draw,'%')
 $('.action').onclick=()=>{p[0]=[211,262];p[1]=[569,518];draw()}
})
add(1,'Marble run','Guide the steel ball to the orange socket by tapping a path or using the arrow keys. Make a fresh maze for another run.','marble',
 shell('Six by six marble maze')+panel('<div class="score" aria-live="polite"></div><div class="arrows">'+['Up','Right','Down','Left'].map((d,i)=>`<button aria-label="Roll ${d.toLowerCase()}" style="--angle:${90*i}deg">${icon('up')}</button>`).join('')+'</div><div class="row"><button class="action resetBall">Reset</button><button class="action shuffle">New maze</button></div>','controls'),($,many,r)=>{
 const c=$('canvas').getContext('2d'),keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],dirs=[-6,1,6,-1]
 const X=i=>90+(i%6)*120,Y=i=>90+floor(i/6)*120
 let seed=547,walls,steps,idx,x,y
 function generate(){
  const rand=rng(seed++);walls=Array(36).fill(15)
  function visit(i){
   const choices=[0,1,2,3]
   while(choices.length){
    const d=choices.splice(floor(rand()*choices.length),1)[0],j=i+dirs[d]
    if(walls[j]!==15||abs(X(i)-X(j))>120)continue
    walls[i]&=~(1<<d);walls[j]&=~(1<<((d+2)%4));visit(j)
   }
  }
  visit(0);reset()
 }
 function reset(){steps=idx=0;x=y=90;update()}
 function draw(){
  c.fillStyle='#b8c4ad';c.fillRect(0,0,780,780)
  circle(c,690,690,50,'#ff5519');circle(c,690,690,39,gradient(c.createLinearGradient(0,650,0,729),'#441f09','#c14109'))
  for(let i=0;i<35;i++)circle(c,X(i),Y(i),5,'#888e7f')
  const wallPath=new Path2D()
  walls.forEach((w,i)=>{
   const a=X(i),b=Y(i)
   if(w&1){wallPath.moveTo(a-60,b-60);wallPath.lineTo(a+60,b-60)}
   if(w&8){wallPath.moveTo(a-60,b-60);wallPath.lineTo(a-60,b+60)}
  })
  wallPath.moveTo(750,30);wallPath.lineTo(750,750);wallPath.lineTo(30,750)
  c.lineCap='round';c.lineJoin='round';c.save()
  for(const [dy,width,col] of [[12,28,'#0002'],[6,24,'#797e73'],[0,24,'#fafbed'],[-3,19,'#e2e6d8']]){
   c.save();c.translate(0,dy);c.lineWidth=width;c.strokeStyle=col;c.stroke(wallPath);c.restore()
  }
  c.restore()
  const radius=idx===35&&x===690&&y===690?30:41
  c.shadowBlur=13;c.shadowColor='#0008';c.shadowOffsetY=11
  circle(c,x,y,radius,gradient(c.createRadialGradient(x-15,y-22,1,x,y,radius),'white','#cad2d7','#586064','#242726','#bbc3bd'))
  c.shadowBlur=c.shadowOffsetY=0;circle(c,x-14,y-20,6,'#fffd')
 }
 function update(){
  $('.score').textContent=idx===35?'Home in '+steps:pad(steps)+' moves'
  many('.arrows button').forEach((b,i)=>b.setAttribute('aria-disabled',!!(walls[idx]&(1<<i))||idx===35))
  if(reduced.matches){x=X(idx);y=Y(idx)}
  draw()
 }
 function step(d){
  if(idx===35||walls[idx]&(1<<d))return
  x=X(idx);y=Y(idx);idx+=dirs[d];steps++;update()
 }
 many('.arrows button').forEach((b,i)=>b.onclick=()=>step(i))
 r.onkeydown=e=>{if(keys.includes(e.key)){e.preventDefault();step(keys.indexOf(e.key))}}
 const grid=$('canvas');grid.tabIndex=0
 touch(grid,(u,v,start)=>{
  if(!start)return
  const dx=u*780-X(idx),dy=v*780-Y(idx)
  if(max(abs(dx),abs(dy))>45)step(abs(dx)>abs(dy)?(dx>0?1:3):(dy>0?2:0))
 })
 $('.resetBall').onclick=reset;$('.shuffle').onclick=generate;generate()
 animate(r,dt=>{
  if(x===X(idx)&&y===Y(idx))return
  const advance=(a,b)=>a+clamp(b-a,-dt*815,dt*815)
  x=advance(x,X(idx));y=advance(y,Y(idx));draw()
 },60)
})
add(1,'Pocket vault','Turn each wheel and check the code. The lights tell you to go higher, lower or hold that digit.','vault',
 panel('<div class="hatch"><div class="coin"><i>✳</i></div><div class="door"><div class="dialFace"><b></b></div></div></div><div class="score" aria-live="polite">Locked</div>','safe')+
 panel('<div class="pins">'+[1,2,3].map(i=>`<div><output>·</output><button aria-label="Increase digit ${i}">${icon('up')}</button><strong>0</strong><button aria-label="Decrease digit ${i}">${icon('down')}</button></div>`).join('')+'</div><button class="action check">Check code</button><button class="relock">New code</button>','controls'),($,many,r)=>{
 const wheels=many('.pins div'),pins=[0,0,0],target=[]
 let turns,open
 function fresh(){
  open=false;turns=0;r.classList.remove('solved')
  wheels.forEach((el,i)=>{
   target[i]=1+floor(Math.random()*9);pins[i]=0
   q('strong',el).textContent=0;q('output',el).textContent='·'
  })
  many('button').forEach(b=>b.disabled=false)
  $('.score').textContent='Locked'
  $('.dialFace b').style.setProperty('--spin','0deg')
 }
 wheels.forEach((el,i)=>all('button',el).forEach((b,j)=>b.onclick=()=>{
  if(open)return
  pins[i]=(pins[i]+(j?9:1))%10
  $('.dialFace b').style.setProperty('--spin',pins[i]*36+'deg')
  const v=q('strong',el);v.textContent=pins[i]
  if(!reduced.matches)v.animate([{transform:'translateY('+(j?'-':'')+'12%)'},{transform:'none'}],{duration:150})
  q('output',el).textContent='·'
 }))
 $('.check').onclick=()=>{
  turns++;open=pins.every((p,i)=>p===target[i])
  wheels.forEach((el,i)=>{
   const v=q('output',el),p=pins[i]
   v.textContent=p===target[i]?'✓':p>target[i]?'↓':'↑'
  })
  $('.score').textContent=(open?'Open · ':'Try ')+pad(turns)
  if(open){r.classList.add('solved');many('.pins button,.check').forEach(b=>b.disabled=true)}
 }
 $('.relock').onclick=fresh;fresh()
})
original.forEach(el=>el.hidden=true)
buttons(menus,switchBank)
})()
