"""Render a detail from the same layered E for the WordPress section."""
import bpy
import sys
from math import radians
from pathlib import Path
root = Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root / 'horizontal.blend'))
s = bpy.context.scene
s.frame_set(1)
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
for device in prefs.get_devices_for_type('OPTIX'):
    device.use = device.type == 'OPTIX'
for obj in s.objects:
    if obj.type == 'MESH':
        obj.hide_render = obj.parent.name != '1 E'
rig = s.objects['EMANUEL.']
e = s.objects['1 E']
rig.animation_data_clear()
rig.rotation_euler = (radians(-52), radians(-19), radians(25))
e.animation_data_clear()
e.location = (0, 0, 0)
for layer, z in zip(['face', 'gasket', 'spine', 'sole'], [.55, .17, -.18, -.55]):
    obj = s.objects['1 E ' + layer]
    obj.animation_data_clear()
    obj.location.z = z
    if layer == 'gasket':
        obj.data.materials[0] = obj.data.materials[1] = bpy.data.materials['Vermilion enamel']
s.camera.location.z = 4.1
s.render.resolution_x = 1152
s.render.resolution_y = 1152
s.cycles.samples = 96
s.render.filepath = str(root / 'frames' / 'detail.png')
sys.path.insert(0, str(root))
from workspace import prepare
prepare()
bpy.ops.wm.save_as_mainfile(filepath=str(root / 'detail.blend'))
bpy.ops.render.render(write_still=True)
