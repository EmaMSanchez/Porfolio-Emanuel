"""Set up the first editable view, leaving the other Blender workspaces intact."""
import bpy
from pathlib import Path

studio = Path(__file__).resolve().parent


def prepare():
    scene = bpy.context.scene
    scene.frame_set(1)
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        shader = material.node_tree.nodes.get('Principled BSDF')
        if shader:
            material.diffuse_color = shader.inputs['Base Color'].default_value
    for area in bpy.data.screens['Layout'].areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.region_3d.view_perspective = 'CAMERA'
            view.region_3d.view_camera_zoom = 8
            view.overlay.show_overlays = False
            view.shading.type = 'SOLID'
            view.shading.color_type = 'MATERIAL'
            view.shading.show_cavity = True
    for obj in bpy.context.selected_objects:
        obj.select_set(False)
    scene.render.filepath = bpy.path.relpath(scene.render.filepath, start=str(studio))


if __name__ == '__main__':
    for stem in ['horizontal', 'vertical', 'detail']:
        path = str(studio / (stem + '.blend'))
        bpy.ops.wm.open_mainfile(filepath=path)
        bpy.context.preferences.filepaths.save_version = 0
        prepare()
        bpy.ops.wm.save_as_mainfile(filepath=path)
