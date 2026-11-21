"""Geometry builders for rider v2 in plain Python: every builder returns (vertices, faces) in game
pixels with outward winding (counter-clockwise seen from outside)."""
import math

from mathutils import Vector


def ellipsoid(center, radii, seg=12, rings=8):
    cx, cy, cz = center
    rx, ry, rz = radii
    verts = [(cx, cy + ry, cz)]
    for ring in range(1, rings):
        polar = math.pi * ring / rings
        for step in range(seg):
            angle = 2 * math.pi * step / seg
            verts.append(
                (
                    cx + rx * math.sin(polar) * math.cos(angle),
                    cy + ry * math.cos(polar),
                    cz - rz * math.sin(polar) * math.sin(angle),
                )
            )
    verts.append((cx, cy - ry, cz))
    bottom = len(verts) - 1
    ring_start = lambda ring: 1 + (ring - 1) * seg  # noqa: E731
    faces = [(0, ring_start(1) + (step + 1) % seg, ring_start(1) + step) for step in range(seg)]
    for ring in range(1, rings - 1):
        upper, lower = ring_start(ring), ring_start(ring + 1)
        for step in range(seg):
            nxt = (step + 1) % seg
            faces.append((upper + step, upper + nxt, lower + nxt, lower + step))
    last = ring_start(rings - 1)
    faces += [(bottom, last + step, last + (step + 1) % seg) for step in range(seg)]
    return verts, faces


def _frame(direction):
    axis = Vector(direction).normalized()
    helper = Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((1, 0, 0))
    first = axis.cross(helper).normalized()
    second = axis.cross(first).normalized()
    return axis, first, second


def _rings_to_mesh(rings, seg):
    """rings: list of (center, first axis * radius, second axis * radius); capped at both ends."""
    verts = []
    for center, first, second in rings:
        for step in range(seg):
            angle = 2 * math.pi * step / seg
            point = Vector(center) + first * math.cos(angle) + second * math.sin(angle)
            verts.append(tuple(point))
    faces, refs = [], []
    for ring in range(len(rings) - 1):
        a, b = ring * seg, (ring + 1) * seg
        middle = (Vector(rings[ring][0]) + Vector(rings[ring + 1][0])) / 2
        for step in range(seg):
            nxt = (step + 1) % seg
            faces.append((a + step, a + nxt, b + nxt, b + step))
            refs.append(middle)
    start = len(verts)
    verts.append(tuple(rings[0][0]))
    verts.append(tuple(rings[-1][0]))
    last = (len(rings) - 1) * seg
    faces += [(start, (step + 1) % seg, step) for step in range(seg)]
    refs += [Vector(rings[0][0]) * 2 - Vector(rings[1][0])] * seg
    faces += [(start + 1, last + step, last + (step + 1) % seg) for step in range(seg)]
    refs += [Vector(rings[-1][0]) * 2 - Vector(rings[-2][0])] * seg
    return verts, orient(verts, faces, refs)


def tube(points, radius, seg=8):
    start, end = Vector(points[0]), Vector(points[1])
    axis, first, second = _frame(end - start)
    rings = [(start, first * radius[0], second * radius[0]), (end, first * radius[1], second * radius[1])]
    return _rings_to_mesh(rings, seg)


def loft(rings, seg=12):
    """Horizontal elliptical rings (center, half width x, half depth z), bottom to top."""
    return _rings_to_mesh([(c, Vector((rx, 0, 0)), Vector((0, 0, rz))) for c, rx, rz in rings], seg)


def loft_z(rings, seg=10):
    """Rings across the z axis (center, half width x, half height y), back to front."""
    return _rings_to_mesh([(c, Vector((rx, 0, 0)), Vector((0, ry, 0))) for c, rx, ry in rings], seg)


def arc(center, radius, tube, seg=12, sides=5):
    """Upper half of a torus in the x-y plane: the headphone band from ear to ear."""
    rings = []
    for step in range(seg + 1):
        angle = math.pi * step / seg
        point = Vector(center) + Vector((math.cos(angle) * radius, math.sin(angle) * radius, 0))
        outward = Vector((math.cos(angle), math.sin(angle), 0))
        rings.append((point, outward * tube, Vector((0, 0, tube))))
    return _rings_to_mesh(rings, sides)


def path(points, radius, sides=5):
    """Tube through several points (the headphone band)."""
    rings = []
    for index, point in enumerate(points):
        before = Vector(points[max(index - 1, 0)])
        after = Vector(points[min(index + 1, len(points) - 1)])
        _, first, second = _frame(after - before)
        rings.append((Vector(point), first * radius, second * radius))
    return _rings_to_mesh(rings, sides)


def box(center, size):
    cx, cy, cz = center
    hx, hy, hz = (value / 2 for value in size)
    verts = [(cx + sx * hx, cy + sy * hy, cz + sz * hz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return fix_winding(verts, faces)


def deck(path, width, thick):
    """Board deck along z with kicktails: a box swept along (z, centre height) points."""
    rings = [((0, y, z), Vector((width, 0, 0)), Vector((0, thick / 2, 0))) for z, y in path]
    return _rings_to_mesh(rings, 4)


def orient(verts, faces, refs):
    """Flip every face whose normal points towards its reference point inside the piece."""
    fixed = []
    for face, ref in zip(faces, refs):
        points = [Vector(verts[i]) for i in face]
        normal = (points[1] - points[0]).cross(points[2] - points[0])
        middle = sum(points, Vector()) / len(points)
        if (middle - ref).length < 1e-6:
            ref = ref - normal
        fixed.append(tuple(reversed(face)) if normal.dot(middle - Vector(ref)) < 0 else face)
    return fixed


def fix_winding(verts, faces):
    """Convex pieces: the centroid is the reference point of every face."""
    centroid = sum((Vector(v) for v in verts), Vector()) / len(verts)
    return verts, orient(verts, faces, [centroid] * len(faces))


BUILDERS = {"ellipsoid": ellipsoid, "tube": tube, "loft": loft, "loft_z": loft_z, "arc": arc, "path": path, "box": box, "deck": deck}


def build(kind, params):
    verts, faces = BUILDERS[kind](**params)
    if kind == "ellipsoid":
        verts, faces = fix_winding(verts, faces)
    return verts, faces
