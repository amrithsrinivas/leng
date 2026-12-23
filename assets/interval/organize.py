"""Run once after saving the hero view to set up a clean inspection workspace."""
import bpy as b
from mathutils import Vector
from pathlib import Path
s=b.context.scene
def collection(name,parent):
 c=b.data.collections.new(name);parent.children.link(c);return c
product=collection('INTERVAL 01',s.collection)
bins={key:collection(key,product) for key in ['01 Housing','02 Display','03 Controls','04 Encoder','05 Edge','06 Charging assembly']}
bins['07 Studio']=collection('07 Studio',s.collection)
proxies={}
def control(name,pivot,binid):
 obj=b.data.objects.new(name,None);bins[binid].objects.link(obj)
 obj.location=Vector(pivot)/1000;obj.empty_display_size=.005
 obj.empty_display_type='CIRCLE';proxies[name]=obj
control('Turn around Z',(47,-25,22),'04 Encoder')
control('Press play',(-48.45,-25,23),'03 Controls')
control('Press reset',(-18.97,-25,23),'03 Controls')
control('Slide along X',(45.24,-45,14.92),'05 Edge')
b.context.view_layer.update()
for ob in list(s.objects):
 if ob in proxies.values():continue
 name=ob.name
 parent=None
 if ob.type!='MESH' or name=='Plinth':dest='07 Studio'
 elif name.startswith(('Wheel','Knurl','DialEdge','EncoderFace','Pointer')):
  dest='04 Encoder';parent='Turn around Z'
 elif name.startswith(('Plus','Sign','Tick','Encoder')):dest='04 Encoder'
 elif name.startswith(('Run','Return','Play','Repeat','Key','Acoustic')):
  dest='03 Controls'
  if name.startswith(('Run','Play')):parent='Press play'
  if name.startswith(('Return','Repeat')):parent='Press reset'
 elif name.startswith(('Mask','Glass','Lens','OLED','Crystal','Charge','Cells','Mode','Status','State','Standby','Lit','Separator','Time','Reserve')):dest='02 Display'
 elif name.startswith(('Lock','Switch','Ribs','Brand','Logo','Model','Socket','Flange','Jack','Tongue','Pins','Voltage')):
  dest='05 Edge'
  if name.startswith(('Switch','Ribs')):parent='Slide along X'
 elif name.startswith(('Foot','FrameSeal','Lid','Pan','Vent','DriveCase','SeatCase','FastenerCase')):dest='01 Housing'
 else:dest='06 Charging assembly'
 for c in list(ob.users_collection):c.objects.unlink(ob)
 bins[dest].objects.link(ob)
 if parent:
  ob.parent=proxies[parent];ob.matrix_parent_inverse=ob.parent.matrix_world.inverted()
 if dest=='07 Studio' or name in ('Crystal','ServiceWindow'):ob.hide_set(True)
for screen in b.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.overlay.show_overlays=False
   v.shading.type='SOLID';v.shading.color_type='MATERIAL';v.shading.show_cavity=True
   v.shading.cavity_type='WORLD';v.shading.curvature_ridge_factor=.6
   v.clip_start=.0001;v.clip_end=50
   v.region_3d.view_rotation=s.camera.rotation_euler.to_quaternion()
   v.region_3d.view_distance=.235;v.region_3d.view_location=(0,0,.013)
s.display.matcap_ssao_distance=.0015
b.context.view_layer.update()
assert all(not ob.hide_render for ob in s.objects)
print({k:len(v.objects) for k,v in bins.items()})
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(Path('interval.blend').resolve()),compress=True)
