"""Rider v2 (spec section 8): run with
    blender --background --python skate-3d/blender/create_rider_v2.py
Builds the figure from organic pieces, an 18-bone skeleton, the 128×128 sprite-palette atlas and the
baked clips, and writes skate-3d/assets/rider-v2.glb. The old pixel-rider stays untouched."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import bpy  # noqa: E402
from mathutils import Matrix, Quaternion, Vector  # noqa: E402

import rider_v2_mesh as mesh  # noqa: E402
import rider_v2_texture as texture  # noqa: E402
from rider_v2_pose import CLIPS, ROLL, solve  # noqa: E402
from rider_v2_spec import BONES, HEAD_PARTS, HEAD_PIVOT, PX, board_parts, body, body_parts  # noqa: E402

ROOT = HERE.parent
SPRITE = ROOT.parent / "assets" / "images" / "player_body_idle.png"
OUTPUT = ROOT / "assets" / "rider-v2.glb"
FPS = 24


def point(p):
    return Vector((p[0], -p[2], p[1])) * PX


def blender_quaternion(q):
    return Quaternion((q.w, q.x, -q.z, q.y))


def make_material(name, image):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = image
    tex.interpolation = "Closest"
    mat.node_tree.links.new(tex.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
    nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
    return mat


def head_face_uv(region, corners):
    """Head pieces live in the camera frame of the rolling pose: faces towards the camera take the
    sprite pixels straight through, faces turned away get the hair or ear-cup swatch."""
    normal = (corners[1] - corners[0]).cross(corners[2] - corners[0]).normalized()
    if normal.z > -0.15:
        return [texture.head_uv(c.x, c.y) for c in corners]
    swatch = "phones" if region == "head-phones" else "hair"
    return [texture.region_uv(swatch, 0.5 + c.x / 16, 0.5 - c.y / 16) for c in corners]


# Body pieces take one of four sprite tones per face, from the light of the sprite (top left, from
# the camera side) in the rest frame; the toon steps of the game darken the faces turned away.
RAMPED = ("skin", "shirt", "pants", "shoe")
RAMP_LIGHT = Vector((0.45, 0.75, 0.5)).normalized()
RAMP_STEPS = (0.55, 0.1, -0.35)


def ramp_uv(region, points, normal):
    light = normal.dot(RAMP_LIGHT)
    tone = sum(light <= step for step in RAMP_STEPS)
    return [texture.region_uv(region, (tone + 0.5) / 4, 0.5) for _ in points]


def face_uv(region, points, normal, bounds):
    """UV per corner for body and board pieces: tone ramps by the light, swatches by side view."""
    if region in RAMPED:
        return ramp_uv(region, points, normal)
    if region == "wheel" and abs(normal.x) > 0.7:
        center = sum(points, Vector()) / len(points)
        return [texture.region_uv("wheel", 0.5 + (-(p.z - center.z)) / 7.6, 0.5 - (p.y - 3.5) / 7.6) for p in points]
    if region == "wheel":
        region = "tread"
    if region == "deck":
        band = 0.2 if normal.y > 0.5 else 0.85 if normal.y < -0.5 else 0.45
        return [texture.region_uv("deck", (p.z + 23) / 46, band) for p in points]
    (low_z, low_y), (high_z, high_y) = bounds
    return [
        texture.region_uv(region, (high_z - p.z) / max(high_z - low_z, 1e-3), (high_y - p.y) / max(high_y - low_y, 1e-3))
        for p in points
    ]


def head_to_rest(head_rotation):
    """Camera frame (sx, sy, d) of the rolling pose → body rest frame (the head bone undoes it)."""
    inverse = head_rotation.inverted()
    pivot = Vector(body(HEAD_PIVOT))
    return lambda v: tuple(inverse @ Vector((v[2], v[1], -v[0])) + pivot)


def build_object(name, parts, material, head_rotation, rigged):
    verts, faces, uvs, smooth, vertex_bones = [], [], [], [], []
    to_rest = head_to_rest(head_rotation)
    for _, bone, kind, params, region in parts:
        part_verts, part_faces = mesh.build(kind, params)
        offset = len(verts)
        if region.startswith("head"):
            for face in part_faces:
                uvs.append(head_face_uv(region, [Vector(part_verts[i]) for i in face]))
            part_verts = [to_rest(v) for v in part_verts]
        else:
            zs = [v[2] for v in part_verts]
            ys = [v[1] for v in part_verts]
            bounds = ((min(zs), min(ys)), (max(zs), max(ys)))
            for face in part_faces:
                corners = [Vector(part_verts[i]) for i in face]
                normal = (corners[1] - corners[0]).cross(corners[2] - corners[0]).normalized()
                uvs.append(face_uv(region, corners, normal, bounds))
        verts += part_verts
        vertex_bones += [bone] * len(part_verts)
        faces += [tuple(index + offset for index in face) for face in part_faces]
        smooth += [region not in ("deck", "truck")] * len(part_faces)
    data = bpy.data.meshes.new(name)
    data.from_pydata([point(v) for v in verts], [], faces)
    uv_layer = data.uv_layers.new(name="UVMap")
    for polygon in data.polygons:
        for loop_index, uv in zip(polygon.loop_indices, uvs[polygon.index]):
            uv_layer.data[loop_index].uv = uv
        polygon.use_smooth = smooth[polygon.index]
    data.materials.append(material)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if rigged:
        for bone_name in sorted(set(vertex_bones)):
            group = obj.vertex_groups.new(name=bone_name)
            group.add([i for i, bone in enumerate(vertex_bones) if bone == bone_name], 1.0, "REPLACE")
    return obj


def build_armature():
    data = bpy.data.armatures.new("RiderV2Skeleton")
    rig = bpy.data.objects.new("RiderV2", data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, parent, head, tail in BONES:
        bone = data.edit_bones.new(name)
        bone.head, bone.tail = point(head), point(tail)
        bone.roll = 0
        if parent:
            bone.parent = data.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


def apply_pose(rig, pose, frame, previous):
    rotations, hips = solve(pose)
    for name, _, _, _ in BONES:
        pbone = rig.pose.bones[name]
        bpy.context.view_layer.update()
        head = point(hips) if name == "Hips" else pbone.matrix.translation.copy()
        rest = pbone.bone.matrix_local.to_quaternion().to_matrix().to_4x4()
        pbone.matrix = Matrix.Translation(head) @ blender_quaternion(rotations[name]).to_matrix().to_4x4() @ rest
    bpy.context.view_layer.update()
    for name, _, _, _ in BONES:
        pbone = rig.pose.bones[name]
        if name in previous and previous[name].dot(pbone.rotation_quaternion) < 0:
            pbone.rotation_quaternion = -pbone.rotation_quaternion
        previous[name] = pbone.rotation_quaternion.copy()
        pbone.keyframe_insert("rotation_quaternion", frame=frame, group=name)
        if name == "Hips":
            pbone.keyframe_insert("location", frame=frame, group=name)


def bake_clips(rig):
    rig.animation_data_create()
    for clip, keys in CLIPS.items():
        action = bpy.data.actions.new(clip)
        action.use_fake_user = True
        rig.animation_data.action = action
        previous = {}
        for time, pose in keys:
            apply_pose(rig, pose, round(time * FPS), previous)
        track = rig.animation_data.nla_tracks.new()
        track.name = clip
        track.strips.new(clip, 0, action)
        rig.animation_data.action = None
    for pbone in rig.pose.bones:
        pbone.rotation_quaternion = Quaternion()
        pbone.location = Vector()


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    image, _ = texture.paint_atlas(SPRITE)
    atlas = make_material("Rider atlas", image)
    deck = make_material("Deck paint", image)
    head_rotation = solve(ROLL)[0]["Head"]
    rig = build_armature()
    head = [(name, "Head", kind, params, region) for name, kind, params, region in HEAD_PARTS]
    rider = build_object("Rider", body_parts() + head, atlas, head_rotation, True)
    rider.parent = rig
    modifier = rider.modifiers.new("Skeleton", "ARMATURE")
    modifier.object = rig
    board = board_parts()
    build_object("Board.Deck", [part for part in board if part[1] == "deck"], deck, head_rotation, False)
    build_object("Board.Gear", [part for part in board if part[1] == "gear"], atlas, head_rotation, False)
    bake_clips(rig)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT),
        export_format="GLB",
        export_animation_mode="ACTIONS",
        export_cameras=False,
        export_lights=False,
        export_yup=True,
        export_skins=True,
        export_image_format="AUTO",
    )
    tris = sum(len(p.vertices) - 2 for obj in bpy.data.objects if obj.type == "MESH" for p in obj.data.polygons)
    print(f"RIDER_V2 triangles={tris} bones={len(BONES)} clips={len(CLIPS)} -> {OUTPUT}")


main()
