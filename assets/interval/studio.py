"""Cycles product photography. blender -b -t 8 -P studio.py -- hero 2400 56"""
import bpy as b,sys,os
from math import radians,cos,sin
from mathutils import Vector,Matrix
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
view,width,samples=args[:3]
w=int(width)
out=Path('renders' if w>=1600 else 'proofs')
out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
prefs=b.context.preferences.addons["cycles"].preferences
try:
 prefs.compute_device_type='METAL';prefs.refresh_devices()
 for d in prefs.devices:
  d.use=d.type=='METAL'
  if d.use:s.cycles.device='GPU'
except:pass
c=s.cycles
c.samples=int(samples);c.use_denoising=True;c.adaptive_threshold=.013;c.adaptive_min_samples=5
c.transparent_max_bounces=8;c.max_bounces=9;c.caustics_reflective=False;c.caustics_refractive=False
c.sample_clamp_indirect=3;c.transmission_bounces=6
s.unit_settings.length_unit="MILLIMETERS";s.render.resolution_percentage=100;s.render.resolution_x=w;s.render.resolution_y=round(w*.75)
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.filepath=str(out.resolve()/(view+'.png'))
s.view_settings.view_transform='Standard'
s.view_settings.exposure=-2.32
world=s.world=b.data.worlds.new('White room');world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.26,.278,.304,1)
b.ops.import_scene.gltf(filepath=str(Path('model/interval.glb').resolve()))
b.context.view_layer.update()
bottom=view=='base'
if bottom:
 for o in list(s.objects):
  if o.parent==None:o.matrix_world=Matrix.Translation((0,0,.03007)) @ Matrix.Rotation(radians(180),4,'X') @ o.matrix_world
def point(a):return Vector(a)*.001
def mat(name):return b.data.materials[name]
def shader(m):return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def tex(m,grain,amount):
 new=m.node_tree.nodes.new;link=m.node_tree.links.new
 noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=grain
 noise.inputs['Detail'].default_value=2.1
 link(new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
 bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=amount;bump.inputs['Distance'].default_value=.000019
 link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],shader(m).inputs['Normal'])
for name in ['Caldera polymer','Deep vermilion','Chalk key','Slate key','Carbon rubber']:
 m=mat(name);tex(m,4700,.58 if 'key' not in name else .34)
 shader(m).inputs['Specular IOR Level'].default_value=.32
# The brush direction follows the actual axis of rotation of the encoder.
m=mat('Turned aluminium')
p=shader(m);new=m.node_tree.nodes.new;link=m.node_tree.links.new
t=new('ShaderNodeTangent');t.direction_type='RADIAL';t.axis='Z';link(t.outputs[0],p.inputs['Tangent'])
p.inputs['Anisotropic'].default_value=.89
p.inputs['Roughness'].default_value=.37
p.inputs['Metallic'].default_value=.94
coord=new('ShaderNodeTexCoord')
v=new('ShaderNodeVectorMath');v.operation='SUBTRACT';v.inputs[1].default_value=(.047,-.025,.03002)
link(coord.outputs['Object'],v.inputs[0])
ring=new('ShaderNodeTexWave');ring.wave_type='RINGS';ring.rings_direction='Z'
ring.inputs['Scale'].default_value=2280;ring.inputs['Distortion'].default_value=.6
link(v.outputs['Vector'],ring.inputs['Vector'])
bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.000014
link(ring.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
shader(mat("Ice phosphor")).inputs["Emission Strength"].default_value=3.5
shader(mat("Fire phosphor")).inputs["Emission Strength"].default_value=3.9
shader(mat("Silver print")).inputs["Emission Strength"].default_value=2.35
# Antireflective front window
shader(mat('Optical glass')).inputs['IOR'].default_value=1.28
shader(mat("Clear polycarbonate")).inputs["IOR"].default_value=1.29
shader(mat('Black matrix')).inputs['Specular IOR Level'].default_value=.17
# Let studio illumination through the optical covers without shadow caustics.
for ob in s.objects:
 if ob.name in ('Crystal','ServiceWindow'):ob.visible_shadow=False
b.ops.mesh.primitive_plane_add(size=15,location=(0,0,-.00001))
ground=b.context.object;ground.name='Plinth'
floor=b.data.materials.new('Warm grey');floor.use_nodes=True
shader(floor).inputs['Base Color'].default_value=(.53,.534,.54,1)
shader(floor).inputs['Roughness'].default_value=.69
ground.data.materials.append(floor)
def strip(name,pt,wh,power,tone=(1,1,1),aim=(0,0,15),spec=True):
 lt=b.data.lights.new(name,'AREA');lt.shape='RECTANGLE';lt.size=wh[0]*.001;lt.size_y=wh[1]*.001
 lt.energy=power;lt.color=tone
 o=b.data.objects.new(name,lt);s.collection.objects.link(o);o.location=point(pt)
 o.rotation_euler=(point(aim)-o.location).to_track_quat('-Z','Y').to_euler()
 o.visible_glossy=spec;o.visible_camera=False
strip('Softbox',(-145,-90,225),(190,180),2.8,(1,.97,.94))
strip('Strip',(130,148,100),(46,230),1.5,(.94,.97,1))
strip('Front',(35,-225,45),(260,60),.56,(1,.99,.97))
strip('Edge',(-195,125,76),(60,140),1.35)
strip('Sky',(0,0,300),(360,380),1.36,spec=False)
# Camera coordinates and horizontal field in millimeters.
az,el,target,field,lens={
 'hero':(19,55,(0,-1,13),204,85),
 'plan':(0,90,(0,0,17),175,155),
 'detail':(34,31,(38,-23,20),83,100),
 'base':(-14,64,(0,0,17),200,95),
 'profile':(29,23,(0,0,12),193,110),
 'keys':(-30,32,(-36,-22,20),91,103)
}[view]
a,e=radians(az),radians(el)
eye=Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
cam=b.data.cameras.new('Lens');cam.lens=lens;cam.sensor_width=36;cam.clip_start=.002
o=s.camera=b.data.objects.new('Studio',cam);s.collection.objects.link(o)
o.location=point(target)+eye*(field*.001*lens/36)
o.rotation_euler=(-eye).to_track_quat('-Z','Y').to_euler()
if view=='plan':
 cam.type='ORTHO';cam.ortho_scale=.175;o.rotation_euler=(0,0,0)
if view=='profile':
 b.data.objects['Edge'].data.energy=.32
 b.data.objects['Strip'].data.energy=.88
if '--save' in args:b.ops.wm.save_as_mainfile(filepath=str(Path('interval.blend').resolve()))
b.ops.render.render(write_still=True)
