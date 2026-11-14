# Read-only look at the current rider model: orthographic side render, no file is saved.
import bpy, sys, math
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
scene = bpy.context.scene
objs = [o for o in scene.objects if o.type == 'MESH']
lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
for o in objs:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
center = (lo + hi) / 2; size = hi - lo
print('BOUNDS', [round(v, 3) for v in lo], [round(v, 3) for v in hi], 'meshes', len(objs))
print('ARMATURES', [(o.name, len(o.data.bones)) for o in scene.objects if o.type == 'ARMATURE'])
print('ACTIONS', [a.name for a in bpy.data.actions])
cam_data = bpy.data.cameras.new('side'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = max(size.y, size.z) * 1.25
cam = bpy.data.objects.new('side', cam_data); scene.collection.objects.link(cam)
cam.location = (center.x + 10, center.y, center.z); cam.rotation_euler = (math.pi / 2, 0, math.pi / 2)
scene.camera = cam
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'; scene.display.shading.color_type = 'TEXTURE'
scene.display.render_aa = 'OFF'
scene.render.film_transparent = True
scene.render.resolution_x = 96; scene.render.resolution_y = 96; scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'; scene.render.filepath = out
bpy.ops.render.render(write_still=True)
