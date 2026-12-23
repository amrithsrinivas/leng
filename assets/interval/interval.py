"""Leng / Interval 01. All distances in mm. Run from this directory."""
from math import sin,cos,pi,radians,atan2
from pathlib import Path
import sys
import numpy as np
from sculta_studio import Scene,Material
from sculta_studio.scene import vec,rows,num
s=Scene()
def finish(n,h,m=0,r=.38,**args):return Material(n,h,m,r,**args)
orange=finish("Caldera polymer","FF5216",.04,.33)
base=finish("Deep vermilion","eb4310",.04,.38)
edge=finish("Vermilion seal","84240d",.1)
black=finish("Graphite","212327",.15,.3)
rubber=finish("Carbon rubber","17181c",.02,.59)
shadow=finish("Inside","08090b",0,.62)
al=finish("Turned aluminium","d9dde0",.91,.29)
steel=finish("Polished edge","e2e4e5",.94,.16)
ti=finish("Titanium","87898d",.84,.31)
key=finish("Slate key","27282c",.1,.41)
ivory=finish("Chalk key","f5f3ec",.05,.31)
ink=finish("Carbon ink","271d1b",.01,.47)
screen=finish("Black matrix","0b0c10",.05,.22)
glass=finish("Optical glass","ffffff",0,.035,transmission=1)
led=finish("Ice phosphor","fff9e9",r=.24,glow=1.65)
ember=finish("Fire phosphor","ff4811",r=.24,glow=1.16)
dormant=finish("Dormant pixel","25272b",.12,.31)
legend=finish("Silver print","e5e5df",.03,.32,glow=.22)
# Filleted profiles with independent plan and elevation radii
def contour(w,d,r,n=14):
 r=min(r,w/2-.0005,d/2-.0005)
 return [(sx*(w/2-r)+r*cos(t),sy*(d/2-r)+r*sin(t))
   for j,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
   for t in np.linspace(pi*j/2,pi*(j+1)/2,n+1)]
def profile(w,d,r,z,h,b=.3,top=None,n=12):
 t=top if top is not None else b
 rings=[]
 for e,ang,a in [(b,np.linspace(-pi/2,0,6),z+b),(t,np.linspace(0,pi/2,6),z+h-t)]:
  for theta in ang:
   k=e*(1-cos(theta))
   rings.append("("+num(a+e*sin(theta))+","+rows(contour(w-2*k,d-2*k,r-k,n))+")")
 return 'loft(['+','.join(rings)+'])'
def body(name,x,y,w,d,r,z,h,mat,b=.3,top=None,**kw):
 return s.add(name,profile(w,d,r,z,h,b,top),mat,at=(x,y,0),**kw)
def slab(w,d,r,z,h):return f'extrude2d({rows(contour(w,d,r))},{z},{z+h})'
def pill(name,x,y,w,d,r,z,h,m,**kw):
 s.add(name,slab(w,d,r,0,h),m,at=(x,y,z),**kw)
def disc(name,x,y,z,r,h,m,**kw):
 s.cylinder(name,r,h,m,at=(x,y,z+h/2),segs=112,**kw)
def cut(expr,x,y,z=0):return ' | cut('+expr+',at='+vec((x,y,z))+')'
W,D,R=146,90,15
K=(47,-25)
Y=16
B=-25
# Clamshell and waist
floor=profile(W-.2,D-.2,R,1.25,7.72,4,.62)
case=profile(W,D,R,9.48,12.52,.6,3.1)
case+=cut(slab(135.2,47.4,10,-2,5),0,Y,22)+cut(slab(61,25,12.49,-2,5),-37,B,22)
case+=cut('cyl(14.9,6,segs=112)',*K,23)
body('FrameSeal',0,0,144.9,88.9,14.55,8.94,.58,edge,.14)
# Screen surround and real compound keys
body('GlassSeat',0,Y,135,47.2,9.9,19.95,2.16,edge,.24)
body('LensFerrule',0,Y,134.45,46.65,9.6,20.9,1.52,ti,.29)
body('Mask',0,Y,133.6,45.8,9.25,21.5,1,black,.23)
body('OLED',0,Y,131.4,43.6,8.25,22.28,.3,screen,.09)
body('KeySeat',-37,B,60.8,24.8,12.35,19.94,1.72,edge,.48)
body('KeyShadow',-37,B,59.3,23.35,11.64,21.43,.33,shadow,.1)
for name,x,w,col in [('Run',-48.45,35,key),('Return',-18.97,21.65,ivory)]:
 body(name+'Collar',x,B,w-.46,21.05,10.5,21.7,1.13,rubber,.26)
 body(name,x,B,w,21.65,10.82,22.71,3.51,col,.43,1.42)
disc('EncoderWell',*K,19.96,14.82,1.92,shadow)
s.lathe('EncoderBezel',[(13.8,21.78),(14.8,21.78),(14.8,22.05),(14.5,22.28),(13.94,22.28),(13.8,22.13)],ti,ring=True,at=(*K,0),segs=128)
s.lathe('Wheel',[(12.6,21.84),(12.6,22.72),(13.25,23.1),(13.25,29.15),(12.83,29.57)],al,at=(*K,0),segs=128)
for i,x in enumerate([-50,50]):
 body('Foot'+str(i),x,0,8,61,3.99,0,1.42,rubber,.55,.17)
if '--study' in sys.argv:
 s.add('Pan',floor,base)
 s.add('Lid',case,orange)
 s.export('proofs/shape')
 sys.exit()


# Convert the same WOFF2 outlines the site uses into solids. No font needed at view time.
import base64,re,io
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont
from shapely.geometry import Polygon,LineString
from shapely import affinity
data=Path('type/fonts.css')
fonts=[]
for i,t in enumerate(re.findall('base64,([^)]*)',data.read_text())):
 f=TTFont(io.BytesIO(base64.b64decode(t)))
 if 'fvar' in f:f=instantiateVariableFont(f,{'wght':700 if i==0 else 600})
 fonts.append(f)
class Outlines(BasePen):
 def _moveTo(self,p):self.path=[p]
 def _lineTo(self,p):self.path.append(p)
 def _qCurveToOne(self,p1,p2):
  a,b,c=map(np.array,(self.path[-1],p1,p2))
  for t in (.2,.4,.6,.8,1):self.path.append(a*(1-t)**2+b*2*t*(1-t)+c*t*t)
 def _closePath(self):
  shape=Polygon(self.path).buffer(0)
  self.shape=self.shape.symmetric_difference(shape)
def solid(name,poly,h,m,at,rot=(0,0,0)):
 if poly.geom_type=='MultiPolygon':
  for i,p in enumerate(poly.geoms):solid(name+'p'+str(i),p,h,m,at,rot)
  return
 s.extrude(name,list(poly.exterior.coords)[:-1],h,m,holes=[list(t.coords)[:-1] for t in poly.interiors],at=at,rot=rot,smooth=25)
def label(name,txt,at,height,m,font=2,space=.09,align='center',rot=(0,0,0),depth=.034):
 f=fonts[font];gs=f.getGlyphSet();cmap=f.getBestCmap()
 scale=height/f['OS/2'].sCapHeight
 pen=Outlines(gs);strips=[];pos=0
 for c in txt:
  glyph=gs[cmap[ord(c)]]
  if c!=' ':
   pen.shape=Polygon();glyph.draw(pen)
   strips.append(affinity.translate(affinity.scale(pen.shape,scale,scale,origin=(0,0)),pos,0))
  pos+=glyph.width*scale+space*height
 off={'center':(pos-space*height)/2,'left':0,'right':pos-space*height}[align]
 for j,p in enumerate(strips):
  solid(name+str(j),affinity.translate(p,-off,-height/2).simplify(.006),depth,m,at,rot)
# Matrix modules and the fill gauge share a single optically bonded cover.
face=22.578
glyph=['0e11111111110e','040c040404040e','0e11110204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e']
points=[[],[],[]]
for ch,cx in zip('25:00',[-33.1,-14.15,0,14.15,33.1]):
 for j in range(7):
  for k in ([2] if ch==':' else range(5)):
   on=j in (2,4) if ch==':' else int(glyph[int(ch)][j*2:j*2+2],16)&(16>>k)
   points[(2 if ch==':' else 1) if on else 0].append((cx+3.43*(k-2),15.7+3.43*(3-j),face+.039))
for name,ps,mat in zip(('Standby','Lit','Separator'),points,(dormant,led,ember)):
 s.instances(name,'cyl(1.345,.08,segs=32)',ps,mat)
disc('StatusLamp',-58.25,32.2,face,1.23,.081,ember)
label('Mode','FOCUS',(-54.6,32.18,face),2.28,legend,3,.14,'left')
label('State','READY',(48.6,32.18,face),2.06,legend,2,.1,'right')
pill('Charge',55.68,32.18,7.85,3.59,.78,face,.036,legend)
pill('ChargeInterior',55.68,32.18,7.03,2.77,.35,face+.035,.02,screen)
pill('ChargePost',60.2,32.18,.65,1.53,.3,face,.05,legend)
s.instances('Cells','box(1.29,2.07,.022)',[(53.2+i*1.63,32.18,face+.065) for i in range(3)],legend)
for tag,m,ran in [('Time',ember,range(48)),('Reserve',dormant,range(48,60))]:
 s.instances(tag,slab(1.36,2.24,.19,0,.059),[((i-29.5)*2.012,.04,face) for i in ran],m)
body('Crystal',0,Y,132.57,44.77,8.72,22.661,.79,glass,.08,.36)
# Optical and tactile indexing. Finer grip ridges terminate between two turned lips.
s.radial('Knurl','box(.57,.37,5.43) | bevel(all,.123,segs=2)',108,13.29,ti,center=(*K,26.11))
for i,z in enumerate([23.18,29.04]):
 s.lathe('WheelLip'+str(i),[(13.18,z-.13),(13.44,z-.13),(13.52,z),(13.42,z+.14),(13.18,z+.14)],steel,ring=True,segs=128,at=(*K,0))
s.lathe('DialEdge',[(12,29.43),(13,29.43),(12.82,29.73),(12.32,29.97),(12,29.97)],steel,ring=True,segs=128,at=(*K,0))
disc('EncoderFace',*K,29.51,12.08,.51,al)
def polar(r,a):return (K[0]+r*cos(radians(a)),K[1]+r*sin(radians(a)))
pill('Pointer',*polar(8.57,119),5.12,1.04,.51,30.015,.047,black,rot=(0,0,119))
for i in range(37):
 angle=219-258*i/36
 major=i%6==0;length=1.75 if major else .94
 pill('Tick'+str(i),*polar(15.52+length/2,angle),length,.34 if major else .205,.09,21.994,.035,ink,rot=(0,0,angle))
for i,x in enumerate([35.45,58.55]):
 pill('Sign'+str(i),x,-38.76,2.75,.5,.24,21.993,.041,ink)
pill('Plus',58.55,-38.76,.5,2.75,.24,21.993,.041,ink)
solid('Play',Polygon([(-2.24,3.68),(-2.24,-3.68),(3.83,0)]).buffer(.68),.052,ivory,(-48.5,B,26.21))
arc=[(2.92*cos(t),2.92*sin(t)) for t in np.linspace(2.6,-2.67,48)]
arrow=Polygon([(-3.42,.76),(-.52,.97),(-3.21,3.55)])
solid('Repeat',LineString(arc).buffer(.46).union(arrow.buffer(.13)),.052,black,(-18.97,B,26.21))
# Forty ports, counterbored at the surface over a dark receiver.
bores=[]
for i in range(8):
 for j in range(5):
  x,y=12.4+(i-3.5)*3.09,B+(j-2)*3.1
  bores.append((x,y,20.45))
case+= ' | cut(['+','.join('revolve([(0,-1),(.73,-1),(.73,1.31),(.95,1.56),(.95,2.4),(0,2.4)],segs=24) | move'+vec(p) for p in bores)+'])'
s.instances('AcousticMesh','cyl(.76,.12,segs=24)',bores,shadow)


# Front rails. XY artwork rotated so the type faces -Y.
front=(90,0,0)
def sidepad(name,x,y,z,w,d,h,m,b=.07):
 s.add(name,profile(w,d,d/2,0,h,b,n=8),m,at=(x,y,z),rot=front)
case+=cut(slab(20,5.94,2.96,0,4)+' | rot(90,0,0)',41.5,-42,14.92)
sidepad('LockSeam',41.5,-42,14.92,19.87,5.82,2.76,edge,.26)
sidepad('LockRail',41.5,-44.48,14.92,18.97,5.21,.38,black)
sidepad('LockSignal',36.18,-44.78,14.92,6.35,3.08,.15,ivory,.05)
sidepad('Switch',45.24,-44.77,14.92,10.96,4.74,1.79,key,.38)
s.instances('Ribs','box(.44,.49,3.5) | bevel(all,.16,segs=3)',[(45.24+i*1.09,-46.52,14.92) for i in range(-3,4)],black)
label('LockMark','HOLD',(29.28,-44.996,14.9),1.67,ink,3,.09,'right',front)
for i in range(3):
 solid('Brand'+str(i),LineString([(0,0),(1.88 if i<2 else 1.42,4.08 if i<2 else 3.06)]).buffer(.72),.058,ink,(-54.5+i*2.22,-44.99,12.84),front)
label('Logo','leng',(-46.32,-44.997,14.94),4.37,ink,0,-.07,'left',front)
label('Model','INTERVAL  /  01',(-19.8,-44.997,14.85),1.53,ink,2,.1,'center',front)
right=(90,0,90)
case+=cut(slab(11.7,5.55,2.75,0,7)+' | rot(90,0,90)',67,17,14.9)
for name,offset,w,d,h,mat in [('Socket',67,11.62,5.46,5.06,shadow),('Flange',72,10.1,4.42,.29,ti),('Jack',72.23,9.2,3.69,.1,shadow),('Tongue',72.29,6.97,.81,.23,black)]:
 pill(name,offset,17,w,d,d/2,14.9,h,mat,rot=right)
s.instances('Pins','box(.1,.22,.155)',[(72.55,17+i*.5,15.21) for i in range(-5,6)],finish('Contact gold','e4ae50',.7))
label('Voltage','5V',(72.99,7.45,14.97),1.55,ink,3,.09,'center',right)
s.add('Lid',case,orange)

# Underside. The removable back faces -Z. All layout coordinates below are
# specified looking at the back after a half-turn about X.
back=(180,0,0)
copper=finish('Copper winding','dd8554',.86,.27)
graphite=finish('PCB resist','2e3034',.18,.43)
printgrey=finish('Board legend','c2c3c5',.08,.44)
smoke=finish('Clear polycarbonate','f2f5ff',0,.044,transmission=1)
def block(name,x,y,w,d,r,z,h,m,b=.08):
 body(name,x,-y,w,d,r,z,h,m,b)
def under(name,t,x,y,z,size,m=printgrey,font=2,align='left'):
 label(name,t,(x,-y,z+.003),size,m,font,.075,align,back)
floor+=cut(slab(81,65,10,-1,6),0,0)
block('ModuleGasket',0,0,80.88,64.88,9.94,4.04,1,shadow)
block('Subplate',0,0,79,63.1,9.06,3.67,.5,graphite)
s.add('HatchBead',slab(80.59,64.59,9.8,1.25,2.95)+' | cut('+slab(78.94,62.94,8.97,.5,4)+')',ti)
block('ServiceWindow',0,0,78.87,62.87,8.94,1.01,.84,smoke,.26)
A=-10
disc('InductionSeat',A,0,3.17,26.61,.55,black)
disc('Ferrite',A,0,3.04,24.61,.3,shadow)
for i in range(16):
 s.add('Winding'+str(i),f'torus({13.32+.68*i},.328,segs=96,rings=10)',copper,at=(A,0,2.754))
for i,r in enumerate([12.46,24.78,25.28]):
 s.add('Welt'+str(i),f'torus({r},.175,segs=96,rings=10)',ti,at=(A,0,2.976))
disc('CoilHub',A,0,2.54,11.72,.59,graphite)
disc('CoilCore',A,0,2.47,10.98,.16,black)
for i in range(3):
 solid('CoilMark'+str(i),LineString([(0,0),(2.82 if i<2 else 2.12,6.12 if i<2 else 4.59)]).buffer(1.06),.055,orange,(A-4.73+i*3.33,3.06,2.473),back)
s.radial('RadialScale','box(.88,.16,.06)',108,26.06,printgrey,center=(A,0,3.163))
for i in range(6):
 block('Trace'+str(i),20+i*.66,-2,.29,30,.14,3.62,.08,ti,.018)
 block('Pad'+str(i),20+i*.66,12.68,.44,1.4,.2,3.33,.34,copper,.05)
for i in range(3):
 x,y=29,9-i*9.5
 block('IC'+str(i),x,y,7.6,6.56,.59,2.5,1.21,black,.19)
 disc('ID'+str(i),x-2.55,-y-2,2.455,.44,.05,ti)
 under('Chip'+str(i),['P01','T04','Q18'][i],x,y,2.5,1.05,ti,3,'center')
 for side in [1,-1]:
  s.instances('Lead'+str(2*i+(side+1)//2),'box(1.31,.44,.36)',[(x+side*4.36,-y+j*.77,3.3) for j in range(-3,4)],al)
block('Bridge',25.67,20.48,18.75,11.35,1.78,2.32,1.39,ti,.31)
under('BoardID','L  /  01',25.67,21.81,2.32,2.25,shadow,4,'center')
under('Rev','REV. A',25.67,18.16,2.32,1.2,black,3,'center')
for i in range(4):
 block('Contact'+str(i),21.25+i*3.68,-17,2.91,2.8,.6,2.93,.8,copper)
under('Name','INTERVAL',17,-22.8,3.67,2.06)
under('Ser','SN  0001',17,-26.9,3.67,1.54)
def screw(tag,x,y,z,r):
 disc('Seat'+tag,x,y,z+.19,r*1.18,.68,shadow)
 s.add('Fastener'+tag,f'cyl({r},.66,segs=48) | bevel(all,.06,segs=3) | cut(cyl({r*.465},.54,segs=6),at=(0,0,-.33))',ti,at=(x,y,z+.33))
 s.cylinder('Drive'+tag,r*.446,.06,black,segs=6,at=(x,y,z+.257))
for i,(x,y) in enumerate([(-33,-26),(-33,26),(10,-26),(10,26)]):
 screw('Module'+str(i),x,y,2.82,1.09)
for i,(x,y) in enumerate([(x,y) for x in [-61,61] for y in [-32,32]]):
 floor+=cut('cyl(2.76,4,segs=64)',x,y,.22)
 screw('Case'+str(i),x,y,1.4,2.29)
for i in range(5):
 y=3.1*i-6.2
 floor+=cut(slab(6.4,1.21,.605,0,2.53),60,y)
 pill('Vent'+str(i),60,y,6.43,1.24,.62,2.41,.17,shadow)
s.add('Pan',floor,base)
report=s.export('model/interval',preview=1180)
assert not report['warnings'],report['warnings']
for name,p in report['parts'].items():
 assert p['watertight'] and p['consistent_winding'] and not p['degenerate_faces'],name
 assert p['bbox_min'][2]>=-.0001,name

