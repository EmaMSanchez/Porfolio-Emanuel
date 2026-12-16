"""Build the editable EMANUEL. sequence from the contours of Emanuel's wordmark.
Run with Blender's Python, via render.ps1. Units are one capital height."""
import bpy
import bmesh
import math
import sys
from mathutils import Vector, Euler
from pathlib import Path

studio = Path(__file__).resolve().parent
args = sys.argv[sys.argv.index('--') + 1:]
portrait = 'portrait' in args
name = 'vertical' if portrait else 'horizontal'
folder = studio / 'frames' / name
folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
devices = prefs.get_devices_for_type('OPTIX')
for device in devices:
    device.use = device.type == 'OPTIX'
scene.cycles.device = 'GPU' if any(d.use for d in devices) else 'CPU'
scene.cycles.samples = 48 if 'draft' not in args else 18
scene.cycles.adaptive_threshold = .035
scene.cycles.sample_clamp_indirect = 3
scene.cycles.use_adaptive_sampling = True
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.cycles.denoiser = 'OPTIX' if scene.cycles.device == 'GPU' else 'OPENIMAGEDENOISE'
scene.render.use_persistent_data = True
scene.render.resolution_x, scene.render.resolution_y = (1104, 960) if portrait else (2048, 832)
scene.render.resolution_percentage = 50 if 'draft' in args else 100
scene.render.fps = 30
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.compression = 18
scene.render.film_transparent = True
scene.frame_start, scene.frame_end = 1, 72
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Graphite studio')
scene.world.color = (.045, .048, .052)
scene.render.filepath = str(folder / 'shot-')


def material(name, rgb, metal, rough, brush=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    link = mat.node_tree.links.new
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = rough
    if brush:
        coords = nodes.new('ShaderNodeTexCoord')
        mapping = nodes.new('ShaderNodeMapping')
        mapping.inputs['Scale'].default_value = (1, 46, 12)
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 6
        noise.inputs['Detail'].default_value = 2
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .055
        bump.inputs['Distance'].default_value = .002
        link(coords.outputs['Object'], mapping.inputs['Vector'])
        link(mapping.outputs[0], noise.inputs[0])
        link(noise.outputs[0], bump.inputs['Height'])
        link(bump.outputs[0], bsdf.inputs['Normal'])
        coords.location, mapping.location = (-1150, 150), (-940, 150)
        noise.location, bump.location = (-710, 150), (-470, 150)
    return mat


face = material('Brushed aluminium', (.63, .67, .74), .98, .265, True)
trim = material('Polished edge', (.73, .75, .79), .98, .135)
inner = material('Blackened nickel', (.09, .10, .13), .93, .21)
copper = material('Vermilion enamel', (.9, .074, .009), .38, .22)
orange = copper.node_tree.nodes.get('Principled BSDF')
orange.inputs['Coat Weight'].default_value = .4
orange.inputs['Emission Color'].default_value = (1, .04, .003, 1)
orange.inputs['Emission Strength'].default_value = .44


def empty(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = parent
    obj.empty_display_size = .12
    return obj


def panel(name, pos, size, watts, tint, target=(0, 0, 0)):
    light = bpy.data.lights.new(name, 'AREA')
    light.shape = 'RECTANGLE'
    light.size, light.size_y = size
    light.energy = watts
    light.color = tint
    light.spread = math.radians(145)
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    return obj


key = panel('Moving softbox', (-1.55, 4.5, 4.2), (4.5, 1.35), 118, (1, .96, .91))
panel('Side ribbon', (5.5, 1.5, 2.2), (.75, 5), 225, (.8, .9, 1))
panel('Cut light', (-5.5, -.3, .6), (.45, 3.6), 185, (.73, .83, 1))
panel('Lower reflection', (1, -4, -1.6), (7, .42), 310, (.93, .95, 1))
panel('Highlight', (1, -1, 5), (4.5, .26), 165, (1, 1, 1))
panel('Back strip', (-.4, 4.5, -.6), (9, .5), 430, (.76, .88, 1))
panel('Amber flag', (4.7, -1.2, -1), (1, .25), 56, (1, .12, .025), (2.8, 0, 0))
cam = bpy.data.cameras.new('Portrait lens')
camera = bpy.data.objects.new('Camera', cam)
scene.collection.objects.link(camera)
scene.camera = camera
cam.lens = 69
camera.location = (0, 0, 11.1 if portrait else 18.1)


def arc(rx, ry):
    return [(.56 + rx * math.cos(i * math.pi / 36),
             .40 - ry * math.sin(i * math.pi / 36)) for i in range(37)]


paths = {
    'E': [[(0, 0), (.93, 0), (.93, .175), (.20, .175), (.20, .43),
           (.86, .43), (.86, .6), (.20, .6), (.20, .825), (.92, .825),
           (.92, 1), (0, 1)]],
    'M': [[(0, 0), (.19, 0), (.19, .75), (.56, 0), (.72, 0), (1.09, .75),
           (1.09, 0), (1.28, 0), (1.28, 1), (1.01, 1), (.64, .25),
           (.27, 1), (0, 1)]],
    'A': [[(0, 0), (.213, 0), (.322, .213), (.942, .213), (1.053, 0),
           (1.27, 0), (.75, 1), (.52, 1)],
          [(.407, .38), (.632, .82), (.86, .38)]],
    'N': [[(0, 0), (.20, 0), (.20, .752), (.9, 0), (1.12, 0), (1.12, 1),
           (.92, 1), (.92, .255), (.22, 1), (0, 1)]],
    'U': [[(0, 1), (0, .4), *arc(.56, .427)[::-1][1:], (1.12, 1),
           (.92, 1), *arc(.36, .254), (.20, 1)]],
    'L': [[(0, 0), (.85, 0), (.85, .175), (.20, .175), (.20, 1), (0, 1)]],
    '.': [[(0, 0), (.21, 0), (.21, .21), (0, .21)]],
}


def slab(parent, letter, index, depth, bevel, surface, edge):
    width = max(p[0] for p in paths[letter][0])
    height = .21 if letter == '.' else 1
    outline = bpy.data.curves.new(parent.name + str(index), 'CURVE')
    outline.dimensions = '2D'
    outline.fill_mode = 'BOTH'
    outline.extrude = depth / 2
    for path in paths[letter]:
        poly = outline.splines.new('POLY')
        poly.points.add(len(path) - 1)
        for point, (x, y) in zip(poly.points, path):
            point.co = (x - width / 2, y - height / 2, 0, 1)
        poly.use_cyclic_u = True
    obj = bpy.data.objects.new(parent.name + (' face', ' gasket', ' spine', ' sole')[index], outline)
    scene.collection.objects.link(obj)
    obj.parent = parent
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj.select_set(False)
    mesh = bmesh.new()
    mesh.from_mesh(obj.data)
    bmesh.ops.remove_doubles(mesh, verts=list(mesh.verts), dist=.00001)
    bmesh.ops.dissolve_limit(mesh, angle_limit=.0001, verts=list(mesh.verts), edges=list(mesh.edges))
    bmesh.ops.recalc_face_normals(mesh, faces=list(mesh.faces))
    mesh.to_mesh(obj.data)
    mesh.free()
    obj.data.update()
    obj.data.materials.append(surface)
    obj.data.materials.append(edge)
    for poly in obj.data.polygons:
        if abs(poly.normal.z) < .8:
            poly.material_index = 1
        poly.use_smooth = True
    mod = obj.modifiers.new('Milled chamfer', 'BEVEL')
    mod.width, mod.segments, mod.material = bevel, 5, 1
    mod.harden_normals = True
    mod.use_clamp_overlap = False
    obj.modifiers.new('Flat faces', 'WEIGHTED_NORMAL')
    return obj


rig = empty('EMANUEL.')
parts = []
rows = ['EMA', 'NUEL.'] if portrait else ['EMANUEL.']
for row, text in enumerate(rows):
    widths = [max(p[0] for p in paths[c][0]) for c in text]
    x = -(sum(widths) + .135 * (len(text) - 1)) / 2
    for i, (letter, width) in enumerate(zip(text, widths)):
        n = len(parts)
        parent = empty(f'{n+1} {letter}', rig)
        y = (0.64 if row == 0 else -.64) if portrait else 0
        start = Vector((x + width / 2 + (.08 if letter == '.' else 0), y - (.395 if letter == '.' else 0), 0))
        layers = []
        for j, (depth, bevel, surface, edge, z) in enumerate([
            (.154, .025, face, trim, .112), (.043, .007, inner, inner, .008),
            (.082, .012, trim, trim, -.061), (.09, .014, inner, inner, -.157)
        ]):
            if letter == '.':
                surface, edge = copper, copper
            layers.append((slab(parent, letter, j, depth, bevel, surface, edge), z))
        parts.append((parent, start, layers))
        x += width + .135


def ease(t):
    t = min(max(t, 0), 1)
    return t * t * (3 - 2 * t)


def keyframe(obj, path):
    obj.keyframe_insert(data_path=path)


for f in range(1, 73):
    scene.frame_set(f)
    t = (f - 1) / 71
    open_up = ease(t / .68)
    fly = ease((t - .54) / .46)
    align = ease((t - .57) / .38)
    rig.rotation_euler = Euler((math.radians(-24 - 10 * open_up + 34 * align),
                                math.radians(12 - 25 * open_up + 13 * align),
                                math.radians(6 + 4 * open_up - 10 * align)))
    keyframe(rig, 'rotation_euler')
    key.location.x = -1.55 + 5.8 * ease(t)
    keyframe(key, 'location')
    for n, (parent, start, layers) in enumerate(parts):
        last = n == 7
        split = ease((t - n * .014) / .5)
        spread = ease((t - .42 - n * .025) / .43)
        side = -1 if n % 2 else 1
        if last:
            parent.location = start * (1 - fly)
            parent.scale = (1 + 8 * fly,) * 3
            keyframe(parent, 'scale')
        else:
            drift = Vector((start.x * .025, side * .12, -.1)) * split
            exit_path = Vector((start.x - 1.2, side * (5 if portrait else 4), -2.3))
            parent.location = start + drift + exit_path * spread
            parent.rotation_euler = (side * .72 * spread, side * .24 * split + .9 * spread, .54 * side * spread)
            keyframe(parent, 'rotation_euler')
        keyframe(parent, 'location')
        for j, (obj, z) in enumerate(layers):
            obj.location.z = z + (1.5 - j) * .29 * split * (1 - fly)
            keyframe(obj, 'location')

scene.frame_set(1)
if 'draft' not in args:
    sys.path.insert(0, str(studio))
    from workspace import prepare
    prepare()
    bpy.ops.wm.save_as_mainfile(filepath=str(studio / (name + '.blend')))
if 'sequence' in args:
    bpy.ops.render.render(animation=True)
else:
    for f in [1, 35, 72]:
        scene.frame_set(f)
        scene.render.filepath = str(folder / f'test-{f}.png')
        bpy.ops.render.render(write_still=True)
