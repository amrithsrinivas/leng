(()=>{
const root=document.getElementById('fl26'), q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s))
const canvas=q('canvas'),ctx=canvas.getContext('2d'),forms=all('.tray button'),chips=all('.cradle button'),light=all('.pad input'),rot=q('.stage input')
const state={shape:0,chip:0,yaw:0,pitch:0,x:-48,y:42}
const finish={Citron:'#ffcf06',Peony:'#eca4be',Glacier:'#85b9df',Graphite:'#323841'}, names=Object.keys(finish), coating={shine:92,texture:3}
const {sin,cos,sqrt,max,min,exp,PI}=Math,tau=2*PI,clamp=(x,a,b)=>max(a,min(b,x))
function unit(x,y,z){const f=1/Math.hypot(x,y,z);return [x*f,y*f,z*f]}
function path(t){
 if(state.shape===0)return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.12*sin(3*t)]
 if(state.shape===1)return [1.65*cos(3.35*t),2.32-4.64*t/tau,1.65*sin(3.35*t)]
 const r=2.3+.65*cos(5*t)
 return [sin(t)*r,-cos(t)*r,.58*sin(5*t)]
}
let N,depth,nx,ny,ao,im,cache='',req=0
function mesh(dim){
 const key=[state.shape,state.yaw,state.pitch,dim].join()
 if(cache===key)return
 cache=key
 if(dim!==N){
  N=canvas.width=canvas.height=dim
  depth=new Float32Array(N*N);nx=new Float32Array(N*N);ny=new Float32Array(N*N);ao=new Float32Array(N*N)
  im=ctx.createImageData(N,N)
 }
 depth.fill(-1e6)
 const coil=state.shape===1,r=[.735,.56,.65][state.shape],rows=248,cols=56,centers=[],rings=[]
 const a=state.yaw*PI/180,b=(state.pitch+(coil?-19:0))*PI/180
 function turn([x,y,z]){let h=x*sin(a)+z*cos(a);return [x*cos(a)-z*sin(a),y*cos(b)-h*sin(b),h*cos(b)+y*sin(b)]}
 for(let k=0;k<=rows;k++)centers.push(turn(path(k*tau/rows)))
 let loX=min(...centers.map(p=>p[0])),hiX=max(...centers.map(p=>p[0])),loY=min(...centers.map(p=>p[1])),hiY=max(...centers.map(p=>p[1]))
 const scale=N*.825/([5.65,5.1,5.65][state.shape]+2*r)
 const ox=N/2-scale*(loX+hiX)/2,oy=N*.487-scale*(loY+hiY)/2
 function ring(k,tilt){
  const [x,y,z]=centers[k],l=turn(path(k*tau/rows-.0001)),h=turn(path(k*tau/rows+.0001))
  const [u,v,w]=unit(...h.map((p,j)=>p-l[j]))
  const axis=turn([0,0,1]),[i,j,f]=unit(v*axis[2]-w*axis[1],w*axis[0]-u*axis[2],u*axis[1]-v*axis[0])
  const p=v*f-w*j,d=w*i-u*f,e=u*j-v*i,ring=[]
  const near=[]
  for(let s=0;s<rows;s+=6){
   const delta=centers[s],A=delta[0]-x,B=delta[1]-y,C=delta[2]-z,D=A*A+B*B+C*C
   if(D>2*r*r&&D<18)near.push([A,B,C,D])
  }
  for(let c=0;c<cols;c++){
   const angle=c*tau/cols,ca=cos(angle)*cos(tilt),sa=sin(angle)*cos(tilt),st=sin(tilt)
   const X=ca*i+sa*p+u*st,Y=ca*j+sa*d+v*st,Z=ca*f+sa*e+w*st
   let occ=0
   for(const [A,B,C,D] of near){
    const dot=A*X+B*Y+C*Z
    if(dot>r)occ+=(dot-r)*r*r/Math.pow(max(.24,D-2*dot*r+r*r),1.5)
   }
   ring.push([ox+(x+r*X)*scale,oy+(y+r*Y)*scale,z+r*Z,X,Y,.18+.82*exp(-.65*occ)])
  }
  rings.push(ring)
 }
 if(coil)for(let k=-14;k<0;k++)ring(0,PI*k/28)
 for(let k=0;k<=rows;k++)ring(k,0)
 if(coil)for(let k=1;k<=14;k++)ring(rows,PI*k/28)
 function tri(A,B,C){
  const x=A[0],y=A[1],bx=B[0]-x,cx=C[0]-x,by=B[1]-y,cy=C[1]-y,det=bx*cy-cx*by
  if(Math.abs(det)<1e-6)return
  let left=max(0,Math.ceil(min(x,B[0],C[0]))),right=min(N-1,Math.floor(max(x,B[0],C[0]))),bot=min(N-1,Math.floor(max(y,B[1],C[1])))
  for(let py=max(0,Math.ceil(min(y,B[1],C[1])));py<=bot;py++)for(let px=left;px<=right;px++){
   const m=((px-x)*cy-(py-y)*cx)/det,n=((py-y)*bx-(px-x)*by)/det,o=1-m-n
   if(m<-.00001||n<-.00001||o<-.00001)continue
   const z=A[2]*o+B[2]*m+C[2]*n,k=py*N+px
   if(z<=depth[k])continue
   depth[k]=z;nx[k]=o*A[3]+m*B[3]+n*C[3];ny[k]=o*A[4]+m*B[4]+n*C[4];ao[k]=o*A[5]+m*B[5]+n*C[5]
  }
 }
 for(let k=1;k<rings.length;k++){
  const P=rings[k-1],Q=rings[k]
  for(let c=0;c<cols;c++){let j=(c+1)%cols;tri(P[c],P[j],Q[c]);tri(Q[c],P[j],Q[j])}
 }
}
function draw(dim=660){
 mesh(dim)
 const rgb=finish[names[state.chip]].slice(1).match(/../g).map(s=>parseInt(s,16))
 const [l,m,h]=unit(state.x/62,-state.y/62,.78),[u,v,w]=unit(l,m,h+1),data=im.data
 for(let k=0;k<N*N;k++){
  const o=k*4
  if(depth[k]<-100){data[o+3]=0;continue}
  const x=nx[k],y=ny[k],z=sqrt(max(0,1-x*x-y*y)),oc=ao[k]
  const D=x*l+y*m+z*h,H=x*u+y*v+z*w
  const diffuse=(.5+.49*max(-.33,D)+.14*z-.065*y)*oc
  const edge=1-z,gloss=coating.shine*.01
  const strip=clamp(1.45-((x-u)*4.8)**8-((y-v)*13.3)**6,0,1)
  const side=clamp(1.6-((x-.83)*25)**4-((y+.03)*2.4)**6,0,1)
  const spec=(strip*.69+side*.37+.17*max(H,0)**28+edge**4*.56+.095*max(0,-y)**4)*gloss*oc
  const grain=coating.texture*(((k*37171%2767)*(k*71%277)%991)/991-.5)
  for(let c=0;c<3;c++){
   const col=rgb[c]*diffuse+(6+edge*edge*19)*oc
   data[o+c]=col+(255-col)*spec+grain
  }
  data[o+3]=255
 }
 ctx.putImageData(im,0,0)
}
function paint(quick=false){
 forms.forEach((f,i)=>f.setAttribute('aria-pressed',i===state.shape))
 chips.forEach((c,i)=>{c.setAttribute('aria-pressed',i===state.chip);c.style.setProperty('--chip',finish[names[i]])})
 root.style.setProperty('--sample',finish[names[state.chip]])
 q('.name').textContent=names[state.chip]
 canvas.setAttribute('aria-label',names[state.chip]+' '+forms[state.shape].textContent)
 q('.pad').style.setProperty('--x',(50+state.x*.41)+'%')
 q('.pad').style.setProperty('--y',(50-state.y*.36)+'%')
 const signed=n=>(n<0?'−':'+')+String(Math.abs(n)).padStart(2,'0')
 q('.coords').textContent='X '+signed(state.x)+'  Y '+signed(state.y)
 rot.value=state.yaw;light[0].value=state.x;light[1].value=state.y
 cancelAnimationFrame(req)
 req=requestAnimationFrame(()=>draw(quick?320:660))
}

function restore(s){
 const v=s?.privateContent
 if(v)for(const [key,low,high] of [['shape',0,2],['chip',0,3],['x',-100,100],['y',-100,100],['yaw',-180,180],['pitch',-90,90]])if(Number.isInteger(v[key]))state[key]=clamp(v[key],low,high)
 paint()
}
function home(){state.yaw=state.pitch=0;paint()}
q('.home').onclick=home
forms.forEach((b,i)=>b.onclick=()=>{state.shape=i;home()})
chips.forEach((b,i)=>b.onclick=()=>{state.chip=i;paint()})
function drag(box,object){
 let start
 const move=e=>{
  if(!start)return
  const r=box.getBoundingClientRect()
  if(object){
   state.yaw=(Math.round(start[2]+(e.clientX-start[0])*270/r.width)+3780)%360-180
   state.pitch=clamp(Math.round(start[3]+(e.clientY-start[1])*220/r.height),-90,90)
  }else{
   state.x=clamp(Math.round(((e.clientX-r.left)/r.width-.5)*100/.41),-100,100)
   state.y=clamp(Math.round((.5-(e.clientY-r.top)/r.height)*100/.36),-100,100)
  }
  paint(true)
 }
 box.onpointerdown=e=>{
  if(e.target.tagName!=='INPUT')return
  e.preventDefault();e.target.focus({preventScroll:true});box.setPointerCapture(e.pointerId)
  start=[e.clientX,e.clientY,state.yaw,state.pitch];move(e)
 }
 box.onpointermove=move
 box.onlostpointercapture=()=>{if(start){start=null;paint()}}
}
drag(q('.stage'),true);drag(q('.pad'),false)
for(const [i,k] of [[rot,'yaw'],[light[0],'x'],[light[1],'y']]){
 i.oninput=()=>{state[k]=+i.value;paint()}
 i.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const vertical=['ArrowUp','ArrowDown'].includes(e.key),key=i===rot?(vertical?'pitch':'yaw'):(vertical?'y':'x'),bound=key==='yaw'?180:key==='pitch'?90:100
  state[key]=clamp(state[key]+(['ArrowUp','ArrowRight'].includes(e.key)?5:-5),-bound,bound);paint()
 }
}
restore()
})();
(()=>{
const root=document.getElementById('cmdawn'),q=s=>root.querySelector(s),wheel=q('.wheel'),buttons=[...root.querySelectorAll('button')],dial=q('input'),can=q('canvas'),ctx=can.getContext('2d')
const {PI,sin,cos,round,min,max}=Math
const times=[26,48,70,88],style={color:'#ff4e2c',stars:true}
let t=70
for(let k=0;k<12;k++){const e=document.createElement('i');e.className='mark';e.style.setProperty('--angle',k*30+'deg');wheel.append(e)}
const pt=(a,r)=>[r*sin(a*PI/180),-r*cos(a*PI/180)].join(' ')
let ticks=''
for(let n=0;n<96;n++){
 const a=n*3.75,hr=n%4===0
 ticks+='<path d="M'+pt(a,137)+'L'+pt(a,hr?125:132)+'" stroke="'+(hr?'#fafafa':'#939498')+'" stroke-width="'+(hr?2.5:1.2)+'"/>'
 if(hr)ticks+='<path d="M'+pt(a-6.5,115)+'A115 115 0 0 1 '+pt(a+6.5,115)+'" fill="none" stroke="'+(n<=24||n>=72?'var(--orange)':'#505465')+'" stroke-width="9"/>'
}
q('.ticks').innerHTML=ticks
const palettes=[
 ['10132c','454879','c0b7ce','414568','282e52','171f3e','0b1128','363d65'],
 ['954d77','ff9160','ffdc91','d66f5b','99485c','5e3651','211e39','f38866'],
 ['4a9edf','bfe4ea','fff0cf','a5bac3','6a9ab5','40758c','123f51','65b7c6']
].map(p=>p.map(h=>h.match(/../g).map(x=>parseInt(x,16))))
function draw(){
 let seed=724
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const u=t/4,dist=Math.abs(12-u),light=min(2,max(0,dist>5?(8-dist)/2:1.5+(5-dist)/6)),j=min(1,Math.floor(light)),f=light-j
 const c=palettes[j].map((v,i)=>'rgb('+v.map((n,k)=>round(n*(1-f)+palettes[j+1][i][k]*f)).join(',')+')')
 const sky=ctx.createLinearGradient(0,0,0,466)
 sky.addColorStop(0,c[0]);sky.addColorStop(.71,c[1]);sky.addColorStop(1,c[2]);ctx.fillStyle=sky;ctx.fillRect(0,0,880,680)
 if(style.stars){ctx.fillStyle='white';ctx.globalAlpha=max(0,1-light);for(let i=0;i<95;i++){let x=rand()*880,y=rand()*325,s=1+rand()*2;ctx.fillRect(x,y,s,s)}ctx.globalAlpha=1}
 const day=dist<=6.5,phase=day?(u-5.5)/13:((u+5.5)%24)/11,x=165+550*phase,y=day?304-184*sin(phase*PI):286-150*sin(phase*PI)
 const glow=ctx.createRadialGradient(x,y,39,x,y,210);glow.addColorStop(0,day?'#fff0b47d':'#e9eaff40');glow.addColorStop(1,'#fff4b500')
 ctx.fillStyle=glow;ctx.fillRect(0,0,880,470)
 ctx.fillStyle=day?'#fff7ce':'#f8f4ff';ctx.beginPath();ctx.arc(x,y,day?53:34,0,2*PI);ctx.fill()
 function poly(points,color){ctx.fillStyle=color;ctx.beginPath();for(let p of points)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill()}
 function pine(x,y,h,color){poly([[x,y-h],[x+.16*h,y],[x-.16*h,y]],color)}
 for(let k=0;k<3;k++){
  let ridge=[]
  for(let a=-5;a<=890;a+=5){
   let h=338+k*60+sin(a/69+7*k)*33+cos(a/27-k)*7+rand()*6-(k===0?max(0,125-Math.abs(a-292)*.94):0)
   if(k===2)h=442-72*Math.pow(Math.abs(a-477)/480,2)+sin(a/64)*12
   ridge.push([a,h])
   if(k===2)pine(a,h+4,6+rand()*28,c[k+3])
  }
  poly([[0,500],...ridge,[890,500]],c[k+3])
 }
 ctx.fillStyle=c[7];ctx.fillRect(0,459,880,230)
 ctx.save();ctx.translate(0,918);ctx.scale(1,-1);ctx.globalAlpha=.45;ctx.drawImage(can,0,0);ctx.restore()
 for(let n=0;n<280;n++){
  const a=x+(rand()-.5)*225,b=462+rand()*220
  ctx.fillStyle=day?'#fff3b5':'#adbeee';ctx.globalAlpha=(.65-rand()*.55)*(1-Math.abs(a-x)/115)
  ctx.fillRect(a,b,rand()*58+4,1+rand()*3)
 }
 ctx.globalAlpha=1
 poly([[0,460],[106,502],[346,566],[518,680],[0,680]],c[6])
 poly([[880,455],[777,492],[704,525],[600,574],[880,561]],c[6])
 for(let i=0;i<64;i++){
  let a=rand()*325;pine(a,470+a*.35,40+rand()*155*(1-a/380),c[6])
  a=700+rand()*181;pine(a,551-(a-700)*.29,28+rand()*106*(a-680)/200,c[6])
 }
 ctx.fillStyle=c[6];ctx.fillRect(716,484,70,38)
 poly([[704,484],[750,448],[798,484]],c[6])
 ctx.fillStyle=light<1.55?'#ffd083':c[3];ctx.fillRect(731,490,9,13);ctx.fillRect(748,490,9,13)
}
function render(){
 const time=String(Math.floor(t/4)).padStart(2,'0')+':'+String(t%4*15).padStart(2,'0')
 q('.time output').textContent=time
 q('.time span').textContent=t<22||t>74?'Night':t<30?'Dawn':t<45?'Morning':t<53?'Noon':t<66?'Afternoon':'Dusk'
 root.style.setProperty('--turn',(t*3.75-180)+'deg')
 root.style.setProperty('--orange',style.color)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',t===times[i]))
 dial.value=t;dial.setAttribute('aria-valuetext',time);can.setAttribute('aria-label','Mountain lake at '+time)
 draw()
}

function restore(s){const n=s?.privateContent?.step;if(Number.isInteger(n)&&n>=0&&n<=95)t=n;render()}
buttons.forEach((b,i)=>b.onclick=()=>{t=times[i];render()})
function move(e){
 if(!dial.hasPointerCapture(e.pointerId))return
 const r=dial.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 if(Math.hypot(dx,dy)<r.width*.13)return
 t=(round(Math.atan2(dx,-dy)*48/PI)+144)%96;render()
}
dial.onpointerdown=e=>{e.preventDefault();dial.focus({preventScroll:true});dial.setPointerCapture(e.pointerId);move(e)}
dial.onpointermove=move
dial.oninput=()=>{t=+dial.value;render()}
restore()
})();
(()=>{
const root=document.getElementById('budgrid'),q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
const type=['Orbit','Twins','Seed'],colors={Orange:'#ff522f',Mint:'#c2d7cb',Indigo:'#495c9c',Stone:'#d6d3cd'},names=Object.keys(colors)
const original=[0,1,0,1,3,2,3,2,0,1,0,1,3,2,3,2],state={turns:original.slice(),shape:0,dye:0},style={ink:'#25262b'}
const button=(parent,fn)=>{const b=document.createElement('button');b.type='button';b.onclick=fn;q(parent).append(b);return b}
function stamp(i){return '<span class="stamp '+type[i].toLowerCase()+'"><b></b>'+(i===0?'<i></i>':'<b></b>')+'</span>'}
const tiles=original.map((_,i)=>button('.tiles',()=>{state.turns[i]++;render()}))
const tools=type.map((name,i)=>{const b=button('.stamps',()=>{state.shape=i;render()});b.innerHTML=stamp(i);b.setAttribute('aria-label',name);return b})
const paints=names.map((n,i)=>{const b=button('.paints',()=>{state.dye=i;render()});b.setAttribute('aria-label',n);return b})
function render(){
 const pigment=names[state.dye]
 root.style.setProperty('--dye',colors[pigment])
 root.style.setProperty('--paint',state.dye===2?'#e7eafa':style.ink)
 root.style.setProperty('--print',colors[pigment])
 all('output')[0].textContent=type[state.shape];all('output')[1].textContent=pigment
 tiles.forEach((b,i)=>{
  if(b.dataset.id!==String(state.shape)){b.innerHTML='<span class="shadow">'+stamp(state.shape)+'</span>';b.dataset.id=state.shape}
  const a=45+90*state.turns[i]
  b.style.setProperty('--turn',a+'deg');b.style.setProperty('--lit',135-a+'deg')
  b.setAttribute('aria-label','Rotate tile '+(i+1)+', '+a%360+' degrees')
 })
 tools.forEach((b,i)=>b.setAttribute('aria-pressed',state.shape===i))
 paints.forEach((b,i)=>{b.setAttribute('aria-pressed',state.dye===i);b.style.setProperty('--swatch',colors[names[i]])})
}

function restore(data){
 const s=data?.privateContent
 if(s&&Number.isInteger(s.shape)&&type[s.shape]&&Number.isInteger(s.dye)&&names[s.dye]&&Array.isArray(s.turns)&&s.turns.length===16&&s.turns.every(Number.isSafeInteger))Object.assign(state,{shape:s.shape,dye:s.dye,turns:s.turns.slice()})
 render()
}
q('.mix').onclick=()=>{state.turns=state.turns.map(n=>n+1+Math.floor(Math.random()*3));render()}
q('.undo').onclick=()=>{state.turns=original.slice();render()}
restore()
})();
(()=>{
const root=document.getElementById('ml26'),q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
const presets=[[.42,0,.58,1],[.25,.25,.75,.75],[.55,0,.85,.45],[.15,.55,.45,1]],keys=all('.seat button'),handles=all('.knuckle'),plot=q('.plot'),go=q('.go'),duration=q('select')
const fixed=n=>n.toFixed(2),normal=n=>Math.round(Math.max(0,Math.min(1,n))*100)/100
let points=presets[0].slice(),raf,active=-1
function sample(a,b,t){return 3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t}
function motion(time){
 let low=0,high=1
 for(let i=0;i<18;i++){let t=(low+high)/2;if(sample(points[0],points[2],t)<time)low=t;else high=t}
 const pos=sample(points[1],points[3],(low+high)/2)
 q('.traveler').style.setProperty('--p',pos)
 q('.progress-dot').style.left=time*100+'%';q('.progress-dot').style.top=(1-pos)*100+'%'
 q('.scan').setAttribute('d','M'+300*time+' 200V'+200*(1-pos)+'H0')
}
function halt(){
 cancelAnimationFrame(raf)
 q('.progress-dot').style.display='none';q('.scan').setAttribute('d','')
 go.classList.remove('running')
}
function render(){
 halt()
 const [a,b,c,d]=points.map((n,i)=>i%2?200*(1-n):300*n)
 const line='M0 200C'+[a,b,c,d,300,0].join(' ')
 q('.path').setAttribute('d',line)
 q('.area').setAttribute('d',line+'V200Z')
 q('.arms').setAttribute('d','M0 200L'+a+' '+b+'M300 0L'+c+' '+d)
 handles.forEach((h,i)=>{
  h.style.left=points[2*i]*100+'%';h.style.top=(1-points[2*i+1])*100+'%'
  const desc=fixed(points[2*i])+', '+fixed(points[2*i+1])
  h.setAttribute('aria-label',(i?'Second':'First')+' handle '+desc+', use arrow keys')
  all('.pairs span')[i].textContent=desc
 })
 const match=presets.findIndex(row=>row.every((v,k)=>points[k]===v))
 keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===match))
 q('output').textContent=match<0?'Custom':keys[match].textContent
 q('.formula').textContent='cubic-bezier('+points.join(', ')+')'
 q('.traveler').style.setProperty('--p',.18)
}
function run(){
 halt();go.classList.add('running')
 q('.progress-dot').style.display='block'
 const start=performance.now()
 function frame(now){
  const t=Math.max(0,Math.min(1,(now-start)/Number(duration.value)))
  motion(t)
  if(t<1)raf=requestAnimationFrame(frame);else halt()
 }
 frame(start)
}

function restore(snapshot){
 const data=snapshot?.modelContent
 if(data&&Array.isArray(data.curve)&&data.curve.length===4&&data.curve.every(Number.isFinite))points=data.curve.map(normal)
 if([500,1000,2000,3000].includes(data?.durationMs))duration.value=data.durationMs
 render()
}
keys.forEach((b,i)=>b.onclick=()=>{points=presets[i].slice();render();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run()})
go.onclick=run
duration.onchange=()=>{render()}
handles.forEach((h,i)=>{
 h.onpointerdown=e=>{
  e.preventDefault();h.focus({preventScroll:true});active=i;h.setPointerCapture(e.pointerId)
 }
 h.onpointermove=e=>{
  if(i!==active||!h.hasPointerCapture(e.pointerId))return
  const r=plot.getBoundingClientRect()
  points[2*i]=normal((e.clientX-r.left)/r.width);points[2*i+1]=normal(1-(e.clientY-r.top)/r.height)
  render()
 }
 h.onlostpointercapture=()=>{active=-1}
 h.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const k=i*2+(['ArrowUp','ArrowDown'].includes(e.key)?1:0)
  points[k]=normal(points[k]+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)*(e.shiftKey?.1:.01))
  render()
 }
})
restore()
})();
(()=>{
 const root=document.getElementById('cmf-slide'),q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
 const maps=[["......","..#..*","*...#.",".#....","...*..","@.#..."],["...#.*",".#.*..",".#..#.","..*...","...#..","@....."],["*..#.@","..#...",".*...#","...#..","#..*..","..#..."]].map(a=>a.join(''))
 let level=0,history=[],current,done=false,anim
 const cells=[...maps[0]].map(()=>q('.cells').appendChild(document.createElement('span')))
 const dirs=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']
 function fresh(){current={p:maps[level].indexOf('@'),stars:[]};history=[]}
 
 function restore(s){
  const d=s?.privateContent
  const ok=n=>Number.isInteger(n)&&n>=0&&n<36,valid=o=>o&&ok(o.p)&&Array.isArray(o.stars)&&o.stars.every(ok)
  if(d&&Number.isInteger(d.level)&&maps[d.level]&&valid(d.current)&&Array.isArray(d.history)&&d.history.every(valid)){
   level=d.level;current=d.current;history=d.history.slice()
  }
  render()
 }
 function render(){
  const n=current.stars.length
  q('.level').textContent='BOARD 0'+(level+1)
  q('output').textContent=n===3?'CLEARED':n+' / 3 COLLECTED'
  q('.undo').disabled=!history.length
  cells.forEach((c,i)=>c.className=maps[level][i]==='#'?'wall':maps[level][i]==='*'&&!current.stars.includes(i)?'beacon':'')
  q('.ball').style.left=((current.p%6+.5)/6*100)+'%'
  q('.ball').style.top=((Math.floor(current.p/6)+.5)/6*100)+'%'
  done=n===3;q('.next').hidden=!done;q('.next').textContent=level===2?'Play again':'Next board →'
 }
 function move(k){
  if(done)return
  const d=[-6,1,6,-1][k],map=maps[level],stars=current.stars.slice()
  let p=current.p
  while(map[p+d]&&map[p+d]!=='#'&&(Math.abs(d)===6||Math.floor((p+d)/6)===Math.floor(p/6))){
   p+=d;if(map[p]==='*'&&!stars.includes(p))stars.push(p)
  }
  q('.pad').style.transform='translate('+[0,3,0,-3][k]+'px,'+[-3,0,3,0][k]+'px)'
  clearTimeout(anim);anim=setTimeout(()=>q('.pad').style.transform='',140)
  if(p===current.p)return
  history.push(current);current={p,stars};render()
 }
 all('.pad button').forEach((b,i)=>b.onclick=()=>move(i))
 q('.undo').onclick=()=>{if(history.length){current=history.pop();render()}}
 q('.restart').onclick=()=>{fresh();render()}
 q('.next').onclick=()=>{level=(level+1)%3;fresh();render();q('.pad button').focus({preventScroll:true})}
 root.onkeydown=e=>{if(dirs.includes(e.key)){e.preventDefault();move(dirs.indexOf(e.key))}}
 let start
 q('.board').onpointerdown=e=>{if(!done){start=[e.clientX,e.clientY];q('.board').setPointerCapture(e.pointerId)}}
 q('.board').onpointerup=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null
  if(Math.max(Math.abs(dx),Math.abs(dy))>12)move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)
 }
 q('.board').onpointercancel=()=>start=null
 fresh();restore()
})();